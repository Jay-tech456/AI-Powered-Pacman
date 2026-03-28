import { TileType, GhostMode, Direction, GamePhase, type PacmanState, type GhostState, type BaitManager } from '../types';
import {
  CELL_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT, HUD_HEIGHT, FLASH_FRAMES, GHOST_COLORS,
} from './constants';
import { getBaitFlashAlpha } from './baitManager';

const MAZE_COLOR   = '#1a1aff';
const DOT_COLOR    = '#FFB8AE';
const PELLET_COLOR = '#FFD700';
const BG_COLOR     = '#000000';

// Main frame renderer — called every tick
export function renderFrame(
  ctx: CanvasRenderingContext2D,
  maze: TileType[][],
  pacman: PacmanState,
  ghosts: GhostState[],
  baitMgr: BaitManager,
  phase: GamePhase,
  frame: number,
): void {
  const W = CANVAS_WIDTH;
  const H = CANVAS_HEIGHT - HUD_HEIGHT;

  // 1. Clear
  ctx.fillStyle = BG_COLOR;
  ctx.fillRect(0, 0, W, H);

  // 2. Draw maze walls directly every frame
  for (let row = 0; row < maze.length; row++) {
    for (let col = 0; col < maze[row].length; col++) {
      if (maze[row][col] === TileType.WALL) {
        const x = col * CELL_SIZE;
        const y = row * CELL_SIZE;
        ctx.fillStyle = MAZE_COLOR;
        ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
        ctx.fillStyle = 'rgba(0,0,80,0.45)';
        ctx.fillRect(x + 2, y + 2, CELL_SIZE - 2, CELL_SIZE - 2);
      }
    }
  }

  // 3. Baits
  drawBaits(ctx, baitMgr, frame);

  // 4. Ghosts
  for (const ghost of ghosts) {
    drawGhost(ctx, ghost, frame);
  }

  // 5. Pacman
  if (phase === GamePhase.DEAD) {
    drawPacmanDeath(ctx, pacman, frame);
  } else {
    drawPacman(ctx, pacman);
  }

  // 6. Reshuffle flash overlay
  if (baitMgr.flashActive) {
    const t = baitMgr.flashFrame / FLASH_FRAMES;
    const alpha = Math.sin(t * Math.PI) * 0.7;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function drawBaits(ctx: CanvasRenderingContext2D, mgr: BaitManager, frame: number): void {
  const alpha = getBaitFlashAlpha(mgr);
  ctx.globalAlpha = alpha;

  ctx.fillStyle = DOT_COLOR;
  for (const key of mgr.dots) {
    const [x, y] = key.split(',').map(Number);
    const px = x * CELL_SIZE + CELL_SIZE / 2;
    const py = y * CELL_SIZE + CELL_SIZE / 2;
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Power pellets — pulsing
  const pulse = 3 + Math.sin(frame * 0.15) * 1.5;
  ctx.fillStyle = PELLET_COLOR;
  for (const key of mgr.powerPellets) {
    const [x, y] = key.split(',').map(Number);
    const px = x * CELL_SIZE + CELL_SIZE / 2;
    const py = y * CELL_SIZE + CELL_SIZE / 2;
    ctx.beginPath();
    ctx.arc(px, py, pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1.0;
}

function drawPacman(ctx: CanvasRenderingContext2D, pacman: PacmanState): void {
  const { px, py } = pacman.pixelPos;
  const r = CELL_SIZE / 2 - 1;
  const angle = pacman.mouthAngle * Math.PI; // 0..PI*0.5

  let rotation = 0;
  switch (pacman.direction) {
    case Direction.RIGHT: rotation = 0; break;
    case Direction.DOWN:  rotation = Math.PI / 2; break;
    case Direction.LEFT:  rotation = Math.PI; break;
    case Direction.UP:    rotation = -Math.PI / 2; break;
  }

  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(rotation);

  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, angle, Math.PI * 2 - angle);
  ctx.closePath();
  ctx.fill();

  // Eye
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(r * 0.3, -r * 0.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawPacmanDeath(ctx: CanvasRenderingContext2D, pacman: PacmanState, frame: number): void {
  const { px, py } = pacman.pixelPos;
  const r = CELL_SIZE / 2 - 1;
  // Animate from full circle to nothing over 30 frames
  const progress = Math.min(frame / 30, 1);
  const startAngle = progress * Math.PI;
  const endAngle = Math.PI * 2 - progress * Math.PI;

  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.arc(px, py, r * (1 - progress * 0.3), startAngle, endAngle);
  ctx.closePath();
  ctx.fill();
}

function drawGhost(ctx: CanvasRenderingContext2D, ghost: GhostState, frame: number): void {
  const { px, py } = ghost.pixelPos;
  const r = CELL_SIZE / 2 - 1;

  if (ghost.mode === GhostMode.EATEN) {
    // Just eyes
    drawGhostEyes(ctx, px, py, r, '#FFF', '#00F');
    return;
  }

  let bodyColor = GHOST_COLORS[ghost.id] ?? '#FFF';
  let eyeWhite = '#FFF';
  let eyePupil = '#00F';

  if (ghost.mode === GhostMode.FRIGHTENED) {
    // Flicker white when about to end (last 2000ms = ~33 frames at 60fps — use frightTimer)
    const flicker = ghost.frightTimer < 2000 && Math.floor(frame / 8) % 2 === 0;
    bodyColor = flicker ? '#FFF' : '#2121DE';
    eyeWhite  = flicker ? '#F00' : '#FFF';
    eyePupil  = '#F00';
  }

  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  // Body: half-circle top
  ctx.arc(px, py, r, Math.PI, 0);
  // Wavy bottom
  const bottom = py + r;
  const numWaves = 3;
  const waveW = (r * 2) / numWaves;
  ctx.lineTo(px + r, bottom);
  for (let i = 0; i < numWaves; i++) {
    const wx = px + r - (i + 0.5) * waveW;
    const wy = bottom - (i % 2 === 0 ? 3 : 0);
    ctx.quadraticCurveTo(
      px + r - i * waveW - waveW * 0.25, wy,
      wx, wy,
    );
    ctx.quadraticCurveTo(
      px + r - i * waveW - waveW * 0.75, wy,
      px + r - (i + 1) * waveW, bottom,
    );
  }
  ctx.lineTo(px - r, bottom);
  ctx.closePath();
  ctx.fill();

  if (ghost.mode !== GhostMode.FRIGHTENED) {
    drawGhostEyes(ctx, px, py, r, eyeWhite, eyePupil);
  } else {
    // Frightened: draw simple eyes + mouth
    ctx.fillStyle = eyeWhite;
    ctx.fillRect(px - r * 0.5 - 2, py - r * 0.2, 4, 3);
    ctx.fillRect(px + r * 0.1, py - r * 0.2, 4, 3);
    // Zigzag mouth
    ctx.strokeStyle = eyeWhite;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px - r * 0.4, py + r * 0.35);
    for (let i = 0; i < 4; i++) {
      ctx.lineTo(px - r * 0.4 + (i + 0.5) * (r * 0.8 / 4), py + r * 0.2 + (i % 2 === 0 ? 0.15 : -0.15) * r);
    }
    ctx.lineTo(px + r * 0.4, py + r * 0.35);
    ctx.stroke();
  }
}

function drawGhostEyes(
  ctx: CanvasRenderingContext2D,
  px: number, py: number, r: number,
  white: string, pupil: string,
): void {
  const eyeR = r * 0.28;
  const eyeOX = r * 0.3;
  const eyeOY = -r * 0.15;

  for (const side of [-1, 1]) {
    const ex = px + side * eyeOX;
    const ey = py + eyeOY;
    ctx.fillStyle = white;
    ctx.beginPath();
    ctx.arc(ex, ey, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pupil;
    ctx.beginPath();
    ctx.arc(ex + eyeR * 0.3, ey + eyeR * 0.3, eyeR * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
}
