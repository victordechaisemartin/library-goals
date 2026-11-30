import type { Book } from '../types';
import { heightRatio, spineInk, thickness } from '../lib/shelfLayout';

/** A finished book standing on a shelf. */
export function BookSpine({
  book,
  innerHeight,
  onOpen,
}: {
  book: Book;
  innerHeight: number;
  onOpen: (id: string) => void;
}) {
  const w = thickness(book.pages);
  const h = Math.round(innerHeight * heightRatio(book));
  return (
    <button
      className="spine"
      data-shelf-id={book.id}
      style={{ width: w, height: h, backgroundColor: book.color, color: spineInk(book.color) }}
      title={`${book.title} — ${book.author}`}
      aria-label={`${book.title} by ${book.author}, read`}
      onClick={() => onOpen(book.id)}
    >
      <span className="spine-band top" />
      <span className="spine-title" style={{ fontSize: w < 18 ? 8 : w < 26 ? 9.5 : 11 }}>
        {book.title}
      </span>
      <span className="spine-band bottom" />
    </button>
  );
}
