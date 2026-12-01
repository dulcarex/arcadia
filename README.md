# Arcadia

A small, dreamy world of daily browser games, built with React, TypeScript, and Vite.

## Games

- **WHEN** (formerly RANGE, then THEN) — use historical clues to identify the year.
- **UNSCRAMBLE** (formerly SHIFT) — rearrange a scrambled word with progressive hints.
- **BRAINSTORM** — collect as many distinct ideas as possible for a daily topic in 60 seconds.
- **TRACE** — planned for a future release.

Brainstorm checks exact duplicate entries, but does not use AI to judge semantic relevance. Daily puzzles use the UTC date. Stats are stored locally in the browser and are not synced across devices.

## Design

Arcadia uses a minimal, dreamy Frutiger Aero-inspired visual language: cool pale aqua and sky-blue gradients, dark teal typography, restrained glass surfaces, a small animated mascot, and a golden-yellow brand mark. Animations respect `prefers-reduced-motion`.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

## Checks

```bash
npm run build
npm run lint
```

## Structure

```text
src/games/
  when/        # historical year deduction
  unscramble/  # anagram puzzle
  brainstorm/  # creative speed challenge
```
