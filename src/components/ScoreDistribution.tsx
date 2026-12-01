import './score-distribution.css'

export type ScoreBin = { label: string; min: number; max: number }

export function getRecordedScores(prefix: string): number[] {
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

export default function ScoreDistribution({ scores, bins, caption = 'Your results on this device.' }: { scores: number[]; bins: ScoreBin[]; caption?: string }) {
  const counts = bins.map((bin) => scores.filter((score) => score >= bin.min && score <= bin.max).length)
  const maximum = Math.max(1, ...counts)
  return (
    <div className="score-distribution">
      <div className="score-distribution-heading"><strong>SCORE DISTRIBUTION</strong><span>{scores.length} RESULTS</span></div>
      {bins.map((bin, index) => (
        <div className="score-distribution-row" key={bin.label}>
          <span>{bin.label}</span><div className="score-distribution-track"><i style={{ width: `${counts[index] / maximum * 100}%` }} /></div><b>{counts[index]}</b>
        </div>
      ))}
      <p>{caption}</p>
    </div>
  )
}
