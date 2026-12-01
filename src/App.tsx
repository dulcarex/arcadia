import { useState } from 'react'
import When from './games/when/When'
import Unscramble from './games/unscramble/Unscramble'
import Brainstorm from './games/brainstorm/Brainstorm'
import PersonalStats from './components/PersonalStats'
import './arcade.css'

type Game = 'then' | 'unscramble' | 'shift' | 'brainstorm' | null

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <a className="arcadia-brand" href="#home" onClick={(event) => { if (onClick) { event.preventDefault(); onClick() } }} aria-label="Arcadia home">
      <span className="arcadia-sigil" aria-hidden="true">✳</span>
      <span>ARCADIA</span>
    </a>
  )
}

function App() {
  const [activeGame, setActiveGame] = useState<Game>(null)
  const [showStats, setShowStats] = useState(false)

  if (activeGame === 'then') return <When onHome={() => setActiveGame(null)} />
  if (activeGame === 'unscramble') return <Unscramble onHome={() => setActiveGame(null)} />
  if (activeGame === 'brainstorm') return <Brainstorm onHome={() => setActiveGame(null)} />
  if (showStats) return <PersonalStats onHome={() => setShowStats(false)} />

  return (
    <div className="arcadia-home" id="home">
      <header className="arcadia-header">
        <Brand />
        <div className="arcadia-header-right"><button className="arcadia-stats-link" onClick={() => setShowStats(true)}>PERSONAL STATS</button><span>THE DAILY PLAYGROUND</span><span className="arcadia-open-indicator"><i /> OPEN FOR PLAY</span></div>
      </header>

      <main className="arcadia-main">
        <section className="arcadia-hero">
          <div className="arcadia-hero-copy">
            <div className="arcadia-kicker"><span>✳</span> A SMALL WORLD OF DAILY GAMES</div>
            <h1>Take the<br /><em>scenic route.</em></h1>
            <p>Little puzzles for the spaces between everything else. Pick a path, give your brain a wander.</p>
            <a className="arcadia-scroll-cue" href="#games"><span>↓</span> EXPLORE TODAY'S GAMES</a>
          </div>
          <div className="arcadia-orbit-art" aria-label="Abstract illustration of a sun over a winding path" role="img">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
            <div className="arcadia-sun" />
            <div className="arcadia-hill hill-back" /><div className="arcadia-hill hill-front" />
            <div className="arcadia-mascot mascot-large" aria-label="Arcadia's little mascot">
              <span className="mascot-body"><i className="mascot-eye eye-left" /><i className="mascot-eye eye-right" /><i className="mascot-mouth" /></span>
              <span className="mascot-arm arm-left" /><span className="mascot-arm arm-right" />
            </div>
            <span className="orbit-star star-one">✳</span><span className="orbit-star star-two">✦</span><span className="orbit-label">A PLACE TO<br />LOSE A LITTLE TIME</span>
          </div>
          <div className="arcadia-hero-index"><span>EST. 001</span><span>GOOD THINGS TAKE A TURN</span></div>
        </section>

        <section className="arcadia-games-section" id="games">
          <div className="arcadia-section-heading"><div><span className="arcadia-kicker">YOUR NEXT LITTLE ADVENTURE</span><h2>Choose a game<span>↘</span></h2></div><p>THREE GAMES READY<br />MORE PATHS IN THE WORKS</p></div>
          <div className="arcadia-game-grid">
            <button className="arcadia-game-card range-card" onClick={() => setActiveGame('then')}>
              <div className="arcadia-card-meta"><span>01 / DAILY CHALLENGE</span><span className="arcadia-card-arrow">↗</span></div>
              <div className="arcadia-card-art range-art" aria-hidden="true"><div className="range-art-sun" /><div className="range-art-ring ring-a" /><div className="range-art-ring ring-b" /><div className="range-art-year">19<span>89</span></div><div className="range-art-stamp">A MOMENT<br />IN TIME</div></div>
              <div className="arcadia-card-bottom"><div><span className="arcadia-card-type">HISTORY / DEDUCTION</span><h3>WHEN<span>.</span></h3><p>Five clues. Find the year.</p></div><span className="arcadia-play-link">ENTER <b>↗</b></span></div>
            </button>
            <button className="arcadia-game-card shift-card" onClick={() => setActiveGame('unscramble')}>
              <div className="arcadia-card-meta"><span>02 / DAILY CHALLENGE</span><span className="arcadia-card-arrow">↗</span></div>
              <div className="arcadia-card-art shift-art" aria-hidden="true"><div className="shift-art-orbit" /><div className="shift-art-tiles"><i>S</i><i>H</i><i>F</i><i>T</i></div><span className="shift-art-note">LETTERS IN<br />THE WRONG PLACE</span><span className="shift-art-spark">✳</span></div>
              <div className="arcadia-card-bottom"><div><span className="arcadia-card-type">WORDS / PATTERN</span><h3>UNSCRAMBLE<span>.</span></h3><p>Put the letters back in place.</p></div><span className="arcadia-play-link">ENTER <b>↗</b></span></div>
            </button>
            <button className="arcadia-game-card brainstorm-card" onClick={() => setActiveGame('brainstorm')}>
              <div className="arcadia-card-meta"><span>03 / DAILY CHALLENGE</span><span className="arcadia-card-arrow">↗</span></div>
              <div className="arcadia-card-art brainstorm-art" aria-hidden="true"><div className="brainstorm-art-orb">✳</div><div className="brainstorm-art-bubble bubble-one" /><div className="brainstorm-art-bubble bubble-two" /><span>IDEAS IN BLOOM</span></div>
              <div className="arcadia-card-bottom"><div><span className="arcadia-card-type">CREATIVITY / ASSOCIATION</span><h3>BRAINSTORM<span>.</span></h3><p>One topic. A minute of ideas.</p></div><span className="arcadia-play-link">ENTER <b>↗</b></span></div>
            </button>
            <div className="arcadia-game-card coming-card">
              <div className="arcadia-card-meta"><span>05 / IN THE GARDEN</span><span>✳</span></div>
              <div className="coming-art"><div className="coming-art-arch"><span className="coming-mascot">✳</span></div><i>NEW PATH<br />GROWING</i></div>
              <div className="arcadia-card-bottom"><div><span className="arcadia-card-type">SOMETHING NEW</span><h3>TRACE<span>.</span></h3><p>A new puzzle is taking shape.</p></div><span className="arcadia-soon">SOON</span></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="arcadia-footer"><Brand /><span>MADE FOR THE IN-BETWEEN</span><span>✳ &nbsp; COME BACK TOMORROW</span></footer>
    </div>
  )
}

export default App
