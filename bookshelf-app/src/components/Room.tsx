import { useEffect, useState, type ReactNode } from 'react';
import { STAGE_H, STAGE_W } from '../lib/shelfLayout';

/** Fixed-size stage (like a painting) scaled to fit any window. */
export function Room({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  return (
    <div className="viewport">
      <div
        className="stage"
        style={{ width: STAGE_W, height: STAGE_H, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <div className="wall" />
        <div className="room-light" aria-hidden />
        <div className="ceiling-light" aria-hidden />
        <div className="lens-flare f1" aria-hidden />
        <div className="lens-flare f2" aria-hidden />
        {children}
        <div className="floor" aria-hidden />
        <div className="room-vignette" aria-hidden />
      </div>
    </div>
  );
}
