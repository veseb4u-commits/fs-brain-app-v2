import { useState, useEffect } from 'react';
import GameControls from '../shared/GameControls';
import '../games/SequenceGame.css';

export default function SpeedGame({ photos, onQuit }) {
  const [targetPhoto, setTargetPhoto] = useState(null);
  const [displayPhotos, setDisplayPhotos] = useState([]);
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameOver, setGameOver] = useState(false);

  const maxRounds = 5;
  const photosPerRound = Math.min(9, photos.length); // Increased from 6 to 9 for more difficulty

  useEffect(() => {
    startRound();
  }, []);

  useEffect(() => {
    if (timeLeft <= 0 || gameOver) return;

    const timer = setTimeout(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, gameOver]);

  const startRound = () => {
    // First shuffle to pick photos
    const shuffled = [...photos].sort(() => Math.random() - 0.5);
    const selectedPhotos = shuffled.slice(0, photosPerRound);

    // Pick a random target from the selected photos
    const target = selectedPhotos[Math.floor(Math.random() * selectedPhotos.length)];

    // Shuffle the display order so target isn't always in same position
    const displayShuffled = [...selectedPhotos].sort(() => Math.random() - 0.5);

    setTargetPhoto(target);
    setDisplayPhotos(displayShuffled);
  };

  const handlePhotoClick = (photo) => {
    if (gameOver) return;

    if (photo.id === targetPhoto.id) {
      setScore(score + 10);

      if (round >= maxRounds) {
        setGameOver(true);
      } else {
        setRound(round + 1);
        startRound();
      }
    } else {
      setScore(Math.max(0, score - 5));
    }
  };

  const handleRestart = () => {
    setRound(1);
    setScore(0);
    setTimeLeft(30);
    setGameOver(false);
    startRound();
  };

  return (
    <div className="container game-container">
      <h2 className="section-title">Test de Rapidité</h2>

      <div className="puzzle-stats">
        <div className="stat-item">
          Manche: <strong>{round}/{maxRounds}</strong>
        </div>
        <div className="stat-item">
          Score: <strong>{score}</strong>
        </div>
        <div className="stat-item">
          Temps: <strong>{timeLeft}s</strong>
        </div>
      </div>

      {!gameOver ? (
        <>
          <div className="instruction">
            Cliquez sur cette photo le plus rapidement possible !
          </div>
          <div style={{ textAlign: 'center', margin: '20px 0' }}>
            <div className="photo-card" style={{ width: '150px', height: '150px', display: 'inline-block', border: '3px solid var(--primary-dark)' }}>
              <img src={targetPhoto?.src} alt="Target" />
            </div>
          </div>
          <div className="photos-grid">
            {displayPhotos.map(photo => (
              <div
                key={photo.id}
                className="photo-card clickable"
                onClick={() => handlePhotoClick(photo)}
              >
                <img src={photo.src} alt="Photo" />
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="result success">
          🎉 Jeu terminé ! Score final: {score}
        </div>
      )}

      <GameControls onRestart={handleRestart} onQuit={onQuit} />
    </div>
  );
}
