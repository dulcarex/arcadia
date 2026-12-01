import { useEffect, useMemo, useState } from 'react'
import { PUZZLES } from './puzzles'
import WORD_LIST from './word-list.json'
import ScoreDistribution, { getRecordedScores } from '../../components/ScoreDistribution'
import GlobalDistribution from '../../components/GlobalDistribution'
import GameIntroModal from '../../components/GameIntroModal'
import './unscramble.css'

type Stats = { played: number; wins: number; points: number }

const MAX_GUESSES = 6
const GUESS_SECONDS = 15
const VALID_WORDS = new Set(WORD_LIST as string[])
const DEFAULT_STATS: Stats = { played: 0, wins: 0, points: 0 }

function hashString(value: string) {
  let hash = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function getUtcDateKey() {
  return new Date().toISOString().slice(0, 10)
}

function letterSignature(word: string) {
  return word.split('').sort().join('')
}

function scrambleWord(word: string, seed: number) {
  const letters = word.split('')
  let value = seed || 1
  for (let i = letters.length - 1; i > 0; i -= 1) {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    const j = value % (i + 1)
    ;[letters[i], letters[j]] = [letters[j], letters[i]]
  }
  if (letters.join('') === word) {
    ;[letters[0], letters[1]] = [letters[1], letters[0]]
  }
  return letters
}

function readStats(): Stats {
  try {
    const raw = localStorage.getItem('unscramble-stats') ?? localStorage.getItem('shift-stats')
    return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) as Partial<Stats> } : DEFAULT_STATS
  } catch {
    return DEFAULT_STATS
  }
}

