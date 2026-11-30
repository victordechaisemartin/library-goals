import { useState } from 'react';
import type { Book } from '../types';

type Sort = 'addedAt' | 'title' | 'category';

export function ToReadDrawer({
  books,
  onOpen,
  onClose,
}: {
  books: Book[];
  onOpen: (id: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<Sort>('addedAt');

  const categories = Array.from(new Set(books.map((b) => b.category).filter(Boolean))).sort() as string[];

  const filtered = books
    .filter((b) => {
      const q = query.toLowerCase();
      if (q && !b.title.toLowerCase().includes(q) && !b.author.toLowerCase().includes(q)) return false;
      if (category && b.category !== category) return false;
      return true;
    })
    .sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title);
      if (sort === 'category') return (a.category ?? '').localeCompare(b.category ?? '');
      return a.addedAt.localeCompare(b.addedAt);
    });

  return (
    <div className="drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="drawer" role="dialog" aria-label="Books to read">
        <div className="drawer-head">
          <span className="drawer-title">To read <span className="drawer-count">({books.length})</span></span>
          <button className="drawer-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="drawer-filters">
          <input
            className="drawer-search"
            type="search"
            placeholder="Search…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="drawer-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="drawer-select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="addedAt">Added date</option>
            <option value="title">Title A–Z</option>
            <option value="category">Category</option>
          </select>
        </div>
        <ul className="drawer-list">
          {filtered.map((b) => (
            <li key={b.id}>
              <button
                className="drawer-item"
                style={{ borderLeftColor: b.color }}
                onClick={() => { onOpen(b.id); onClose(); }}
              >
                <span className="drawer-item-title">{b.title}</span>
                <span className="drawer-item-meta">
                  {b.author && <span>{b.author}</span>}
                  {b.category && <span>{b.category}</span>}
                </span>
              </button>
            </li>
          ))}
          {filtered.length === 0 && <li className="drawer-empty">No books match.</li>}
        </ul>
      </div>
    </div>
  );
}
