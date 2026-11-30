import type { Book } from '../types';
import { BOARD, DECOR_WIDTH, SHELVES, layoutShelves, type Bay, type DecorItem, type ShelfDef } from '../lib/shelfLayout';
import { BookSpine } from './BookSpine';
import { PhotoWall } from './PhotoWall';

/* ── SVG decor loaded from src/assets/decor/ ── */

const decorUrls = import.meta.glob<string>('../assets/decor/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function getDecorUrl(key: string): string | undefined {
  return decorUrls[`../assets/decor/${key}.svg`];
}

/** Keys that are plants — get the sway animation and slightly larger display size. */
const PLANT_KEYS = new Set(['cactus', 'golden-pothos', 'peperomia']);

const PLANT_SWAY: Record<string, string> = {
  'cactus':        'plant-sway-1',
  'golden-pothos': 'plant-sway-2',
  'peperomia':     'plant-sway-3',
};

function Decor({ item, innerHeight }: { item: DecorItem; innerHeight: number }) {
  const url = getDecorUrl(item.key);
  if (!url) return null;

  const isPlant = PLANT_KEYS.has(item.key);
  const size = DECOR_WIDTH[item.key] ?? 52;
  const displayH = Math.round(innerHeight * (isPlant ? 0.78 : 0.58));
  const displayW = displayH; // all SVGs are 512×512 squares

  return (
    <span
      className={`decor ${isPlant ? PLANT_SWAY[item.key] ?? '' : ''}`}
      style={{ width: size }}
      aria-hidden
    >
      <img
        src={url}
        alt=""
        width={displayW}
        height={displayH}
        style={{
          display: 'block',
          transform: item.mirror ? 'scaleX(-1)' : undefined,
          filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.30)) drop-shadow(0 1px 2px rgba(160,100,40,0.20))',
          objectFit: 'contain',
        }}
      />
    </span>
  );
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
        {shelf.decor.filter((d) => d.side === 'left').map((d, i) => (
          <Decor key={`l${i}`} item={d} innerHeight={inner} />
        ))}
        {books.map((b) => (
          <BookSpine key={b.id} book={b} innerHeight={inner} onOpen={onOpen} />
        ))}
        {plaque && <span className="plaque">{plaque}</span>}
        <span className="shelf-spacer" />
        {shelf.decor.filter((d) => d.side !== 'left').map((d, i) => (
          <Decor key={`r${i}`} item={d} innerHeight={inner} />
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
          <Shelf
            key={s.id}
            shelf={s}
            books={byShelf[s.id]}
            onOpen={onOpen}
            plaque={plaqueFor(s.id)}
          />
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
