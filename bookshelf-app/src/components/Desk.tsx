import type { Book } from '../types';
import { BookPiles } from './BookPile';
import { getDecorUrl } from './Library';

function Monitor({ books }: { books: Book[] }) {
  const read = books.filter((b) => b.status === 'read');
  const year = new Date().getFullYear();
  const thisYear = read.filter((b) => b.readAt?.startsWith(String(year))).length;
  const last = [...read].sort((a, b) => (b.shelvedAt ?? 0) - (a.shelvedAt ?? 0))[0];
  const pages = read.reduce((s, b) => s + (b.pages ?? 0), 0);
  const reading = books.find((b) => b.currentlyReading);
  return (
    <div className="monitor" aria-label="Reading stats">
      <div className="screen">
        <div className="screen-title">MY LIBRARY</div>
        <div className="screen-stats">
          <div><b>{read.length}</b><span>read</span></div>
          <div><b>{books.length - read.length}</b><span>to read</span></div>
          <div><b>{thisYear}</b><span>in {year}</span></div>
        </div>
        <div className="screen-line">{pages.toLocaleString('en-GB')} pages turned</div>
        {reading && <div className="screen-line reading">📖 {reading.title}</div>}
        {last && <div className="screen-line dim">Last: {last.title}</div>}
      </div>
      <div className="monitor-neck" />
      <div className="monitor-base" />
    </div>
  );
}

export function Desk({
  books,
  onOpen,
  onOpenDrawer,
}: {
  books: Book[];
  onOpen: (id: string) => void;
  onOpenDrawer: () => void;
}) {
  const unread = books.filter((b) => b.status === 'unread');
  const deskPlantUrl = getDecorUrl('golden-pothos');
  return (
    <>
      <div className="desk-top" />
      <div className="cabinets" aria-hidden>
        {Array.from({ length: 6 }, (_, i) => (
          i === 1 || i === 4 ? (
            <button key={i} className="cabinet-door drawer" onClick={onOpenDrawer} title="To-read list" aria-label="Open to-read list">
              <span className="knob" />
            </button>
          ) : (
            <div key={i} className="cabinet-door">
              <span className="knob" />
            </div>
          )
        ))}
      </div>

      <div className="riser" />
      <Monitor books={books} />
      <div className="mat" aria-hidden />
      <div className="keyboard" aria-hidden />
      <div className="mouse" aria-hidden />

      <BookPiles unread={unread} onOpen={onOpen} onOpenAll={onOpenDrawer} />

      {deskPlantUrl && (
        <img
          src={deskPlantUrl}
          alt=""
          width={48}
          height={48}
          aria-hidden
          style={{
            position: 'absolute',
            left: 462,
            top: 614,
            zIndex: 4,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.3))',
            transform: 'scaleX(-1)',
          }}
        />
      )}

      {unread.length === 0 && <div className="empty-desk">Your desk is clear ✓</div>}
    </>
  );
}
