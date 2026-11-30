import { useEffect, useState, type ReactNode } from 'react';
import { STAGE_H, STAGE_W, hash01 } from '../lib/shelfLayout';

const DUST_COUNT = 18;
function Dust() {
  return (
    <div className="dust" aria-hidden>
      {Array.from({ length: DUST_COUNT }, (_, i) => (
        <span key={i} className="dust-p" style={{
          left: Math.round(hash01(`d${i}x`) * 1440),
          top: Math.round(hash01(`d${i}y`) * 820 + 40),
          '--dur': `${(12 + hash01(`d${i}u`) * 20).toFixed(1)}s`,
          '--dl': `${-(hash01(`d${i}l`) * 25).toFixed(1)}s`,
        } as React.CSSProperties} />
      ))}
    </div>
  );
}

/** Fixed-size stage (like a painting) scaled to fit any window. */
export function Room({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1);
  const [evening, setEvening] = useState(() => new Date().getHours() >= 20);

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  useEffect(() => {
    const check = () => setEvening(new Date().getHours() >= 20);
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="viewport">
      <div
        className={`stage${evening ? ' evening' : ''}`}
        style={{ width: STAGE_W, height: STAGE_H, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <div className="wall" />
        <div className="room-light" aria-hidden />
        <div className="ceiling-light" aria-hidden />
        <Dust />
        {children}
        <div className="floor" aria-hidden />
        <div className="room-vignette" aria-hidden />
      </div>
    </div>
  );
}
