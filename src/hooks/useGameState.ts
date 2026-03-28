import { useState, useRef, useCallback } from 'react';
import { GamePhase, type GhostId, type PacmanState, type GhostState, type BaitManager, type LevelConfig, type TileType } from '../types';
import { getLevelConfig } from '../game/constants';
import { parseMaze } from '../game/maze';
import { createPacman, createGhost } from '../game/entities';
import { initBaits } from '../game/baitManager';
import { GhostAI } from '../ai/GhostAI';
import { PlayerTracker } from '../ai/PlayerTracker';

export const GHOST_IDS: GhostId[] = ['blinky', 'pinky', 'inky', 'clyde'];

export function useGameState() {
  // React state for UI
  const [phase, setPhase]         = useState<GamePhase>(GamePhase.MENU);
  const [displayScore, setDisplayScore] = useState(0);
  const [displayLives, setDisplayLives] = useState(3);
  const [displayLevel, setDisplayLevel] = useState(1);
  const [ghostEpsilons, setGhostEpsilons] = useState<Record<string, number>>({});

  // Game world refs (mutated each tick, no re-render overhead)
  const mazeRef        = useRef<TileType[][]>([]);
  const pacmanRef      = useRef<PacmanState | null>(null);
  const ghostsRef      = useRef<GhostState[]>([]);
  const baitMgrRef     = useRef<BaitManager | null>(null);
  const levelRef       = useRef<number>(1);
  const levelConfigRef = useRef<LevelConfig>(getLevelConfig(1));
  const ghostAIsRef    = useRef<Record<GhostId, GhostAI>>({} as Record<GhostId, GhostAI>);
  const trackerRef     = useRef<PlayerTracker>(new PlayerTracker());
  const ghostChainRef  = useRef<number>(0); // chain multiplier for ghost eating
  const frameRef       = useRef<number>(0);
  const phaseTimerRef  = useRef<number>(0); // timer for DEAD / LEVEL_CLEAR hold

  const initLevel = useCallback((level: number, keepPacmanScore = false) => {
    const config = getLevelConfig(level);
    levelRef.current      = level;
    levelConfigRef.current = config;
    mazeRef.current        = parseMaze();
    baitMgrRef.current     = initBaits(mazeRef.current);

    const prevScore = keepPacmanScore && pacmanRef.current ? pacmanRef.current.score : 0;
    const prevLives = keepPacmanScore && pacmanRef.current ? pacmanRef.current.lives : 3;

    pacmanRef.current = createPacman(config);
    pacmanRef.current.score = prevScore;
    pacmanRef.current.lives = prevLives;

    ghostsRef.current = GHOST_IDS.map(id => createGhost(id, config));

    // Create or update GhostAI instances (reuse across levels to keep Q-tables)
    for (const id of GHOST_IDS) {
      if (!ghostAIsRef.current[id]) {
        ghostAIsRef.current[id] = new GhostAI(id, config.epsilon);
      } else {
        ghostAIsRef.current[id].setEpsilon(config.epsilon);
      }
    }

    trackerRef.current.reset();
    ghostChainRef.current = 0;
    frameRef.current = 0;
    phaseTimerRef.current = 0;

    setDisplayLevel(level);
    setDisplayScore(prevScore);
    setDisplayLives(prevLives);
    updateGhostEpsilons();
  }, []);

  const updateGhostEpsilons = useCallback(() => {
    const eps: Record<string, number> = {};
    for (const id of GHOST_IDS) {
      if (ghostAIsRef.current[id]) {
        eps[id] = Math.round(ghostAIsRef.current[id].getEpsilon() * 100) / 100;
      }
    }
    setGhostEpsilons(eps);
  }, []);

  const startGame = useCallback(() => {
    // Reset pacman state completely
    if (pacmanRef.current) {
      pacmanRef.current.score = 0;
      pacmanRef.current.lives = 3;
    }
    initLevel(1, false);
    setPhase(GamePhase.PLAYING);
  }, [initLevel]);

  const nextLevel = useCallback(() => {
    const next = levelRef.current + 1;
    // Flush Q-tables before next level
    for (const id of GHOST_IDS) {
      ghostAIsRef.current[id]?.flushSave();
    }
    initLevel(next, true);
    setPhase(GamePhase.PLAYING);
  }, [initLevel]);

  const respawnAfterDeath = useCallback(() => {
    const config = levelConfigRef.current;
    const prevScore = pacmanRef.current?.score ?? 0;
    const prevLives = pacmanRef.current?.lives ?? 0;

    pacmanRef.current = createPacman(config);
    pacmanRef.current.score = prevScore;
    pacmanRef.current.lives = prevLives;

    ghostsRef.current = GHOST_IDS.map(id => createGhost(id, config));
    ghostChainRef.current = 0;
    phaseTimerRef.current = 0;

    setDisplayLives(prevLives);
    setPhase(GamePhase.PLAYING);
  }, []);

  const resetAI = useCallback(() => {
    for (const id of GHOST_IDS) {
      ghostAIsRef.current[id]?.reset();
    }
    updateGhostEpsilons();
  }, [updateGhostEpsilons]);

  return {
    phase, setPhase,
    displayScore, setDisplayScore,
    displayLives, setDisplayLives,
    displayLevel, setDisplayLevel,
    ghostEpsilons,
    mazeRef, pacmanRef, ghostsRef, baitMgrRef,
    levelRef, levelConfigRef, ghostAIsRef, trackerRef,
    ghostChainRef, frameRef, phaseTimerRef,
    startGame, nextLevel, respawnAfterDeath, resetAI, updateGhostEpsilons,
  };
}
