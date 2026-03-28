import React, { useEffect } from 'react';

interface Props {
  score: number;
  level: number;
  onRestart: () => void;
  onResetAI: () => void;
  ghostEpsilons: Record<string, number>;
}

export function GameOverScreen({ score, level, onRestart, onResetAI, ghostEpsilons }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') onRestart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onRestart]);

  return (
    <div style={overlay}>
      <div style={box}>
        <h1 style={title}>GAME OVER</h1>
        <p style={scoreText}>SCORE: {score.toLocaleString()}</p>
        <p style={levelText}>Reached Level {level}</p>
        <div style={aiPanel}>
          <p style={aiTitle}>Ghost AI Status</p>
          {Object.entries(ghostEpsilons).map(([id, eps]) => (
            <div key={id} style={aiRow}>
              <span style={{ textTransform: 'capitalize' }}>{id}</span>
              <span style={{ color: eps < 0.3 ? '#F00' : eps < 0.6 ? '#FA0' : '#0F0' }}>
                {Math.round((1 - eps) * 100)}% exploit
              </span>
            </div>
          ))}
          <p style={aiNote}>Ghosts retain their learning next game!</p>
        </div>
        <button style={startBtn} onClick={onRestart}>PLAY AGAIN (ENTER)</button>
        <button style={resetBtn} onClick={onResetAI}>Reset Ghost AI</button>
      </div>
    </div>
  );
}

const overlay: React.CSSProperties = {
  position: 'absolute', inset: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'rgba(0,0,0,0.9)', zIndex: 10,
};
const box: React.CSSProperties = {
  textAlign: 'center',
  fontFamily: "'Press Start 2P', monospace",
  color: '#FFD700', padding: '2rem', maxWidth: '420px',
};
const title: React.CSSProperties = {
  fontSize: '1.8rem', color: '#FF0000', marginBottom: '0.5rem',
  textShadow: '0 0 20px #FF0000',
};
const scoreText: React.CSSProperties = {
  fontSize: '0.9rem', marginBottom: '0.3rem', color: '#FFF',
};
const levelText: React.CSSProperties = {
  fontSize: '0.55rem', color: '#aaa', marginBottom: '1rem',
};
const aiPanel: React.CSSProperties = {
  background: '#111', border: '1px solid #333', borderRadius: '6px',
  padding: '1rem', marginBottom: '1.2rem',
};
const aiTitle: React.CSSProperties = {
  fontSize: '0.5rem', color: '#0FF', marginBottom: '0.6rem',
};
const aiRow: React.CSSProperties = {
  display: 'flex', justifyContent: 'space-between',
  fontSize: '0.45rem', color: '#ccc', marginBottom: '0.3rem',
};
const aiNote: React.CSSProperties = {
  fontSize: '0.4rem', color: '#666', marginTop: '0.5rem',
};
const startBtn: React.CSSProperties = {
  display: 'block', width: '100%', marginBottom: '0.8rem',
  background: '#FFD700', color: '#000', border: 'none', cursor: 'pointer',
  fontFamily: "'Press Start 2P', monospace", fontSize: '0.6rem',
  padding: '0.8rem', borderRadius: '4px',
};
const resetBtn: React.CSSProperties = {
  display: 'block', width: '100%',
  background: 'transparent', color: '#555', border: '1px solid #333',
  cursor: 'pointer', fontFamily: "'Press Start 2P', monospace", fontSize: '0.45rem',
  padding: '0.5rem', borderRadius: '4px',
};
