import type { Book } from '../types';

// Example books so the room isn't empty on first launch.
// Remove them from the app (open a book → Remove) or use "Start empty" in the menu.
const t = Date.UTC(2026, 0, 1);

export const SEED_BOOKS: Book[] = [
  {
    id: 'seed-1', title: 'Born to Run', author: 'Christopher McDougall', pages: 287,
    color: '#b5523b', status: 'read', addedAt: '2025-11-02', readAt: '2026-01-14', shelvedAt: t + 1,
    rating: 5,
    review: 'Example review — replace with yours. A great story that makes you want to go for a run.',
    learnings: ['Running can be playful, not only training', 'Form matters more than shoes'],
  },
  {
    id: 'seed-2', title: 'Sapiens', author: 'Yuval Noah Harari', pages: 443,
    color: '#e7c430', status: 'read', addedAt: '2025-10-10', readAt: '2026-02-20', shelvedAt: t + 2,
    rating: 4,
    review: 'Example review — big-picture history that is easy to read.',
    learnings: ['Shared stories let large groups cooperate', 'The agricultural revolution had a cost'],
  },
  {
    id: 'seed-3', title: "L'Étranger", author: 'Albert Camus', pages: 159,
    color: '#efe9dc', status: 'read', addedAt: '2025-12-01', readAt: '2026-03-05', shelvedAt: t + 3,
    rating: 4, review: 'Example review — short, strange and memorable.', learnings: ['Absurdism in one novel'],
  },
  {
    id: 'seed-4', title: 'Atomic Habits', author: 'James Clear', pages: 320,
    color: '#8cb6d6', status: 'read', addedAt: '2026-01-20', readAt: '2026-04-11', shelvedAt: t + 4,
    rating: 4, review: 'Example review — practical and quick to apply.',
    learnings: ['Make it obvious, attractive, easy, satisfying', 'Systems beat goals'],
  },
  {
    id: 'seed-5', title: 'Le Petit Prince', author: 'Antoine de Saint-Exupéry', pages: 96,
    color: '#1f2f4d', status: 'read', addedAt: '2026-03-01', readAt: '2026-05-02', shelvedAt: t + 5,
    rating: 5, review: 'Example review — different every time you read it.',
    learnings: ["L'essentiel est invisible pour les yeux"],
  },
  ...([
    ['Les Misérables', 'Victor Hugo', 1463, '#4a2a1a', '2025-03-10', 5],
    ['Madame Bovary', 'Gustave Flaubert', 480, '#8b2c2c', '2025-04-22', 3],
    ['Germinal', 'Émile Zola', 592, '#23402f', '2025-05-30', 4],
    ['Bel-Ami', 'Guy de Maupassant', 416, '#6e1f24', '2025-06-18', 4],
    ['Candide', 'Voltaire', 144, '#7a4a26', '2025-07-04', 4],
    ['Le Rouge et le Noir', 'Stendhal', 576, '#2b2b2e', '2025-08-12', 3],
    ['Vingt mille lieues sous les mers', 'Jules Verne', 512, '#1f2f4d', '2025-09-01', 5],
    ['Les Trois Mousquetaires', 'Alexandre Dumas', 704, '#8b2c2c', '2025-10-05', 5],
    ['La Peste', 'Albert Camus', 352, '#efe9dc', '2025-11-20', 4],
    ['Into Thin Air', 'Jon Krakauer', 368, '#8cb6d6', '2025-12-15', 4],
    ['Eat & Run', 'Scott Jurek', 272, '#e7c430', '2025-12-28', 4],
  ] as const).map(([title, author, pages, color, readAt, rating], i): Book => ({
    id: `seed-c${i}`, title, author, pages, color, status: 'read', addedAt: '2025-01-01',
    readAt, shelvedAt: t - 100 + i, rating,
    review: 'Example review — replace with your own.',
  })),
  { id: 'seed-6', title: 'Le Comte de Monte-Cristo', author: 'Alexandre Dumas', pages: 1276, color: '#6e1f24', status: 'unread', addedAt: '2026-06-01' },
  { id: 'seed-7', title: 'Dune', author: 'Frank Herbert', pages: 688, color: '#a8823c', status: 'unread', addedAt: '2026-07-12' },
  { id: 'seed-8', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', pages: 499, color: '#efe9dc', status: 'unread', addedAt: '2026-08-03' },
  { id: 'seed-9', title: 'Shoe Dog', author: 'Phil Knight', pages: 386, color: '#2b2b2e', status: 'unread', addedAt: '2026-09-15' },
  { id: 'seed-10', title: 'Simple', author: 'Yotam Ottolenghi', pages: 304, color: '#23402f', status: 'unread', addedAt: '2026-10-20' },
];
