import { useEffect, useState } from 'react'
import { getGlobalDistribution, isGlobalStatsConfigured, submitGlobalResult, type DistributionRow, type GameId } from '../lib/results'
import ScoreDistribution from './ScoreDistribution'

type Props = { game: GameId; date: string; score: number; bins: { label: string; min: number; max: number }[] }

export default function GlobalDistribution({ game, date, score, bins }: Props) {
  const [rows, setRows] = useState<DistributionRow[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  useEffect(() => {
    let active = true
    async function load() {
      if (!isGlobalStatsConfigured()) { setStatus('unavailable'); return }
      try {
        await submitGlobalResult(game, date, score)
        await getGlobalDistribution(game, date).then((data) => {
          if (active) { setRows(data); setStatus('ready') }
        })
      } catch { if (active) setStatus('unavailable') }
    }
    void load()
    return () => { active = false }
  }, [game, date, score])

  const scores = rows.flatMap((row) => Array.from({ length: row.count }, () => row.score))
  return (
    <section className="global-distribution">
      <h3>TODAY'S GLOBAL RESULTS</h3>
      {status === 'loading' ? <p>Loading today's results…</p> : status === 'unavailable' ? <p>Global results will appear once the database is configured and reachable.</p> : (
        <>
          <p>{scores.length.toLocaleString()} recorded {scores.length === 1 ? 'result' : 'results'} today. Your result: <strong>{score}</strong>.</p>
          <ScoreDistribution scores={scores} bins={bins} caption="Distribution of all submitted results for today's puzzle." />
        </>
      )}
    </section>
  )
}
