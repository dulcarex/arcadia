import './game-intro-modal.css'

type Props = { game: 'WHEN' | 'UNSCRAMBLE' | 'BRAINSTORM'; onStart: () => void; completed?: boolean }

const content = {
  WHEN: { subtitle: 'Five clues. One year. How close can you get?', steps: ['Read the first historical clue.', 'Enter the year you think the event happened.', 'Each valid guess reveals another clue. You have five guesses.'], demo: ['A FAMOUS VOYAGE BEGINS', 'A NEW INVENTION APPEARS', 'A HISTORIC TREATY IS SIGNED'], note: 'Clues are written to point toward the year without stating it directly.' },
  UNSCRAMBLE: { subtitle: 'Rearrange the letters before the clock runs out.', steps: ['Study the scrambled letters and category.', 'Enter a valid word using every letter exactly once.', 'You get six guesses and 15 seconds per guess. Wrong guesses and timeouts reveal hints.'], demo: ['R A E H T', '→', 'HEART'], note: 'The built-in dictionary checks guesses instantly. Invalid words do not use an attempt.' },
  BRAINSTORM: { subtitle: 'One topic. Sixty seconds. Collect as many fitting ideas as you can.', steps: ['Read today’s topic and examples.', 'Submit ideas one at a time before the timer ends.', 'Only unique ideas in the curated accepted list score.'], demo: ['THINGS THAT FLOAT', 'BOAT  ·  RAFT  ·  BUOY'], note: 'Leaving before the timer ends does not submit a score.' },
}

export default function GameIntroModal({ game, onStart, completed = false }: Props) {
  const item = content[game]
  return <div className="game-intro-backdrop"><section className="game-intro" role="dialog" aria-modal="true" aria-labelledby="game-intro-title">
    <div className="game-intro-kicker">ARCADIA / DAILY GAME</div><h2 id="game-intro-title">How to play <span>{game}.</span></h2><p className="game-intro-subtitle">{item.subtitle}</p>
    <div className="game-intro-demo"><div className="game-intro-demo-label">QUICK LOOK</div><div className="game-intro-demo-visual">{item.demo.map((line, i) => <div key={line} className={`game-intro-demo-line line-${i}`}>{line}</div>)}</div></div>
    <ol>{item.steps.map((step) => <li key={step}>{step}</li>)}</ol><p className="game-intro-note">{item.note}</p>
    <button className="game-intro-start" onClick={onStart}>{completed ? 'VIEW TODAY’S RESULT' : 'LET’S PLAY'} <span>↗</span></button>
  </section></div>
}
