import { useEffect, useMemo, useState } from 'react'
import './when.css'

type Clue = [category: string, text: string]
type Puzzle = { year: number; clues: Clue[] }
type Guess = { year: number }
type Stats = { played: number; wins: number; points: number }

const PUZZLES: Puzzle[] = [
  { year: 1969, clues: [
    ['SPACE', 'Apollo 11 landed the first humans on the Moon.'],
    ['MUSIC', 'The Woodstock music festival took place in New York.'],
    ['TECHNOLOGY', 'The first message was sent over ARPANET, the network that helped lead to the internet.'],
    ['CULTURE', 'The television program Sesame Street premiered.'],
    ['AVIATION', 'The prototype Concorde made its first flight.'],
  ]},
  { year: 1989, clues: [
    ['EUROPE', 'The Berlin Wall opened, marking a turning point in the Cold War.'],
    ['TECHNOLOGY', 'Tim Berners-Lee proposed the World Wide Web at CERN.'],
    ['ASIA', "Pro-democracy protests took place in Beijing's Tiananmen Square."],
    ['ENVIRONMENT', 'The Exxon Valdez oil tanker ran aground in Alaska.'],
    ['GAMES', 'Nintendo released the Game Boy in Japan.'],
  ]},
  { year: 1991, clues: [
    ['POLITICS', 'The Soviet Union dissolved.'],
    ['TECHNOLOGY', 'The Linux kernel was first released.'],
    ['MUSIC', 'Nirvana released the album Nevermind.'],
    ['SPACE', 'The World Wide Web became publicly available beyond CERN.'],
    ['HISTORY', 'The Gulf War began after Iraq invaded Kuwait the previous year.'],
  ]},
  { year: 2001, clues: [
    ['TECHNOLOGY', 'Wikipedia launched as a free online encyclopedia.'],
    ['WORLD EVENTS', 'The September 11 attacks took place in the United States.'],
    ['TECHNOLOGY', 'Apple introduced the first iPod.'],
    ['ENTERTAINMENT', 'The first Harry Potter film premiered.'],
    ['SPACE', 'Dennis Tito became the first space tourist.'],
  ]},
  { year: 2008, clues: [
    ['SCIENCE', 'The Large Hadron Collider circulated its first beam of protons.'],
    ['TECHNOLOGY', 'The first Android smartphone, the HTC Dream, went on sale.'],
    ['FINANCE', 'The global financial crisis intensified after the collapse of Lehman Brothers.'],
    ['SPORT', 'The Summer Olympics were held in Beijing.'],
    ['CRYPTOCURRENCY', 'A person or group using the name Satoshi Nakamoto published the Bitcoin white paper.'],
  ]},
  { year: 2012, clues: [
    ['SPACE', "NASA's Curiosity rover landed on Mars."],
    ['SCIENCE', 'Scientists at CERN announced the discovery of a particle consistent with the Higgs boson.'],
    ['SPORT', 'The Summer Olympics were held in London.'],
    ['MUSIC', "PSY's Gangnam Style became a global viral hit."],
    ['WORLD EVENTS', 'Hurricane Sandy caused widespread damage in the Caribbean and the United States.'],
  ]},
  { year: 2016, clues: [
    ['SCIENCE', 'Scientists announced the first direct detection of gravitational waves.'],
    ['EUROPE', 'The United Kingdom voted to leave the European Union.'],
    ['GAMES', 'Pokémon GO was released.'],
    ['SPORT', 'The Summer Olympics were held in Rio de Janeiro.'],
    ['ENVIRONMENT', 'The Paris Agreement entered into force.'],
  ]},
  { year: 2020, clues: [
    ['HEALTH', 'The World Health Organization characterized COVID-19 as a pandemic.'],
    ['GAMES', 'Animal Crossing: New Horizons was released.'],
    ['SPACE', 'SpaceX and NASA launched astronauts to the International Space Station from U.S. soil for the first time since 2011.'],
    ['WORLD EVENTS', "A massive explosion devastated Beirut's port area."],
    ['SCIENCE', 'The first COVID-19 vaccines received emergency authorization or approval in several countries.'],
  ]},
  { year: 1963, clues: [
    ['UNITED STATES', 'President John F. Kennedy was assassinated in Dallas.'],
    ['CIVIL RIGHTS', "Martin Luther King Jr. delivered his 'I Have a Dream' speech."],
    ['SPACE', 'Valentina Tereshkova became the first woman in space.'],
    ['TECHNOLOGY', 'The first push-button telephone with touch-tone dialing was introduced by Bell System.'],
    ['CULTURE', 'The Beatles released their debut studio album, Please Please Me, in the UK.'],
  ]},
  { year: 1977, clues: [
    ['FILM', 'The original Star Wars film premiered.'],
    ['TECHNOLOGY', 'Apple introduced the Apple II personal computer.'],
    ['SPACE', 'Voyager 1 launched on its journey to the outer planets.'],
    ['MUSIC', 'Elvis Presley died in Memphis.'],
    ['SPACE', 'The space shuttle Enterprise made its first free flight during an atmospheric test program.'],
  ]},
  { year: 1997, clues: [
    ['LITERATURE', 'The first Harry Potter book was published in the United Kingdom.'],
    ['SPACE', "NASA's Mars Pathfinder spacecraft landed on Mars."],
    ['POLITICS', 'Hong Kong was handed over from British to Chinese sovereignty.'],
    ['FILM', "James Cameron's Titanic was released."],
    ['SCIENCE', 'Scientists announced the birth of Dolly the sheep, the first mammal cloned from an adult somatic cell.'],
  ]},
  { year: 2004, clues: [
    ['TECHNOLOGY', 'Facebook launched at Harvard University.'],
    ['SPACE', 'The Spirit and Opportunity rovers landed on Mars.'],
    ['WORLD EVENTS', 'A powerful Indian Ocean earthquake triggered a devastating tsunami.'],
    ['SPORT', 'The Summer Olympics were held in Awhens.'],
    ['TECHNOLOGY', 'Google went public in an initial public offering.'],
  ]},
  { year: 2010, clues: [
    ['TECHNOLOGY', 'Instagram launched.'],
    ['TECHNOLOGY', 'Apple released the first iPad.'],
    ['WORLD EVENTS', 'Thirty-three Chilean miners were rescued after being trapped underground for 69 days.'],
    ['SPORT', 'The FIFA World Cup was held in South Africa.'],
    ['ENVIRONMENT', 'The Deepwater Horizon oil rig exploded in the Gulf of Mexico.'],
  ]},
  { year: 2014, clues: [
    ['SPACE', 'The Philae lander made the first landing on a comet.'],
    ['INTERNET', 'The Ice Bucket Challenge spread widely across social media.'],
    ['WORLD EVENTS', 'Malaysia Airlines Flight MH370 disappeared during a flight from Kuala Lumpur to Beijing.'],
    ['SPORT', 'The FIFA World Cup was held in Brazil.'],
    ['ENTERTAINMENT', 'The first Guardians of the Galaxy film was released.'],
  ]},
  { year: 2019, clues: [
    ['SCIENCE', 'The first image of a black hole was released.'],
    ['EUROPE', 'A fire severely damaged Notre-Dame Cathedral in Paris.'],
    ['FILM', 'Avengers: Endgame was released.'],
    ['SPACE', "The first image of a black hole's shadow was captured by the Event Horizon Telescope collaboration."],
    ['TECHNOLOGY', 'The first commercial 5G networks launched in several countries.'],
  ]},
  { year: 2022, clues: [
    ['SPACE', 'NASA released the first full-color images from the James Webb Space Telescope.'],
    ['TECHNOLOGY', 'ChatGPT was publicly released as a research preview.'],
    ['EUROPE', 'Russia launched a full-scale invasion of Ukraine.'],
    ['WORLD EVENTS', 'Queen Elizabeth II died after 70 years on the throne.'],
    ['SPORT', 'The FIFA World Cup was held in Qatar.'],
  ]},
]

