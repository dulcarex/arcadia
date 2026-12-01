import { useEffect, useMemo, useState } from 'react'
import './unscramble.css'

type Puzzle = {
  word: string
  category: string
  hints: [string, string, string]
}
type Stats = { played: number; wins: number; points: number }

const PUZZLES: Puzzle[] = [
  { word: 'ASTRONOMY', category: 'SCIENCE', hints: ['It studies objects and events beyond Earth.', 'Telescopes are among its most important tools.', 'Its subjects include planets, stars, and galaxies.'] },
  { word: 'WATERFALL', category: 'NATURE', hints: ['It is a feature of a river or stream.', 'Water drops over a steep edge or cliff.', 'Niagara is a famous example.'] },
  { word: 'GREENHOUSE', category: 'PLACES', hints: ['It is designed to create a controlled environment.', 'It is often made with glass or transparent panels.', 'Plants grow inside it, protected from outside weather.'] },
  { word: 'MICROSCOPE', category: 'SCIENCE', hints: ['It makes very small things easier to examine.', 'It is common in laboratories and classrooms.', 'It uses lenses to magnify a specimen.'] },
  { word: 'CONSTELLATION', category: 'SPACE', hints: ['It is a named pattern or region in the night sky.', 'Many are associated with stories and mythology.', 'Orion and Cassiopeia are examples.'] },
  { word: 'ARCHIPELAGO', category: 'GEOGRAPHY', hints: ['It describes a collection of nearby landforms.', 'It is often found in the ocean.', 'Indonesia and the Philippines are examples.'] },
  { word: 'PHOTOGRAPHY', category: 'ARTS', hints: ['It captures images using light.', 'It can be documentary, artistic, or scientific.', 'Cameras and lenses are its basic tools.'] },
  { word: 'BACTERIA', category: 'BIOLOGY', hints: ['They are microscopic living organisms.', 'Some are helpful, while others can cause disease.', 'They are single-celled prokaryotes.'] },
  { word: 'METAMORPHOSIS', category: 'BIOLOGY', hints: ['It describes a major change in form during development.', 'It happens in the life cycles of some animals.', 'A caterpillar becoming a butterfly is an example.'] },
  { word: 'EARTHQUAKE', category: 'GEOLOGY', hints: ['It can happen suddenly and without warning.', 'It is caused by movement within the Earth.', 'It releases energy as seismic waves.'] },
  { word: 'CHOCOLATE', category: 'FOOD', hints: ['It is made from a tropical plant.', 'It can be dark, milk, or white.', 'Its main ingredient comes from cacao beans.'] },
  { word: 'ORCHESTRA', category: 'MUSIC', hints: ['It is a large group of musicians.', 'It is usually led by a conductor.', 'Its sections include strings, woodwinds, brass, and percussion.'] },
  { word: 'VEGETARIAN', category: 'FOOD', hints: ['It describes a way of eating.', 'It excludes meat and fish.', 'It can still include dairy products and eggs.'] },
  { word: 'COMPASSION', category: 'IDEAS', hints: ['It is an emotional response to another person’s difficulty.', 'It can motivate people to help others.', 'It combines concern with a desire to relieve suffering.'] },
  { word: 'CARTOGRAPHY', category: 'GEOGRAPHY', hints: ['It turns information about places into a visual form.', 'It has changed significantly with digital technology.', 'It is the science and practice of making maps.'] },
  { word: 'DINOSAUR', category: 'NATURE', hints: ['It refers to a group of ancient animals.', 'They lived during the Mesozoic Era.', 'Triceratops and Stegosaurus are examples.'] },
  { word: 'LIBRARIAN', category: 'PEOPLE', hints: ['This person helps organize and access information.', 'They may work in schools, universities, or public spaces.', 'They are a trained professional who manages a library.'] },
  { word: 'TELESCOPIC', category: 'SCIENCE', hints: ['It describes something designed to extend or magnify.', 'Some devices with this property use nested sections.', 'A telescope is the obvious example of the related word.'] },
  { word: 'HIBERNATION', category: 'NATURE', hints: ['It is a seasonal survival strategy.', 'It helps some animals conserve energy.', 'Bears are commonly associated with it.'] },
  { word: 'ARCHITECTURE', category: 'DESIGN', hints: ['It shapes the spaces people use.', 'It combines function, structure, and aesthetics.', 'It is the art and practice of designing buildings.'] },
  { word: 'POLLINATION', category: 'BIOLOGY', hints: ['It is essential to the reproduction of many plants.', 'Wind and animals can help carry out the process.', 'It transfers pollen between flower parts.'] },
  { word: 'THUNDERSTORM', category: 'WEATHER', hints: ['It can bring heavy rain and strong winds.', 'It forms when warm, moist air rises.', 'Lightning and thunder are its defining features.'] },
  { word: 'ELECTRICITY', category: 'SCIENCE', hints: ['It powers much of modern life.', 'It involves the movement or presence of electric charge.', 'Circuits, batteries, and generators are related to it.'] },
  { word: 'LABYRINTH', category: 'PLACES', hints: ['It is designed to be difficult to navigate.', 'It may have many winding passages.', 'It is another word for a maze.'] },
  { word: 'TRANSLATION', category: 'LANGUAGE', hints: ['It helps people communicate across languages.', 'It can apply to writing, speech, or genetic information.', 'It converts meaning from one language into another.'] },
  { word: 'MEDITATION', category: 'PRACTICE', hints: ['It is often used to train attention.', 'It may involve focusing on breathing.', 'It is a practice of focused awareness or reflection.'] },
  { word: 'SUBMARINE', category: 'TRANSPORT', hints: ['It is designed to operate underwater.', 'It can be used for research or military purposes.', 'It is a vessel that travels beneath the surface of the sea.'] },
  { word: 'BIODIVERSITY', category: 'ENVIRONMENT', hints: ['It describes variety within the natural world.', 'It can be measured at genetic, species, and ecosystem levels.', 'It is the variety of life in a particular place or on Earth.'] },
  { word: 'PALEONTOLOGY', category: 'SCIENCE', hints: ['It investigates life from the distant past.', 'It relies on evidence preserved in rock.', 'It is the study of fossils and ancient life.'] },
  { word: 'ASTEROID', category: 'SPACE', hints: ['It is a small rocky body in space.', 'Many orbit the Sun between Mars and Jupiter.', 'It is smaller than a planet and is not a comet.'] },
]

