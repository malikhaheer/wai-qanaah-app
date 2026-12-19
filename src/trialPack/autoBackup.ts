import { BackupFrequency } from './packConfig';

const HANDLE_DB_NAME = 'wai_qanaah_backup_handle_db';
const HANDLE_STORE_NAME = 'handles';
const FOLDER_KEY = 'auto_backup_dir';

interface DirHandleLike {
  name: string;
  queryPermission?: (opts: { mode: 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>;
  requestPermission?: (opts: { mode: 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>;
  getFileHandle: (name: string, opts: { create: boolean }) => Promise<{
    createWritable: () => Promise<{
      write: (data: string) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
}

export function isFolderPickerSupported(): boolean {
  return typeof window !== 'undefined' && 'showDirectoryPicker' in window;
}

function openHandleDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(HANDLE_DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(HANDLE_STORE_NAME)) {
        req.result.createObjectStore(HANDLE_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open handle DB'));
  });
}

async function saveFolderHandle(handle: DirHandleLike): Promise<void> {
  const db = await openHandleDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(HANDLE_STORE_NAME, 'readwrite');
    const req = tx.objectStore(HANDLE_STORE_NAME).put(handle, FOLDER_KEY);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function loadFolderHandle(): Promise<DirHandleLike | null> {
  try {
    const db = await openHandleDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(HANDLE_STORE_NAME, 'readonly');
      const req = tx.objectStore(HANDLE_STORE_NAME).get(FOLDER_KEY);
      req.onsuccess = () => resolve((req.result as DirHandleLike | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function pickAutoBackupFolder(): Promise<string | null> {
  if (!isFolderPickerSupported()) return null;
  try {
    const picker = (window as unknown as {
      showDirectoryPicker: (opts?: { mode?: 'readwrite' }) => Promise<DirHandleLike>;
    }).showDirectoryPicker;
    const handle = await picker({ mode: 'readwrite' });
    await saveFolderHandle(handle);
    return handle.name || 'Selected Folder';
  } catch {
    return null;
  }
}

export async function writeBackupToLinkedFolder(
  fileName: string,
  jsonContent: string
): Promise<boolean> {
  try {
    const handle = await loadFolderHandle();
    if (!handle) return false;
    let perm = handle.queryPermission
      ? await handle.queryPermission({ mode: 'readwrite' })
      : 'granted';
    if (perm !== 'granted' && handle.requestPermission) {
      perm = await handle.requestPermission({ mode: 'readwrite' });
    }
    if (perm !== 'granted') return false;

    const fileHandle = await handle.getFileHandle(fileName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(jsonContent);
    await writable.close();
    return true;
  } catch {
    return false;
  }
}

export function isAutoBackupDue(
  frequency: BackupFrequency,
  lastBackupIso: string | null,
  nowMs = Date.now()
): boolean {
  if (frequency === 'off') return false;
  if (!lastBackupIso) return true;
  const lastMs = new Date(lastBackupIso).getTime();
  if (!Number.isFinite(lastMs)) return true;
  const intervalMs = frequency === 'daily' ? 24 * 3600_000 : 7 * 24 * 3600_000;
  return nowMs - lastMs >= intervalMs;
}
