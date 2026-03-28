import { forwardRef, useImperativeHandle, useRef } from 'react';
import { CANVAS_WIDTH, CANVAS_HEIGHT, HUD_HEIGHT } from '../game/constants';

export interface CanvasHandle {
  getContext: () => CanvasRenderingContext2D | null;
}

export const GameCanvas = forwardRef<CanvasHandle, object>((_props, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useImperativeHandle(ref, () => ({
    getContext: () => canvasRef.current?.getContext('2d') ?? null,
  }));

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT - HUD_HEIGHT}
      style={{ display: 'block', imageRendering: 'pixelated' }}
    />
  );
});

GameCanvas.displayName = 'GameCanvas';
