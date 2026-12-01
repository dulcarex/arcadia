# Arcadia

A small, dreamy world of daily browser games, built with React, TypeScript, and Vite.

## Games

- **WHEN** (formerly RANGE, then THEN) — use historical clues to identify the year.
- **UNSCRAMBLE** (formerly SHIFT) — rearrange a scrambled word with progressive hints.
- **BRAINSTORM** — collect as many distinct ideas as possible for a daily topic in 60 seconds.
- **TRACE** — planned for a future release.

BRAINSTORM checks ideas against a curated, topic-specific phrase bank bundled with the app. It runs entirely offline, rejects repeats, and has no AI checker or API costs. Daily puzzles use the UTC date. Stats are stored locally in the browser and are not synced across devices.

## Design

Arcadia uses a minimal, dreamy Frutiger Aero-inspired visual language: cool pale aqua and sky-blue gradients, dark teal typography, restrained glass surfaces, a small animated mascot, and a golden-yellow brand mark. Animations respect `prefers-reduced-motion`.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

## Checks

```bash
npm run build
npm run lint
```

## Structure

```text
src/games/
  when/        # historical year deduction
  unscramble/  # anagram puzzle
  brainstorm/  # creative speed challenge
```


### WHEN puzzle bank

The curated WHEN bank contains 150 unique year puzzles (five clues each). Add future puzzles to `src/games/when/puzzles.ts`.


## Daily puzzle banks

- WHEN contains 150 historical-year puzzles.
- UNSCRAMBLE contains 150 word puzzles.
- BRAINSTORM contains 150 daily topics.

## BRAINSTORM answer bank

BRAINSTORM uses `src/games/brainstorm/acceptedIdeas.ts`, a local database of accepted phrases keyed by daily topic. The date selects one topic, and only phrases in that topic's bank count. Matching is normalized for capitalization, punctuation, and leading articles. Duplicate accepted ideas cannot score twice. There are no network requests, AI calls, API keys, or per-idea costs. Add or edit accepted phrases in that file when expanding the game.

### UNSCRAMBLE word validation

UNSCRAMBLE uses a bundled, local English word list for guess validation. It does not call an AI service or make network requests. The list is derived from the CMU Pronouncing Dictionary; only alphabetic entries between 8 and 15 letters are included. The dictionary is bundled with the app so validation is immediate and works offline. Source: https://github.com/cmusphinx/cmudict

## Daily attempts and score distributions

Each game records one completed attempt per UTC calendar day in the browser's local storage. Reopening or refreshing a game after finishing restores that day's result instead of starting a replay. The Stats view includes a score-distribution chart built from that browser's saved daily results. These are device-local stats, not a shared global leaderboard; clearing browser storage or switching devices resets the local history.

## Supabase global daily results

Arcadia uses Supabase for shared daily score distributions. The publishable key is intended for browser use; never put a Supabase secret or `service_role` key in the frontend.

1. In Supabase, open **SQL Editor**, create a query, paste all of `supabase/setup.sql`, and run it.
2. Copy `.env.example` to `.env.local` (the current project values are already filled in) or set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in your hosting provider's environment variables.
3. Restart the Vite dev server or redeploy after changing environment variables.

The database enforces one result per browser-generated player ID, game, and UTC puzzle date. Personal history remains local to the browser; global distributions are shared across all submitted results. Anonymous browser IDs are not strong identity verification: clearing browser storage or changing devices can create a new ID. For stronger anti-abuse enforcement, add authenticated accounts and server-side rate limiting later.
