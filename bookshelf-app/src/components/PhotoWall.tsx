import { useEffect, useRef, useState } from 'react';
import { hash01 } from '../lib/shelfLayout';
import { loadPhotos, resizeToDataUrl, savePhoto } from '../lib/photoDB';

// Varied scene palette: landscapes, cityscapes, indoor shots
const SCENES: Array<[string, string, 'land' | 'city' | 'indoor']> = [
  ['#8fb8de', '#d9c3a5', 'land'],
  ['#5d86b5', '#2f5a3a', 'land'],
  ['#a7c7e7', '#6b8f4e', 'land'],
  ['#76a6c9', '#e9e1cf', 'land'],
  ['#e9a86a', '#4a3b2f', 'land'],
  ['#2a3540', '#3a4a5a', 'city'],
  ['#1d2b44', '#e0b08a', 'city'],
  ['#232a35', '#8fa0b5', 'city'],
  ['#2a2a35', '#c99a7c', 'indoor'],
  ['#f0e6d6', '#3a3a3a', 'indoor'],
  ['#d7d2c8', '#8a6a52', 'indoor'],
  ['#3b3b3b', '#b98b6e', 'indoor'],
];

const COLS = 12;
const ROWS = 6;
const PORTRAIT_KEY = 'photo-wall:portrait';

function allKeys(): string[] {
  const keys: string[] = [PORTRAIT_KEY];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) keys.push(`photo-wall:${r}-${c}`);
  return keys;
}

export function PhotoWall() {
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingKey = useRef('');

  useEffect(() => {
    loadPhotos(allKeys()).then(setPhotos);
  }, []);

  const upload = (key: string) => {
    pendingKey.current = key;
    fileRef.current?.click();
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isPortrait = pendingKey.current === PORTRAIT_KEY;
    const dataUrl = await resizeToDataUrl(file, isPortrait ? 160 : 200, isPortrait ? 110 : 140);
    await savePhoto(pendingKey.current, dataUrl);
    setPhotos((prev) => ({ ...prev, [pendingKey.current]: dataUrl }));
    e.target.value = '';
  };

  const tiles = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const k = `photo-wall:${r}-${c}`;
      const photo = photos[k];
      const [sky, ground, type] = SCENES[Math.floor(hash01(`${r}-${c}`) * SCENES.length)];
      const split = 35 + Math.round(hash01(`${r}-${c}s`) * 35);
      const people = type !== 'city' && hash01(`${r}-${c}p`) > 0.35;
      tiles.push(
        <span key={k} className="photo" role="button" tabIndex={0} aria-label="Click to upload a photo"
          onClick={() => upload(k)} onKeyDown={(e) => e.key === 'Enter' && upload(k)}
          style={photo ? undefined : {
            background: `linear-gradient(${sky} 0 ${split}%, ${ground} ${split}% 100%)`,
            transform: `rotate(${(hash01(`${r}-${c}r`) - 0.5) * 3}deg)`,
          }}>
          {photo
            ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            : people && <span className="photo-people" style={{ left: `${15 + hash01(`${r}-${c}x`) * 40}%` }} />
          }
        </span>,
      );
    }
  }

  const portrait = photos[PORTRAIT_KEY];

  return (
    <div className="photo-wall">
      <div className="photo-grid">{tiles}</div>
      <span className="photo-portrait" role="button" tabIndex={0} aria-label="Click to upload portrait photo"
        onClick={() => upload(PORTRAIT_KEY)} onKeyDown={(e) => e.key === 'Enter' && upload(PORTRAIT_KEY)}>
        {portrait && <img src={portrait} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
      </span>
      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onFile} />
    </div>
  );
}
