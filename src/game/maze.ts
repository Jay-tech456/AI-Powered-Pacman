import { TileType, type Vec2, type GhostId } from '../types';
import { COLS, ROWS } from './constants';

// Each row MUST be exactly 28 chars.
// # = WALL, . = DOT, o = POWER_PELLET, ' ' = EMPTY, T = TUNNEL, H = GHOST_HOUSE
const MAZE_TEMPLATE = [
  /* 00 */ '############################',
  /* 01 */ '#............##............#',
  /* 02 */ '#.####.#####.##.#####.####.#',
  /* 03 */ '#o####.#####.##.#####.####o#',
  /* 04 */ '#.####.#####.##.#####.####.#',
  /* 05 */ '#..........................#',
  /* 06 */ '#.####.##.########.##.####.#',
  /* 07 */ '#.####.##.########.##.####.#',
  /* 08 */ '#......##....##....##......#',
  /* 09 */ '######.##### ## #####.######',
  /* 10 */ '     #.##### ## #####.#     ',
  /* 11 */ '     #.##          ##.#     ',
  /* 12 */ '     #.## ###HH### ##.#     ',
  /* 13 */ '######.## #HHHHHH# ##.######',
  /* 14 */ 'T         #HHHHHH#         T',
  /* 15 */ '######.## ######## ##.######',
  /* 16 */ '     #.## ######## ##.#     ',
  /* 17 */ '     #.##          ##.#     ',
  /* 18 */ '     #.## ######## ##.#     ',
  /* 19 */ '######.## ######## ##.######',
  /* 20 */ '#............##............#',
  /* 21 */ '#.####.#####.##.#####.####.#',
  /* 22 */ '#o..##................##..o#',
  /* 23 */ '###.##..##...##...##..##.###',
  /* 24 */ '#......##....##....##......#',
  /* 25 */ '#.##########.##.##########.#',
  /* 26 */ '#..........................#',
  /* 27 */ '#.####.#####.##.#####.####.#',
  /* 28 */ '###.##.#####.##.#####.##.###',
  /* 29 */ '#....##......##......##....#',
  /* 30 */ '############################',
];

// Verify lengths at init (dev only)
if (import.meta.env.DEV) {
  MAZE_TEMPLATE.forEach((row, i) => {
    if (row.length !== COLS) {
      console.warn(`Maze row ${i} has length ${row.length}, expected ${COLS}: "${row}"`);
    }
  });
}

export function parseMaze(): TileType[][] {
  const grid: TileType[][] = [];
  for (let row = 0; row < ROWS; row++) {
    const line = (MAZE_TEMPLATE[row] ?? '').padEnd(COLS, '#');
    const rowArr: TileType[] = [];
    for (let col = 0; col < COLS; col++) {
      const ch = line[col];
      switch (ch) {
        case '#': rowArr.push(TileType.WALL); break;
        case '.': rowArr.push(TileType.DOT); break;
        case 'o': rowArr.push(TileType.POWER_PELLET); break;
        case 'H': rowArr.push(TileType.GHOST_HOUSE); break;
        case 'T': rowArr.push(TileType.TUNNEL); break;
        default:  rowArr.push(TileType.EMPTY); break;
      }
    }
    grid.push(rowArr);
  }
  return grid;
}

export function getTile(maze: TileType[][], x: number, y: number): TileType {
  if (y < 0 || y >= ROWS) return TileType.WALL;
  const wx = ((x % COLS) + COLS) % COLS;
  return maze[y][wx];
}

export function isWalkableForPacman(tile: TileType): boolean {
  return tile !== TileType.WALL && tile !== TileType.GHOST_HOUSE;
}

export function isWalkableForGhost(tile: TileType): boolean {
  return tile !== TileType.WALL;
}

export function getValidDotPositions(maze: TileType[][]): Vec2[] {
  const positions: Vec2[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const t = maze[y][x];
      if (t === TileType.DOT || t === TileType.POWER_PELLET || t === TileType.EMPTY) {
        positions.push({ x, y });
      }
    }
  }
  return positions;
}

// Pacman starts at row 26 (the open bottom corridor), col 14 — guaranteed walkable
export function getPacmanStart(): Vec2 {
  return { x: 14, y: 26 };
}

export function getGhostHouseCenter(): Vec2 {
  return { x: 14, y: 14 };
}

export function getGhostStarts(): Record<GhostId, Vec2> {
  return {
    blinky: { x: 14, y: 11 }, // outside/above the ghost house
    pinky:  { x: 12, y: 14 }, // inside ghost house
    inky:   { x: 14, y: 14 }, // inside ghost house
    clyde:  { x: 16, y: 14 }, // inside ghost house
  };
}

export function getTunnelRow(): number {
  return 14;
}
