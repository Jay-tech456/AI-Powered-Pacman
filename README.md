# AI Pacman

A React + TypeScript Pacman game where the ghosts use **reinforcement learning** to get smarter every time you play.

## Features

- **Classic Pacman gameplay** — eat all dots, avoid ghosts, power pellets turn ghosts vulnerable
- **Bait reshuffling** — every 15–30 seconds (random), all remaining dots teleport to new positions with a flash effect
- **Ghost Q-learning AI** — each ghost runs its own Q-learning agent, learning from your movement patterns
- **Persistent AI** — ghost Q-tables are saved in `localStorage`; they remember how you play across sessions
- **Progressive difficulty** — each level ghosts exploit their knowledge more (epsilon decreases), move faster, and have less down time

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173`

## How to Play

| Key | Action |
|-----|--------|
| `W` / `↑` | Move Up |
| `S` / `↓` | Move Down |
| `A` / `←` | Move Left |
| `D` / `→` | Move Right |
| `P` / `Esc` | Pause |
| `Enter` | Start / Continue |

## The AI System

### Q-Learning Ghosts

Each ghost (Blinky, Pinky, Inky, Clyde) maintains an independent Q-table stored in `localStorage`. The Q-learning agent:

- **State**: Relative quadrant of Pacman from ghost (NW/NE/SW/SE) + Pacman's last 2 movement directions + ghost's current direction
- **Actions**: UP, DOWN, LEFT, RIGHT
- **Reward**: +100 for catching Pacman, +1 for closing distance, -1 for increasing distance
- **State space**: 4 × 5 × 5 × 4 = 400 unique states per ghost

Learning is **paused** when ghosts are frightened or scattered, so they only learn pursuit behavior.

### Epsilon Decay (Exploration → Exploitation)

At Level 1, ghosts have epsilon=0.85 — they mostly move randomly (exploring). By Level 10, epsilon drops to 0.05 — they exploit their learned Q-table almost exclusively. The Level Clear screen shows each ghost's current exploit percentage.

### Persistent Learning

Q-tables survive game sessions via `localStorage`. A ghost that has played for an hour will noticeably converge on Pacman faster than a fresh ghost. Use the **"Reset Ghost AI"** button on the start/game-over screens to wipe all learned knowledge.

## Bait Reshuffle

Every 15–30 seconds (random interval), a white flash effect plays and all remaining dots redistribute to new random valid positions. The dot count is preserved — they just move. This prevents players from memorizing routes and forces adaptive play.

## Difficulty Scaling (per level)

| Level | Epsilon | Ghost Speed | Chase Duration | Power Pellet |
|-------|---------|-------------|----------------|--------------|
| 1     | 0.85    | 6.0 c/s     | 20s            | 8s           |
| 5     | 0.53    | 7.4 c/s     | 30s            | 5.6s         |
| 9     | 0.21    | 8.8 c/s     | 40s            | 3.2s         |
| 12+   | 0.05    | 9.85 c/s    | 47.5s          | 2.5s         |

## Architecture

```
src/
├── types/index.ts          — Shared interfaces and const objects
├── game/
│   ├── constants.ts        — All tuning values + getLevelConfig()
│   ├── maze.ts             — 28×31 maze, tile parsing, coord helpers
│   ├── entities.ts         — Entity factory functions
│   ├── physics.ts          — Grid movement, collision, BFS pathfinding
│   ├── baitManager.ts      — Dot state, reshuffle, flash effect
│   └── renderer.ts         — Canvas rendering pipeline
├── ai/
│   ├── QLearning.ts        — Q-table with localStorage persistence
│   ├── GhostAI.ts          — State encoding, action selection, rewards
│   └── PlayerTracker.ts    — Circular movement history buffer
├── hooks/
│   ├── useGameLoop.ts      — rAF loop with delta time
│   ├── useKeyboard.ts      — Input buffering
│   └── useGameState.ts     — Game state machine
└── components/
    ├── Game.tsx            — Main orchestrator + game tick
    ├── GameCanvas.tsx      — Canvas element
    ├── HUD.tsx             — Score/lives/level overlay
    └── screens/            — Start, LevelClear, GameOver screens
```

## Tech Stack

- **React 18** + **TypeScript** + **Vite**
- **HTML5 Canvas** for rendering (no external game libraries)
- **localStorage** for Q-table persistence (no backend required)
- **Press Start 2P** font for retro aesthetics