export default function Unscramble({ onHome }: { onHome: () => void }) {
  const dateKey = useMemo(getUtcDateKey, [])
  const puzzleIndex = useMemo(() => hashString(`arcadia-unscramble-v1-${dateKey}`) % PUZZLES.length, [dateKey])
  const puzzle = PUZZLES[puzzleIndex]
  const scrambled = useMemo(() => scrambleWord(puzzle.word, hashString(dateKey)), [puzzle.word, dateKey])
  const [input, setInput] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(GUESS_SECONDS)
  const [guesses, setGuesses] = useState<string[]>([])
  const [hintsRevealed, setHintsRevealed] = useState(0)
  const [finished, setFinished] = useState(false)
  const [won, setWon] = useState(false)
  const [feedback, setFeedback] = useState('Unscramble the letters. Your first hint unlocks after a wrong guess.')
  const [stats, setStats] = useState<Stats>(DEFAULT_STATS)
  const [copied, setCopied] = useState(false)
  const [modal, setModal] = useState<'how' | 'stats' | null>(null)
  const [started, setStarted] = useState(false)
  const [introOpen, setIntroOpen] = useState(true)

  useEffect(() => {
    setStats(readStats())
    const raw = localStorage.getItem(`unscramble-recorded-${dateKey}`)
    if (!raw) return
    try {
      const record = JSON.parse(raw) as { won: boolean; guesses?: string[]; hintsRevealed: number }
      setGuesses(record.guesses ?? [])
      setHintsRevealed(record.hintsRevealed)
      setWon(record.won)
      setFinished(true)
      setFeedback('You have completed today’s word. Come back tomorrow for another.')
    } catch { /* Ignore an unreadable daily record. */ }
  }, [dateKey])

  useEffect(() => {
    if (finished || !started) return
    const timer = window.setInterval(() => {
      setSecondsLeft((remaining) => Math.max(0, remaining - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [finished, guesses.length, started])

  useEffect(() => {
    if (!started || finished || secondsLeft > 0) return
    const nextGuesses = [...guesses, 'TIME EXPIRED']
    setGuesses(nextGuesses)
    setInput('')
    if (nextGuesses.length >= MAX_GUESSES) {
      setFinished(true)
      setFeedback('Time. The word has won this round.')
    } else {
      setHintsRevealed((current) => Math.min(current + 1, puzzle.hints.length))
      setFeedback('Time ran out. That guess is gone. Next attempt.')
      setSecondsLeft(GUESS_SECONDS)
    }
  }, [secondsLeft, finished, guesses, puzzle.hints.length, started])

  useEffect(() => {
    if (!finished) return
    const recordedKey = `unscramble-recorded-${dateKey}`
    if (localStorage.getItem(recordedKey)) return
    const previous = readStats()
    const points = won ? hintsRevealed : 4
    const next = { played: previous.played + 1, wins: previous.wins + (won ? 1 : 0), points: previous.points + points }
    localStorage.setItem('unscramble-stats', JSON.stringify(next))
    localStorage.setItem(recordedKey, JSON.stringify({ won, guesses, hintsRevealed, word: puzzle.word, score: points }))
    setStats(next)
  }, [finished, dateKey, won, hintsRevealed, guesses.length, puzzle.word])

  const challengeDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${dateKey}T12:00:00Z`))
  const score = won ? hintsRevealed : 4

  function revealHint() {
    if (finished || hintsRevealed >= puzzle.hints.length) return
    setHintsRevealed((current) => current + 1)
    setFeedback('Hint revealed. The letters are still the same. You got this.')
  }

  function submitGuess() {
    if (finished || !started) return
    const guess = input.trim().toUpperCase().replace(/[^A-Z]/g, '')
    if (!guess) {
      setFeedback('Type a word before submitting.')
      return
    }
    if (!VALID_WORDS.has(guess)) {
      setFeedback('That word is not in the dictionary. Try a valid English word.')
      return
    }
    if (letterSignature(guess) !== letterSignature(puzzle.word)) {
      setFeedback('That word does not use the exact letters shown.')
      return
    }
    if (guesses.includes(guess)) {
      setFeedback('You already tried that word. New letters, new thoughts.')
      return
    }
    const nextGuesses = [...guesses, guess]
    setGuesses(nextGuesses)
    setInput('')
    setSecondsLeft(GUESS_SECONDS)
    if (guess === puzzle.word) {
      setWon(true)
      setFinished(true)
      setFeedback('Correct. The letters have been returned to their rightful owner.')
    } else if (nextGuesses.length >= MAX_GUESSES) {
      setFinished(true)
      setFeedback('Out of guesses. The word has won this round.')
    } else {
      setHintsRevealed((current) => Math.min(current + 1, puzzle.hints.length))
      setFeedback('Not quite. Another hint has been unlocked.')
    }
  }

  async function copyResult() {
    const result = `UNSCRAMBLE ${dateKey}\n${won ? 'Solved' : 'Missed'} · ${guesses.length}/${MAX_GUESSES} guesses · ${hintsRevealed}/3 hints\n${won ? '🟩' : '⬛'}\nPlay at Arcadia.`
    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
    } catch {
      setFeedback('Clipboard access is unavailable in this browser.')
    }
  }

  return (
    <div className="shift-shell">
      <header className="shift-header">
        <a className="shift-brand" href="/" onClick={(event) => { event.preventDefault(); onHome() }}><span className="brand-word">ARCADIA</span></a>
        <div className="shift-header-actions">
          <button className="shift-outline-button" onClick={() => setIntroOpen(true)}>HOW TO PLAY</button>
          <button className="shift-outline-button" onClick={() => setModal('stats')}>STATS</button>
        </div>
      </header>

      <section className="shift-intro">
        <div className="shift-eyebrow">A daily word puzzle</div>
        <h1>UNSCRAMBLE<span>.</span></h1>
        <p className="shift-subtitle">One scrambled word. Six guesses. Piece the letters back together.</p>
        <div className="game-mascot" aria-hidden="true">
          <span className="mascot-body"><i className="mascot-eye eye-left" /><i className="mascot-eye eye-right" /><i className="mascot-mouth" /></span>
          <span className="mascot-arm arm-left" /><span className="mascot-arm arm-right" />
        </div>
      </section>

      <div className="shift-status-row">
        <div className="shift-pill"><span />{challengeDate.toUpperCase()}</div>
        <div className="shift-attempts">{MAX_GUESSES - guesses.length} GUESSES LEFT</div>
      </div>

      <main className="shift-panel">
        <div className="shift-panel-head">
          <strong>THE LETTERS</strong>
          <span>{puzzle.word.length} LETTERS</span>
        </div>
        <div className="shift-category"><span>CATEGORY</span><strong>{puzzle.category}</strong></div>
        <div className="shift-tiles" aria-label={`Scrambled letters: ${scrambled.join(' ')}`}>
          {scrambled.map((letter, index) => <div className="shift-tile" key={`${letter}-${index}`}>{letter}</div>)}
        </div>

        <div className="shift-hints">
          <div className="shift-hints-heading"><strong>HINTS</strong><span>{hintsRevealed} OF 3 REVEALED</span></div>
          {puzzle.hints.map((hint, index) => (
            <div className={`shift-hint ${index < hintsRevealed ? '' : 'locked'}`} key={hint}>
              <span>{index < hintsRevealed ? `0${index + 1}` : '—'}</span>
              <p>{index < hintsRevealed ? hint : 'A little nudge, if you need it.'}</p>
            </div>
          ))}
        </div>

        <div className="shift-guess-area">
          <div className="shift-timer-row"><span>TIME FOR THIS GUESS</span><strong className={secondsLeft <= 5 ? 'urgent' : ''}>{String(secondsLeft).padStart(2, '0')}s</strong></div>
          <div className="shift-timer-track"><span style={{ width: `${(secondsLeft / GUESS_SECONDS) * 100}%` }} /></div>
          <label htmlFor="shift-word-input">Your answer</label>
          <form className="shift-guess-row" onSubmit={(event) => { event.preventDefault(); submitGuess() }}>
            <input id="shift-word-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Type the word" autoComplete="off" autoCapitalize="characters" disabled={finished || !started} />
            <button className="shift-primary" type="submit" disabled={finished || !started}>SUBMIT</button>
          </form>
          <div className="shift-controls">
            <button className="shift-hint-button" onClick={revealHint} disabled={!started || finished || hintsRevealed >= 3}>+ REVEAL A HINT</button>
            <span>Fewer hints = more points</span>
          </div>
          <p className={`shift-feedback ${won ? 'good' : ''}`} aria-live="polite">{feedback}</p>
          {guesses.length > 0 && <div className="shift-history">{guesses.map((guess, index) => <span className={`shift-guess-chip ${guess === puzzle.word ? 'correct' : ''}`} key={`${guess}-${index}`}>{guess}</span>)}</div>}
          {finished && (
            <section className={`shift-result ${won ? 'won' : ''}`}>
              <h2>{won ? 'Nicely unscrambled.' : 'The word was…'}</h2>
              <div className="shift-answer">{puzzle.word}</div>
              <p>{won ? `Solved in ${guesses.length} guess${guesses.length === 1 ? '' : 'es'} with ${hintsRevealed} hint${hintsRevealed === 1 ? '' : 's'}.` : 'The letters were being dramatic. There is always tomorrow.'}</p>
              <div className="shift-result-actions">
                <button onClick={copyResult}>{copied ? 'COPIED!' : 'COPY RESULT'}</button>
                <button onClick={onHome}>BACK TO ARCADIA</button>
              </div>
              <GlobalDistribution game="unscramble" date={dateKey} score={score} bins={[{ label: '0 hints', min: 0, max: 0 }, { label: '1 hint', min: 1, max: 1 }, { label: '2 hints', min: 2, max: 2 }, { label: '3 hints', min: 3, max: 3 }, { label: '4 · Missed', min: 4, max: 4 }]} />
            </section>
          )}
        </div>
      </main>

      <footer className="shift-footer"><span>ARCADIA / DAILY CHALLENGE NO. {String(puzzleIndex + 1).padStart(3, '0')}</span><span>NEW PUZZLE AT 00:00 UTC</span></footer>

      {introOpen && <GameIntroModal game="UNSCRAMBLE" completed={finished} onStart={() => { if (!finished) setStarted(true); setIntroOpen(false) }} />}
      {modal && (
        <div className="shift-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null) }}>
          <section className="shift-modal" role="dialog" aria-modal="true" aria-labelledby="shift-modal-title">
            <button className="shift-outline-button shift-modal-close" onClick={() => setModal(null)}>CLOSE</button>
            <h2 id="shift-modal-title">{modal === 'how' ? 'How to play' : 'Your stats'}</h2>
            {modal === 'how' ? (
              <>
                <p>Unscramble the letters to find the daily word. Every puzzle has between 8 and 15 letters.</p>
                <ul>
                  <li>You have six guesses, with 15 seconds for each one.</li>
          <li>Guesses must be valid words in the built-in English word list. Invalid words do not use a guess.</li>
                  <li>A wrong guess or timeout unlocks the next hint.</li>
                  <li>You can reveal a hint whenever you want, but fewer hints mean more points.</li>
                  <li>Everyone gets the same daily word.</li>
                </ul>
              </>
            ) : (
              <>
                <p><strong>{stats.played}</strong> puzzles played · <strong>{stats.wins}</strong> solved · <strong>{stats.points}</strong> total points. Stats are stored on this device.</p>
                <ScoreDistribution scores={getRecordedScores('unscramble-recorded-')} bins={[{ label: '0 hints', min: 0, max: 0 }, { label: '1 hint', min: 1, max: 1 }, { label: '2 hints', min: 2, max: 2 }, { label: '3 hints', min: 3, max: 3 }, { label: '4 · Missed', min: 4, max: 4 }]} />
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
