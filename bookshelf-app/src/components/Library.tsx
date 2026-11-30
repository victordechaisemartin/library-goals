import type { Book } from '../types';
import { BOARD, DECOR_WIDTH, SHELVES, layoutShelves, thickness, type Bay, type DecorKind, type ShelfDef } from '../lib/shelfLayout';
import { BookSpine } from './BookSpine';
import { PhotoWall } from './PhotoWall';

/* ── Antique leather volumes that fill remaining space on the top shelf ── */

const ANTIQUE_COLORS = ['#6e1f24', '#4a2a1a', '#1f2f4d', '#8b2c2c', '#23402f', '#7a4a26'];
const ANTIQUE_W = [15, 19, 14, 22, 17, 16, 20, 14, 18];

function AntiqueBooks({ availableWidth, innerHeight }: { availableWidth: number; innerHeight: number }) {
  const books: Array<{ w: number; color: string }> = [];
  let used = 0;
  for (let i = 0; used + ANTIQUE_W[i % ANTIQUE_W.length] + 1 <= availableWidth; i++) {
    const w = ANTIQUE_W[i % ANTIQUE_W.length];
    books.push({ w, color: ANTIQUE_COLORS[i % ANTIQUE_COLORS.length] });
    used += w + 1;
  }
  if (books.length === 0) return null;
  const h = Math.round(innerHeight * 0.9);
  return (
    <span style={{ display: 'flex', alignItems: 'flex-end', gap: 1, flexShrink: 0 }} aria-hidden>
      {books.map((b, i) => (
        <span key={i} className="antique-spine" style={{ width: b.w, height: h, backgroundColor: b.color }} />
      ))}
    </span>
  );
}

/* ── Inline SVG decor objects ── */

function Bottles({ h }: { h: number }) {
  return (
    <span className="decor" style={{ width: 48 }} aria-hidden>
      <svg width={48} height={Math.min(h, 72)} viewBox="0 0 48 72" fill="none">
        {/* Green glass bottle */}
        <rect x={4} y={22} width={11} height={44} rx={4} fill="#5e9870" fillOpacity={.72}/>
        <rect x={7} y={12} width={6} height={12} fill="#5e9870" fillOpacity={.72}/>
        <rect x={8} y={9} width={4} height={4} rx={1} fill="#2d5a3c"/>
        <rect x={6} y={22} width={2} height={30} rx={1} fill="white" fillOpacity={.2}/>
        {/* Amber bottle */}
        <rect x={22} y={30} width={14} height={36} rx={4} fill="#b8872e" fillOpacity={.78}/>
        <rect x={26} y={18} width={6} height={14} fill="#b8872e" fillOpacity={.78}/>
        <rect x={27} y={15} width={4} height={4} rx={1} fill="#6e4a12"/>
        <rect x={23} y={30} width={2.5} height={24} rx={1} fill="white" fillOpacity={.18}/>
        {/* Contact shadows */}
        <ellipse cx={9.5} cy={70} rx={9} ry={1.5} fill="rgba(0,0,0,.18)"/>
        <ellipse cx={29} cy={70} rx={10} ry={1.5} fill="rgba(0,0,0,.18)"/>
      </svg>
    </span>
  );
}

function Plant({ h }: { h: number }) {
  return (
    <span className="decor" style={{ width: 44 }} aria-hidden>
      <svg width={44} height={Math.min(h, 68)} viewBox="0 0 44 68" fill="none">
        {/* Terracotta pot */}
        <path d="M 10 54 L 12 44 L 32 44 L 34 54 Z" fill="#b5604a"/>
        <rect x={10} y={54} width={24} height={6} rx={1} fill="#954e3c"/>
        <rect x={11} y={42} width={22} height={4} rx={1} fill="#c47050"/>
        {/* Soil */}
        <ellipse cx={22} cy={44} rx={10} ry={2.5} fill="#3d2510"/>
        {/* Stem */}
        <rect x={21} y={28} width={2} height={16} fill="#4a3520"/>
        {/* Leaves */}
        <ellipse cx={22} cy={28} rx={6} ry={9} fill="#4a7c45" transform="rotate(-20 22 28)"/>
        <ellipse cx={22} cy={28} rx={6} ry={9} fill="#5a9450" transform="rotate(20 22 28)"/>
        <ellipse cx={22} cy={22} rx={5} ry={8} fill="#5a9850" transform="rotate(-5 22 22)"/>
        <ellipse cx={15} cy={32} rx={4} ry={7} fill="#4d8048" transform="rotate(-35 15 32)"/>
        <ellipse cx={29} cy={32} rx={4} ry={7} fill="#4d8048" transform="rotate(35 29 32)"/>
        <ellipse cx={22} cy={66} rx={12} ry={1.5} fill="rgba(0,0,0,.18)"/>
      </svg>
    </span>
  );
}

