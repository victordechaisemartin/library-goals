import { useCallback, useEffect, useReducer } from 'react';
import type { Book, NewBook, ReadDetails } from '../types';
import { SEED_BOOKS } from '../data/seed';
import { mapNotionBooks, normalizeForCompare } from '../data/notion-import';

/**
 * All reading data lives here. v1 persists to localStorage; to move to a
 * database later (e.g. Supabase) only this file needs to change.
 */

const STORAGE_KEY = 'my-library.books.v1';

type Action =
  | { type: 'add'; book: NewBook }
  | { type: 'markRead'; id: string; details: ReadDetails }
  | { type: 'update'; id: string; patch: Partial<Book> }
  | { type: 'backToDesk'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'reset'; books: Book[] }
  | { type: 'batchAdd'; books: Book[] }
  | { type: 'setReading'; id: string; on: boolean }
  | { type: 'toggleOnDesk'; id: string };

function reducer(books: Book[], action: Action): Book[] {
  switch (action.type) {
    case 'add':
      return [
        ...books,
        {
          ...action.book,
          id: globalThis.crypto?.randomUUID?.() ?? `b-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          status: 'unread',
          addedAt: new Date().toISOString(),
        },
      ];
    case 'markRead':
      return books.map((b) =>
        b.id === action.id
          ? { ...b, ...action.details, status: 'read', shelvedAt: Date.now(), currentlyReading: undefined }
          : b,
      );
    case 'update':
      return books.map((b) => (b.id === action.id ? { ...b, ...action.patch } : b));
    case 'backToDesk':
      return books.map((b) =>
        b.id === action.id
          ? { ...b, status: 'unread', shelvedAt: undefined, addedAt: new Date().toISOString() }
          : b,
      );
    case 'remove':
      return books.filter((b) => b.id !== action.id);
    case 'reset':
      return action.books;
    case 'batchAdd': {
      const ids = new Set(books.map((b) => b.id));
      const norms = new Set(books.map((b) => normalizeForCompare(b.title + b.author)));
      const toAdd = action.books.filter(
        (b) => !ids.has(b.id) && !norms.has(normalizeForCompare(b.title + b.author)),
      );
      return toAdd.length ? [...books, ...toAdd] : books;
    }
    case 'setReading':
      return books.map((b) =>
        b.id === action.id
          ? { ...b, currentlyReading: action.on || undefined }
          : action.on ? { ...b, currentlyReading: undefined } : b,
      );
    case 'toggleOnDesk':
      return books.map((b) => (b.id === action.id ? { ...b, onDesk: !b.onDesk || undefined } : b));
  }
}

function load(): Book[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const existing = JSON.parse(raw) as Book[];
      if (existing.length > 0 && !existing.every((b) => b.id.startsWith('seed-'))) {
        return existing;
      }
    }
  } catch {
    /* storage unavailable or corrupted */
  }
  // First load (empty or only seed books): auto-import Notion list
  return mapNotionBooks();
}

export function useLibrary() {
  const [books, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch {
      /* ignore: private mode etc. */
    }
  }, [books]);

  return {
    books,
    addBook: useCallback((book: NewBook) => dispatch({ type: 'add', book }), []),
    markRead: useCallback(
      (id: string, details: ReadDetails) => dispatch({ type: 'markRead', id, details }),
      [],
    ),
    updateBook: useCallback(
      (id: string, patch: Partial<Book>) => dispatch({ type: 'update', id, patch }),
      [],
    ),
    backToDesk: useCallback((id: string) => dispatch({ type: 'backToDesk', id }), []),
    removeBook: useCallback((id: string) => dispatch({ type: 'remove', id }), []),
    startEmpty: useCallback(() => dispatch({ type: 'reset', books: [] }), []),
    loadExamples: useCallback(() => dispatch({ type: 'reset', books: SEED_BOOKS }), []),
    batchAdd: useCallback((incoming: Book[]) => dispatch({ type: 'batchAdd', books: incoming }), []),
    setReading: useCallback((id: string, on: boolean) => dispatch({ type: 'setReading', id, on }), []),
    toggleOnDesk: useCallback((id: string) => dispatch({ type: 'toggleOnDesk', id }), []),
  };
}
