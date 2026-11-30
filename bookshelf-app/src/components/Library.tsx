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

/* ── SVG-drawn decor objects ── */

function Duck({ h }: { h: number }) {
  return (
    <span className="decor" style={{ width: 40 }} aria-hidden>
      <svg width={40} height={Math.min(h, 56)} viewBox="0 0 40 56" fill="none" preserveAspectRatio="xMidYMax meet">
        <ellipse cx={20} cy={38} rx={15} ry={12} fill="#f5b820"/>
        <path d="M 5 35 Q 1 28 4 22" stroke="#d4961c" strokeWidth={2.5} fill="none" strokeLinecap="round"/>
        <circle cx={30} cy={24} r={9} fill="#f5b820"/>
        <path d="M 39 23 L 38 20 L 36 23 L 38 26 Z" fill="#e07820"/>
        <path d="M 10 36 Q 16 30 22 34" stroke="#d4961c" strokeWidth={1.5} fill="none"/>
        <circle cx={33} cy={22} r={2} fill="#2a1808"/>
        <circle cx={34} cy={21.5} r={.7} fill="white" fillOpacity={.6}/>
        <path d="M 24 20 Q 22 24 24 30" stroke="rgba(255,250,200,.4)" strokeWidth={2} fill="none"/>
        <ellipse cx={19} cy={53} rx={13} ry={2} fill="rgba(0,0,0,.18)"/>
      </svg>
    </span>
  );
}

function Trophy({ h }: { h: number }) {
  return (
    <span className="decor" style={{ width: 44 }} aria-hidden>
      <svg width={44} height={Math.min(h, 68)} viewBox="0 0 44 68" fill="none" preserveAspectRatio="xMidYMax meet">
        <ellipse cx={22} cy={67} rx={12} ry={1.5} fill="rgba(0,0,0,.2)"/>
        <rect x={8} y={56} width={28} height={6} rx={2} fill="#b8922a"/>
        <rect x={12} y={62} width={20} height={4} rx={1.5} fill="#8a6a1a"/>
        <rect x={19} y={48} width={6} height={10} fill="#c9a030"/>
        <path d="M 10 20 L 10 44 L 14 48 L 30 48 L 34 44 L 34 20 Q 34 8 22 6 Q 10 8 10 20 Z" fill="#d4b040"/>
        <path d="M 10 20 Q 2 26 10 36" stroke="#b8922a" strokeWidth={3} fill="none" strokeLinecap="round"/>
        <path d="M 34 20 Q 42 26 34 36" stroke="#b8922a" strokeWidth={3} fill="none" strokeLinecap="round"/>
        <ellipse cx={22} cy={10} rx={12} ry={4} fill="#c9a030"/>
        <rect x={15} y={14} width={4} height={24} rx={2} fill="white" fillOpacity={.22}/>
        <text x={22} y={34} textAnchor="middle" fontSize={10} fill="#b8922a" fontFamily="serif">★</text>
      </svg>
    </span>
  );
}

function Vase({ h }: { h: number }) {
  return (
    <span className="decor" style={{ width: 40 }} aria-hidden>
      <svg width={40} height={Math.min(h, 68)} viewBox="0 0 40 68" fill="none" preserveAspectRatio="xMidYMax meet">
        <ellipse cx={20} cy={66} rx={11} ry={1.5} fill="rgba(0,0,0,.18)"/>
        <ellipse cx={20} cy={61} rx={10} ry={3} fill="#954e3c"/>
        <path d="M 12 61 Q 4 52 6 32 Q 8 18 20 12 Q 32 18 34 32 Q 36 52 28 61 Z" fill="#b87040"/>
        <rect x={16} y={8} width={8} height={6} fill="#b87040"/>
        <ellipse cx={20} cy={8} rx={8} ry={3.5} fill="#c47850"/>
        <path d="M 12 36 Q 4 36 7 26" stroke="#9e5e38" strokeWidth={2.5} fill="none" strokeLinecap="round"/>
        <path d="M 28 36 Q 36 36 33 26" stroke="#9e5e38" strokeWidth={2.5} fill="none" strokeLinecap="round"/>
        <path d="M 15 24 Q 13 36 15 54" stroke="rgba(255,200,160,.35)" strokeWidth={3} fill="none" strokeLinecap="round"/>
        <path d="M 10 44 Q 20 46 30 44" stroke="#954e3c" strokeWidth={1} fill="none"/>
        <path d="M 10 48 Q 20 50 30 48" stroke="#954e3c" strokeWidth={1} fill="none"/>
      </svg>
    </span>
  );
}

