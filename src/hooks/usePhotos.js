import { useState, useEffect } from 'react';

const STORAGE_KEY = 'brain_game_photos';

export function usePhotos() {
  const [photos, setPhotos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load photos from localStorage on mount
  useEffect(() => {
    const loadPhotos = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setPhotos(parsed);
        }
      } catch (error) {
        console.error('Error loading photos:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPhotos();
  }, []);

  // Save photos to localStorage whenever they change
  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
      } catch (error) {
        console.error('Error saving photos:', error);
      }
    }
  }, [photos, isLoading]);

  const addPhotos = async (files) => {
    const newPhotos = [];

    for (const file of files) {
      try {
        // Resize image to max 800x800 to save memory
        const resizedDataUrl = await resizeImage(file, 800, 800);

        const photo = {
          id: Date.now() + Math.random(),
          src: resizedDataUrl,
          name: file.name,
          uploadedAt: new Date().toISOString()
        };

        newPhotos.push(photo);
      } catch (error) {
        console.error('Error processing photo:', error);
      }
    }

    setPhotos(prev => [...prev, ...newPhotos]);
    return newPhotos.length;
  };

  const deletePhoto = (id) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  const clearAllPhotos = () => {
    setPhotos([]);
  };

  const downloadPhotos = () => {
    const dataStr = JSON.stringify(photos, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `brain_game_photos_${Date.now()}.json`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return {
    photos,
    isLoading,
    addPhotos,
    deletePhoto,
    clearAllPhotos,
    downloadPhotos
  };
}

// Helper function to resize images
function resizeImage(file, maxWidth, maxHeight) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };

      img.onerror = reject;
      img.src = e.target.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
