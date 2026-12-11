const AUDIO_DB_NAME = 'wai_qanaah_audio_db';
const AUDIO_STORE_NAME = 'custom_tracks';
const CUSTOM_TRACK_KEY = 'active_custom_track';

export interface StoredCustomTrack {
  name: string;
  type: string;
  blob: Blob;
  savedAt: string;
}

function openAudioDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(AUDIO_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
        db.createObjectStore(AUDIO_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open audio database'));
  });
}

export async function saveCustomAudioFile(file: File): Promise<StoredCustomTrack> {
  const db = await openAudioDB();
  const track: StoredCustomTrack = {
    name: file.name,
    type: file.type || 'audio/mpeg',
    blob: file,
    savedAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
    const store = tx.objectStore(AUDIO_STORE_NAME);
    const req = store.put(track, CUSTOM_TRACK_KEY);
    req.onsuccess = () => resolve(track);
    req.onerror = () => reject(req.error ?? new Error('Failed to save audio file'));
  });
}

export async function loadCustomAudioFile(): Promise<StoredCustomTrack | null> {
  try {
    const db = await openAudioDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const store = tx.objectStore(AUDIO_STORE_NAME);
      const req = store.get(CUSTOM_TRACK_KEY);
      req.onsuccess = () => {
        const result = req.result as StoredCustomTrack | undefined;
        resolve(result ?? null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function clearCustomAudioFile(): Promise<void> {
  try {
    const db = await openAudioDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      const store = tx.objectStore(AUDIO_STORE_NAME);
      const req = store.delete(CUSTOM_TRACK_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore cleanup errors
  }
}
