import type { Book } from '../types';
import { BookPiles } from './BookPile';

function Monitor({ books }: { books: Book[] }) {
  const read = books.filter((b) => b.status === 'read');
  const year = new Date().getFullYear();
  const thisYear = read.filter((b) => b.readAt?.startsWith(String(year))).length;
  const last = [...read].sort((a, b) => (b.shelvedAt ?? 0) - (a.shelvedAt ?? 0))[0];
  const pages = read.reduce((s, b) => s + (b.pages ?? 0), 0);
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

      {/* Small succulent on the desk, to the left of the monitor */}
      <svg width={28} height={34} viewBox="0 0 28 34" fill="none" aria-hidden
           style={{ position: 'absolute', left: 572, top: 618, zIndex: 4, pointerEvents: 'none' }}>
        <path d="M 4 30 L 6 24 L 22 24 L 24 30 Z" fill="#b5604a"/>
        <rect x={4} y={30} width={20} height={3} rx={1} fill="#954e3c"/>
        <rect x={4} y={22} width={20} height={3} rx={1} fill="#c47050"/>
        <ellipse cx={14} cy={24} rx={9} ry={1.8} fill="#3d2510"/>
        {[0, 60, 120, 180, 240, 300].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const cx = 14 + Math.cos(rad) * 4;
          const cy = 14 + Math.sin(rad) * 3.5;
          return <ellipse key={i} cx={cx} cy={cy} rx={3} ry={5}
                          fill={i % 2 === 0 ? '#6aaa48' : '#5a9440'}
                          transform={`rotate(${angle + 90} ${cx} ${cy})`}/>;
        })}
        <circle cx={14} cy={14} r={3} fill="#8aca60"/>
      </svg>

      {unread.length === 0 && <div className="empty-desk">Your desk is clear ✓</div>}
    </>
  );
}
