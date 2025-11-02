import { useState, useRef } from 'react';
import Header from './components/shared/Header';
import PhotoUploader from './components/PhotoUploader';
import GameSelector from './components/GameSelector';
import SequenceGame from './components/games/SequenceGame';
import MissingPhotoGame from './components/games/MissingPhotoGame';
import SpeedGame from './components/games/SpeedGame';
import AssociationsGame from './components/games/AssociationsGame';
import PuzzleGame from './components/games/PuzzleGame';
import ChronologicalGame from './components/games/ChronologicalGame';
import { usePhotos } from './hooks/usePhotos';
import './App.css';

function App() {
  const { photos, isLoading, addPhotos, deletePhoto, clearAllPhotos, downloadPhotos } = usePhotos();
  const [currentGame, setCurrentGame] = useState(null);
  const gameAreaRef = useRef(null);

  const handleSelectGame = (gameId) => {
    setCurrentGame(gameId);

    // Auto-scroll to game area after selection
    setTimeout(() => {
      if (gameAreaRef.current) {
        gameAreaRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const handleQuitGame = () => {
    setCurrentGame(null);
  };

  const renderGame = () => {
    if (!currentGame) return null;

    const gameProps = {
      photos,
      onQuit: handleQuitGame
    };

    switch (currentGame) {
      case 'sequence':
        return <SequenceGame {...gameProps} />;
      case 'missing':
        return <MissingPhotoGame {...gameProps} />;
      case 'speed':
        return <SpeedGame {...gameProps} />;
      case 'associations':
        return <AssociationsGame {...gameProps} />;
      case 'puzzle':
        return <PuzzleGame {...gameProps} />;
      case 'chronological':
        return <ChronologicalGame {...gameProps} />;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: 'white' }}>
        Chargement...
      </div>
    );
  }

  return (
    <>
      <Header />

      <PhotoUploader
        photos={photos}
        onAddPhotos={addPhotos}
        onDeletePhoto={deletePhoto}
        onClearAll={clearAllPhotos}
        onDownload={downloadPhotos}
      />

      <GameSelector photos={photos} onSelectGame={handleSelectGame} />

      <div ref={gameAreaRef}>
        {renderGame()}
      </div>
    </>
  );
}

export default App;
