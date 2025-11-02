import { useState, useEffect, useRef } from 'react';
import GameControls from '../shared/GameControls';
import './PuzzleGame.css';

// Component to render a single puzzle piece using canvas
function PuzzlePiece({ imageSrc, row, col, gridSize, pieceSize, onClick, isEmpty, isClickable }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (isEmpty || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Clear canvas
      ctx.clearRect(0, 0, pieceSize, pieceSize);

      // Calculate source coordinates (which part of the image to draw)
      const sourceX = col * (img.width / gridSize);
      const sourceY = row * (img.height / gridSize);
      const sourceWidth = img.width / gridSize;
      const sourceHeight = img.height / gridSize;

      // Draw the piece
      ctx.drawImage(
        img,
        sourceX, sourceY, sourceWidth, sourceHeight,  // Source rectangle
        0, 0, pieceSize, pieceSize                     // Destination rectangle
      );
    };

    img.src = imageSrc;
  }, [imageSrc, row, col, gridSize, pieceSize, isEmpty]);

  if (isEmpty) {
    return <div className="puzzle-piece empty" onClick={onClick} />;
  }

  return (
    <canvas
      ref={canvasRef}
      className={`puzzle-piece ${isClickable ? 'clickable' : ''}`}
      width={pieceSize}
      height={pieceSize}
      onClick={onClick}
    />
  );
}

export default function PuzzleGame({ photos, onQuit }) {
  const [photo, setPhoto] = useState(null);
  const [gridSize, setGridSize] = useState(3);
  const [pieces, setPieces] = useState([]);
  const [moves, setMoves] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  // Calculate piece size based on grid size
  const getPieceSize = () => {
    const baseSize = 400; // Total puzzle size
    return Math.floor(baseSize / gridSize);
  };

  useEffect(() => {
    startGame();
  }, []);

  const startGame = () => {
    // Select random photo
    const randomPhoto = photos[Math.floor(Math.random() * photos.length)];
    setPhoto(randomPhoto);
    setMoves(0);
    setIsComplete(false);

    // Initialize puzzle pieces
    const totalPieces = gridSize * gridSize;
    const initialPieces = Array.from({ length: totalPieces }, (_, i) => i);

    // Shuffle pieces
    const shuffled = shufflePuzzle(initialPieces);
    setPieces(shuffled);
  };

  const shufflePuzzle = (pieces) => {
    // Fisher-Yates shuffle
    const arr = [...pieces];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const movePiece = (index) => {
    if (isComplete) return;

    const emptyIndex = pieces.indexOf(gridSize * gridSize - 1);
    const emptyRow = Math.floor(emptyIndex / gridSize);
    const emptyCol = emptyIndex % gridSize;

    const clickedRow = Math.floor(index / gridSize);
    const clickedCol = index % gridSize;

    // Check if clicked piece is adjacent to empty space
    const isAdjacent =
      (Math.abs(emptyRow - clickedRow) === 1 && emptyCol === clickedCol) ||
      (Math.abs(emptyCol - clickedCol) === 1 && emptyRow === clickedRow);

    if (isAdjacent) {
      // Swap pieces
      const newPieces = [...pieces];
      [newPieces[index], newPieces[emptyIndex]] = [newPieces[emptyIndex], newPieces[index]];
      setPieces(newPieces);
      setMoves(moves + 1);

      // Check if puzzle is complete
      const complete = newPieces.every((piece, idx) => piece === idx);
      if (complete) {
        setIsComplete(true);
      }
    }
  };

  const handleRestart = () => {
    startGame();
  };

  const handleChangeSize = (size) => {
    setGridSize(size);
    // Restart with new size
    setTimeout(() => {
      const randomPhoto = photos[Math.floor(Math.random() * photos.length)];
      setPhoto(randomPhoto);
      setMoves(0);
      setIsComplete(false);

      const totalPieces = size * size;
      const initialPieces = Array.from({ length: totalPieces }, (_, i) => i);
      const shuffled = shufflePuzzle(initialPieces);
      setPieces(shuffled);
    }, 0);
  };

  if (!photo) return null;

  const totalPieces = gridSize * gridSize;
  const pieceSize = getPieceSize();

  return (
    <div className="container game-container">
      <h2 className="section-title">Puzzle</h2>

      <div className="instruction">
        Cliquez sur les pièces adjacentes à l'espace vide pour les déplacer
      </div>

      <div className="puzzle-controls">
        <div className="difficulty-selector">
          <span>Difficulté:</span>
          <button
            className={`btn ${gridSize === 3 ? 'btn-primary' : 'btn-warning'}`}
            onClick={() => handleChangeSize(3)}
          >
            3x3
          </button>
          <button
            className={`btn ${gridSize === 4 ? 'btn-primary' : 'btn-warning'}`}
            onClick={() => handleChangeSize(4)}
          >
            4x4
          </button>
          <button
            className={`btn ${gridSize === 5 ? 'btn-primary' : 'btn-warning'}`}
            onClick={() => handleChangeSize(5)}
          >
            5x5
          </button>
        </div>

        <div className="puzzle-stats">
          <div className="stat-item">
            Coups: <strong>{moves}</strong>
          </div>
        </div>
      </div>

      {isComplete && (
        <div className="result success">
          🎉 Puzzle résolu en {moves} coups !
        </div>
      )}

      <div className="puzzle-container">
        <div
          className="puzzle-grid"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, ${pieceSize}px)`,
            gridTemplateRows: `repeat(${gridSize}, ${pieceSize}px)`,
            width: `${gridSize * pieceSize + (gridSize - 1) * 2}px`,
            height: `${gridSize * pieceSize + (gridSize - 1) * 2}px`
          }}
        >
          {pieces.map((pieceNum, index) => {
            const isEmptyPiece = pieceNum === totalPieces - 1;
            const row = Math.floor(pieceNum / gridSize);
            const col = pieceNum % gridSize;

            return (
              <PuzzlePiece
                key={index}
                imageSrc={photo.src}
                row={row}
                col={col}
                gridSize={gridSize}
                pieceSize={pieceSize}
                onClick={() => movePiece(index)}
                isEmpty={isEmptyPiece}
                isClickable={!isEmptyPiece && !isComplete}
              />
            );
          })}
        </div>
      </div>

      <GameControls onRestart={handleRestart} onQuit={onQuit} />
    </div>
  );
}
