import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './brainstorm.css'

type Topic = { topic: string; prompt: string; examples: string }
type Stats = { played: number; totalIdeas: number; best: number }

const TOPICS: Topic[] = [
  { topic: 'A PERFECT AFTERNOON', prompt: 'How many little things could make an afternoon feel perfect?', examples: 'A shady picnic spot, a cold drink, a good book…' },
  { topic: 'THINGS THAT FLOAT', prompt: 'Think of anything that can float, drift, or hover.', examples: 'A leaf, a balloon, a paper boat…' },
  { topic: 'A SECRET GARDEN', prompt: 'Imagine things you might discover in a secret garden.', examples: 'A hidden fountain, a tiny gate, a moonlit pond…' },
  { topic: 'WAYS TO TRAVEL', prompt: 'List as many ways to get from one place to another as you can.', examples: 'A bicycle, a ferry, a hot-air balloon…' },
  { topic: 'COZY PLACES', prompt: 'What places feel especially cozy or comforting?', examples: 'A window seat, a cabin, a quiet library…' },
  { topic: 'THINGS IN THE SKY', prompt: 'Look up. What belongs in the sky?', examples: 'A kite, a cloud, a satellite…' },
  { topic: 'SMALL JOYS', prompt: 'Think of tiny things that can make someone smile.', examples: 'Fresh sheets, birdsong, finding a coin…' },
  { topic: 'UNDER THE SEA', prompt: 'What might you find beneath the ocean surface?', examples: 'A coral reef, a shipwreck, a sea turtle…' },
  { topic: 'FUTURE INVENTIONS', prompt: 'Imagine useful, silly, or wonderful inventions of the future.', examples: 'A self-watering plant pot, instant translator…' },
  { topic: 'A SPACE STATION', prompt: 'What would you bring or build on a space station?', examples: 'A greenhouse, a telescope, a zero-gravity gym…' },
  { topic: 'THINGS THAT GLOW', prompt: 'List things that give off light or seem to glow.', examples: 'Fireflies, a lighthouse, bioluminescent algae…' },
  { topic: 'A DAY OFF', prompt: 'What could you do with a completely free day?', examples: 'Bake bread, visit a museum, take a long walk…' },
  { topic: 'SOUNDS OF NATURE', prompt: 'Think of sounds you might hear outdoors.', examples: 'Rain on leaves, cicadas, ocean waves…' },
  { topic: 'IMAGINARY ISLAND', prompt: 'What would make an imaginary island interesting?', examples: 'A glass beach, a sleepy volcano, wild horses…' },
]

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

  useEffect(() => setStats(readStats()), [])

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
    if (!finished) return
    const recordKey = `brainstorm-recorded-${dateKey}`
    if (localStorage.getItem(recordKey)) return
    const previous = readStats()
    const next = { played: previous.played + 1, totalIdeas: previous.totalIdeas + ideas.length, best: Math.max(previous.best, ideas.length) }
    localStorage.setItem('brainstorm-stats', JSON.stringify(next))
    localStorage.setItem(recordKey, JSON.stringify({ ideas: ideas.length, topic: topic.topic }))
    setStats(next)
  }, [finished, dateKey, ideas.length, topic.topic])

  function addIdea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!started || finished) return
    const idea = input.trim().replace(/\s+/g, ' ')
    if (!idea) return
    const key = idea.toLocaleLowerCase()
    if (ideas.some((existing) => existing.toLocaleLowerCase() === key)) {
      setFeedback('You already have that one. Try approaching the topic from another angle.')
      return
    }
    setIdeas((current) => [...current, idea])
    setInput('')
    setFeedback('Nice. Keep the ideas coming.')
  }

  function beginRound() {
    setIdeas([])
    setInput('')
    setSecondsLeft(ROUND_SECONDS)
    setFinished(false)
    setStarted(true)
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
        <div className="brainstorm-header-actions"><button onClick={onHome}>ALL GAMES</button><button onClick={() => setFeedback(`You've played ${stats.played} rounds and collected ${stats.totalIdeas} ideas. Your best round is ${stats.best}.`)}>STATS</button></div>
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
          <div className="brainstorm-example">{topic.examples}</div>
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
                <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Add an idea…" disabled={!started || finished} autoComplete="off" />
                <button className="brainstorm-primary" type="submit" disabled={!started || finished || !input.trim()}>ADD IDEA</button>
              </form>
              <p className="brainstorm-feedback" aria-live="polite">{feedback}</p>
              <div className="brainstorm-ideas" aria-live="polite">
                {ideas.length === 0 ? <p className="brainstorm-empty">Your ideas will appear here. No wrong turns.</p> : ideas.map((idea, index) => <div className="brainstorm-idea" key={`${idea}-${index}`}><span>{String(index + 1).padStart(2, '0')}</span>{idea}</div>)}
              </div>
            </>
          )}
          {finished && <div className="brainstorm-finish"><strong>Time's up. Look at all those ideas.</strong><span>{ideas.length} ideas in one minute.</span><div><button onClick={copyResult}>{copied ? 'COPIED' : 'COPY IDEAS'}</button><button onClick={onHome}>BACK TO ARCADIA</button></div></div>}
        </section>
      </main>

      <div className="brainstorm-footnote"><span>KEEP THE IDEAS THAT FIT THE TOPIC.</span><span>NO WRONG TURNS, JUST NEW ONES.</span></div>
      <footer className="brainstorm-footer"><span>ARCADIA / DAILY COLLECTION</span><span>NEW TOPIC AT 00:00 UTC</span></footer>
    </div>
  )
}
