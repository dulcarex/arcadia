import { useEffect, useMemo, useState } from 'react'
import './when.css'
import { PUZZLES } from './puzzles'
import ScoreDistribution, { getRecordedScores } from '../../components/ScoreDistribution'
import GlobalDistribution from '../../components/GlobalDistribution'
import GameIntroModal from '../../components/GameIntroModal'
type Guess = { year: number }
type Stats = { played: number; wins: number; points: number }

const MAX_GUESSES = 5
const SCORE_BY_CLUES = [100, 80, 60, 40, 20]
const DEFAULT_STATS: Stats = { played: 0, wins: 0, points: 0 }

function getUtcDateKey() {
  return new Date().toISOString().slice(0, 10)
}

function getDaysSinceLaunch(dateKey: string) {
  const launch = Date.UTC(2026, 10, 30)
  const today = Date.parse(`${dateKey}T00:00:00Z`)
  return Math.max(0, Math.floor((today - launch) / 86_400_000))
}

function readStats(): Stats {
  try {
    const raw = localStorage.getItem('when-stats')
    return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) as Partial<Stats> } : DEFAULT_STATS
  } catch {
    return DEFAULT_STATS
  }
}

export default function When({ onHome }: { onHome: () => void }) {
  const dateKey = useMemo(getUtcDateKey, [])
  const puzzleIndex = useMemo(
    () => getDaysSinceLaunch(dateKey) % PUZZLES.length,
    [dateKey],
  )
  const puzzle = PUZZLES[puzzleIndex]

  const [revealed, setRevealed] = useState(1)
  const [scoreClues, setScoreClues] = useState(1)
  const [guesses, setGuesses] = useState<Guess[]>([])
  const [finished, setFinished] = useState(false)
  const [won, setWon] = useState(false)
  const [feedback, setFeedback] = useState('Start with the first clue. Each valid guess reveals the next one.')
  const [input, setInput] = useState('')
  const [modal, setModal] = useState<'how' | 'stats' | null>(null)
  const [stats, setStats] = useState<Stats>(DEFAULT_STATS)
  const [copied, setCopied] = useState(false)
  const [started, setStarted] = useState(false)
  const [introOpen, setIntroOpen] = useState(true)

  useEffect(() => {
    setStats(readStats())
    const raw = localStorage.getItem(`when-recorded-${dateKey}`)
    if (!raw) return
    try {
      const record = JSON.parse(raw) as { won: boolean; guesses?: number[]; revealed: number; scoreClues: number }
      setGuesses((record.guesses ?? []).map((year) => ({ year })))
      setRevealed(record.revealed)
      setScoreClues(record.scoreClues)
      setWon(record.won)
      setFinished(true)
      setFeedback('You have completed today’s puzzle. Come back tomorrow for a new one.')
    } catch { /* Ignore an unreadable daily record. */ }
  }, [dateKey])

  useEffect(() => {
    if (!finished) return

    const recordedKey = `when-recorded-${dateKey}`
    if (localStorage.getItem(recordedKey)) return

    const previous = readStats()
    const next: Stats = {
      played: previous.played + 1,
      wins: previous.wins + (won ? 1 : 0),
      points: previous.points + (won ? SCORE_BY_CLUES[scoreClues - 1] : 0),
    }
    localStorage.setItem('when-stats', JSON.stringify(next))
    localStorage.setItem(recordedKey, JSON.stringify({
      won,
      guesses: guesses.map(({ year }) => year),
      score: won ? scoreClues : 0,
      revealed,
      scoreClues,
      year: puzzle.year,
    }))
    setStats(next)
  }, [finished, dateKey, won, revealed, scoreClues, guesses.length, puzzle.year])

  const challengeDate = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${dateKey}T12:00:00Z`))

  function submitGuess() {
    if (finished || !started) return
    const year = Number(input.trim())

    if (!input.trim() || !Number.isInteger(year) || year < 1000 || year > 2099) {
      setFeedback('Enter a valid year between 1000 and 2099.')
      return
    }
    if (guesses.some((guess) => guess.year === year)) {
      setFeedback("You've already tried that year. Pick another.")
      return
    }

    const cluesUsed = revealed
    const nextGuesses = [...guesses, { year }]
    setGuesses(nextGuesses)
    setInput('')
    setRevealed((current) => Math.min(current + 1, puzzle.clues.length))

    if (year === puzzle.year) {
      setScoreClues(cluesUsed)
      setWon(true)
      setFinished(true)
      setFeedback('Correct. You found the year.')
    } else if (nextGuesses.length >= MAX_GUESSES) {
      setWon(false)
      setFinished(true)
      setFeedback('No guesses left. Here is the answer.')
    } else {
      setFeedback(year < puzzle.year
        ? 'Too early. The answer is later. A new clue has been revealed.'
        : 'Too late. The answer is earlier. A new clue has been revealed.')
    }
  }


  async function copyResult() {
    const symbols = guesses.map(({ year }) => (
      year === puzzle.year ? '🟩' : year < puzzle.year ? '⬆️' : '⬇️'
    )).join(' ')
    const result = `WHEN ${dateKey}\n${won ? 'Solved' : 'Missed'} · ${guesses.length}/5 guesses · ${revealed}/5 clues revealed\n${symbols}\nPlay at Arcadia.`

    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
    } catch {
      setFeedback('Clipboard access is unavailable in this browser.')
    }
  }

  return (
    <div className="range-shell">
      <header className="range-header">
        <a className="range-brand" href="/" aria-label="Arcadia home" onClick={(event) => { event.preventDefault(); onHome() }}><span className="brand-word">ARCADIA</span></a>
        <div className="range-top-actions">
          <button className="range-outline-button" onClick={() => setIntroOpen(true)}>HOW TO PLAY</button>
          <button className="range-outline-button" onClick={() => setModal('stats')}>STATS</button>
        </div>
      </header>

      <section className="range-intro">
        <div className="range-eyebrow">A daily history guessing game</div>
        <h1>WHEN<span>.</span></h1>
        <p className="range-subtitle">
          Five clues. One year. Work out when history happened before you run out of guesses.
        </p>
        <div className="game-mascot" aria-hidden="true">
          <span className="mascot-body"><i className="mascot-eye eye-left" /><i className="mascot-eye eye-right" /><i className="mascot-mouth" /></span>
          <span className="mascot-arm arm-left" /><span className="mascot-arm arm-right" />
        </div>
      </section>

      <div className="range-status-row">
        <div className="range-pill"><span className="range-dot" />{challengeDate.toUpperCase()}</div>
        <div className="range-progress" aria-label={`${revealed} of 5 clues revealed`}>
          {puzzle.clues.map((clue, index) => (
            <i key={`${clue[0]}-${index}`} className={index < revealed ? 'active' : ''} />
          ))}
        </div>
      </div>

      <main className="range-panel">
        <div className="range-panel-head">
          <strong>THE CLUES</strong>
          <span>{revealed} OF 5 REVEALED</span>
        </div>

        <div className="range-clues">
          {puzzle.clues.map(([category, clue], index) => {
            const visible = index < revealed
            return (
              <div className={`range-clue ${visible ? '' : 'locked'}`} key={`${category}-${index}`}>
                <div className="range-clue-num">{visible ? index + 1 : '·'}</div>
                <div className="range-clue-content">
                  <div className="range-clue-category">{visible ? category : `CLUE ${index + 1}`}</div>
                  <div className="range-clue-text">
                    {visible ? clue : 'This clue unlocks after a valid guess.'}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="range-guess-area">
          <label htmlFor="range-year-input">What year did these events happen?</label>
          <form className="range-guess-row" onSubmit={(event) => { event.preventDefault(); submitGuess() }}>
            <input
              id="range-year-input"
              type="number"
              inputMode="numeric"
              min="1000"
              max="2099"
              placeholder="Enter a year"
              autoComplete="off"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={finished || !started}
            />
            <button className="range-primary" type="submit" disabled={finished || !started}>GUESS</button>
          </form>

          <div className="range-secondary-row">
            <span className="range-next-clue">A new clue unlocks after each guess</span>
            <span className="range-attempts">{MAX_GUESSES - guesses.length} {MAX_GUESSES - guesses.length === 1 ? 'guess' : 'guesses'} remaining</span>
          </div>

          <p className={`range-feedback ${finished && won ? 'good' : ''}`} aria-live="polite">{feedback}</p>

          {guesses.length > 0 && (
            <div className="range-history" aria-label="Previous guesses">
              {guesses.map(({ year }, index) => (
                <div className="range-guess-chip" key={`${year}-${index}`}>
                  <span>{year}</span> · {year === puzzle.year ? 'correct' : year < puzzle.year ? 'too early' : 'too late'}
                </div>
              ))}
            </div>
          )}

          {finished && (
            <section className="range-result" aria-live="polite">
              <h2>{won ? 'You found the year.' : `The year was ${puzzle.year}.`}</h2>
              <p>
                {won
                  ? `Solved using ${scoreClues} clue${scoreClues === 1 ? '' : 's'} and ${guesses.length} guess${guesses.length === 1 ? '' : 'es'}. You earned ${SCORE_BY_CLUES[scoreClues - 1]} points.`
                  : `You used all five guesses. The clues pointed to ${puzzle.year}. Come back tomorrow for another year.`}
              </p>
              <div className="range-result-actions">
                <button onClick={copyResult}>{copied ? 'COPIED!' : 'COPY RESULT'}</button>
                <button onClick={() => setRevealed(5)}>VIEW ALL CLUES</button>
              </div>
              <GlobalDistribution game="when" date={dateKey} score={won ? scoreClues : 0} bins={[{ label: '0 · Missed', min: 0, max: 0 }, { label: '1 clue', min: 1, max: 1 }, { label: '2 clues', min: 2, max: 2 }, { label: '3 clues', min: 3, max: 3 }, { label: '4 clues', min: 4, max: 4 }, { label: '5 clues', min: 5, max: 5 }]} />
            </section>
          )}
        </div>
      </main>

      <footer className="range-footer">
        <span>ARCADIA / DAILY CHALLENGE NO. {String(puzzleIndex + 1).padStart(3, '0')}</span>
        <span>NEW PUZZLE AT 00:00 UTC</span>
      </footer>

      {introOpen && <GameIntroModal game="WHEN" completed={finished} onStart={() => { if (!finished) setStarted(true); setIntroOpen(false) }} />}
      {modal && (
        <div className="range-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setModal(null)
        }}>
          <section className="range-modal" role="dialog" aria-modal="true" aria-labelledby="range-modal-title">
            <button className="range-outline-button range-modal-close" onClick={() => setModal(null)}>CLOSE</button>
            <h2 id="range-modal-title">{modal === 'how' ? 'How to play' : 'Your stats'}</h2>
            {modal === 'how' ? (
              <>
                <p>Each day, WHEN gives you five historical clues that point to one year.</p>
                <ul>
                  <li>Enter the year you think the events happened.</li>
                  <li>You have five guesses.</li>
                  <li>Every valid guess automatically reveals the next clue.</li>
                  <li>Correct answers earn more points when you solve with fewer clues.</li>
                  <li>Everyone gets the same daily puzzle.</li>
                </ul>
                <p>There are no trick questions: every clue refers to an event from the answer year.</p>
              </>
            ) : (
              <>
                <p><strong>{stats.played}</strong> puzzles played · <strong>{stats.wins}</strong> solved · <strong>{stats.points}</strong> total points. Stats are stored on this device.</p>
                <ScoreDistribution scores={getRecordedScores('when-recorded-')} bins={[{ label: '0 · Missed', min: 0, max: 0 }, { label: '1 clue', min: 1, max: 1 }, { label: '2 clues', min: 2, max: 2 }, { label: '3 clues', min: 3, max: 3 }, { label: '4 clues', min: 4, max: 4 }, { label: '5 clues', min: 5, max: 5 }]} />
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
