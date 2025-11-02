import './GameControls.css';

export default function GameControls({ onRestart, onQuit, children }) {
  return (
    <div className="game-controls">
      {children}
      <button className="btn btn-warning" onClick={onRestart}>
        Recommencer
      </button>
      <button className="btn btn-danger" onClick={onQuit}>
        Quitter
      </button>
    </div>
  );
}
