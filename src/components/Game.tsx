import React, { useRef, useCallback, useState, useEffect } from 'react';
import {
  GamePhase, GhostMode, Direction,
  type GhostId, type QAction, type Vec2, type GhostState,
} from '../types';
import {
  SCATTER_TARGETS, SCORE_GHOST_BASE, DEATH_ANIM_DURATION,
} from '../game/constants';
import { canMovePacman, canMoveGhost, stepMover, bfsDirection, sameCell } from '../game/physics';
import { reverseDirection } from '../game/entities';
import { updateBaits, dotsRemaining } from '../game/baitManager';
import { renderFrame } from '../game/renderer';
import { useGameLoop } from '../hooks/useGameLoop';
import { useKeyboard } from '../hooks/useKeyboard';
import { useGameState, GHOST_IDS } from '../hooks/useGameState';
import { GameCanvas, type CanvasHandle } from './GameCanvas';
import { HUD } from './HUD';
import { StartScreen } from './screens/StartScreen';
import { LevelClearScreen } from './screens/LevelClearScreen';
import { GameOverScreen } from './screens/GameOverScreen';

const ALL_DIRS = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT];

export function Game() {
  const gs = useGameState();
  const keyboard = useKeyboard();
  const canvasRef = useRef<CanvasHandle>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => { pausedRef.current = paused; }, [paused]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && gs.phase === GamePhase.PLAYING) {
        setPaused(p => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gs.phase]);

  const tick = useCallback((deltaMs: number) => {
    if (pausedRef.current) return;

    const phase   = gs.phase;
    const pacman  = gs.pacmanRef.current;
    const ghosts  = gs.ghostsRef.current;
    const baitMgr = gs.baitMgrRef.current;
    const maze    = gs.mazeRef.current;
    const ctx = canvasRef.current?.getContext();

    if (!pacman || !baitMgr || !maze.length || !ctx) return;

    gs.frameRef.current++;
    const frame = gs.frameRef.current;

    // ---- DEAD: animate then respawn ----
    if (phase === GamePhase.DEAD) {
      gs.phaseTimerRef.current += deltaMs;
      renderFrame(ctx, maze, pacman, ghosts, baitMgr, phase, frame);
      if (gs.phaseTimerRef.current >= DEATH_ANIM_DURATION) {
        if (pacman.lives <= 0) {
          gs.setPhase(GamePhase.GAME_OVER);
        } else {
          gs.respawnAfterDeath();
        }
      }
      return;
    }

    // ---- LEVEL_CLEAR: hold screen ----
    if (phase === GamePhase.LEVEL_CLEAR) {
      gs.phaseTimerRef.current += deltaMs;
      renderFrame(ctx, maze, pacman, ghosts, baitMgr, phase, frame);
      return;
    }

    if (phase !== GamePhase.PLAYING) return;

    // ===== PLAYING TICK =====

    // 1. Input
    const inputDir = keyboard.getDirection();
    if (inputDir !== Direction.NONE) {
      if (canMovePacman(pacman.gridPos, inputDir, maze)) {
        pacman.direction     = inputDir;
        pacman.nextDirection = inputDir;
      } else {
        pacman.nextDirection = inputDir;
      }
    }
    if (pacman.nextDirection !== Direction.NONE && pacman.nextDirection !== pacman.direction) {
      if (canMovePacman(pacman.gridPos, pacman.nextDirection, maze)) {
        pacman.direction = pacman.nextDirection;
      }
    }

    // 2. Move Pacman
    pacman.prevGridPos = { ...pacman.gridPos };
    const pacRes = stepMover(
      pacman.gridPos, pacman.moverAcc, pacman.direction,
      gs.levelConfigRef.current.pacmanSpeed, deltaMs, maze, canMovePacman,
    );
    pacman.gridPos         = pacRes.gridPos;
    pacman.moverAcc        = pacRes.acc;
    pacman.pixelPos        = pacRes.pixelPos;
    pacman.justCrossedCell = pacRes.justCrossed;

    if (pacRes.justCrossed) {
      gs.trackerRef.current.record(pacman.direction);
    }

    // Animate mouth
    pacman.mouthAngle += 0.04 * pacman.mouthDir;
    if (pacman.mouthAngle >= 0.45) { pacman.mouthAngle = 0.45; pacman.mouthDir = -1; }
    if (pacman.mouthAngle <= 0.02) { pacman.mouthAngle = 0.02; pacman.mouthDir =  1; }

    // 3. Eat baits
    const baitResult = updateBaits(baitMgr, pacman.gridPos, deltaMs, maze);
    gs.baitMgrRef.current = baitResult.mgr;

    if (baitResult.scoreGained > 0) {
      pacman.score += baitResult.scoreGained;
      gs.setDisplayScore(pacman.score);
    }

    if (baitResult.powerPelletEaten) {
      gs.ghostChainRef.current = 0;
      for (const ghost of ghosts) {
        if (ghost.mode !== GhostMode.EATEN) {
          ghost.mode        = GhostMode.FRIGHTENED;
          ghost.frightTimer = gs.levelConfigRef.current.powerPelletDuration;
        }
      }
    }

    // 4. Ghosts
    for (const ghost of ghosts) {
      if (ghost.exitTimer > 0) {
        ghost.exitTimer -= deltaMs;
        continue;
      }

      if (ghost.mode === GhostMode.FRIGHTENED) {
        ghost.frightTimer -= deltaMs;
        if (ghost.frightTimer <= 0) {
          ghost.mode      = GhostMode.CHASE;
          ghost.modeTimer = gs.levelConfigRef.current.chaseDuration;
        }
      }

      if (ghost.mode === GhostMode.SCATTER || ghost.mode === GhostMode.CHASE) {
        ghost.modeTimer -= deltaMs;
        if (ghost.modeTimer <= 0) {
          if (ghost.mode === GhostMode.SCATTER) {
            ghost.mode      = GhostMode.CHASE;
            ghost.modeTimer = gs.levelConfigRef.current.chaseDuration;
          } else {
            ghost.mode      = GhostMode.SCATTER;
            ghost.modeTimer = gs.levelConfigRef.current.scatterDuration;
          }
        }
      }

      ghost.speed = ghost.mode === GhostMode.FRIGHTENED
        ? gs.levelConfigRef.current.ghostSpeedFrightened
        : ghost.mode === GhostMode.EATEN
          ? 14.0
          : gs.levelConfigRef.current.ghostSpeed;

      if (ghost.justCrossedCell || ghost.direction === Direction.NONE) {
        chooseGhostDirection(ghost, maze, gs);
      }

      ghost.prevGridPos = { ...ghost.gridPos };
      const gRes = stepMover(
        ghost.gridPos, ghost.moverAcc, ghost.direction,
        ghost.speed, deltaMs, maze, canMoveGhost,
      );
      ghost.gridPos          = gRes.gridPos;
      ghost.moverAcc         = gRes.acc;
      ghost.pixelPos         = gRes.pixelPos;
      ghost.justCrossedCell  = gRes.justCrossed;

      // Q-learning reward after cell crossing in CHASE mode
      if (gRes.justCrossed && ghost.mode === GhostMode.CHASE && ghost.prevQLState && ghost.prevQAction) {
        const ghostAI = gs.ghostAIsRef.current[ghost.id as GhostId];
        ghostAI?.applyReward(
          ghost.prevQLState, ghost.prevQAction, ghost, pacman,
          gs.trackerRef.current, ghost.prevGridPos, false,
        );
        ghost.prevQLState = null;
        ghost.prevQAction = null;
      }

      // Return home when EATEN
      if (ghost.mode === GhostMode.EATEN && sameCell(ghost.gridPos, { x: 14, y: 14 })) {
        ghost.mode      = GhostMode.SCATTER;
        ghost.modeTimer = gs.levelConfigRef.current.scatterDuration;
      }
    }

    // 5. Collision detection
    for (const ghost of ghosts) {
      if (!sameCell(pacman.gridPos, ghost.gridPos)) continue;

      if (ghost.mode === GhostMode.FRIGHTENED) {
        gs.ghostChainRef.current++;
        const pts = SCORE_GHOST_BASE * Math.pow(2, gs.ghostChainRef.current - 1);
        pacman.score += pts;
        gs.setDisplayScore(pacman.score);
        ghost.mode        = GhostMode.EATEN;
        ghost.frightTimer = 0;

        const ghostAI = gs.ghostAIsRef.current[ghost.id as GhostId];
        if (ghost.prevQLState && ghost.prevQAction) {
          ghostAI?.applyReward(
            ghost.prevQLState, ghost.prevQAction, ghost, pacman,
            gs.trackerRef.current, ghost.prevGridPos, false,
          );
          ghost.prevQLState = null;
          ghost.prevQAction = null;
        }
      } else if (ghost.mode === GhostMode.CHASE || ghost.mode === GhostMode.SCATTER) {
        pacman.lives--;
        gs.setDisplayLives(pacman.lives);
        gs.phaseTimerRef.current = 0;

        const ghostAI = gs.ghostAIsRef.current[ghost.id as GhostId];
        if (ghost.prevQLState && ghost.prevQAction) {
          ghostAI?.applyReward(
            ghost.prevQLState, ghost.prevQAction, ghost, pacman,
            gs.trackerRef.current, ghost.prevGridPos, true,
          );
        }

        gs.setPhase(GamePhase.DEAD);
        renderFrame(ctx, maze, pacman, ghosts, baitMgr, GamePhase.DEAD, frame);
        return;
      }
    }

    // 6. Level clear
    if (dotsRemaining(baitMgr) === 0) {
      gs.phaseTimerRef.current = 0;
      gs.updateGhostEpsilons();
      for (const id of GHOST_IDS) {
        gs.ghostAIsRef.current[id]?.flushSave();
      }
      gs.setPhase(GamePhase.LEVEL_CLEAR);
    }

    // 7. Render
    renderFrame(ctx, maze, pacman, ghosts, baitMgr, phase, frame);
  }, [gs, keyboard]);

  useGameLoop(
    tick,
    gs.phase === GamePhase.PLAYING || gs.phase === GamePhase.DEAD || gs.phase === GamePhase.LEVEL_CLEAR,
  );

  return (
    <div style={wrapper}>
      <div style={{ position: 'relative' }}>
        <GameCanvas ref={canvasRef} />
        {gs.phase === GamePhase.MENU && (
          <StartScreen onStart={gs.startGame} onResetAI={gs.resetAI} />
        )}
        {gs.phase === GamePhase.LEVEL_CLEAR && (
          <LevelClearScreen
            level={gs.displayLevel}
            score={gs.displayScore}
            ghostEpsilons={gs.ghostEpsilons}
            onContinue={gs.nextLevel}
          />
        )}
        {gs.phase === GamePhase.GAME_OVER && (
          <GameOverScreen
            score={gs.displayScore}
            level={gs.displayLevel}
            onRestart={gs.startGame}
            onResetAI={gs.resetAI}
            ghostEpsilons={gs.ghostEpsilons}
          />
        )}
      </div>
      <HUD
        score={gs.displayScore}
        lives={gs.displayLives}
        level={gs.displayLevel}
        paused={paused}
      />
    </div>
  );
}

