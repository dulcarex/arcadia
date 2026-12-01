import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { TOPICS } from './topics'
import { ACCEPTED_IDEAS } from './acceptedIdeas'
import ScoreDistribution, { getRecordedScores } from '../../components/ScoreDistribution'
import GlobalDistribution from '../../components/GlobalDistribution'
import GameIntroModal from '../../components/GameIntroModal'
import './brainstorm.css'

type Stats = { played: number; totalIdeas: number; best: number }

const ROUND_SECONDS = 60
const DEFAULT_STATS: Stats = { played: 0, totalIdeas: 0, best: 0 }

function hashString(value: string) {
  let hash = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function getDateKey() {
  return new Date().toISOString().slice(0, 10)
}

function readStats(): Stats {
  try {
    const raw = localStorage.getItem('brainstorm-stats')
    return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) as Partial<Stats> } : DEFAULT_STATS
  } catch {
    return DEFAULT_STATS
  }
}

export default function Brainstorm({ onHome }: { onHome: () => void }) {
  const dateKey = useMemo(getDateKey, [])
  const topic = TOPICS[hashString(`arcadia-brainstorm-${dateKey}`) % TOPICS.length]
  const [ideas, setIdeas] = useState<string[]>([])
  const [input, setInput] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS)
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [feedback, setFeedback] = useState('A fresh page, a fresh topic. See how many ideas you can gather.')
  const [stats, setStats] = useState<Stats>(DEFAULT_STATS)
  const [copied, setCopied] = useState(false)
  const [showStats, setShowStats] = useState(false)
  const [introOpen, setIntroOpen] = useState(true)
  const [roundStarted, setRoundStarted] = useState(false)

  useEffect(() => {
    setStats(readStats())
    const raw = localStorage.getItem(`brainstorm-recorded-${dateKey}`)
    if (!raw) return
    try {
      const record = JSON.parse(raw) as { ideas?: unknown }
      // Older or malformed local records may contain a non-array value.
      // Normalize them before rendering so ideas.map() can never crash.
      const savedIdeas = Array.isArray(record.ideas)
        ? record.ideas.filter((idea): idea is string => typeof idea === 'string')
        : []
      setIdeas(savedIdeas)
      setFinished(true)
      setFeedback('You have completed today’s brainstorm. Come back tomorrow for a new topic.')
    } catch { /* Ignore an unreadable daily record. */ }
  }, [dateKey])

  useEffect(() => {
    if (!started || finished) return
    const timer = window.setInterval(() => {
      setSecondsLeft((remaining) => Math.max(0, remaining - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [started, finished])

  useEffect(() => {
    if (started && secondsLeft === 0) {
      setStarted(false)
      setFinished(true)
    }
  }, [started, secondsLeft])

  useEffect(() => {
    if (!finished || !roundStarted) return
    const recordKey = `brainstorm-recorded-${dateKey}`
    if (localStorage.getItem(recordKey)) return
    const previous = readStats()
    const next = { played: previous.played + 1, totalIdeas: previous.totalIdeas + ideas.length, best: Math.max(previous.best, ideas.length) }
    localStorage.setItem('brainstorm-stats', JSON.stringify(next))
    localStorage.setItem(recordKey, JSON.stringify({ ideas, topic: topic.topic, score: ideas.length }))
    setStats(next)
  }, [finished, roundStarted, dateKey, ideas.length, topic.topic])

  function normalizeIdea(value: string) {
    return value.toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(a|an|the) /, '')
  }

  function addIdea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!started || finished) return
    const idea = input.trim().replace(/\s+/g, ' ')
    if (!idea) return
    if (idea.length > 120) {
      setFeedback('Keep each idea to 120 characters or fewer.')
      return
    }
    const key = normalizeIdea(idea)
    if (ideas.some((existing) => normalizeIdea(existing) === key)) {
      setFeedback('You already collected that one. Find another idea.')
      return
    }

    const accepted = ACCEPTED_IDEAS[topic.topic] ?? []
    const acceptedSet = new Set(accepted.map(normalizeIdea))
    if (!acceptedSet.has(key)) {
      setFeedback('That one is not in today’s accepted-idea list. Try a different phrase or idea.')
      return
    }

    setIdeas((current) => [...current, idea])
    setInput('')
    setFeedback('Accepted. Counted!')
  }

  function beginRound() {
    setIdeas([])
    setInput('')
    setSecondsLeft(ROUND_SECONDS)
    setFinished(false)
    setStarted(true)
    setRoundStarted(true)
    setFeedback('Go wherever the topic takes you.')
  }

  async function copyResult() {
    const result = `BRAINSTORM · ${dateKey}\n${topic.topic}\n${ideas.length} ideas in 60 seconds\n${ideas.map((idea) => `• ${idea}`).join('\n')}\nPlay at Arcadia.`
    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
    } catch {
      setFeedback('Clipboard access is unavailable in this browser.')
    }
  }

  const challengeDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${dateKey}T12:00:00Z`))

  return (
    <div className="brainstorm-shell">
      <header className="brainstorm-header">
        <a className="brainstorm-brand" href="/" onClick={(event) => { event.preventDefault(); onHome() }}><span>✳</span> ARCADIA</a>
        <div className="brainstorm-header-actions"><button onClick={onHome}>ALL GAMES</button><button onClick={() => setIntroOpen(true)}>HOW TO PLAY</button><button onClick={() => setShowStats(true)}>STATS</button></div>
      </header>

      <section className="brainstorm-intro">
        <div className="brainstorm-eyebrow">A DAILY CREATIVE CHALLENGE</div>
        <h1>BRAINSTORM<span>.</span></h1>
        <p className="brainstorm-subtitle">One topic. Sixty seconds. As many ideas as you can catch.</p>
        <div className="brainstorm-mascot" aria-hidden="true"><span className="brainstorm-mascot-face"><i /><i /><b /></span></div>
      </section>

      <div className="brainstorm-status">
        <span className="brainstorm-date"><i /> {challengeDate.toUpperCase()}</span>
        <span className={`brainstorm-timer ${secondsLeft <= 10 && started ? 'urgent' : ''}`}>{String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:{String(secondsLeft % 60).padStart(2, '0')} LEFT</span>
      </div>

      <main className="brainstorm-panel">
        <section className="brainstorm-topic">
          <span className="brainstorm-section-label">TODAY'S TOPIC</span>
          <h2>{topic.topic}</h2>
          <p>{topic.prompt}</p>
          <div className="brainstorm-example"><strong>EXAMPLES THAT COUNT:</strong> {(ACCEPTED_IDEAS[topic.topic] ?? []).slice(0, 3).join(", ")}</div>
        </section>

        <section className="brainstorm-workspace">
          <div className="brainstorm-workspace-head"><strong>YOUR IDEAS</strong><span>{ideas.length} COLLECTED</span></div>
          {!started && !finished ? (
            <div className="brainstorm-start">
              <div className="brainstorm-orb">✳</div>
              <p>Don't overthink it. Follow the little connections.</p>
              <button className="brainstorm-primary" onClick={beginRound}>START BRAINSTORMING <span>↗</span></button>
            </div>
          ) : (
            <>
              <form className="brainstorm-input-row" onSubmit={addIdea}>
                <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Add an idea…" disabled={!started || finished} maxLength={120} autoComplete="off" />
                <button className="brainstorm-primary" type="submit" disabled={!started || finished || !input.trim()}>ADD IDEA</button>
              </form>
              <p className="brainstorm-feedback" aria-live="polite">{feedback}</p>
              <div className="brainstorm-ideas" aria-live="polite">
                {ideas.length === 0 ? <p className="brainstorm-empty">Your ideas will appear here. Only ideas in today's accepted list count.</p> : ideas.map((idea, index) => <div className="brainstorm-idea" key={`${idea}-${index}`}><span>{String(index + 1).padStart(2, '0')}</span>{idea}</div>)}
              </div>
            </>
          )}
          {finished && <div className="brainstorm-finish"><strong>Time's up. Look at all those ideas.</strong><span>{ideas.length} ideas in one minute.</span><div><button onClick={copyResult}>{copied ? 'COPIED' : 'COPY IDEAS'}</button><button onClick={onHome}>BACK TO ARCADIA</button></div><GlobalDistribution game="brainstorm" date={dateKey} score={ideas.length} bins={[{ label: '0–4', min: 0, max: 4 }, { label: '5–9', min: 5, max: 9 }, { label: '10–14', min: 10, max: 14 }, { label: '15–19', min: 15, max: 19 }, { label: '20+', min: 20, max: 500 }]} /></div>}
        </section>
      </main>

      <div className="brainstorm-footnote"><span>ONLY CURATED IDEAS COUNT.</span><span>NO WRONG TURNS, JUST NEW ONES.</span></div>
      {introOpen && <GameIntroModal game="BRAINSTORM" completed={finished} onStart={() => { setIntroOpen(false); if (!finished && !started) beginRound() }} />}
      {showStats && <div className="brainstorm-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowStats(false) }}><section className="brainstorm-stats-modal" role="dialog" aria-modal="true" aria-labelledby="brainstorm-stats-title"><button onClick={() => setShowStats(false)}>CLOSE</button><h2 id="brainstorm-stats-title">Your stats</h2><p><strong>{stats.played}</strong> rounds played · <strong>{stats.totalIdeas}</strong> accepted ideas · <strong>{stats.best}</strong> best round.</p><ScoreDistribution scores={getRecordedScores('brainstorm-recorded-')} bins={[{ label: '0–4', min: 0, max: 4 }, { label: '5–9', min: 5, max: 9 }, { label: '10–14', min: 10, max: 14 }, { label: '15+', min: 15, max: 9999 }]} /></section></div>}
      <footer className="brainstorm-footer"><span>ARCADIA / DAILY COLLECTION</span><span>NEW TOPIC AT 00:00 UTC</span></footer>
    </div>
  )
}
