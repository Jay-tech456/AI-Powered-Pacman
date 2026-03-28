import { TileType, type Vec2, type BaitManager } from '../types';
import { RESHUFFLE_MIN, RESHUFFLE_MAX, FLASH_FRAMES, SCORE_DOT, SCORE_POWER_PELLET } from './constants';
import { getValidDotPositions } from './maze';
import { posKey } from './physics';

function randomInterval(): number {
  return RESHUFFLE_MIN + Math.random() * (RESHUFFLE_MAX - RESHUFFLE_MIN);
}

function fisherYates<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function initBaits(maze: TileType[][]): BaitManager {
  const dots = new Set<string>();
  const powerPellets = new Set<string>();

  for (let y = 0; y < maze.length; y++) {
    for (let x = 0; x < maze[y].length; x++) {
      if (maze[y][x] === TileType.DOT) {
        dots.add(posKey({ x, y }));
      } else if (maze[y][x] === TileType.POWER_PELLET) {
        powerPellets.add(posKey({ x, y }));
      }
    }
  }

  const total = dots.size + powerPellets.size;

  return {
    dots,
    powerPellets,
    flashActive: false,
    flashFrame: 0,
    reshuffleTimer: 0,
    reshuffleInterval: randomInterval(),
    totalDots: total,
    dotsEaten: 0,
  };
}

export function updateBaits(
  mgr: BaitManager,
  pacmanPos: Vec2,
  deltaMs: number,
  maze: TileType[][],
): { mgr: BaitManager; scoreGained: number; powerPelletEaten: boolean } {
  let scoreGained = 0;
  let powerPelletEaten = false;
  const key = posKey(pacmanPos);

  // Check dot collection
  if (mgr.dots.has(key)) {
    mgr.dots.delete(key);
    mgr.dotsEaten++;
    scoreGained += SCORE_DOT;
  } else if (mgr.powerPellets.has(key)) {
    mgr.powerPellets.delete(key);
    mgr.dotsEaten++;
    scoreGained += SCORE_POWER_PELLET;
    powerPelletEaten = true;
  }

  // Flash animation
  if (mgr.flashActive) {
    mgr.flashFrame++;
    // At midpoint of flash, swap positions
    if (mgr.flashFrame === Math.floor(FLASH_FRAMES / 2)) {
      performReshuffle(mgr, maze);
    }
    if (mgr.flashFrame >= FLASH_FRAMES) {
      mgr.flashActive = false;
      mgr.flashFrame = 0;
    }
    return { mgr, scoreGained, powerPelletEaten };
  }

  // Reshuffle timer
  mgr.reshuffleTimer += deltaMs;
  if (mgr.reshuffleTimer >= mgr.reshuffleInterval) {
    mgr.reshuffleTimer = 0;
    mgr.reshuffleInterval = randomInterval();
    mgr.flashActive = true;
    mgr.flashFrame = 0;
  }

  return { mgr, scoreGained, powerPelletEaten };
}

function performReshuffle(mgr: BaitManager, maze: TileType[][]): void {
  const dotCount = mgr.dots.size;
  const pelletCount = mgr.powerPellets.size;
  if (dotCount + pelletCount === 0) return;

  // Get all valid positions (empty, dot, power pellet tiles — not ghost house, not wall)
  const validPositions = getValidDotPositions(maze);
  const shuffled = fisherYates(validPositions);

  mgr.dots.clear();
  mgr.powerPellets.clear();

  let i = 0;
  // Place power pellets first at extremities
  const pelletSlots = Math.min(pelletCount, shuffled.length);
  for (let p = 0; p < pelletSlots; p++) {
    mgr.powerPellets.add(posKey(shuffled[i++]));
  }
  // Then dots
  const dotSlots = Math.min(dotCount, shuffled.length - i);
  for (let d = 0; d < dotSlots; d++) {
    mgr.dots.add(posKey(shuffled[i++]));
  }
}

export function getBaitFlashAlpha(mgr: BaitManager): number {
  if (!mgr.flashActive) return 1.0;
  const t = mgr.flashFrame / FLASH_FRAMES;
  // Sine wave: 0 at start, peak at 0.5, back to 0 at end — inverted for "disappear" effect
  return 1.0 - Math.sin(t * Math.PI);
}

export function dotsRemaining(mgr: BaitManager): number {
  return mgr.dots.size + mgr.powerPellets.size;
}