function Knights({ h }: { h: number }) {
  const svgH = Math.min(h, 56);
  return (
    <span className="decor" style={{ width: 58 }} aria-hidden>
      <svg width={58} height={svgH} viewBox="0 0 58 56" fill="none" preserveAspectRatio="xMidYMax meet">
        {[0, 20, 39].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <rect x={1} y={47} width={16} height={5} rx={1.5} fill="#888898"/>
            <path d="M 5 47 L 7 33 L 11 33 L 13 47" fill="#9a9aaa"/>
            <path d="M 7 33 Q 7 22 9 15 Q 11 15 12 22 L 13 33" fill="#9a9aaa"/>
            <path d="M 7 19 Q 5 9 9 3 Q 14 3 15 9 L 13 19" fill="#9a9aaa"/>
            <polygon points="9,3 11,0 13,3" fill="#9a9aaa"/>
            <circle cx={13.5} cy={9} r={1.2} fill="#444"/>
            <path d="M 8 5 Q 7 11 8 24" stroke="rgba(255,255,255,.26)" strokeWidth={1.5} fill="none"/>
          </g>
        ))}
      </svg>
    </span>
  );
}

function Orbs({ h }: { h: number }) {
  return (
    <span className="decor" style={{ width: 74 }} aria-hidden>
      <svg width={74} height={Math.min(h, 40)} viewBox="0 0 74 40" fill="none">
        <defs>
          <radialGradient id="orb-teal" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#c4f1f2"/>
            <stop offset="45%" stopColor="#1d7f86"/>
            <stop offset="80%" stopColor="#0d4048"/>
          </radialGradient>
          <radialGradient id="orb-grn" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#cdf2c4"/>
            <stop offset="45%" stopColor="#2f8a3f"/>
            <stop offset="82%" stopColor="#134a1d"/>
          </radialGradient>
        </defs>
        <circle cx={17} cy={18} r={17} fill="url(#orb-teal)"/>
        <circle cx={57} cy={18} r={17} fill="url(#orb-grn)"/>
        <ellipse cx={17} cy={37} rx={14} ry={2} fill="rgba(0,0,0,.2)"/>
        <ellipse cx={57} cy={37} rx={14} ry={2} fill="rgba(0,0,0,.2)"/>
      </svg>
    </span>
  );
}

function Frame({ h }: { h: number }) {
  return (
    <span className="decor" style={{ width: 56 }} aria-hidden>
      <svg width={56} height={Math.min(h, 70)} viewBox="0 0 56 70" fill="none" preserveAspectRatio="xMidYMax meet">
        <ellipse cx={28} cy={68} rx={18} ry={1.5} fill="rgba(0,0,0,.18)"/>
        <rect x={2} y={2} width={52} height={64} rx={2} fill="#3a2a1c"/>
        <rect x={5} y={5} width={46} height={58} rx={1} fill="#2a1e12"/>
        <rect x={7} y={7} width={42} height={56} fill="#7ab0d4"/>
        <path d="M 7 30 L 20 18 L 30 26 L 40 16 L 49 24 L 49 44 L 7 44 Z" fill="#4a7040"/>
        <rect x={7} y={44} width={42} height={19} fill="#c8a870"/>
        <rect x={2} y={2} width={52} height={3} rx={2} fill="#6a4a2c" fillOpacity={.45}/>
        <rect x={2} y={2} width={3} height={64} fill="#6a4a2c" fillOpacity={.28}/>
      </svg>
    </span>
  );
}

function Decor({ kind, innerHeight }: { kind: DecorKind; innerHeight: number }) {
  const h = innerHeight;
  switch (kind) {
    case 'knights':  return <Knights h={h} />;
    case 'orbs':     return <Orbs h={h} />;
    case 'duck':     return <Duck h={h} />;
    case 'trophy':   return <Trophy h={h} />;
    case 'vase':     return <Vase h={h} />;
    case 'frame':    return <Frame h={h} />;
    case 'bottles':  return <Bottles h={h} />;
    case 'plant':    return <Plant h={h} />;
    case 'medals':   return <Medals h={h} />;
    case 'bookends': return <Bookends h={h} />;
    case 'antique-books': return null; // rendered separately before the spacer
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
