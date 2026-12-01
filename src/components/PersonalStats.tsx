import ScoreDistribution from './ScoreDistribution'
import { getPersonalScores } from '../lib/results'
import './personal-stats.css'

export default function PersonalStats({ onHome }: { onHome: () => void }) {
  const when = getPersonalScores('when-recorded-')
  const unscramble = getPersonalScores('unscramble-recorded-')
  const brainstorm = getPersonalScores('brainstorm-recorded-')
  return (
    <div className="personal-stats-shell">
      <header className="personal-stats-header"><a href="#home" onClick={(event) => { event.preventDefault(); onHome() }}>✳ ARCADIA</a><button onClick={onHome}>BACK TO HOME</button></header>
      <main className="personal-stats-main">
        <span className="personal-stats-eyebrow">YOUR ARCADIA HISTORY</span>
        <h1>Personal stats<span>.</span></h1>
        <p>Your score distributions across every daily game you've completed on this device.</p>
        <div className="personal-stats-grid">
          <section><h2>WHEN</h2><p>Number of clues used. Zero means the puzzle was missed.</p><ScoreDistribution scores={when} bins={[{ label: '0 · Missed', min: 0, max: 0 }, { label: '1 clue', min: 1, max: 1 }, { label: '2 clues', min: 2, max: 2 }, { label: '3 clues', min: 3, max: 3 }, { label: '4 clues', min: 4, max: 4 }, { label: '5 clues', min: 5, max: 5 }]} /></section>
          <section><h2>UNSCRAMBLE</h2><p>Hints revealed. Four means the word wasn't solved.</p><ScoreDistribution scores={unscramble} bins={[{ label: '0 hints', min: 0, max: 0 }, { label: '1 hint', min: 1, max: 1 }, { label: '2 hints', min: 2, max: 2 }, { label: '3 hints', min: 3, max: 3 }, { label: '4 · Missed', min: 4, max: 4 }]} /></section>
          <section><h2>BRAINSTORM</h2><p>Accepted ideas collected in one minute.</p><ScoreDistribution scores={brainstorm} bins={[{ label: '0–4', min: 0, max: 4 }, { label: '5–9', min: 5, max: 9 }, { label: '10–14', min: 10, max: 14 }, { label: '15–19', min: 15, max: 19 }, { label: '20+', min: 20, max: 500 }]} /></section>
        </div>
        <p className="personal-stats-note">Personal history is saved in this browser. Global daily distributions appear on each game's results screen.</p>
      </main>
    </div>
  )
}
