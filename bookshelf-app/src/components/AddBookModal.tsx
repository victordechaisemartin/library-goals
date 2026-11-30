import { useState } from 'react';
import { SPINE_COLORS, type NewBook } from '../types';
import { ColorPicker, Modal, StylePicker } from './BookModal';

export function AddBookModal({ onClose, onAdd }: { onClose: () => void; onAdd: (b: NewBook) => void }) {
  const [book, setBook] = useState<NewBook>({
    title: '',
    author: '',
    pages: undefined,
    color: SPINE_COLORS[Math.floor(Math.random() * SPINE_COLORS.length)],
  });

  return (
    <Modal onClose={onClose} accent={book.color}>
      <header className="card-head">
        <h2>{book.title || 'Add a book'}</h2>
      </header>
      <form
        className="card-body"
        onSubmit={(e) => {
          e.preventDefault();
          if (!book.title.trim()) return;
          onAdd({ ...book, title: book.title.trim(), author: book.author.trim() });
        }}
      >
        <div className="field-row">
          <label className="field grow">
            <span>Title</span>
            <input autoFocus required value={book.title} onChange={(e) => setBook({ ...book, title: e.target.value })} />
          </label>
          <label className="field narrow">
            <span>Pages</span>
            <input type="number" min={1} value={book.pages ?? ''} onChange={(e) => setBook({ ...book, pages: e.target.value ? Number(e.target.value) : undefined })} />
          </label>
        </div>
        <label className="field">
          <span>Author</span>
          <input value={book.author} onChange={(e) => setBook({ ...book, author: e.target.value })} />
        </label>
        <div className="field">
          <span>Spine colour</span>
          <ColorPicker value={book.color} onChange={(color) => setBook({ ...book, color })} />
        </div>
        <div className="field">
          <span>Binding style</span>
          <StylePicker value={book.bookStyle} onChange={(bookStyle) => setBook({ ...book, bookStyle })} />
        </div>
        <footer className="card-actions">
          <button type="submit" className="btn btn-primary">Put it on my desk</button>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
        </footer>
      </form>
    </Modal>
  );
}
