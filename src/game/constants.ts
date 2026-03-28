import type { LevelConfig } from '../types';

export const CELL_SIZE     = 16;
export const COLS          = 28;
export const ROWS          = 31;
export const CANVAS_WIDTH  = COLS * CELL_SIZE;      // 448
export const CANVAS_HEIGHT = ROWS * CELL_SIZE + 64; // 560 (+ HUD band)
export const HUD_HEIGHT    = 64;

// Base speeds (cells per second)
export const PACMAN_BASE_SPEED       = 7.5;
export const GHOST_BASE_SPEED        = 6.0;
export const GHOST_FRIGHT_SPEED      = 3.5;
export const GHOST_EATEN_SPEED       = 14.0;
export const SPEED_INCREMENT         = 0.35;
export const MAX_SPEED_LEVEL         = 12;

// Timing (ms)
export const SCATTER_DURATION        = 7_000;
export const CHASE_DURATION          = 20_000;
export const POWER_PELLET_DURATION   = 8_000;
export const DEATH_ANIM_DURATION     = 1_500;
export const LEVEL_CLEAR_HOLD        = 2_500;

// Bait reshuffle
export const RESHUFFLE_MIN           = 15_000;
export const RESHUFFLE_MAX           = 30_000;
export const FLASH_FRAMES            = 24;

// AI
export const Q_ALPHA                 = 0.15;
export const Q_GAMMA                 = 0.9;
export const Q_EPSILON_START         = 0.85;
export const Q_EPSILON_DECAY         = 0.08;
export const Q_EPSILON_MIN           = 0.05;
export const PLAYER_HISTORY_LEN      = 20;
export const Q_SAVE_DEBOUNCE_MS      = 4_000;

// Ghost house exit delays (ms)
export const GHOST_EXIT_DELAYS: Record<string, number> = {
  blinky: 0,
  pinky:  2_000,
  inky:   5_000,
  clyde:  8_500,
};

// Scatter corner targets (grid coords)
export const SCATTER_TARGETS: Record<string, { x: number; y: number }> = {
  blinky: { x: COLS - 3, y: 0 },
  pinky:  { x: 2,        y: 0 },
  inky:   { x: COLS - 1, y: ROWS - 1 },
  clyde:  { x: 0,        y: ROWS - 1 },
};

// Score values
export const SCORE_DOT          = 10;
export const SCORE_POWER_PELLET = 50;
export const SCORE_GHOST_BASE   = 200; // doubles per chain: 200, 400, 800, 1600

// Ghost colors
export const GHOST_COLORS: Record<string, string> = {
  blinky: '#FF0000',
  pinky:  '#FFB8FF',
  inky:   '#00FFFF',
  clyde:  '#FFB852',
};

export function getLevelConfig(level: number): LevelConfig {
  const cl = Math.min(level, MAX_SPEED_LEVEL);
  return {
    level,
    ghostSpeed:            GHOST_BASE_SPEED + (cl - 1) * SPEED_INCREMENT,
    ghostSpeedFrightened:  Math.max(2.0, GHOST_FRIGHT_SPEED - (cl - 1) * 0.12),
    pacmanSpeed:           Math.min(PACMAN_BASE_SPEED + (cl - 1) * 0.1, 9.0),
    epsilon:               Math.max(Q_EPSILON_MIN, Q_EPSILON_START - (level - 1) * Q_EPSILON_DECAY),
    scatterDuration:       Math.max(3_000, SCATTER_DURATION - (cl - 1) * 400),
    chaseDuration:         Math.min(40_000, CHASE_DURATION + (cl - 1) * 2_500),
    powerPelletDuration:   Math.max(2_500, POWER_PELLET_DURATION - (cl - 1) * 600),
    reshuffleMin:          RESHUFFLE_MIN,
    reshuffleMax:          RESHUFFLE_MAX,
  };
}