const MAX_GUESSES = 6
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
    const raw = localStorage.getItem('shift-stats')
    return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) as Partial<Stats> } : DEFAULT_STATS
  } catch {
    return DEFAULT_STATS
  }
}

export default function Shift({ onHome }: { onHome: () => void }) {
  const dateKey = useMemo(getUtcDateKey, [])
  const puzzleIndex = useMemo(() => hashString(`arcade-shift-v1-${dateKey}`) % PUZZLES.length, [dateKey])
  const puzzle = PUZZLES[puzzleIndex]
  const scrambled = useMemo(() => scrambleWord(puzzle.word, hashString(dateKey)), [puzzle.word, dateKey])
  const [input, setInput] = useState('')
  const [guesses, setGuesses] = useState<string[]>([])
  const [hintsRevealed, setHintsRevealed] = useState(0)
  const [finished, setFinished] = useState(false)
  const [won, setWon] = useState(false)
  const [feedback, setFeedback] = useState('Unscramble the letters. Your first hint unlocks after a wrong guess.')
  const [stats, setStats] = useState<Stats>(DEFAULT_STATS)
  const [copied, setCopied] = useState(false)
  const [modal, setModal] = useState<'how' | 'stats' | null>(null)

  useEffect(() => setStats(readStats()), [])

  useEffect(() => {
    if (!finished) return
    const recordedKey = `shift-recorded-${dateKey}`
    if (localStorage.getItem(recordedKey)) return
    const previous = readStats()
    const points = won ? Math.max(20, 100 - hintsRevealed * 20 - Math.max(0, guesses.length - 1) * 5) : 0
    const next = { played: previous.played + 1, wins: previous.wins + (won ? 1 : 0), points: previous.points + points }
    localStorage.setItem('shift-stats', JSON.stringify(next))
    localStorage.setItem(recordedKey, JSON.stringify({ won, guesses: guesses.length, hintsRevealed, word: puzzle.word }))
    setStats(next)
  }, [finished, dateKey, won, hintsRevealed, guesses.length, puzzle.word])

  const challengeDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${dateKey}T12:00:00Z`))
  const score = Math.max(20, 100 - hintsRevealed * 20 - Math.max(0, guesses.length - 1) * 5)

  function revealHint() {
    if (finished || hintsRevealed >= puzzle.hints.length) return
    setHintsRevealed((current) => current + 1)
    setFeedback('Hint revealed. The letters are still the same. You got this.')
  }

  function submitGuess() {
    if (finished) return
    const guess = input.trim().toUpperCase().replace(/[^A-Z]/g, '')
    if (!guess) {
      setFeedback('Type a word before submitting.')
      return
    }
    if (guesses.includes(guess)) {
      setFeedback('You already tried that word. New letters, new thoughts.')
      return
    }
    const nextGuesses = [...guesses, guess]
    setGuesses(nextGuesses)
    setInput('')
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
          <button className="shift-outline-button" onClick={() => setModal('how')}>HOW TO PLAY</button>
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
          <label htmlFor="shift-word-input">Your answer</label>
          <form className="shift-guess-row" onSubmit={(event) => { event.preventDefault(); submitGuess() }}>
            <input id="shift-word-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Type the word" autoComplete="off" autoCapitalize="characters" disabled={finished} />
            <button className="shift-primary" type="submit" disabled={finished}>SUBMIT</button>
          </form>
          <div className="shift-controls">
            <button className="shift-hint-button" onClick={revealHint} disabled={finished || hintsRevealed >= 3}>+ REVEAL A HINT</button>
            <span>Fewer hints = more points</span>
          </div>
          <p className={`shift-feedback ${won ? 'good' : ''}`} aria-live="polite">{feedback}</p>
          {guesses.length > 0 && <div className="shift-history">{guesses.map((guess, index) => <span className={`shift-guess-chip ${guess === puzzle.word ? 'correct' : ''}`} key={`${guess}-${index}`}>{guess}</span>)}</div>}
          {finished && (
            <section className={`shift-result ${won ? 'won' : ''}`}>
              <h2>{won ? 'Nicely unscrambled.' : 'The word was…'}</h2>
              <div className="shift-answer">{puzzle.word}</div>
              <p>{won ? `Solved in ${guesses.length} guess${guesses.length === 1 ? '' : 'es'}. You earned ${score} points.` : 'The letters were being dramatic. There is always tomorrow.'}</p>
              <div className="shift-result-actions">
                <button onClick={copyResult}>{copied ? 'COPIED!' : 'COPY RESULT'}</button>
                <button onClick={onHome}>BACK TO ARCADIA</button>
              </div>
            </section>
          )}
        </div>
      </main>

      <footer className="shift-footer"><span>ARCADIA / DAILY CHALLENGE NO. {String(puzzleIndex + 1).padStart(3, '0')}</span><span>NEW PUZZLE AT 00:00 UTC</span></footer>

      {modal && (
        <div className="shift-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null) }}>
          <section className="shift-modal" role="dialog" aria-modal="true" aria-labelledby="shift-modal-title">
            <button className="shift-outline-button shift-modal-close" onClick={() => setModal(null)}>CLOSE</button>
            <h2 id="shift-modal-title">{modal === 'how' ? 'How to play' : 'Your stats'}</h2>
            {modal === 'how' ? (
              <>
                <p>Unscramble the letters to find the daily word. Every puzzle has between 8 and 15 letters.</p>
                <ul>
                  <li>You have six guesses.</li>
                  <li>A wrong guess unlocks the next hint.</li>
                  <li>You can reveal a hint whenever you want, but fewer hints mean more points.</li>
                  <li>Everyone gets the same daily word.</li>
                </ul>
              </>
            ) : (
              <p><strong>{stats.played}</strong> puzzles played · <strong>{stats.wins}</strong> solved · <strong>{stats.points}</strong> total points. Stats are stored on this device.</p>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
