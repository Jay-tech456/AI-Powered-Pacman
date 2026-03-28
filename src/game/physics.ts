import { Direction, TileType, type Vec2, type PixelVec2 } from '../types';
import { CELL_SIZE, COLS } from './constants';
import { getTile, isWalkableForPacman, isWalkableForGhost, getTunnelRow } from './maze';
import { directionVector } from './entities';

export function canMovePacman(pos: Vec2, dir: Direction, maze: TileType[][]): boolean {
  const dv = directionVector(dir);
  const next = applyTunnel({ x: pos.x + dv.x, y: pos.y + dv.y });
  return isWalkableForPacman(getTile(maze, next.x, next.y));
}

export function canMoveGhost(pos: Vec2, dir: Direction, maze: TileType[][]): boolean {
  const dv = directionVector(dir);
  const next = applyTunnel({ x: pos.x + dv.x, y: pos.y + dv.y });
  return isWalkableForGhost(getTile(maze, next.x, next.y));
}

export function applyTunnel(pos: Vec2): Vec2 {
  if (pos.y === getTunnelRow()) {
    if (pos.x < 0) return { x: COLS - 1, y: pos.y };
    if (pos.x >= COLS) return { x: 0, y: pos.y };
  }
  return pos;
}

/**
 * Step a mover forward by deltaMs.
 * Returns { newGridPos, newAcc, newPixelPos, justCrossed }.
 * If justCrossed is true, the entity has just entered a new grid cell.
 */
export function stepMover(
  gridPos: Vec2,
  acc: number,
  direction: Direction,
  speed: number,
  deltaMs: number,
  maze: TileType[][],
  walkableCheck: (pos: Vec2, dir: Direction, maze: TileType[][]) => boolean,
): { gridPos: Vec2; acc: number; pixelPos: PixelVec2; justCrossed: boolean } {
  if (direction === Direction.NONE) {
    return {
      gridPos,
      acc,
      pixelPos: computePixelPos(gridPos, direction, acc),
      justCrossed: false,
    };
  }

  const deltaCells = (speed * deltaMs) / 1000;
  let newAcc = acc + deltaCells;
  let newPos = { ...gridPos };
  let justCrossed = false;

  while (newAcc >= 1.0) {
    newAcc -= 1.0;
    if (walkableCheck(newPos, direction, maze)) {
      const dv = directionVector(direction);
      newPos = applyTunnel({ x: newPos.x + dv.x, y: newPos.y + dv.y });
      justCrossed = true;
    } else {
      // Hit a wall — clamp
      newAcc = 0;
      break;
    }
  }

  return {
    gridPos: newPos,
    acc: newAcc,
    pixelPos: computePixelPos(newPos, direction, newAcc),
    justCrossed,
  };
}

export function computePixelPos(gridPos: Vec2, direction: Direction, acc: number): PixelVec2 {
  const dv = directionVector(direction);
  return {
    px: gridPos.x * CELL_SIZE + CELL_SIZE / 2 + acc * CELL_SIZE * dv.x,
    py: gridPos.y * CELL_SIZE + CELL_SIZE / 2 + acc * CELL_SIZE * dv.y,
  };
}

export function posKey(pos: Vec2): string {
  return `${pos.x},${pos.y}`;
}

export function sameCell(a: Vec2, b: Vec2): boolean {
  return a.x === b.x && a.y === b.y;
}

/** BFS: shortest path direction from `from` toward `target` for ghosts */
export function bfsDirection(
  from: Vec2,
  target: Vec2,
  currentDir: Direction,
  maze: TileType[][],
  bannedReverse = true,
): Direction {
  const reverse = reverseDir(currentDir);
  const allDirs = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT];

  // BFS
  const queue: Array<{ pos: Vec2; firstDir: Direction }> = [];
  const visited = new Set<string>();
  visited.add(posKey(from));

  for (const d of allDirs) {
    if (bannedReverse && d === reverse) continue;
    if (canMoveGhost(from, d, maze)) {
      const dv = directionVector(d);
      const next = applyTunnel({ x: from.x + dv.x, y: from.y + dv.y });
      if (!visited.has(posKey(next))) {
        queue.push({ pos: next, firstDir: d });
        visited.add(posKey(next));
      }
    }
  }

  if (queue.length === 0) return currentDir;

  while (queue.length > 0) {
    const item = queue.shift()!;
    if (sameCell(item.pos, target)) return item.firstDir;

    for (const d of allDirs) {
      if (canMoveGhost(item.pos, d, maze)) {
        const dv = directionVector(d);
        const next = applyTunnel({ x: item.pos.x + dv.x, y: item.pos.y + dv.y });
        if (!visited.has(posKey(next))) {
          queue.push({ pos: next, firstDir: item.firstDir });
          visited.add(posKey(next));
        }
      }
    }
  }

  // Fallback: greedy minimum Manhattan distance
  let best: Direction = Direction.UP;
  let bestDist = Infinity;
  for (const d of allDirs) {
    if (bannedReverse && d === reverse) continue;
    if (canMoveGhost(from, d, maze)) {
      const dv = directionVector(d);
      const next = applyTunnel({ x: from.x + dv.x, y: from.y + dv.y });
      const dist = Math.abs(next.x - target.x) + Math.abs(next.y - target.y);
      if (dist < bestDist) { bestDist = dist; best = d; }
    }
  }
  return best;
}

function reverseDir(dir: Direction): Direction {
  switch (dir) {
    case Direction.UP:    return Direction.DOWN;
    case Direction.DOWN:  return Direction.UP;
    case Direction.LEFT:  return Direction.RIGHT;
    case Direction.RIGHT: return Direction.LEFT;
    default:              return Direction.NONE;
  }
}
