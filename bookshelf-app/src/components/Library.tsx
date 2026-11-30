import type { Book } from '../types';
import { BOARD, SHELVES, layoutShelves, type Bay, type DecorKind, type ShelfDef } from '../lib/shelfLayout';
import { BookSpine } from './BookSpine';
import { PhotoWall } from './PhotoWall';

function Decor({ kind }: { kind: DecorKind }) {
  switch (kind) {
    case 'knights':
      return (
        <span className="decor decor-knights" aria-hidden>
          <span>♞</span><span>♘</span><span>♞</span>
        </span>
      );
    case 'orbs':
      return (
        <span className="decor decor-orbs" aria-hidden>
          <span className="orb teal" /><span className="orb green" />
        </span>
      );
    case 'duck':
      return <span className="decor decor-emoji" aria-hidden>🐤</span>;
    case 'trophy':
      return <span className="decor decor-emoji" aria-hidden>🏆</span>;
    case 'vase':
      return <span className="decor decor-emoji" aria-hidden>🏺</span>;
    case 'frame':
      return (
        <span className="decor decor-frame" aria-hidden>
          <span />
        </span>
      );
  }
}

function Shelf({
  shelf,
  books,
  onOpen,
  plaque,
}: {
  shelf: ShelfDef;
  books: Book[];
  onOpen: (id: string) => void;
  plaque?: string;
}) {
  const inner = shelf.height - BOARD;
  return (
    <div className={`shelf shelf-${shelf.bay}`} style={{ height: shelf.height }}>
      <div className="shelf-row" style={{ height: inner }}>
        {books.map((b) => (
          <BookSpine key={b.id} book={b} innerHeight={inner} onOpen={onOpen} />
        ))}
        {plaque && <span className="plaque">{plaque}</span>}
        <span className="shelf-spacer" />
        {shelf.decor.map((d) => (
          <Decor key={d} kind={d} />
        ))}
      </div>
      <div className="shelf-board" />
    </div>
  );
}

export function Library({ readBooks, onOpen }: { readBooks: Book[]; onOpen: (id: string) => void }) {
  const { byShelf, overflow } = layoutShelves(readBooks);
  const shelvesOf = (bay: Bay) => SHELVES.filter((s) => s.bay === bay);
  const lastShelf = SHELVES[SHELVES.length - 1].id;

  const plaqueFor = (id: string) => {
    if (readBooks.length === 0 && id === 'c1') return 'Finished books will land here';
    if (overflow > 0 && id === lastShelf) return `+${overflow} more`;
    return undefined;
  };

  const renderBay = (bay: Bay) => (
    <div className={`bay bay-${bay}`}>
      <div className="bay-crown" />
      <div className="bay-shelves">
        {shelvesOf(bay).map((s) => (
          <Shelf key={s.id} shelf={s} books={byShelf[s.id]} onOpen={onOpen} plaque={plaqueFor(s.id)} />
        ))}
      </div>
      {bay === 'center' && <PhotoWall />}
    </div>
  );

  return (
    <div className="library">
      {renderBay('left')}
      {renderBay('center')}
      {renderBay('right')}
    </div>
  );
}
