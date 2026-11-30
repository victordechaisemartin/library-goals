import type { Book } from '../types';

/** The room is drawn on a fixed stage and scaled to fit the window. */
export const STAGE_W = 1440;
export const STAGE_H = 960;

export type Bay = 'left' | 'center' | 'right';
export type DecorKind = 'knights' | 'orbs' | 'duck' | 'trophy' | 'vase' | 'frame'
  | 'antique-books' | 'bottles' | 'plant' | 'medals' | 'bookends'
  | 'pothos' | 'monstera' | 'snake-plant' | 'string-of-pearls' | 'fern' | 'succulent';

export type ShelfDef = {
  id: string;
  bay: Bay;
  /** Usable width for books + decor, in stage px. */
  width: number;
  /** Shelf height including the board, in stage px. */
  height: number;
  decor: DecorKind[];
};

export const BOARD = 14;
export const DECOR_WIDTH: Record<DecorKind, number> = {
  knights: 58,
  orbs: 74,
  duck: 40,
  trophy: 44,
  vase: 40,
  frame: 56,
  'antique-books': 0, // fills remaining space dynamically — excluded from capacity math
  bottles: 48,
  plant: 44,
  medals: 36,
  bookends: 50,
  pothos: 54,
  monstera: 66,
  'snake-plant': 36,
  'string-of-pearls': 32,
  fern: 44,
  succulent: 26,
};

const CENTER_W = 536;
const SIDE_W = 316;

export const SHELVES: ShelfDef[] = [
  { id: 'c0', bay: 'center', width: CENTER_W, height: 112, decor: ['antique-books', 'pothos', 'knights'] },
  { id: 'c1', bay: 'center', width: CENTER_W, height: 112, decor: ['medals'] },
  { id: 'c2', bay: 'center', width: CENTER_W, height: 112, decor: ['plant', 'succulent'] },
  { id: 'l0', bay: 'left', width: SIDE_W, height: 108, decor: ['pothos', 'frame', 'bookends'] },
  { id: 'l1', bay: 'left', width: SIDE_W, height: 108, decor: ['orbs', 'snake-plant'] },
  { id: 'l2', bay: 'left', width: SIDE_W, height: 108, decor: ['duck', 'succulent'] },
  { id: 'l3', bay: 'left', width: SIDE_W, height: 108, decor: ['medals', 'fern'] },
  { id: 'l4', bay: 'left', width: SIDE_W, height: 108, decor: ['bottles', 'monstera'] },
  { id: 'r0', bay: 'right', width: SIDE_W, height: 108, decor: ['pothos', 'vase', 'bottles'] },
  { id: 'r1', bay: 'right', width: SIDE_W, height: 108, decor: ['trophy', 'snake-plant'] },
  { id: 'r2', bay: 'right', width: SIDE_W, height: 108, decor: ['bookends', 'fern'] },
  { id: 'r3', bay: 'right', width: SIDE_W, height: 108, decor: ['frame', 'string-of-pearls'] },
  { id: 'r4', bay: 'right', width: SIDE_W, height: 108, decor: ['plant', 'medals'] },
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
  return Math.round(Math.min(40, Math.max(14, 10 + p / 28)));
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
  const usedByShelf: Record<string, number> = Object.fromEntries(SHELVES.map((s) => [s.id, 0]));
  let shelfIdx = 0;
  let used = 0;
  let overflow = 0;

  // antique-books (width 0) are excluded from capacity calculation — they fill remaining space
  const capacity = (s: ShelfDef) =>
    s.width - s.decor.filter((d) => DECOR_WIDTH[d] > 0).reduce((sum, d) => sum + DECOR_WIDTH[d] + 6, 0);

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
    usedByShelf[SHELVES[shelfIdx].id] = used;
  }
  return { byShelf, usedByShelf, overflow };
}

/** Pile stacks on the desk: positions in stage px (left edge of the stack). */
export const PILE_SPOTS = [452, 868, 120, 1170, 290];
export const PILE_MAX_HEIGHT = 200;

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
    if (h + t > PILE_MAX_HEIGHT && stacks[stacks.length - 1].length > 0) {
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
