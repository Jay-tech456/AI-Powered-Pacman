import React from 'react';
import { CANVAS_WIDTH, HUD_HEIGHT } from '../game/constants';

interface Props {
  score: number;
  lives: number;
  level: number;
  paused: boolean;
}

export function HUD({ score, lives, level, paused }: Props) {
  return (
    <div style={container}>
      <div style={segment}>
        <div style={label}>SCORE</div>
        <div style={value}>{score.toLocaleString().padStart(6, '0')}</div>
      </div>

      <div style={segment}>
        {paused && <div style={pausedText}>PAUSED</div>}
        {!paused && (
          <div style={livesRow}>
            {Array.from({ length: Math.max(0, lives) }).map((_, i) => (
              <PacmanIcon key={i} />
            ))}
          </div>
        )}
      </div>

      <div style={segment}>
        <div style={label}>LEVEL</div>
        <div style={value}>{level}</div>
      </div>
    </div>
  );
}

function PacmanIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" style={{ marginRight: 2 }}>
      <path
        d="M7 7 L13 3.5 A6 6 0 1 0 13 10.5 Z"
        fill="#FFD700"
      />
    </svg>
  );
}

const container: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  width: CANVAS_WIDTH,
  height: HUD_HEIGHT,
  background: '#000',
  borderTop: '2px solid #1a1aff',
  padding: '0 12px',
  boxSizing: 'border-box',
  fontFamily: "'Press Start 2P', monospace",
};
const segment: React.CSSProperties = {
  display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '80px',
};
const label: React.CSSProperties = {
  fontSize: '0.45rem', color: '#888', marginBottom: '3px', letterSpacing: '0.05em',
};
const value: React.CSSProperties = {
  fontSize: '0.75rem', color: '#FFD700', letterSpacing: '0.1em',
};
const livesRow: React.CSSProperties = {
  display: 'flex', alignItems: 'center',
};
const pausedText: React.CSSProperties = {
  fontSize: '0.6rem', color: '#0FF',
  animation: 'blink 0.8s step-end infinite',
};