const MAX_GUESSES = 5
const SCORE_BY_CLUES = [100, 80, 60, 40, 20]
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

function readStats(): Stats {
  try {
    const raw = localStorage.getItem('range-stats')
    return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) as Partial<Stats> } : DEFAULT_STATS
  } catch {
    return DEFAULT_STATS
  }
}

export default function Range({ onHome }: { onHome: () => void }) {
  const dateKey = useMemo(getUtcDateKey, [])
  const puzzleIndex = useMemo(
    () => hashString(`arcade-range-v1-${dateKey}`) % PUZZLES.length,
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

  useEffect(() => {
    setStats(readStats())
  }, [])

  useEffect(() => {
    if (!finished) return

    const recordedKey = `range-recorded-${dateKey}`
    if (localStorage.getItem(recordedKey)) return

    const previous = readStats()
    const next: Stats = {
      played: previous.played + 1,
      wins: previous.wins + (won ? 1 : 0),
      points: previous.points + (won ? SCORE_BY_CLUES[scoreClues - 1] : 0),
    }
    localStorage.setItem('range-stats', JSON.stringify(next))
    localStorage.setItem(recordedKey, JSON.stringify({
      won,
      guesses: guesses.length,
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
    if (finished) return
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
          <button className="range-outline-button" onClick={() => setModal('how')}>HOW TO PLAY</button>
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
              disabled={finished}
            />
            <button className="range-primary" type="submit" disabled={finished}>GUESS</button>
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
            </section>
          )}
        </div>
      </main>

      <footer className="range-footer">
        <span>ARCADIA / DAILY CHALLENGE NO. {String(puzzleIndex + 1).padStart(3, '0')}</span>
        <span>NEW PUZZLE AT 00:00 UTC</span>
      </footer>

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
              <p><strong>{stats.played}</strong> puzzles played · <strong>{stats.wins}</strong> solved · <strong>{stats.points}</strong> total points. Stats are stored on this device.</p>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