function Medals({ h }: { h: number }) {
  return (
    <span className="decor" style={{ width: 36, alignItems: 'flex-start' }} aria-hidden>
      <svg width={36} height={Math.min(h, 80)} viewBox="0 0 36 80" fill="none">
        {/* Hanging bar */}
        <rect x={4} y={2} width={28} height={4} rx={2} fill="#8a7a68"/>
        {/* Blue ribbon + gold medal */}
        <rect x={9} y={6} width={4} height={30} fill="#3060a8"/>
        <circle cx={11} cy={42} r={8} fill="#c4a632"/>
        <circle cx={11} cy={42} r={6} fill="#d4b840"/>
        <circle cx={11} cy={42} r={3.5} fill="#b89228"/>
        <circle cx={9.5} cy={40.5} r={1.8} fill="white" fillOpacity={.4}/>
        {/* Red ribbon + silver medal */}
        <rect x={23} y={6} width={4} height={36} fill="#b03028"/>
        <circle cx={25} cy={48} r={7} fill="#aaa0a0"/>
        <circle cx={25} cy={48} r={5} fill="#c8c0c0"/>
        <circle cx={25} cy={48} r={3} fill="#909090"/>
        <circle cx={23.5} cy={46.5} r={1.5} fill="white" fillOpacity={.35}/>
      </svg>
    </span>
  );
}

function Bookends({ h }: { h: number }) {
  return (
    <span className="decor" style={{ width: 50 }} aria-hidden>
      <svg width={50} height={Math.min(h, 60)} viewBox="0 0 50 60" fill="none">
        {/* Left brass bookend — L bracket */}
        <rect x={2} y={6} width={6} height={48} rx={1.5} fill="#907235"/>
        <rect x={2} y={51} width={18} height={6} rx={1.5} fill="#907235"/>
        <rect x={3} y={7} width={2.5} height={38} rx={1} fill="rgba(255,220,80,.28)"/>
        {/* Right bookend */}
        <rect x={42} y={6} width={6} height={48} rx={1.5} fill="#907235"/>
        <rect x={30} y={51} width={18} height={6} rx={1.5} fill="#907235"/>
        <rect x={43} y={7} width={2.5} height={38} rx={1} fill="rgba(255,220,80,.28)"/>
        {/* Contact shadows */}
        <ellipse cx={10} cy={59} rx={9} ry={1} fill="rgba(0,0,0,.2)"/>
        <ellipse cx={40} cy={59} rx={9} ry={1} fill="rgba(0,0,0,.2)"/>
      </svg>
    </span>
  );
}

/* ── Existing decor (emoji ones replaced in item 4) ── */

function Decor({ kind, innerHeight }: { kind: DecorKind; innerHeight: number }) {
  const h = innerHeight;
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
    case 'bottles':
      return <Bottles h={h} />;
    case 'plant':
      return <Plant h={h} />;
    case 'medals':
      return <Medals h={h} />;
    case 'bookends':
      return <Bookends h={h} />;
    case 'antique-books':
      return null; // rendered separately before the spacer
  }
}

function Shelf({
  shelf,
  books,
  onOpen,
  plaque,
  booksUsedWidth,
}: {
  shelf: ShelfDef;
  books: Book[];
  onOpen: (id: string) => void;
  plaque?: string;
  booksUsedWidth: number;
}) {
  const inner = shelf.height - BOARD;
  const hasAntiqueBooks = shelf.decor.includes('antique-books');
  const otherDecor = shelf.decor.filter((d) => d !== 'antique-books');
  const otherDecorW = otherDecor.filter((d) => DECOR_WIDTH[d] > 0).reduce((sum, d) => sum + DECOR_WIDTH[d] + 6, 0);
  // Available width for antique books = shelf width minus real books minus other decor minus a small margin
  const antiqueBooksW = hasAntiqueBooks
    ? Math.max(0, shelf.width - booksUsedWidth - otherDecorW - 16)
    : 0;

  return (
    <div className={`shelf shelf-${shelf.bay}`} style={{ height: shelf.height }}>
      <div className="shelf-row" style={{ height: inner }}>
        {books.map((b) => (
          <BookSpine key={b.id} book={b} innerHeight={inner} onOpen={onOpen} />
        ))}
        {hasAntiqueBooks && antiqueBooksW > 20 && (
          <AntiqueBooks availableWidth={antiqueBooksW} innerHeight={inner} />
        )}
        {plaque && <span className="plaque">{plaque}</span>}
        <span className="shelf-spacer" />
        {otherDecor.map((d) => (
          <Decor key={d} kind={d} innerHeight={inner} />
        ))}
      </div>
      <div className="shelf-board" />
    </div>
  );
}

export function Library({ readBooks, onOpen }: { readBooks: Book[]; onOpen: (id: string) => void }) {
  const { byShelf, usedByShelf, overflow } = layoutShelves(readBooks);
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
            booksUsedWidth={usedByShelf[s.id]}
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

// helper re-exported for thickness calculation in Shelf
export { thickness };
