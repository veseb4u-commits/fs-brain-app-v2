import { useRef, useState } from 'react';
import './PhotoUploader.css';

export default function PhotoUploader({ photos, onAddPhotos, onDeletePhoto, onClearAll, onDownload }) {
  const fileInputRef = useRef(null);
  const [message, setMessage] = useState(null);

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    // Filter for image files only
    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    if (imageFiles.length === 0) {
      showMessage('Veuillez sélectionner des fichiers image', 'error');
      return;
    }

    if (imageFiles.length !== files.length) {
      showMessage('Certains fichiers ont été ignorés (non-images)', 'warning');
    }

    const count = await onAddPhotos(imageFiles);
    showMessage(`${count} photo(s) ajoutée(s) avec succès !`, 'success');

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearAll = () => {
    if (photos.length === 0) return;

    if (window.confirm('Êtes-vous sûr de vouloir supprimer toutes les photos ?')) {
      onClearAll();
      showMessage('Toutes les photos ont été supprimées', 'info');
    }
  };

  const handleDownload = () => {
    if (photos.length === 0) {
      showMessage('Aucune photo à télécharger', 'warning');
      return;
    }

    onDownload();
    showMessage('Photos téléchargées avec succès !', 'success');
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="container">
      <h2 className="section-title">Étape 1 : Téléchargez vos photos</h2>
      <p className="section-description">
        Ajoutez au moins 6 photos pour jouer à tous les jeux. Plus vous en ajoutez, plus ce sera amusant !
      </p>

      {message && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="upload-controls">
        <input
          ref={fileInputRef}
          type="file"
          id="photoInput"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
        />
        <label htmlFor="photoInput" className="btn btn-primary">
          Ajouter des photos
        </label>

        {photos.length > 0 && (
          <>
            <button onClick={handleDownload} className="btn btn-warning">
              Télécharger ({photos.length})
            </button>
            <button onClick={handleClearAll} className="btn btn-danger">
              Tout supprimer
            </button>
          </>
        )}
      </div>

      {photos.length === 0 ? (
        <div className="empty-state">
          <p>Aucune photo téléchargée. Commencez par ajouter des photos !</p>
        </div>
      ) : (
        <div className="photos-grid">
          {photos.map(photo => (
            <div key={photo.id} className="photo-item">
              <img src={photo.src} alt={photo.name} />
              <button
                className="delete-btn"
                onClick={() => onDeletePhoto(photo.id)}
                title="Supprimer"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="photo-count">
        {photos.length} photo(s) disponible(s)
      </div>
    </div>
  );
}
