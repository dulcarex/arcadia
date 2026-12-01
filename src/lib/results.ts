export type GameId = 'when' | 'unscramble' | 'brainstorm'
export type DistributionRow = { score: number; count: number }

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

function playerId() {
  const key = 'arcadia-player-id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `p-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`
    localStorage.setItem(key, id)
  }
  return id
}

function configured() {
  return Boolean(supabaseUrl && supabaseKey)
}

async function rpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  if (!configured()) throw new Error('Supabase is not configured yet.')
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: supabaseKey!,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`Supabase request failed (${response.status}).`)
  return response.json() as Promise<T>
}

export async function submitGlobalResult(game: GameId, date: string, score: number) {
  if (!configured()) return { configured: false, submitted: false }
  try {
    const result = await rpc<{ submitted: boolean; already_submitted?: boolean }>('submit_game_result', {
      p_player_id: playerId(), p_game: game, p_puzzle_date: date, p_score: score,
    })
    return { configured: true, submitted: result.submitted, alreadySubmitted: result.already_submitted ?? false }
  } catch {
    return { configured: true, submitted: false }
  }
}

export async function getGlobalDistribution(game: GameId, date: string): Promise<DistributionRow[]> {
  const rows = await rpc<{ score: number; result_count: number }[]>('get_daily_distribution', {
    p_game: game, p_puzzle_date: date,
  })
  return rows.map((row) => ({ score: Number(row.score), count: Number(row.result_count) }))
}

export function isGlobalStatsConfigured() {
  return configured()
}

export function getPersonalScores(prefix: string): number[] {
  const scores: number[] = []
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)
      if (!key?.startsWith(prefix)) continue
      const raw = localStorage.getItem(key)
      if (!raw) continue
      const record = JSON.parse(raw) as { score?: unknown }
      if (typeof record.score === 'number' && Number.isFinite(record.score)) scores.push(record.score)
    }
  } catch { /* Ignore malformed local records. */ }
  return scores
}
