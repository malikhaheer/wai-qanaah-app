import { JournalEntry } from '../types/journal';
import { PhotoAttachmentMeta } from './trialPackTypes';

const PHOTO_DB_NAME = 'wai_qanaah_photo_attachments_db';
const PHOTO_STORE_NAME = 'photos';
const MAX_PHOTO_WIDTH = 1200;
const PHOTO_QUALITY = 0.78;

interface StoredPhotoRecord {
  id: string;
  blob: Blob;
  savedAt: string;
}

function openPhotoDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(PHOTO_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PHOTO_STORE_NAME)) {
        db.createObjectStore(PHOTO_STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open photo storage'));
  });
}

export async function savePhotoBlob(id: string, blob: Blob): Promise<void> {
  const db = await openPhotoDB();
  const record: StoredPhotoRecord = {
    id,
    blob,
    savedAt: new Date().toISOString(),
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE_NAME, 'readwrite');
    const req = tx.objectStore(PHOTO_STORE_NAME).put(record);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Failed to store photo'));
  });
}

export async function loadPhotoBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openPhotoDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE_NAME, 'readonly');
      const req = tx.objectStore(PHOTO_STORE_NAME).get(id);
      req.onsuccess = () => {
        const record = req.result as StoredPhotoRecord | undefined;
        resolve(record?.blob ?? null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deletePhotoBlob(id: string): Promise<void> {
  try {
    const db = await openPhotoDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE_NAME, 'readwrite');
      const req = tx.objectStore(PHOTO_STORE_NAME).delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore delete failures
  }
}

export async function deletePhotoBlobs(ids: string[]): Promise<void> {
  await Promise.all(ids.map((id) => deletePhotoBlob(id)));
}

/**
 * Compresses an uploaded image file locally via HTML Canvas before saving to IndexedDB.
 */
export async function compressAndSavePhoto(file: File): Promise<PhotoAttachmentMeta> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read image'));
      el.src = objectUrl;
    });

    const scale = img.naturalWidth > MAX_PHOTO_WIDTH ? MAX_PHOTO_WIDTH / img.naturalWidth : 1;
    const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
    const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error('Image compression failed'));
        },
        'image/jpeg',
        PHOTO_QUALITY
      );
    });

    const id = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await savePhotoBlob(id, blob);

    return {
      id,
      mimeType: 'image/jpeg',
      width: targetW,
      height: targetH,
      createdAt: new Date().toISOString(),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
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
  return new Blob([bytes], { type: mimeType || 'image/jpeg' });
}

export async function exportPhotoBlobs(
  entries: JournalEntry[]
): Promise<Record<string, { mimeType: string; base64: string }>> {
  const out: Record<string, { mimeType: string; base64: string }> = {};
  for (const entry of entries) {
    for (const photo of entry.photos ?? []) {
      const blob = await loadPhotoBlob(photo.id);
      if (!blob) continue;
      try {
        const base64 = await blobToBase64(blob);
        if (base64) {
          out[photo.id] = { mimeType: blob.type || photo.mimeType || 'image/jpeg', base64 };
        }
      } catch {
        // Skip unreadable photo
      }
    }
  }
  return out;
}

export async function importPhotoBlobs(
  blobs?: Record<string, { mimeType: string; base64: string }>
): Promise<void> {
  if (!blobs || typeof blobs !== 'object') return;
  for (const [id, data] of Object.entries(blobs)) {
    if (!data?.base64) continue;
    try {
      const existing = await loadPhotoBlob(id);
      if (existing) continue;
      const blob = base64ToBlob(data.base64, data.mimeType);
      await savePhotoBlob(id, blob);
    } catch {
      // Ignore individual restore failure
    }
  }
}
