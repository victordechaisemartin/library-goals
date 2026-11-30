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

  // Thin spines show only the last word; medium spines shrink to fit single-line;
  // thick spines allow wrapping.
  const canWrap = w >= 28;
  const displayTitle = w < 20 ? (book.title.split(' ').pop() ?? book.title) : book.title;
  const availH = h - 34;
  const baseFs = w < 18 ? 8 : w < 26 ? 9.5 : 11;
  const fittedFs = availH / Math.max(displayTitle.length, 1);
  const fontSize = canWrap ? baseFs : Math.max(7, Math.min(baseFs, fittedFs));

  const titleStyle = {
    fontSize,
    whiteSpace: canWrap ? ('normal' as const) : ('nowrap' as const),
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
      <span className="spine-title" style={titleStyle}>{displayTitle}</span>
      <span className="spine-band bottom" />
      {style === 'paperback' && w >= 16 && <span className="spine-publisher">◆</span>}
    </button>
  );
}
