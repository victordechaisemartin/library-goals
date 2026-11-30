import { hash01 } from '../lib/shelfLayout';
import { SPINE_COLORS } from '../types';
import type { Book } from '../types';
import notionBooks from './notion-books.json';

type NotionBook = {
  notionId: string;
  status: 'read' | 'reading' | 'unread';
  title: string;
  author?: string;
  category?: string;
  language?: 'FR' | 'EN';
  rating?: number;
  started?: string;
  finished?: string;
  summary?: string;
  addedAt: string;
};

const LEATHER = ['#6e1f24', '#8b2c2c', '#4a2a1a', '#7a4a26', '#a8823c'];
const DARK    = ['#1f2f4d', '#2b2b2e', '#23402f', '#6e1f24'];
const BRIGHT  = ['#e7c430', '#8cb6d6', '#efe9dc', '#b5523b', '#a8823c'];

function colorForCategory(id: string, category?: string): string {
  let palette: string[];
  if (['Classic Literature', 'Historical', 'Philosophy'].includes(category ?? '')) {
    palette = LEATHER;
  } else if (['Science Fiction', 'Mystery', 'Thriller', 'Horror'].includes(category ?? '')) {
    palette = DARK;
  } else if (['Self-help', 'Non-fiction', 'Graphic Novel'].includes(category ?? '')) {
    palette = BRIGHT;
  } else {
    palette = SPINE_COLORS;
  }
  return palette[Math.floor(hash01(id + 'nc') * palette.length)];
}

function styleForCategory(category?: string): Book['bookStyle'] {
  if (['Classic Literature', 'Historical', 'Philosophy'].includes(category ?? '')) return 'leather';
  if (['Science Fiction', 'Mystery', 'Thriller', 'Horror'].includes(category ?? '')) return 'cloth';
  if (['Self-help', 'Non-fiction', 'Graphic Novel'].includes(category ?? '')) return 'paperback';
  return undefined;
}

export function normalizeForCompare(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
}

export function mapNotionBooks(): Book[] {
  return (notionBooks as NotionBook[]).map((n) => {
    const id = `notion-${n.notionId}`;
    const color = colorForCategory(id, n.category);
    const bookStyle = styleForCategory(n.category);

    if (n.status === 'read') {
      return {
        id,
        title: n.title,
        author: n.author ?? '',
        color,
        bookStyle,
        status: 'read' as const,
        addedAt: n.addedAt,
        readAt: n.finished,
        shelvedAt: n.finished ? new Date(n.finished).getTime() : undefined,
        startedAt: n.started,
        rating: n.rating,
        summary: n.summary,
        category: n.category,
        language: n.language,
        notionId: n.notionId,
      };
    }

    return {
      id,
      title: n.title,
      author: n.author ?? '',
      color,
      bookStyle,
      status: 'unread' as const,
      addedAt: n.addedAt,
      currentlyReading: n.status === 'reading' || undefined,
      startedAt: n.started,
      summary: n.summary,
      category: n.category,
      language: n.language,
      notionId: n.notionId,
    };
  });
}
