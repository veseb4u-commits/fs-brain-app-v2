import { useState, useEffect, useRef } from 'react';
import GameControls from '../shared/GameControls';
import './SequenceGame.css';

export default function SequenceGame({ photos, onQuit }) {
  const [phase, setPhase] = useState('memorize'); // 'memorize' | 'test' | 'result'
  const [sequence, setSequence] = useState([]);
  const [userSequence, setUserSequence] = useState([]);
  const [timeLeft, setTimeLeft] = useState(10);
  const [score, setScore] = useState(0);
  const [difficulty, setDifficulty] = useState('medium'); // 'easy' | 'medium' | 'hard'
  const timerRef = useRef(null);

  // Difficulty settings
  const difficultySettings = {
    easy: { length: 3, time: 15 },
    medium: { length: 5, time: 10 },
    hard: { length: 7, time: 8 }
  };

  const currentSettings = difficultySettings[difficulty];

  useEffect(() => {
    startGame();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [difficulty]);

  const startGame = () => {
    // Generate random sequence
    const shuffled = [...photos].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(currentSettings.length, photos.length));
    setSequence(selected);
    setUserSequence([]);
    setPhase('memorize');
    setTimeLeft(currentSettings.time);

    // Start timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          setPhase('test');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handlePhotoClick = (photo) => {
    if (phase !== 'test') return;

    const newUserSequence = [...userSequence, photo];
    setUserSequence(newUserSequence);

    // Check if sequence is complete
    if (newUserSequence.length === sequence.length) {
      checkSequence(newUserSequence);
    }
  };

  const checkSequence = (userSeq) => {
    // Calculate how many are correct
    let correctCount = 0;
    userSeq.forEach((photo, index) => {
      if (photo.id === sequence[index].id) {
        correctCount++;
      }
    });

    const percentage = Math.round((correctCount / sequence.length) * 100);
    setScore(percentage);
    setPhase('result');
  };

  const handleRestart = () => {
    startGame();
  };

  const handleDifficultyChange = (newDifficulty) => {
    setDifficulty(newDifficulty);
  };

  // Only show the photos that are in the sequence (shuffled)
  const testPhotos = [...sequence].sort(() => Math.random() - 0.5);

  return (
    <div className="container game-container">
      <h2 className="section-title">Mémorisation de Séquence</h2>

      {/* Difficulty selector */}
      <div className="difficulty-selector">
        <span>Difficulté:</span>
        <button
          className={`btn ${difficulty === 'easy' ? 'btn-primary' : 'btn-warning'}`}
          onClick={() => handleDifficultyChange('easy')}
        >
          Facile (3 photos)
        </button>
        <button
          className={`btn ${difficulty === 'medium' ? 'btn-primary' : 'btn-warning'}`}
          onClick={() => handleDifficultyChange('medium')}
        >
          Moyen (5 photos)
        </button>
        <button
          className={`btn ${difficulty === 'hard' ? 'btn-primary' : 'btn-warning'}`}
          onClick={() => handleDifficultyChange('hard')}
        >
          Difficile (7 photos)
        </button>
      </div>

      {phase === 'memorize' && (
        <>
          <div className="instruction">
            Mémorisez l'ordre de ces photos !
          </div>
          <div className="timer">
            Temps restant: <span className="timer-value">{timeLeft}s</span>
          </div>
          <div className="sequence-display">
            {sequence.map((photo, index) => (
              <div key={photo.id} className="sequence-item">
                <img src={photo.src} alt={`Sequence ${index + 1}`} />
                <div className="sequence-number">{index + 1}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {phase === 'test' && (
        <>
          <div className="instruction">
            Cliquez sur les photos dans le bon ordre ! ({userSequence.length}/{sequence.length})
          </div>
          <div className="photos-grid">
            {testPhotos.map(photo => {
              const isSelected = userSequence.some(p => p.id === photo.id);
              return (
                <div
                  key={photo.id}
                  className={`photo-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => !isSelected && handlePhotoClick(photo)}
                >
                  <img src={photo.src} alt="Photo" />
                  {isSelected && (
                    <div className="selected-badge">
                      {userSequence.findIndex(p => p.id === photo.id) + 1}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {phase === 'result' && (
        <>
          <div className={`result ${score === 100 ? 'success' : score >= 50 ? 'warning' : 'error'}`}>
            {score === 100 ? '🎉 Parfait !' : score >= 50 ? '😊 Pas mal !' : '❌ Essayez encore'}
          </div>
          <div className="score">
            Score: <span className="score-value">{score}%</span>
          </div>
          <div className="sequence-comparison">
            <div>
              <h4>Séquence correcte:</h4>
              <div className="sequence-display small">
                {sequence.map((photo, index) => (
                  <div key={photo.id} className="sequence-item">
                    <img src={photo.src} alt={`Correct ${index + 1}`} />
                    <div className="sequence-number">{index + 1}</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4>Votre séquence:</h4>
              <div className="sequence-display small">
                {userSequence.map((photo, index) => {
                  const isCorrect = photo.id === sequence[index].id;
                  return (
                    <div
                      key={photo.id}
                      className={`sequence-item ${isCorrect ? 'correct' : 'incorrect'}`}
                    >
                      <img src={photo.src} alt={`User ${index + 1}`} />
                      <div className="sequence-number">{index + 1}</div>
                      <div className="correctness-indicator">
                        {isCorrect ? '✓' : '✗'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      <GameControls onRestart={handleRestart} onQuit={onQuit} />
    </div>
  );
}
