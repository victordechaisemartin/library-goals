const DB = 'my-library-photos';
const STORE = 'photos';

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

/** Load multiple keys in one transaction. Missing keys are absent from the result. */
export function loadPhotos(keys: string[]): Promise<Record<string, string>> {
  return open().then((db) => new Promise((res, rej) => {
    const out: Record<string, string> = {};
    if (keys.length === 0) { res(out); return; }
    const tx = db.transaction(STORE);
    let n = keys.length;
    for (const k of keys) {
      const req = tx.objectStore(STORE).get(k);
      req.onsuccess = () => {
        if (req.result) out[k] = req.result as string;
        if (--n === 0) res(out);
      };
      req.onerror = () => rej(req.error);
    }
  }));
}

export async function savePhoto(key: string, dataUrl: string): Promise<void> {
  const db = await open();
  return new Promise((res, rej) => {
    const req = db.transaction(STORE, 'readwrite').objectStore(STORE).put(dataUrl, key);
    req.onsuccess = () => res();
    req.onerror = () => rej(req.error);
  });
}

/** Scale-and-crop an image file to target dimensions, return a JPEG data URL. */
export function resizeToDataUrl(file: File, w = 200, h = 140): Promise<string> {
  return new Promise((res) => {
    const img = new Image();
    const src = URL.createObjectURL(file);
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      // cover-fit: scale to fill then centre-crop
      const scale = Math.max(w / img.width, h / img.height);
      const sw = w / scale, sh = h / scale;
      const sx = (img.width - sw) / 2, sy = (img.height - sh) / 2;
      c.getContext('2d')!.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
      URL.revokeObjectURL(src);
      res(c.toDataURL('image/jpeg', 0.82));
    };
    img.src = src;
  });
}
