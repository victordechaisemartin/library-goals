import { hash01 } from '../lib/shelfLayout';

// Placeholder "photos" in the colours of the collage in the photo.
// Phase 4: replace with your own pictures.
const SCENES = [
  ['#8fb8de', '#d9c3a5'], // sky + beach
  ['#5d86b5', '#2f5a3a'], // sky + trees
  ['#2a2a35', '#c99a7c'], // night party
  ['#f0e6d6', '#3a3a3a'], // suits
  ['#a7c7e7', '#6b8f4e'], // field
  ['#1d2b44', '#e0b08a'], // evening
  ['#d7d2c8', '#8a6a52'], // indoor
  ['#76a6c9', '#e9e1cf'], // snow
  ['#3b3b3b', '#b98b6e'], // dim selfie
  ['#e9a86a', '#4a3b2f'], // sunset
];

const COLS = 12;
const ROWS = 6;

export function PhotoWall() {
  const tiles = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const k = `${r}-${c}`;
      const [sky, ground] = SCENES[Math.floor(hash01(k) * SCENES.length)];
      const split = 35 + Math.round(hash01(k + 's') * 35);
      const people = hash01(k + 'p') > 0.35;
      tiles.push(
        <span
          key={k}
          className="photo"
          style={{
            background: `linear-gradient(${sky} 0 ${split}%, ${ground} ${split}% 100%)`,
            transform: `rotate(${(hash01(k + 'r') - 0.5) * 3}deg)`,
          }}
        >
          {people && (
            <span
              className="photo-people"
              style={{ left: `${15 + hash01(k + 'x') * 40}%` }}
            />
          )}
        </span>,
      );
    }
  }
  return (
    <div className="photo-wall" aria-hidden>
      <div className="photo-grid">{tiles}</div>
      <span className="photo-portrait" />
    </div>
  );
}
