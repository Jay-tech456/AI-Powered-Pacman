// ---- Tile types ----
export const TileType = {
  WALL:         0,
  DOT:          1,
  POWER_PELLET: 2,
  EMPTY:        3,
  TUNNEL:       4,
  GHOST_HOUSE:  5,
} as const;
export type TileType = typeof TileType[keyof typeof TileType];

// ---- Directions ----
export const Direction = {
  UP:    'UP',
  DOWN:  'DOWN',
  LEFT:  'LEFT',
  RIGHT: 'RIGHT',
  NONE:  'NONE',
} as const;
export type Direction = typeof Direction[keyof typeof Direction];

// ---- Ghost AI modes ----
export const GhostMode = {
  SCATTER:    'SCATTER',
  CHASE:      'CHASE',
  FRIGHTENED: 'FRIGHTENED',
  EATEN:      'EATEN',
} as const;
export type GhostMode = typeof GhostMode[keyof typeof GhostMode];

// ---- Top-level game phases ----
export const GamePhase = {
  MENU:        'MENU',
  PLAYING:     'PLAYING',
  PAUSED:      'PAUSED',
  DEAD:        'DEAD',
  LEVEL_CLEAR: 'LEVEL_CLEAR',
  GAME_OVER:   'GAME_OVER',
} as const;
export type GamePhase = typeof GamePhase[keyof typeof GamePhase];

// ---- Positions ----
export interface Vec2 {
  x: number;
  y: number;
}

export interface PixelVec2 {
  px: number;
  py: number;
}

// ---- Pacman ----
export interface PacmanState {
  gridPos: Vec2;
  pixelPos: PixelVec2;
  direction: Direction;
  nextDirection: Direction;
  moverAcc: number;
  mouthAngle: number;
  mouthDir: 1 | -1;
  lives: number;
  score: number;
  isAlive: boolean;
  deathAnimTimer: number;
  prevGridPos: Vec2;
  justCrossedCell: boolean;
}

// ---- Ghost ----
export type GhostId = 'blinky' | 'pinky' | 'inky' | 'clyde';

export interface GhostState {
  id: GhostId;
  gridPos: Vec2;
  pixelPos: PixelVec2;
  direction: Direction;
  mode: GhostMode;
  modeTimer: number;
  frightTimer: number;
  exitTimer: number;
  speed: number;
  moverAcc: number;
  prevGridPos: Vec2;
  justCrossedCell: boolean;
  prevQLState: QState | null;
  prevQAction: QAction | null;
}

// ---- Bait ----
export interface BaitManager {
  dots: Set<string>;
  powerPellets: Set<string>;
  flashActive: boolean;
  flashFrame: number;
  reshuffleTimer: number;
  reshuffleInterval: number;
  totalDots: number;
  dotsEaten: number;
}

// ---- Q-learning ----
export type QAction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface QState {
  quadrant: 'NW' | 'NE' | 'SW' | 'SE';
  lastMove1: Direction;
  lastMove2: Direction;
  ghostDir: Direction;
}

export type QTable = Record<string, Record<string, number>>;

export interface QLearningConfig {
  alpha: number;
  gamma: number;
  epsilon: number;
  epsilonMin: number;
}

// ---- Level config ----
export interface LevelConfig {
  level: number;
  ghostSpeed: number;
  ghostSpeedFrightened: number;
  pacmanSpeed: number;
  epsilon: number;
  scatterDuration: number;
  chaseDuration: number;
  powerPelletDuration: number;
  reshuffleMin: number;
  reshuffleMax: number;
}