function chooseGhostDirection(
  ghost: GhostState,
  maze: ReturnType<typeof import('../game/maze').parseMaze>,
  gs: ReturnType<typeof useGameState>,
): void {
  const ghostAI = gs.ghostAIsRef.current[ghost.id as GhostId];
  const reverse = reverseDirection(ghost.direction);

  switch (ghost.mode) {
    case GhostMode.CHASE: {
      const state  = ghostAI.buildState(ghost, gs.pacmanRef.current!, gs.trackerRef.current);
      const action = ghostAI.chooseAction(ghost, gs.pacmanRef.current!, gs.trackerRef.current, maze) as QAction;
      ghost.prevQLState = state;
      ghost.prevQAction = action;
      ghost.direction   = action;
      break;
    }

    case GhostMode.SCATTER: {
      const target = SCATTER_TARGETS[ghost.id];
      ghost.direction = bfsDirection(ghost.gridPos, target, ghost.direction, maze, true);
      break;
    }

    case GhostMode.FRIGHTENED: {
      const validDirs = ALL_DIRS.filter(d => d !== reverse && canMoveGhost(ghost.gridPos, d, maze));
      if (validDirs.length > 0) {
        ghost.direction = validDirs[Math.floor(Math.random() * validDirs.length)];
      }
      break;
    }

    case GhostMode.EATEN: {
      const home: Vec2 = { x: 14, y: 14 };
      ghost.direction = bfsDirection(ghost.gridPos, home, ghost.direction, maze, false);
      break;
    }
  }
}

const wrapper: React.CSSProperties = {
  display: 'inline-flex',
  flexDirection: 'column',
  background: '#000',
  border: '2px solid #1a1aff',
  borderRadius: '4px',
};
