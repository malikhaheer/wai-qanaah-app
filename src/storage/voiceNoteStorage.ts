import { JournalEntry } from '../types/journal';

const VOICE_DB_NAME = 'wai_qanaah_voice_notes_db';
const VOICE_STORE_NAME = 'voice_notes';

interface StoredVoiceNoteRecord {
  id: string;
  blob: Blob;
  savedAt: string;
}

function openVoiceDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(VOICE_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(VOICE_STORE_NAME)) {
        db.createObjectStore(VOICE_STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open voice notes database'));
  });
}

export async function saveVoiceNoteBlob(id: string, blob: Blob): Promise<void> {
  const db = await openVoiceDB();
  const record: StoredVoiceNoteRecord = {
    id,
    blob,
    savedAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(VOICE_STORE_NAME, 'readwrite');
    const store = tx.objectStore(VOICE_STORE_NAME);
    const req = store.put(record);
    req.onsuccess = () => resolve();
    req.onerror = () =>
      reject(req.error ?? new Error('Failed to save voice note'));
  });
}

export async function loadVoiceNoteBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openVoiceDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(VOICE_STORE_NAME, 'readonly');
      const store = tx.objectStore(VOICE_STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => {
        const record = req.result as StoredVoiceNoteRecord | undefined;
        resolve(record?.blob ?? null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteVoiceNoteBlob(id: string): Promise<void> {
  try {
    const db = await openVoiceDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(VOICE_STORE_NAME, 'readwrite');
      const store = tx.objectStore(VOICE_STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore deletion errors
  }
}

export async function deleteVoiceNoteBlobs(ids: string[]): Promise<void> {
  await Promise.all(ids.map((id) => deleteVoiceNoteBlob(id)));
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error('Read failed'));
    reader.readAsDataURL(blob);
  });
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'audio/webm' });
}

export async function exportVoiceNoteBlobs(
  entries: JournalEntry[]
): Promise<Record<string, { mimeType: string; base64: string }>> {
  const out: Record<string, { mimeType: string; base64: string }> = {};
  for (const entry of entries) {
    for (const note of entry.voiceNotes ?? []) {
      const blob = await loadVoiceNoteBlob(note.id);
      if (!blob) continue;
      try {
        const base64 = await blobToBase64(blob);
        if (base64) {
          out[note.id] = {
            mimeType: blob.type || note.mimeType || 'audio/webm',
            base64,
          };
        }
      } catch {
        // Skip unreadable blob
      }
    }
  }
  return out;
}

export async function importVoiceNoteBlobs(
  blobs?: Record<string, { mimeType: string; base64: string }>
): Promise<void> {
  if (!blobs || typeof blobs !== 'object') return;
  for (const [id, data] of Object.entries(blobs)) {
    if (!data?.base64) continue;
    try {
      const existing = await loadVoiceNoteBlob(id);
      if (existing) continue;
      const blob = base64ToBlob(data.base64, data.mimeType);
      await saveVoiceNoteBlob(id, blob);
    } catch {
      // Ignore individual blob restore failures
    }
  }
}

export function formatVoiceDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
