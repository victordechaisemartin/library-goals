import type { Book } from '../types';
import { deriveStyle, heightRatio, spineInk, thickness } from '../lib/shelfLayout';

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
  const style = deriveStyle(book);
  const ink = spineInk(book.color);

  const titleStyle = {
    fontSize: w < 18 ? 8 : w < 26 ? 9.5 : 11,
    fontFamily: style === 'paperback' ? 'system-ui, -apple-system, sans-serif' : undefined,
    fontVariantCaps: style === 'cloth' ? ('small-caps' as const) : undefined,
  };

  return (
    <button
      className={`spine spine-${style}`}
      data-shelf-id={book.id}
      style={{ width: w, height: h, backgroundColor: book.color, color: ink }}
      title={`${book.title} — ${book.author}`}
      aria-label={`${book.title} by ${book.author}, read`}
      onClick={() => onOpen(book.id)}
    >
      <span className="spine-band top" />
      <span className="spine-title" style={titleStyle}>{book.title}</span>
      <span className="spine-band bottom" />
      {style === 'paperback' && w >= 16 && <span className="spine-publisher">◆</span>}
    </button>
  );
}
