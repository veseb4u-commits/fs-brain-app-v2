import { useState, useEffect, useRef } from 'react';
import GameControls from '../shared/GameControls';
import './ChronologicalGame.css';

export default function ChronologicalGame({ photos, onQuit }) {
  const [savedTimeline, setSavedTimeline] = useState(null);
  const [selectedPhotos, setSelectedPhotos] = useState([]);
  const [userOrder, setUserOrder] = useState([]);
  const [phase, setPhase] = useState('check'); // 'check' | 'select' | 'setup' | 'story' | 'memorize' | 'arrange' | 'result'
  const [score, setScore] = useState(0);
  const [difficulty, setDifficulty] = useState('medium');
  const [timeLeft, setTimeLeft] = useState(15);
  const [storyName, setStoryName] = useState('');
  const [photoCaptions, setPhotoCaptions] = useState({});
  const timerRef = useRef(null);

  const STORAGE_KEY = 'chronological_timeline';

  // Difficulty settings
  const difficultySettings = {
    easy: { count: 4, time: 20 },
    medium: { count: 5, time: 15 },
    hard: { count: 6, time: 12 }
  };

  const currentSettings = difficultySettings[difficulty];

  useEffect(() => {
    // Load saved timeline from localStorage
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSavedTimeline(parsed);
      } catch (e) {
        console.error('Error loading timeline:', e);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startSetup = () => {
    // Let user select their own photos
    setSelectedPhotos([]);
    setUserOrder([]);
    setPhase('select');
  };

  const proceedToStory = () => {
    if (userOrder.length < selectedPhotos.length) {
      alert(`Veuillez arranger toutes les ${selectedPhotos.length} photos`);
      return;
    }
    setPhase('story');
  };

  const saveTimeline = () => {
    if (!storyName.trim()) {
      alert('Veuillez donner un nom à votre chronologie');
      return;
    }

    // Save the user's chronological order with story and captions
    const timeline = {
      photos: userOrder.map(p => ({
        id: p.id,
        src: p.src,
        caption: photoCaptions[p.id] || ''
      })),
      storyName: storyName,
      difficulty: difficulty,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(timeline));
    setSavedTimeline(timeline);
    setPhase('check');
  };

  const handleCaptionChange = (photoId, caption) => {
    setPhotoCaptions(prev => ({
      ...prev,
      [photoId]: caption
    }));
  };

  const startGame = () => {
    // Use the saved timeline
    if (!savedTimeline || savedTimeline.photos.length < 4) {
      alert('Vous devez d\'abord créer votre chronologie!');
      return;
    }

    // Recreate photo objects from saved timeline
    const timelinePhotos = savedTimeline.photos.map(saved =>
      photos.find(p => p.id === saved.id) || saved
    );

    setSelectedPhotos(timelinePhotos);
    setUserOrder([]);
    setPhase('memorize');
    setTimeLeft(currentSettings.time);

    // Start memorization timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          setPhase('arrange');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleDifficultyChange = (newDifficulty) => {
    setDifficulty(newDifficulty);
  };

  const handlePhotoSelect = (photo) => {
    if (phase !== 'select') return;

    const isSelected = selectedPhotos.find(p => p.id === photo.id);
    if (isSelected) {
      // Deselect
      setSelectedPhotos(selectedPhotos.filter(p => p.id !== photo.id));
    } else {
      // Select (if not at limit)
      if (selectedPhotos.length < currentSettings.count) {
        setSelectedPhotos([...selectedPhotos, photo]);
      }
    }
  };

  const proceedToArrange = () => {
    if (selectedPhotos.length < currentSettings.count) {
      alert(`Veuillez sélectionner ${currentSettings.count} photos`);
      return;
    }
    setUserOrder([]);
    setPhase('setup');
  };

  const handlePhotoClickSetup = (photo) => {
    if (phase !== 'setup') return;

    // Add to user's order if not already selected
    if (!userOrder.find(p => p.id === photo.id)) {
      setUserOrder([...userOrder, photo]);
    }
  };

  const handlePhotoClickArrange = (photo) => {
    if (phase !== 'arrange') return;

    // Add to user's order if not already selected
    if (!userOrder.find(p => p.id === photo.id)) {
      const newOrder = [...userOrder, photo];
      setUserOrder(newOrder);

      // Check if complete
      if (newOrder.length === selectedPhotos.length) {
        checkOrder(newOrder);
      }
    }
  };

  const handleRemovePhoto = (index) => {
    const newOrder = userOrder.filter((_, i) => i !== index);
    setUserOrder(newOrder);
  };

  const checkOrder = (userSeq) => {
    // Calculate how many are in correct position
    let correctPositions = 0;
    userSeq.forEach((photo, index) => {
      if (photo.id === selectedPhotos[index].id) {
        correctPositions++;
      }
    });

    const percentage = Math.round((correctPositions / selectedPhotos.length) * 100);
    setScore(percentage);
    setPhase('result');
  };

  const handleRestart = () => {
    startGame();
  };

  const handleDeleteTimeline = () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer votre chronologie?')) {
      localStorage.removeItem(STORAGE_KEY);
      setSavedTimeline(null);
      setPhase('check');
    }
  };

  // Available photos to click (shuffled)
  const availablePhotos = phase === 'setup'
    ? selectedPhotos
    : [...selectedPhotos].sort(() => Math.random() - 0.5);

  return (
    <div className="container game-container">
      <h2 className="section-title">Chronologie Personnelle</h2>

      {/* Difficulty selector */}
      <div className="difficulty-selector">
        <span>Difficulté:</span>
        <button
          className={`btn ${difficulty === 'easy' ? 'btn-primary' : 'btn-warning'}`}
          onClick={() => handleDifficultyChange('easy')}
        >
          Facile (4 photos)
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
          Difficile (6 photos)
        </button>
      </div>

      {phase === 'check' && (
        <>
          <div className="instructions-card">
            <h3>Comment jouer</h3>
            {!savedTimeline ? (
              <>
                <p className="intro-text">
                  Ce jeu teste votre mémoire de vos propres événements de vie !
                </p>
                <ol>
                  <li>🎯 <strong>Créez votre chronologie:</strong> Arrangez {currentSettings.count} photos du plus ancien au plus récent</li>
                  <li>💾 <strong>Sauvegardez:</strong> Votre ordre chronologique est enregistré</li>
                  <li>🎮 <strong>Jouez:</strong> Les photos sont mélangées, recréez votre chronologie de mémoire!</li>
                  <li>🏆 <strong>Score:</strong> Plus vous placez de photos correctement, meilleur est votre score</li>
                </ol>
                <div style={{ textAlign: 'center', marginTop: '30px' }}>
                  <button className="btn btn-primary btn-large" onClick={startSetup}>
                    Créer ma chronologie
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="timeline-saved">
                  <div className="timeline-info">
                    <h4>✓ Chronologie sauvegardée</h4>
                    {savedTimeline.storyName && (
                      <div className="saved-story-name">
                        📖 <strong>{savedTimeline.storyName}</strong>
                      </div>
                    )}
                    <p>Vous avez {savedTimeline.photos.length} photos arrangées chronologiquement</p>
                    <p className="timeline-date">
                      Créée le {new Date(savedTimeline.createdAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <div className="timeline-preview">
                    {savedTimeline.photos.map((photo, index) => (
                      <div key={photo.id} className="timeline-preview-item">
                        <div className="preview-number">{index + 1}</div>
                        <img src={photo.src} alt={`Timeline ${index + 1}`} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="action-buttons">
                  <button className="btn btn-primary btn-large" onClick={startGame}>
                    Jouer maintenant
                  </button>
                  <button className="btn btn-warning" onClick={startSetup}>
                    Modifier ma chronologie
                  </button>
                  <button className="btn btn-danger" onClick={handleDeleteTimeline}>
                    Supprimer ma chronologie
                  </button>
                </div>
              </>
            )}
          </div>
        </>
      )}

      {phase === 'select' && (
        <>
          <div className="instruction">
            Étape 1/3: Sélectionnez {currentSettings.count} photos que vous voulez utiliser
          </div>
          <p className="tip">
            💡 Choisissez des photos dont vous connaissez bien l'ordre chronologique
            (vacances, événements familiaux, etc.)
          </p>

          <div className="selection-counter">
            <div className="counter-display">
              {selectedPhotos.length} / {currentSettings.count} photos sélectionnées
            </div>
            {selectedPhotos.length === currentSettings.count && (
              <button className="btn btn-primary btn-large" onClick={proceedToArrange}>
                Étape suivante: Arranger les photos →
              </button>
            )}
          </div>

          <div className="photos-grid">
            {photos.map(photo => {
              const isSelected = selectedPhotos.find(p => p.id === photo.id);
              return (
                <div
                  key={photo.id}
                  className={`photo-card ${isSelected ? 'selected-photo' : 'clickable'}`}
                  onClick={() => handlePhotoSelect(photo)}
                >
                  <img src={photo.src} alt="Photo" />
                  {isSelected && (
                    <div className="selected-overlay">
                      <span>✓</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {phase === 'setup' && (
        <>
          <div className="instruction">
            Étape 2/3: Arrangez ces photos du PLUS ANCIEN au PLUS RÉCENT ({userOrder.length}/{selectedPhotos.length})
          </div>
          <p className="tip">
            💡 Pensez aux saisons, événements, vêtements, âge des personnes pour déterminer l'ordre
          </p>

          {/* User's current order */}
          <div className="user-order-section">
            <h4 className="section-label">Votre chronologie (ancien → récent):</h4>
            <div className="user-order-timeline">
              {userOrder.map((photo, index) => (
                <div key={photo.id} className="timeline-photo">
                  <div className="photo-number">{index + 1}</div>
                  <img src={photo.src} alt={`Position ${index + 1}`} />
                  <button
                    className="remove-btn"
                    onClick={() => handleRemovePhoto(index)}
                    title="Retirer"
                  >
                    ×
                  </button>
                </div>
              ))}
              {userOrder.length < selectedPhotos.length && (
                <div className="timeline-placeholder">
                  <span>➜</span>
                </div>
              )}
            </div>
          </div>

          {/* Available photos to select */}
          <div className="selection-section">
            <h4 className="section-label">Cliquez sur les photos pour les ajouter:</h4>
            <div className="photos-grid">
              {availablePhotos.map(photo => {
                const isSelected = userOrder.find(p => p.id === photo.id);
                return (
                  <div
                    key={photo.id}
                    className={`photo-card ${isSelected ? 'selected' : 'clickable'}`}
                    onClick={() => handlePhotoClickSetup(photo)}
                  >
                    <img src={photo.src} alt="Photo" />
                    {isSelected && (
                      <div className="selected-overlay">
                        <span>✓</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {userOrder.length === selectedPhotos.length && (
            <div style={{ textAlign: 'center', marginTop: '30px' }}>
              <button className="btn btn-primary btn-large" onClick={proceedToStory}>
                Étape suivante: Ajouter votre histoire →
              </button>
            </div>
          )}
        </>
      )}

      {phase === 'story' && (
        <>
          <div className="instruction">
            Étape 3/3: Donnez vie à votre chronologie avec une histoire !
          </div>
          <p className="tip">
            💡 Le nom et les légendes vous aideront à mémoriser l'ordre pendant le jeu
          </p>

          <div className="story-section">
            <div className="story-name-input">
              <label htmlFor="storyName">
                <strong>Nom de votre chronologie:</strong>
                <span className="required">*</span>
              </label>
              <input
                type="text"
                id="storyName"
                value={storyName}
                onChange={(e) => setStoryName(e.target.value)}
                placeholder="Ex: Vacances d'été 2023, Anniversaire de Maman, Notre mariage..."
                maxLength={50}
              />
            </div>

            <h4 className="section-label">Ajoutez des légendes à vos photos (optionnel):</h4>
            <div className="captions-grid">
              {userOrder.map((photo, index) => (
                <div key={photo.id} className="caption-item">
                  <div className="caption-photo">
                    <div className="photo-number">{index + 1}</div>
                    <img src={photo.src} alt={`Photo ${index + 1}`} />
                  </div>
                  <input
                    type="text"
                    value={photoCaptions[photo.id] || ''}
                    onChange={(e) => handleCaptionChange(photo.id, e.target.value)}
                    placeholder="Ex: Été 2023, 1er jour..."
                    maxLength={30}
                    className="caption-input"
                  />
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '30px' }}>
              <button className="btn btn-success btn-large" onClick={saveTimeline}>
                💾 Sauvegarder ma chronologie
              </button>
            </div>
          </div>
        </>
      )}

      {phase === 'memorize' && (
        <>
          {savedTimeline?.storyName && (
            <div className="story-title">
              📖 {savedTimeline.storyName}
            </div>
          )}
          <div className="instruction">
            Mémorisez VOTRE ordre chronologique !
          </div>
          <div className="timer">
            Temps restant: <span className="timer-value">{timeLeft}s</span>
          </div>
          <div className="photos-display">
            {selectedPhotos.map((photo, index) => {
              const savedPhoto = savedTimeline?.photos[index];
              return (
                <div key={photo.id} className="photo-item large">
                  <div className="photo-number">{index + 1}</div>
                  <img src={photo.src} alt={`Photo ${index + 1}`} />
                  {savedPhoto?.caption && (
                    <div className="photo-caption-overlay">
                      {savedPhoto.caption}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {phase === 'arrange' && (
        <>
          <div className="instruction">
            Recréez VOTRE chronologie de mémoire ! ({userOrder.length}/{selectedPhotos.length})
          </div>

          {/* User's current order */}
          <div className="user-order-section">
            <h4 className="section-label">Votre réponse (ancien → récent):</h4>
            <div className="user-order-timeline">
              {userOrder.map((photo, index) => (
                <div key={photo.id} className="timeline-photo">
                  <div className="photo-number">{index + 1}</div>
                  <img src={photo.src} alt={`Position ${index + 1}`} />
                  <button
                    className="remove-btn"
                    onClick={() => handleRemovePhoto(index)}
                    title="Retirer"
                  >
                    ×
                  </button>
                </div>
              ))}
              {userOrder.length < selectedPhotos.length && (
                <div className="timeline-placeholder">
                  <span>➜</span>
                </div>
              )}
            </div>
          </div>

          {/* Available photos to select */}
          <div className="selection-section">
            <h4 className="section-label">Cliquez sur les photos:</h4>
            <div className="photos-grid">
              {availablePhotos.map(photo => {
                const isSelected = userOrder.find(p => p.id === photo.id);
                return (
                  <div
                    key={photo.id}
                    className={`photo-card ${isSelected ? 'selected' : 'clickable'}`}
                    onClick={() => handlePhotoClickArrange(photo)}
                  >
                    <img src={photo.src} alt="Photo" />
                    {isSelected && (
                      <div className="selected-overlay">
                        <span>✓</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {phase === 'result' && (
        <>
          <div className={`result ${score === 100 ? 'success' : score >= 60 ? 'warning' : 'error'}`}>
            {score === 100 ? '🎉 Parfait ! Chronologie correcte !' :
             score >= 60 ? '😊 Pas mal ! Quelques erreurs' :
             '🤔 Réessayez pour améliorer !'}
          </div>
          <div className="score">
            Score: <span className="score-value">{score}%</span>
          </div>

          <div className="comparison-container">
            <div className="comparison-column">
              <h4>Votre chronologie (correct):</h4>
              <div className="sequence-display">
                {selectedPhotos.map((photo, index) => (
                  <div key={photo.id} className="sequence-item">
                    <div className="photo-number correct">{index + 1}</div>
                    <img src={photo.src} alt={`Correct ${index + 1}`} />
                  </div>
                ))}
              </div>
            </div>

            <div className="comparison-column">
              <h4>Votre réponse:</h4>
              <div className="sequence-display">
                {userOrder.map((photo, index) => {
                  const isCorrect = photo.id === selectedPhotos[index].id;
                  return (
                    <div key={photo.id} className={`sequence-item ${isCorrect ? 'correct-position' : 'wrong-position'}`}>
                      <div className={`photo-number ${isCorrect ? 'correct' : 'wrong'}`}>{index + 1}</div>
                      <img src={photo.src} alt={`User ${index + 1}`} />
                      <div className="correctness-badge">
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
