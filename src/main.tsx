import React from 'react'
import ReactDOM from 'react-dom/client'
import { Game } from './components/Game'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0a0a0a',
    }}>
      <Game />
    </div>
  </React.StrictMode>,
)
