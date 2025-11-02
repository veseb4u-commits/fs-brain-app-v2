import { useState, useEffect, useRef } from 'react';
import GameControls from '../shared/GameControls';
import './MissingPhotoGame.css';

export default function MissingPhotoGame({ photos, onQuit }) {
  const [allPhotos, setAllPhotos] = useState([]);
  const [missingPhoto, setMissingPhoto] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [phase, setPhase] = useState('memorize'); // 'memorize' | 'test' | 'result'
  const [timeLeft, setTimeLeft] = useState(10);
  const [score, setScore] = useState(0);
  const timerRef = useRef(null);

  const displayCount = Math.min(9, photos.length); // Increased from 6 to 9

  useEffect(() => {
    startGame();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startGame = () => {
    // Clear any existing timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Select random photos
    const shuffled = [...photos].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, displayCount);
    setAllPhotos(selected);
    setMissingPhoto(null);
    setSelectedPhoto(null);
    setPhase('memorize');
    setTimeLeft(10);

    // Start timer
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          // Select a random photo to hide
          const missing = selected[Math.floor(Math.random() * selected.length)];
          setMissingPhoto(missing);
          setPhase('test');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handlePhotoClick = (photo) => {
    if (phase !== 'test' || selectedPhoto) return;

    setSelectedPhoto(photo);
    const correct = photo.id === missingPhoto.id;
    setScore(correct ? 100 : 0);
    setPhase('result');
  };

  const handleRestart = () => {
    startGame();
  };

  // Photos to show during test phase (with missing one removed)
  const visiblePhotos = phase === 'memorize'
    ? allPhotos
    : allPhotos.filter(p => p.id !== missingPhoto.id);

  // For answer selection: shuffle all photos to make it harder
  const answerOptions = [...allPhotos].sort(() => Math.random() - 0.5);

  return (
    <div className="container game-container">
      <h2 className="section-title">Photo Manquante</h2>

      {phase === 'memorize' && (
        <>
          <div className="instruction">
            Mémorisez ces photos !
          </div>
          <div className="timer">
            Temps restant: <span className="timer-value">{timeLeft}s</span>
          </div>
          <div className="photos-grid">
            {visiblePhotos.map(photo => (
              <div key={photo.id} className="photo-card">
                <img src={photo.src} alt="Photo" />
              </div>
            ))}
          </div>
        </>
      )}

      {phase === 'test' && (
        <>
          <div className="instruction">
            Une photo a disparu ! Laquelle ?
          </div>
          <div className="test-section">
            <h4 className="section-label">Photos restantes:</h4>
            <div className="photos-grid">
              {visiblePhotos.map(photo => (
                <div key={photo.id} className="photo-card visible">
                  <img src={photo.src} alt="Photo" />
                </div>
              ))}
            </div>
          </div>

          <div className="test-section">
            <h4 className="section-label">Quelle photo manque ?</h4>
            <div className="photos-grid">
              {answerOptions.map(photo => (
                <div
                  key={photo.id}
                  className={`photo-card clickable ${selectedPhoto?.id === photo.id ? 'selected' : ''}`}
                  onClick={() => handlePhotoClick(photo)}
                >
                  <img src={photo.src} alt="Photo" />
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {phase === 'result' && (
        <>
          <div className={`result ${score > 0 ? 'success' : 'error'}`}>
            {score > 0 ? '🎉 Correct !' : '❌ Incorrect'}
          </div>
          <div className="score">
            Score: <span className="score-value">{score}</span>
          </div>
          <div className="result-comparison">
            <div className="comparison-section">
              <h4>La photo manquante était:</h4>
              <div className="photo-card highlight">
                <img src={missingPhoto.src} alt="Missing" />
              </div>
            </div>
            {score === 0 && (
              <div className="comparison-section">
                <h4>Vous avez choisi:</h4>
                <div className="photo-card wrong">
                  <img src={selectedPhoto.src} alt="Selected" />
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <GameControls onRestart={handleRestart} onQuit={onQuit} />
    </div>
  );
}
