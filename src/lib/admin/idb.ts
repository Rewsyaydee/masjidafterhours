/** Tiny promise wrapper around the admin IndexedDB database. */

const DB_NAME = "mah-admin";
const DB_VERSION = 1;

export type StoreName = "drafts" | "media";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("This browser does not support saving drafts."));
  }
  if (dbPromise) return dbPromise;

  const promise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("drafts")) db.createObjectStore("drafts");
      if (!db.objectStoreNames.contains("media")) db.createObjectStore("media");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open browser storage."));
    request.onblocked = () => reject(new Error("Browser storage is blocked by another tab."));
  });

  dbPromise = promise;
  void promise.catch(() => {
    if (dbPromise === promise) dbPromise = null;
  });
  return promise;
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Browser storage request failed."));
  });
}

export async function idbGet<T>(store: StoreName, key: string): Promise<T | undefined> {
  const db = await openDatabase();
  const tx = db.transaction(store, "readonly");
  return requestToPromise<T | undefined>(tx.objectStore(store).get(key));
}

export async function idbPut<T>(store: StoreName, key: string, value: T): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(store, "readwrite");
  await requestToPromise(tx.objectStore(store).put(value, key));
}

export async function idbDelete(store: StoreName, key: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(store, "readwrite");
  await requestToPromise(tx.objectStore(store).delete(key));
}

export async function idbGetAll<T>(store: StoreName): Promise<T[]> {
  const db = await openDatabase();
  const tx = db.transaction(store, "readonly");
  return requestToPromise<T[]>(tx.objectStore(store).getAll());
}

export async function idbClear(store: StoreName): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(store, "readwrite");
  await requestToPromise(tx.objectStore(store).clear());
}
