-- Arcadia anonymous daily results. Run this entire file in Supabase SQL Editor.
create table if not exists public.game_results (
  id bigint generated always as identity primary key,
  player_id text not null,
  game text not null check (game in ('when', 'unscramble', 'brainstorm')),
  puzzle_date date not null,
  score integer not null,
  created_at timestamptz not null default now(),
  constraint one_result_per_player_game_day unique (player_id, game, puzzle_date),
  constraint valid_game_score check (
    (game = 'when' and score between 0 and 5) or
    (game = 'unscramble' and score between 0 and 4) or
    (game = 'brainstorm' and score between 0 and 500)
  )
);

alter table public.game_results enable row level security;
revoke all on public.game_results from anon, authenticated;

create or replace function public.submit_game_result(
  p_player_id text,
  p_game text,
  p_puzzle_date date,
  p_score integer
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare inserted_id bigint;
begin
  if p_player_id is null or length(p_player_id) < 8 or length(p_player_id) > 100 then
    raise exception 'Invalid player id';
  end if;
  if p_game not in ('when', 'unscramble', 'brainstorm') then
    raise exception 'Invalid game';
  end if;
  if (p_game = 'when' and p_score not between 0 and 5)
    or (p_game = 'unscramble' and p_score not between 0 and 4)
    or (p_game = 'brainstorm' and p_score not between 0 and 500) then
    raise exception 'Invalid score';
  end if;
  insert into public.game_results (player_id, game, puzzle_date, score)
  values (p_player_id, p_game, p_puzzle_date, p_score)
  on conflict (player_id, game, puzzle_date) do nothing
  returning id into inserted_id;
  return jsonb_build_object('submitted', inserted_id is not null, 'already_submitted', inserted_id is null);
end;
$$;

create or replace function public.get_daily_distribution(p_game text, p_puzzle_date date)
returns table(score integer, result_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select gr.score, count(*) as result_count
  from public.game_results gr
  where gr.game = p_game and gr.puzzle_date = p_puzzle_date
  group by gr.score
  order by gr.score;
$$;

revoke all on function public.submit_game_result(text, text, date, integer) from public;
revoke all on function public.get_daily_distribution(text, date) from public;
grant execute on function public.submit_game_result(text, text, date, integer) to anon, authenticated;
grant execute on function public.get_daily_distribution(text, date) to anon, authenticated;
