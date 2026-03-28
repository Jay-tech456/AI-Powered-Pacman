import React, { useEffect } from 'react';

interface Props {
  onStart: () => void;
  onResetAI: () => void;
}

export function StartScreen({ onStart, onResetAI }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') onStart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStart]);

  return (
    <div style={overlay}>
      <div style={box}>
        <h1 style={title}>AI PACMAN</h1>
        <p style={subtitle}>The ghosts learn. Every session they get smarter.</p>
        <div style={featureList}>
          <div style={feature}>⚡ Dots reshuffle randomly every 15–30 seconds</div>
          <div style={feature}>🧠 Ghosts use Q-learning reinforcement AI</div>
          <div style={feature}>📈 Each level ghosts exploit more, explore less</div>
          <div style={feature}>💾 AI knowledge persists across sessions</div>
        </div>
        <div style={controls}>
          <div style={controlRow}><span style={key}>W A S D</span> or <span style={key}>Arrows</span> to move</div>
          <div style={controlRow}><span style={key}>P</span> or <span style={key}>Esc</span> to pause</div>
        </div>
        <button style={startBtn} onClick={onStart}>PRESS ENTER TO START</button>
        <button style={resetBtn} onClick={onResetAI}>Reset Ghost AI (clear learning)</button>
      </div>
    </div>
  );
}

const overlay: React.CSSProperties = {
  position: 'absolute', inset: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'rgba(0,0,0,0.88)',
  zIndex: 10,
};
const box: React.CSSProperties = {
  textAlign: 'center',
  fontFamily: "'Press Start 2P', monospace",
  color: '#FFD700',
  padding: '2rem',
  maxWidth: '420px',
};
const title: React.CSSProperties = {
  fontSize: '2rem', marginBottom: '0.5rem',
  textShadow: '0 0 20px #FFD700',
  letterSpacing: '0.1em',
};
const subtitle: React.CSSProperties = {
  fontSize: '0.6rem', color: '#aaa', marginBottom: '1.5rem', lineHeight: 1.8,
};
const featureList: React.CSSProperties = {
  marginBottom: '1.5rem',
};
const feature: React.CSSProperties = {
  fontSize: '0.55rem', color: '#0FF', marginBottom: '0.6rem', lineHeight: 1.8,
};
const controls: React.CSSProperties = {
  marginBottom: '1.5rem',
};
const controlRow: React.CSSProperties = {
  fontSize: '0.5rem', color: '#ccc', marginBottom: '0.4rem',
};
const key: React.CSSProperties = {
  background: '#333', border: '1px solid #666',
  padding: '0.1em 0.3em', borderRadius: '3px', color: '#fff',
};
const startBtn: React.CSSProperties = {
  display: 'block', width: '100%', marginBottom: '0.8rem',
  background: '#FFD700', color: '#000', border: 'none', cursor: 'pointer',
  fontFamily: "'Press Start 2P', monospace", fontSize: '0.6rem',
  padding: '0.8rem', borderRadius: '4px',
  animation: 'blink 1s step-end infinite',
};
const resetBtn: React.CSSProperties = {
  display: 'block', width: '100%',
  background: 'transparent', color: '#555', border: '1px solid #333',
  cursor: 'pointer', fontFamily: "'Press Start 2P', monospace", fontSize: '0.45rem',
  padding: '0.5rem', borderRadius: '4px',
};
