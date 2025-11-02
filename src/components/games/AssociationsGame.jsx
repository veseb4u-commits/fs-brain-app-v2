import { useState } from 'react';
import GameControls from '../shared/GameControls';
import '../games/SequenceGame.css';

export default function AssociationsGame({ photos, onQuit }) {
  const [phase, setPhase] = useState('setup'); // 'setup' | 'test' | 'result'
  const [pairs, setPairs] = useState([]);
  const [currentPair, setCurrentPair] = useState(0);
  const [stories, setStories] = useState({});
  const [testAnswers, setTestAnswers] = useState({});
  const [score, setScore] = useState(0);

  const pairCount = Math.min(3, Math.floor(photos.length / 2));

  const startGame = () => {
    // Create random pairs
    const shuffled = [...photos].sort(() => Math.random() - 0.5);
    const newPairs = [];

    for (let i = 0; i < pairCount && i * 2 + 1 < shuffled.length; i++) {
      newPairs.push({
        photo1: shuffled[i * 2],
        photo2: shuffled[i * 2 + 1],
        id: i
      });
    }

    setPairs(newPairs);
    setCurrentPair(0);
    setStories({});
    setTestAnswers({});
    setPhase('setup');
    setScore(0);
  };

  const handleStoryChange = (pairId, story) => {
    setStories(prev => ({ ...prev, [pairId]: story }));
  };

  const handleNextPair = () => {
    if (currentPair < pairs.length - 1) {
      setCurrentPair(currentPair + 1);
    } else {
      setPhase('test');
      setCurrentPair(0);
    }
  };

  const handleAnswerClick = (pairId, photoId) => {
    setTestAnswers(prev => ({ ...prev, [pairId]: photoId }));

    if (currentPair < pairs.length - 1) {
      setCurrentPair(currentPair + 1);
    } else {
      // Calculate score
      let correct = 0;
      pairs.forEach(pair => {
        if (testAnswers[pair.id] === pair.photo2.id || (currentPair === pair.id && photoId === pair.photo2.id)) {
          correct++;
        }
      });
      setScore(Math.round((correct / pairs.length) * 100));
      setPhase('result');
    }
  };

  const handleRestart = () => {
    startGame();
  };

  if (pairs.length === 0) {
    startGame();
    return null;
  }

  const currentPairData = pairs[currentPair];

  return (
    <div className="container game-container">
      <h2 className="section-title">Associations</h2>

      {phase === 'setup' && (
        <>
          <div className="instruction">
            Créez une histoire pour associer ces deux photos ({currentPair + 1}/{pairs.length})
          </div>
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', margin: '30px 0' }}>
            <div className="photo-card" style={{ width: '150px', height: '150px' }}>
              <img src={currentPairData.photo1.src} alt="Photo 1" />
            </div>
            <div className="photo-card" style={{ width: '150px', height: '150px' }}>
              <img src={currentPairData.photo2.src} alt="Photo 2" />
            </div>
          </div>
          <textarea
            value={stories[currentPairData.id] || ''}
            onChange={(e) => handleStoryChange(currentPairData.id, e.target.value)}
            placeholder="Écrivez une histoire pour relier ces deux photos..."
            style={{ minHeight: '100px', marginBottom: '20px' }}
          />
          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-primary" onClick={handleNextPair}>
              {currentPair < pairs.length - 1 ? 'Suivant' : 'Commencer le test'}
            </button>
          </div>
        </>
      )}

      {phase === 'test' && (
        <>
          <div className="instruction">
            Quelle photo était associée à celle-ci ? ({currentPair + 1}/{pairs.length})
          </div>
          <div style={{ textAlign: 'center', margin: '20px 0' }}>
            <div className="photo-card" style={{ width: '150px', height: '150px', display: 'inline-block', border: '3px solid var(--primary-dark)' }}>
              <img src={currentPairData.photo1.src} alt="Reference" />
            </div>
            <p style={{ fontStyle: 'italic', color: 'var(--text-light)', marginTop: '10px' }}>
              {stories[currentPairData.id] || 'Aucune histoire créée'}
            </p>
          </div>
          <div className="photos-grid">
            {photos.map(photo => (
              <div
                key={photo.id}
                className="photo-card clickable"
                onClick={() => handleAnswerClick(currentPairData.id, photo.id)}
              >
                <img src={photo.src} alt="Option" />
              </div>
            ))}
          </div>
        </>
      )}

      {phase === 'result' && (
        <>
          <div className={`result ${score >= 50 ? 'success' : 'error'}`}>
            {score >= 50 ? '🎉 Bien joué !' : '🤔 Continuez à vous entraîner !'}
          </div>
          <div className="score">
            Score: <span className="score-value">{score}%</span>
          </div>
        </>
      )}

      <GameControls onRestart={handleRestart} onQuit={onQuit} />
    </div>
  );
}
