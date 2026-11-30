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
  onAdd,
  onOpenDrawer,
}: {
  books: Book[];
  onOpen: (id: string) => void;
  onAdd: () => void;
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

      <BookPiles unread={unread} onOpen={onOpen} />

      <button className="sticky-note" onClick={onAdd}>
        <span>+ Add a book</span>
        <small>to my pile</small>
      </button>

      {unread.length === 0 && <div className="empty-desk">Your desk is clear ✓</div>}
    </>
  );
}
