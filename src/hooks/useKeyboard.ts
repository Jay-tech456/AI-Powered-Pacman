import { useEffect, useRef } from 'react';
import { Direction } from '../types';

const KEY_MAP: Record<string, Direction> = {
  ArrowUp:    Direction.UP,
  w:          Direction.UP,
  W:          Direction.UP,
  ArrowDown:  Direction.DOWN,
  s:          Direction.DOWN,
  S:          Direction.DOWN,
  ArrowLeft:  Direction.LEFT,
  a:          Direction.LEFT,
  A:          Direction.LEFT,
  ArrowRight: Direction.RIGHT,
  d:          Direction.RIGHT,
  D:          Direction.RIGHT,
};

export function useKeyboard() {
  const bufferRef = useRef<Direction>(Direction.NONE);
  const pauseRef  = useRef<boolean>(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (KEY_MAP[e.key]) {
        e.preventDefault();
        bufferRef.current = KEY_MAP[e.key];
      }
      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        pauseRef.current = !pauseRef.current;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return {
    getDirection: () => bufferRef.current,
    consumeDirection: () => {
      const d = bufferRef.current;
      return d;
    },
    isPausePressed: () => {
      const p = pauseRef.current;
      return p;
    },
  };
}
