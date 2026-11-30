import { useLayoutEffect, useRef, useState, useEffect } from 'react';
import { useLibrary } from './store/useLibrary';
import { Room } from './components/Room';
import { Library } from './components/Library';
import { Desk } from './components/Desk';
import { BookModal } from './components/BookModal';
import { AddBookModal } from './components/AddBookModal';
import { flyBook } from './lib/flight';
import { mapNotionBooks, normalizeForCompare } from './data/notion-import';
import { AllBooksPanel } from './components/ToReadDrawer';

type PendingFlight = { id: string; from: DOMRect; to: 'shelf' | 'pile' } | null;

const rectOf = (selector: string) => document.querySelector(selector)?.getBoundingClientRect();
const sel = (attr: 'shelf' | 'pile', id: string) => `[data-${attr}-id="${CSS.escape(id)}"]`;

export default function App() {
  const lib = useLibrary();
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [focusSearch, setFocusSearch] = useState(false);
  const pending = useRef<PendingFlight>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !drawerOpen && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setFocusSearch(true);
        setDrawerOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  // After the books re-render, fly the moved book from its old spot to its new one.
  useLayoutEffect(() => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    const dest = document.querySelector<HTMLElement>(sel(p.to, p.id));
    if (dest) flyBook(p.from, dest);
  }, [lib.books]);

  const openBook = lib.books.find((b) => b.id === openId);
  const read = lib.books.filter((b) => b.status === 'read');

  const importNotion = () => {
    const incoming = mapNotionBooks();
    const ids = new Set(lib.books.map((b) => b.id));
    const norms = new Set(lib.books.map((b) => normalizeForCompare(b.title + b.author)));
    const count = incoming.filter(
      (b) => !ids.has(b.id) && !norms.has(normalizeForCompare(b.title + b.author)),
    ).length;
    lib.batchAdd(incoming);
    setToast(count === 0 ? 'Already up to date — 0 books added.' : `${count} book${count !== 1 ? 's' : ''} added from your Notion list.`);
    setMenuOpen(false);
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(lib.books, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `my-library-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMenuOpen(false);
  };

  return (
    <>
      <Room>
        <Library readBooks={read} onOpen={setOpenId} />
        <Desk books={lib.books} onOpen={setOpenId} onOpenDrawer={() => setDrawerOpen(true)} />
      </Room>

      <div className="toolbar">
        <button className="tool-btn" onClick={() => setAdding(true)}>+ Add a book</button>
        <button className="tool-btn" onClick={() => { setFocusSearch(false); setDrawerOpen(true); }}>📚 All books</button>
        <div className="menu-wrap">
          <button className="tool-btn" aria-label="Menu" onClick={() => setMenuOpen((o) => !o)}>⋯</button>
          {menuOpen && (
            <div className="menu" onMouseLeave={() => setMenuOpen(false)}>
              <button onClick={importNotion}>Import from Notion list</button>
              <button onClick={exportBackup}>Download a backup (JSON)</button>
              <button onClick={() => { lib.loadExamples(); setMenuOpen(false); }}>Reload example books</button>
              <button onClick={() => { lib.startEmpty(); setMenuOpen(false); }}>Start with an empty room</button>
            </div>
          )}
        </div>
      </div>

      {openBook && (
        <BookModal
          key={openBook.id + openBook.status}
          book={openBook}
          onClose={() => setOpenId(null)}
          onMarkRead={(details) => {
            const from = rectOf(sel('pile', openBook.id));
            if (from) pending.current = { id: openBook.id, from, to: 'shelf' };
            setOpenId(null);
            lib.markRead(openBook.id, details);
          }}
          onUpdate={(patch) => lib.updateBook(openBook.id, patch)}
          onBackToDesk={() => {
            const from = rectOf(sel('shelf', openBook.id));
            if (from) pending.current = { id: openBook.id, from, to: 'pile' };
            setOpenId(null);
            lib.backToDesk(openBook.id);
          }}
          onRemove={() => {
            setOpenId(null);
            lib.removeBook(openBook.id);
          }}
          onSetReading={(on) => {
            lib.setReading(openBook.id, on);
          }}
          onToggleOnDesk={() => {
            lib.toggleOnDesk(openBook.id);
          }}
        />
      )}

      {adding && (
        <AddBookModal
          onClose={() => setAdding(false)}
          onAdd={(b) => {
            setAdding(false);
            lib.addBook(b);
          }}
        />
      )}

      {drawerOpen && (
        <AllBooksPanel
          books={lib.books}
          onOpen={setOpenId}
          onClose={() => { setDrawerOpen(false); setFocusSearch(false); }}
          onToggleOnDesk={(id) => lib.toggleOnDesk(id)}
          focusSearch={focusSearch}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
