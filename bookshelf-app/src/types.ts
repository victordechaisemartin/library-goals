export type BookStatus = 'unread' | 'read';

export type Book = {
  id: string;
  title: string;
  author: string;
  /** Drives the spine thickness. */
  pages?: number;
  /** Spine colour (any CSS colour). */
  color: string;
  status: BookStatus;
  /** ISO date the book was added — order in the pile. */
  addedAt: string;
  /** ISO date (YYYY-MM-DD) the book was finished. */
  readAt?: string;
  /** Timestamp the book went into the library — order on the shelves. */
  shelvedAt?: number;
  /** 1–5 */
  rating?: number;
  review?: string;
  learnings?: string[];
  /** Visual binding style. If absent, derived from the book id. */
  bookStyle?: 'leather' | 'cloth' | 'paperback';
  notionId?: string;
  category?: string;
  language?: 'FR' | 'EN';
  summary?: string;
  /** ISO date (YYYY-MM-DD) the book was started. */
  startedAt?: string;
  currentlyReading?: boolean;
  onDesk?: boolean;
};

export type ReadDetails = {
  readAt: string;
  rating?: number;
  review?: string;
  learnings?: string[];
};

export type NewBook = Pick<Book, 'title' | 'author' | 'pages' | 'color' | 'bookStyle'>;

/** Leather and paperback tones taken from the photo. */
export const SPINE_COLORS = [
  '#6e1f24', // oxblood
  '#8b2c2c', // burgundy
  '#4a2a1a', // chocolate
  '#7a4a26', // tan leather
  '#23402f', // forest
  '#1f2f4d', // navy
  '#2b2b2e', // black
  '#a8823c', // ochre
  '#e7c430', // yellow paperback
  '#8cb6d6', // sky blue
  '#efe9dc', // cream
  '#b5523b', // terracotta
];
