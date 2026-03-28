import React, { useEffect } from 'react';

interface Props {
  level: number;
  score: number;
  ghostEpsilons: Record<string, number>;
  onContinue: () => void;
}

export function LevelClearScreen({ level, score, ghostEpsilons, onContinue }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') onContinue();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onContinue]);

  return (
    <div style={overlay}>
      <div style={box}>
        <h1 style={title}>LEVEL {level}</h1>
        <p style={sub}>CLEAR!</p>
        <p style={scoreText}>Score: {score.toLocaleString()}</p>
        <div style={aiPanel}>
          <p style={aiTitle}>Ghosts are getting smarter...</p>
          {Object.entries(ghostEpsilons).map(([id, eps]) => {
            const exploitPct = Math.round((1 - eps) * 100);
            return (
              <div key={id} style={aiRow}>
                <span style={{ textTransform: 'capitalize', color: getGhostColor(id) }}>{id}</span>
                <div style={barOuter}>
                  <div style={{ ...barInner, width: `${exploitPct}%`, background: exploitPct > 70 ? '#F00' : exploitPct > 40 ? '#FA0' : '#0F0' }} />
                </div>
                <span style={{ fontSize: '0.4rem', color: '#aaa' }}>{exploitPct}% exploit</span>
              </div>
            );
          })}
        </div>
        <p style={nextText}>Level {level + 1} incoming...</p>
        <button style={continueBtn} onClick={onContinue}>CONTINUE (ENTER)</button>
      </div>
    </div>
  );
}

function getGhostColor(id: string): string {
  const colors: Record<string, string> = {
    blinky: '#FF0000', pinky: '#FFB8FF', inky: '#00FFFF', clyde: '#FFB852',
  };
  return colors[id] ?? '#FFF';
}

const overlay: React.CSSProperties = {
  position: 'absolute', inset: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'rgba(0,0,0,0.85)', zIndex: 10,
};
const box: React.CSSProperties = {
  textAlign: 'center',
  fontFamily: "'Press Start 2P', monospace",
  color: '#FFD700', padding: '2rem', maxWidth: '420px',
};
const title: React.CSSProperties = {
  fontSize: '1.5rem', marginBottom: '0.2rem',
};
const sub: React.CSSProperties = {
  fontSize: '0.9rem', color: '#0FF', marginBottom: '0.8rem',
  textShadow: '0 0 10px #0FF',
};
const scoreText: React.CSSProperties = {
  fontSize: '0.6rem', color: '#FFF', marginBottom: '1rem',
};
const aiPanel: React.CSSProperties = {
  background: '#111', border: '1px solid #333', borderRadius: '6px',
  padding: '1rem', marginBottom: '1rem',
};
const aiTitle: React.CSSProperties = {
  fontSize: '0.45rem', color: '#0FF', marginBottom: '0.8rem',
};
const aiRow: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: '0.5rem',
  fontSize: '0.45rem', color: '#ccc', marginBottom: '0.5rem',
};
const barOuter: React.CSSProperties = {
  flex: 1, height: '6px', background: '#222', borderRadius: '3px', overflow: 'hidden',
};
const barInner: React.CSSProperties = {
  height: '100%', borderRadius: '3px', transition: 'width 0.5s ease',
};
const nextText: React.CSSProperties = {
  fontSize: '0.5rem', color: '#888', marginBottom: '1rem',
};
const continueBtn: React.CSSProperties = {
  display: 'block', width: '100%',
  background: '#FFD700', color: '#000', border: 'none', cursor: 'pointer',
  fontFamily: "'Press Start 2P', monospace", fontSize: '0.6rem',
  padding: '0.8rem', borderRadius: '4px',
};
