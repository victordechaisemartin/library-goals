import { useEffect, useRef, useState } from 'react';
import type { Book } from '../types';

type Tab = 'unread' | 'read';
type Sort = 'addedAt' | 'title' | 'author';

function normalize(s: string) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function AllBooksPanel({
  books,
  onOpen,
  onClose,
  onToggleOnDesk,
  focusSearch,
}: {
  books: Book[];
  onOpen: (id: string) => void;
  onClose: () => void;
  onToggleOnDesk: (id: string) => void;
  focusSearch?: boolean;
}) {
  const [tab, setTab] = useState<Tab>('unread');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [language, setLanguage] = useState('');
  const [sort, setSort] = useState<Sort>('addedAt');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusSearch) searchRef.current?.focus();
  }, [focusSearch]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const pool = books.filter((b) => b.status === (tab === 'unread' ? 'unread' : 'read'));
  const categories = Array.from(new Set(books.map((b) => b.category).filter(Boolean))).sort() as string[];
  const languages = Array.from(new Set(books.map((b) => b.language).filter(Boolean))).sort() as string[];

  const filtered = pool
    .filter((b) => {
      const q = normalize(query);
      if (q && !normalize(b.title).includes(q) && !normalize(b.author).includes(q)) return false;
      if (category && b.category !== category) return false;
      if (language && b.language !== language) return false;
      return true;
    })
    .sort((a, b) => {
      if (sort === 'title') return a.title.localeCompare(b.title);
      if (sort === 'author') return a.author.localeCompare(b.author);
      return a.addedAt.localeCompare(b.addedAt);
    });

  const unreadCount = books.filter((b) => b.status === 'unread').length;
  const readCount = books.filter((b) => b.status === 'read').length;

  return (
    <div className="panel-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="panel" role="dialog" aria-label="All books">
        <div className="panel-head">
          <div className="panel-tabs">
            <button className={`panel-tab${tab === 'unread' ? ' on' : ''}`} onClick={() => setTab('unread')}>
              To read <span className="panel-count">({unreadCount})</span>
            </button>
            <button className={`panel-tab${tab === 'read' ? ' on' : ''}`} onClick={() => setTab('read')}>
              Read <span className="panel-count">({readCount})</span>
            </button>
          </div>
          <button className="panel-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="panel-filters">
          <input
            ref={searchRef}
            className="panel-search"
            type="search"
            placeholder="Search title or author…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="panel-filter-row">
            {categories.length > 0 && (
              <select className="panel-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">All categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
            {languages.length > 0 && (
              <select className="panel-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="">All languages</option>
                {languages.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            )}
            <select className="panel-select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="addedAt">By date</option>
              <option value="title">By title</option>
              <option value="author">By author</option>
            </select>
          </div>
        </div>
        <ul className="panel-list">
          {filtered.map((b) => (
            <li key={b.id} className="panel-item">
              <span className="panel-item-strip" style={{ background: b.color }} />
              <button
                className="panel-item-body"
                onClick={() => { onOpen(b.id); onClose(); }}
              >
                <span className="panel-item-title">{b.title}</span>
                <span className="panel-item-meta">
                  {b.author && <span>{b.author}</span>}
                  {b.category && <span>{b.category}</span>}
                </span>
              </button>
              {tab === 'unread' && (
                <button
                  className={`panel-pin${b.onDesk ? ' on' : ''}`}
                  title={b.onDesk ? 'Take off desk' : 'Put on desk'}
                  aria-label={b.onDesk ? 'Take off desk' : 'Put on desk'}
                  onClick={() => onToggleOnDesk(b.id)}
                >
                  📌
                </button>
              )}
            </li>
          ))}
          {filtered.length === 0 && <li className="panel-empty">No books match.</li>}
        </ul>
      </div>
    </div>
  );
}
