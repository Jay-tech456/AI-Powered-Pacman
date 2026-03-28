import {
  Direction, GhostMode,
  type PacmanState, type GhostState, type GhostId, type LevelConfig, type Vec2, type PixelVec2,
} from '../types';
import { CELL_SIZE, GHOST_EXIT_DELAYS } from './constants';
import { getPacmanStart, getGhostStarts } from './maze';

export function gridToPixel(pos: Vec2): PixelVec2 {
  return {
    px: pos.x * CELL_SIZE + CELL_SIZE / 2,
    py: pos.y * CELL_SIZE + CELL_SIZE / 2,
  };
}

export function pixelToGrid(pos: PixelVec2): Vec2 {
  return {
    x: Math.round((pos.px - CELL_SIZE / 2) / CELL_SIZE),
    y: Math.round((pos.py - CELL_SIZE / 2) / CELL_SIZE),
  };
}

export function createPacman(_level: LevelConfig): PacmanState {
  const start = getPacmanStart();
  return {
    gridPos: { ...start },
    pixelPos: gridToPixel(start),
    direction: Direction.NONE,
    nextDirection: Direction.NONE,
    moverAcc: 0,
    mouthAngle: 0.25,
    mouthDir: 1,
    lives: 3,
    score: 0,
    isAlive: true,
    deathAnimTimer: 0,
    prevGridPos: { ...start },
    justCrossedCell: false,
  };
}

export function createGhost(id: GhostId, level: LevelConfig): GhostState {
  const starts = getGhostStarts();
  const pos = { ...starts[id] };
  return {
    id,
    gridPos: { ...pos },
    pixelPos: gridToPixel(pos),
    direction: id === 'blinky' ? Direction.LEFT : Direction.UP,
    mode: id === 'blinky' ? GhostMode.SCATTER : GhostMode.SCATTER,
    modeTimer: level.scatterDuration,
    frightTimer: 0,
    exitTimer: GHOST_EXIT_DELAYS[id],
    speed: level.ghostSpeed,
    moverAcc: 0,
    prevGridPos: { ...pos },
    justCrossedCell: false,
    prevQLState: null,
    prevQAction: null,
  };
}

export function directionVector(dir: Direction): Vec2 {
  switch (dir) {
    case Direction.UP:    return { x: 0,  y: -1 };
    case Direction.DOWN:  return { x: 0,  y:  1 };
    case Direction.LEFT:  return { x: -1, y:  0 };
    case Direction.RIGHT: return { x: 1,  y:  0 };
    default:              return { x: 0,  y:  0 };
  }
}

export function reverseDirection(dir: Direction): Direction {
  switch (dir) {
    case Direction.UP:    return Direction.DOWN;
    case Direction.DOWN:  return Direction.UP;
    case Direction.LEFT:  return Direction.RIGHT;
    case Direction.RIGHT: return Direction.LEFT;
    default:              return Direction.NONE;
  }
}

export function manhattanDist(a: Vec2, b: Vec2): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function chebyshevDist(a: Vec2, b: Vec2): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}
