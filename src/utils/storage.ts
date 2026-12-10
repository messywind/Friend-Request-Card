import type { FriendCardState } from '../types/card';

const stateKey = 'card_state_v4';
interface ImageRecord { id: string; blob: Blob; createdAt: number }
const images = new Map<string, ImageRecord>();
let connection: Promise<IDBDatabase> | undefined;

function database() {
  return connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('hoshimusubi_db', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('blobs', { keyPath: 'id' });
      request.result.createObjectStore('kv');
    };
    request.onblocked = () => reject(new Error('其他标签页正在使用草稿数据库'));
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); connection = undefined; };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  }).catch(error => { connection = undefined; throw error; });
}

function read<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function newImageId() {
  // getRandomValues also works on local-network HTTP deployments.
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
}

export function registerImage(blob: Blob, id = 'idb://img_' + newImageId()) {
  const url = URL.createObjectURL(blob);
  images.set(url, { id, blob, createdAt: Date.now() });
  return url;
}

function imageSources(state: FriendCardState) {
  return [
    state.avatar, state.contact.qrCode,
    ...state.photos.map(photo => photo.image),
    ...Object.values(state.modules).flatMap(module => module.items.map(item => item.image)),
  ];
}

// Only transform image fields. User-entered text may itself look like a URL.
function mapImages(state: FriendCardState, map: (src: string) => string) {
  const copy = structuredClone(state);
  copy.avatar = map(copy.avatar);
  copy.contact.qrCode = map(copy.contact.qrCode);
  for (const item of [...copy.photos, ...Object.values(copy.modules).flatMap(m => m.items)]) {
    item.image = map(item.image);
  }
  return copy;
}

export async function importLegacyImages(state: FriendCardState) {
  const urls = new Map<string, string>();
  for (const src of new Set(imageSources(state))) {
    if (!src?.startsWith('data:image/')) continue;
    const blob = await (await fetch(src)).blob();
    urls.set(src, registerImage(blob));
  }
  return mapImages(state, src => urls.get(src) ?? src);
}

export async function loadCard() {
  const db = await database();
  const tx = db.transaction(['kv', 'blobs']);
  const state: FriendCardState | undefined = await read(tx.objectStore('kv').get(stateKey));
  if (!state) return;
  const refs = new Map<string, string>();
  for (const src of imageSources(state)) {
    if (src?.startsWith('idb://')) refs.set(src, '');
  }
  await Promise.all(Array.from(refs.keys(), async id => {
    const record = await read(tx.objectStore('blobs').get(id));
    if (!record) throw new Error('保存的图片缺失');
    refs.set(id, registerImage(record.blob, id));
  }));
  return mapImages(state, src => refs.get(src) ?? src);
}

export async function saveCard(state: FriendCardState) {
  const records = new Map<string, ImageRecord>();
  const snapshot = mapImages(state, src => {
    const entry = images.get(src);
    if (!entry) return src;
    records.set(entry.id, entry);
    return entry.id;
  });
  const db = await database();
  const tx = db.transaction(['kv', 'blobs'], 'readwrite');
  const completed = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error('保存中断'));
  });
  const store = tx.objectStore('blobs');
  const keys = store.getAllKeys();
  keys.onsuccess = () => {
    const existing = new Set(keys.result);
    for (const id of existing) if (!records.has(String(id))) store.delete(id);
    for (const record of records.values()) {
      if (!existing.has(record.id)) store.put(record);
    }
    tx.objectStore('kv').put(snapshot, stateKey);
  };
  await completed;
}

export function releaseRemovedImages(previous: FriendCardState, current: FriendCardState) {
  const removed = new Set(imageSources(previous));
  for (const src of imageSources(current)) removed.delete(src);
  for (const src of removed) {
    if (images.delete(src)) URL.revokeObjectURL(src);
  }
}
