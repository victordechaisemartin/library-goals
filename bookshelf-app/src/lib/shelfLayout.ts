import type { Book } from '../types';

/** The room is drawn on a fixed stage and scaled to fit the window. */
export const STAGE_W = 1440;
export const STAGE_H = 960;

export type Bay = 'left' | 'center' | 'right';

export type DecorItem = { key: string; mirror?: boolean; side?: 'left' | 'right' };

export type ShelfDef = {
  id: string;
  bay: Bay;
  /** Usable width for books + decor, in stage px. */
  width: number;
  /** Shelf height including the board, in stage px. */
  height: number;
  decor: DecorItem[];
};

export const BOARD = 14;

/** Width each decor item occupies in the shelf capacity calculation (stage px). */
export const DECOR_WIDTH: Record<string, number> = {
  'baseball-glove': 56,
  'cactus':         70,
  'cognac':         48,
  'golden-pothos':  72,
  'golden-retriever': 56,
  'penguin':        52,
  'peperomia':      68,
  'pirate-hat':     56,
  'trophy':         52,
};

const CENTER_W = 536;
const SIDE_W = 316;

/*
 * Placement plan (each object once, plants up to 3-4×, side:'left' = left end of shelf):
 *   golden-pothos: c0, l0(left), r4(mirror)   + desk
 *   cactus: c1(left), l3, r2(mirror)
 *   peperomia: l2(left), r0, r3(mirror)
 *   baseball-glove: l2   cognac: l4   golden-retriever: r1
 *   penguin: l1   pirate-hat: c1   trophy: c2
 */
export const SHELVES: ShelfDef[] = [
  { id: 'c0', bay: 'center', width: CENTER_W, height: 112, decor: [{ key: 'golden-pothos' }] },
  { id: 'c1', bay: 'center', width: CENTER_W, height: 112, decor: [{ key: 'cactus', side: 'left' }, { key: 'pirate-hat' }] },
  { id: 'c2', bay: 'center', width: CENTER_W, height: 112, decor: [{ key: 'trophy' }] },
  { id: 'l0', bay: 'left',   width: SIDE_W,  height: 108, decor: [{ key: 'golden-pothos', side: 'left' }] },
  { id: 'l1', bay: 'left',   width: SIDE_W,  height: 108, decor: [{ key: 'penguin' }] },
  { id: 'l2', bay: 'left',   width: SIDE_W,  height: 108, decor: [{ key: 'peperomia', side: 'left' }, { key: 'baseball-glove' }] },
  { id: 'l3', bay: 'left',   width: SIDE_W,  height: 108, decor: [{ key: 'cactus' }] },
  { id: 'l4', bay: 'left',   width: SIDE_W,  height: 108, decor: [{ key: 'cognac' }] },
  { id: 'r0', bay: 'right',  width: SIDE_W,  height: 108, decor: [{ key: 'peperomia' }] },
  { id: 'r1', bay: 'right',  width: SIDE_W,  height: 108, decor: [{ key: 'golden-retriever' }] },
  { id: 'r2', bay: 'right',  width: SIDE_W,  height: 108, decor: [{ key: 'cactus', mirror: true }] },
  { id: 'r3', bay: 'right',  width: SIDE_W,  height: 108, decor: [{ key: 'peperomia', mirror: true }] },
  { id: 'r4', bay: 'right',  width: SIDE_W,  height: 108, decor: [{ key: 'golden-pothos', mirror: true }] },
];

/** Stable pseudo-random number in [0, 1) from a string — so each book keeps its look. */
export function hash01(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

/** Spine thickness in stage px, from the page count. */
export function thickness(pages?: number): number {
  const p = pages ?? 250;
  return Math.round(Math.min(40, Math.max(12, 9 + p / 30)));
}

/** Book height on the shelf as a share of the shelf's inner height. */
export function heightRatio(book: Book): number {
  return 0.68 + hash01(book.id + 'h') * 0.28;
}

/** Binding style: explicit bookStyle or derived from the id so it's always stable. */
export function deriveStyle(book: Book): 'leather' | 'cloth' | 'paperback' {
  if (book.bookStyle) return book.bookStyle;
  const h = hash01(book.id + 'style');
  return h < 0.42 ? 'leather' : h < 0.78 ? 'cloth' : 'paperback';
}

/** Readable title colour on a spine: dark ink on light covers, gold on dark leather. */
export function spineInk(color: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return '#e8cf8a';
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.35 ? '#2b1d10' : '#e8cf8a';
}

const GAP = 1;

/**
 * Puts read books on shelves in the order they were shelved:
 * center bay first (most visible), then left, then right.
 */
export function layoutShelves(readBooks: Book[]) {
  const sorted = [...readBooks].sort((a, b) => (a.shelvedAt ?? 0) - (b.shelvedAt ?? 0));
  const byShelf: Record<string, Book[]> = Object.fromEntries(SHELVES.map((s) => [s.id, []]));
  let shelfIdx = 0;
  let used = 0;
  let overflow = 0;

  const capacity = (s: ShelfDef) =>
    s.width - s.decor.reduce((sum, d) => sum + (DECOR_WIDTH[d.key] ?? 0) + 6, 0);

  for (const book of sorted) {
    const w = thickness(book.pages) + GAP;
    while (shelfIdx < SHELVES.length && used + w > capacity(SHELVES[shelfIdx])) {
      shelfIdx++;
      used = 0;
    }
    if (shelfIdx >= SHELVES.length) {
      overflow++;
      continue;
    }
    byShelf[SHELVES[shelfIdx].id].push(book);
    used += w;
  }
  return { byShelf, overflow };
}

/** Pile stacks on the desk: positions in stage px (left edge of the stack). */
export const PILE_SPOTS = [120, 290, 900, 1070];
export const PILE_MAX_HEIGHT = 400;
const MAX_PILE_BOOKS = 20;

export function layoutPiles(unread: Book[]) {
  // Priority: oldest regular → pinned (onDesk) → currently reading (always on top of pile 0)
  const reading = unread.filter((b) => b.currentlyReading);
  const pinned  = unread.filter((b) => b.onDesk && !b.currentlyReading);
  const rest    = unread.filter((b) => !b.onDesk && !b.currentlyReading)
    .sort((a, b) => a.addedAt.localeCompare(b.addedAt));
  const sorted  = [...rest, ...pinned, ...reading];

  // Reverse-fill so highest-priority books land at the TOP of pile 0.
  const toFill = [...sorted].reverse();
  const stacks: Book[][] = [[]];
  let h = 0;
  let hidden = 0;
  for (const book of toFill) {
    const t = thickness(book.pages);
    const full = h + t > PILE_MAX_HEIGHT || stacks[stacks.length - 1].length >= MAX_PILE_BOOKS;
    if (full && stacks[stacks.length - 1].length > 0) {
      if (stacks.length >= PILE_SPOTS.length) {
        hidden++;
        continue;
      }
      stacks.push([]);
      h = 0;
    }
    stacks[stacks.length - 1].push(book);
    h += t;
  }
  // Re-invert each stack: reading ends up last (= top, with column-reverse flex).
  stacks.forEach((s) => s.reverse());
  return { stacks, hidden };
}
