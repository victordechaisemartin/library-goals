import { useCallback, useEffect, useReducer } from 'react';
import type { Book, NewBook, ReadDetails } from '../types';
import { SEED_BOOKS } from '../data/seed';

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
  | { type: 'reset'; books: Book[] };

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
          ? { ...b, ...action.details, status: 'read', shelvedAt: Date.now() }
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
  }
}

function load(): Book[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Book[];
  } catch {
    /* storage unavailable or corrupted — fall back to examples */
  }
  return SEED_BOOKS;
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
  };
}
