/**
 * The local vault. Browser only.
 *
 * Scanned images are stored in this browser's IndexedDB, encrypted with
 * AES-GCM. The key is generated on the device as a non-extractable
 * CryptoKey: scripts can use it to encrypt and decrypt, but its bytes
 * cannot be read or exported, and it never leaves this browser.
 *
 * What this protects: the images are unreadable in a copy of the
 * browser's storage files, and the server never sees them at all.
 * What it does not protect against: someone using this unlocked browser
 * profile, who can open the app just like the owner.
 */

const DB_NAME = "docvault";
const DB_VERSION = 1;
const KEYS = "keys";
const SCANS = "scans";
const MASTER_KEY = "master";

type StoredScan = {
  id: string;
  iv: Uint8Array<ArrayBuffer>;
  data: ArrayBuffer;
  type: string;
};

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(KEYS)) db.createObjectStore(KEYS);
      if (!db.objectStoreNames.contains(SCANS)) db.createObjectStore(SCANS, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("indexeddb-open-failed"));
  });
}

function run<T>(
  db: IDBDatabase,
  store: string,
  mode: IDBTransactionMode,
  operation: (objectStore: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, mode);
    const request = operation(transaction.objectStore(store));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error ?? new Error("indexeddb-transaction-failed"));
    transaction.onabort = () => reject(transaction.error ?? new Error("indexeddb-transaction-aborted"));
  });
}

async function masterKey(db: IDBDatabase): Promise<CryptoKey> {
  const existing = await run<CryptoKey | undefined>(db, KEYS, "readonly", (store) => store.get(MASTER_KEY));
  if (existing) return existing;

  const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  // `add` fails if another tab stored a key first. Then use that one.
  try {
    await run(db, KEYS, "readwrite", (store) => store.add(key, MASTER_KEY));
    return key;
  } catch {
    const winner = await run<CryptoKey | undefined>(db, KEYS, "readonly", (store) => store.get(MASTER_KEY));
    if (!winner) throw new Error("vault-key-unavailable");
    return winner;
  }
}

export function localVaultAvailable(): boolean {
  return typeof indexedDB !== "undefined" && typeof crypto !== "undefined" && Boolean(crypto.subtle);
}

/** Encrypts and stores the scan for a document. */
export async function saveScan(documentId: string, image: Blob): Promise<void> {
  const db = await open();
  try {
    const key = await masterKey(db);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, await image.arrayBuffer());
    const record: StoredScan = { id: documentId, iv, data, type: image.type || "image/jpeg" };
    await run(db, SCANS, "readwrite", (store) => store.put(record));
  } finally {
    db.close();
  }
}

/** Returns the decrypted scan, or null when this device does not hold it. */
export async function loadScan(documentId: string): Promise<Blob | null> {
  const db = await open();
  try {
    const record = await run<StoredScan | undefined>(db, SCANS, "readonly", (store) => store.get(documentId));
    if (!record) return null;
    const key = await masterKey(db);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: record.iv }, key, record.data);
    return new Blob([plain], { type: record.type });
  } finally {
    db.close();
  }
}

export async function deleteScan(documentId: string): Promise<void> {
  const db = await open();
  try {
    await run(db, SCANS, "readwrite", (store) => store.delete(documentId));
  } finally {
    db.close();
  }
}

/**
 * Asks the browser not to evict this site's storage under pressure.
 * iOS grants it most readily to an app added to the Home Screen.
 */
export async function requestPersistence(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}
