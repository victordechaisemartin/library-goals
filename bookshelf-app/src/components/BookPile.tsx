import type { CSSProperties } from 'react';
import type { Book } from '../types';
import { PILE_SPOTS, deriveStyle, hash01, layoutPiles, spineInk, thickness } from '../lib/shelfLayout';

/** Unread books stacked on the desk, newest on top. */
export function BookPiles({ unread, onOpen, onOpenAll }: { unread: Book[]; onOpen: (id: string) => void; onOpenAll?: () => void }) {
  const { stacks, hidden } = layoutPiles(unread);
  return (
    <>
      {stacks.map((stack, i) =>
        stack.length === 0 ? null : (
          <div key={i} className="pile" style={{ left: PILE_SPOTS[i] }}>
            {stack.map((b) => {
              const t = thickness(b.pages);
              const w = 124 + Math.round(hash01(b.id + 'w') * 30);
              const dx = Math.round((hash01(b.id + 'x') - 0.5) * 14);
              const rot = ((hash01(b.id + 'r') - 0.5) * 4).toFixed(2);
              return (
                <button
                  key={b.id}
                  className={`pile-book pile-book-${deriveStyle(b)}`}
                  data-pile-id={b.id}
                  style={
                    {
                      width: w,
                      height: t,
                      backgroundColor: b.color,
                      color: spineInk(b.color),
                      fontSize: t < 18 ? 8.5 : t < 26 ? 10 : 11.5,
                      '--dx': `${dx}px`,
                      '--rot': `${rot}deg`,
                    } as CSSProperties
                  }
                  title={`${b.title} — ${b.author}`}
                  aria-label={`${b.title} by ${b.author}, to read`}
                  onClick={() => onOpen(b.id)}
                >
                  <span className="pile-title">{b.title}</span>
                  {t >= 22 && <span className="pile-author">{b.author.split(' ').slice(-1)[0]}</span>}
                  {b.currentlyReading && <span className="pile-bookmark" aria-hidden />}
                </button>
              );
            })}
          </div>
        ),
      )}
      {hidden > 0 && (
        <button className="pile-more" onClick={onOpenAll} aria-label={`${hidden} more books to read – open list`}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden focusable="false">
            <rect x="1"   y="9.5" width="12" height="2.5" rx="0.5" fill="currentColor"/>
            <rect x="2"   y="6"   width="10" height="2.5" rx="0.5" fill="currentColor" opacity="0.8"/>
            <rect x="3"   y="2.5" width="8"  height="2.5" rx="0.5" fill="currentColor" opacity="0.6"/>
          </svg>
          +{hidden} more
        </button>
      )}
    </>
  );
}
