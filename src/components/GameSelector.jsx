import './GameSelector.css';

const GAME_MODES = [
  {
    id: 'sequence',
    name: 'Mémorisation de Séquence',
    description: 'Mémorisez l\'ordre des photos affichées',
    minPhotos: 3,
    icon: '🔢'
  },
  {
    id: 'missing',
    name: 'Photo Manquante',
    description: 'Trouvez quelle photo a disparu',
    minPhotos: 4,
    icon: '❓'
  },
  {
    id: 'speed',
    name: 'Test de Rapidité',
    description: 'Cliquez sur la photo cible le plus vite possible',
    minPhotos: 4,
    icon: '⚡'
  },
  {
    id: 'associations',
    name: 'Associations',
    description: 'Créez des histoires pour associer des paires de photos',
    minPhotos: 4,
    icon: '🔗'
  },
  {
    id: 'puzzle',
    name: 'Puzzle',
    description: 'Reconstituez l\'image en réorganisant les pièces',
    minPhotos: 1,
    icon: '🧩'
  },
  {
    id: 'chronological',
    name: 'Ordre Chronologique',
    description: 'Classez vos photos du plus ancien au plus récent',
    minPhotos: 4,
    icon: '📅'
  }
];

export default function GameSelector({ photos, onSelectGame }) {
  const canPlayGame = (minPhotos) => photos.length >= minPhotos;

  return (
    <div className="container">
      <h2 className="section-title">Étape 2 : Choisissez votre jeu</h2>
      <p className="section-description">
        Sélectionnez un mode de jeu pour commencer l'entraînement
      </p>

      <div className="game-grid">
        {GAME_MODES.map(game => {
          const canPlay = canPlayGame(game.minPhotos);

          return (
            <div
              key={game.id}
              className={`game-card ${!canPlay ? 'disabled' : ''}`}
              onClick={() => canPlay && onSelectGame(game.id)}
            >
              <div className="game-icon">{game.icon}</div>
              <h3 className="game-name">{game.name}</h3>
              <p className="game-description">{game.description}</p>
              {!canPlay && (
                <div className="game-requirement">
                  Nécessite {game.minPhotos} photo(s) minimum
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { GAME_MODES };
