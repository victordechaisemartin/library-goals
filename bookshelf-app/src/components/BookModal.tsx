import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { SPINE_COLORS, type Book, type ReadDetails } from '../types';

type BindingStyle = 'leather' | 'cloth' | 'paperback';
const BINDING_OPTS: Array<{ val: BindingStyle; label: string }> = [
  { val: 'leather', label: 'Leather' },
  { val: 'cloth', label: 'Cloth' },
  { val: 'paperback', label: 'Paperback' },
];
export function StylePicker({ value, onChange }: { value?: BindingStyle; onChange: (s: BindingStyle | undefined) => void }) {
  return (
    <div className="style-picker">
      {BINDING_OPTS.map(({ val, label }) => (
        <button type="button" key={val} className={`style-opt style-opt-${val}${value === val ? ' on' : ''}`}
          onClick={() => onChange(value === val ? undefined : val)}>
          {label}
        </button>
      ))}
    </div>
  );
}

const fmt = (iso?: string) =>
  iso
    ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(
        new Date(iso.length === 10 ? iso + 'T12:00:00' : iso),
      )
    : '';

const today = () => new Date().toISOString().slice(0, 10);

export function Modal({ onClose, children, accent }: { onClose: () => void; children: ReactNode; accent?: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card" role="dialog" aria-modal="true" style={{ '--accent': accent ?? '#7a4a26' } as CSSProperties}>
        <button className="card-close" onClick={onClose} aria-label="Close">×</button>
        {children}
      </div>
    </div>
  );
}

export function Stars({ value, onChange }: { value?: number; onChange?: (v: number) => void }) {
  return (
    <span className={`stars ${onChange ? 'editable' : ''}`} aria-label={`${value ?? 0} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button type="button" key={n} className={n <= (value ?? 0) ? 'on' : ''} onClick={() => onChange(n === value ? 0 : n)} aria-label={`${n} stars`}>★</button>
        ) : (
          <span key={n} className={n <= (value ?? 0) ? 'on' : ''}>★</span>
        ),
      )}
    </span>
  );
}

export function ColorPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <div className="swatches">
      {SPINE_COLORS.map((c) => (
        <button type="button" key={c} className={`swatch ${c === value ? 'on' : ''}`} style={{ background: c }} onClick={() => onChange(c)} aria-label={`Colour ${c}`} />
      ))}
      <label className="swatch custom" title="Custom colour">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

/** Date, rating, review, learnings — used to mark as read and to edit a read book. */
function ReadFields({ value, onChange }: { value: ReadDetails; onChange: (v: ReadDetails) => void }) {
  return (
    <>
      <div className="field-row">
        <label className="field">
          <span>Finished on</span>
          <input type="date" required value={value.readAt} max={today()} onChange={(e) => onChange({ ...value, readAt: e.target.value })} />
        </label>
        <div className="field">
          <span>My rating</span>
          <Stars value={value.rating} onChange={(rating) => onChange({ ...value, rating })} />
        </div>
      </div>
      <label className="field">
        <span>Quick review</span>
        <textarea rows={3} placeholder="What did you think of it?" value={value.review ?? ''} onChange={(e) => onChange({ ...value, review: e.target.value })} />
      </label>
      <label className="field">
        <span>What I learned <em>(one idea per line)</em></span>
        <textarea rows={4} placeholder={'Systems beat goals\nRead more slowly'} value={(value.learnings ?? []).join('\n')} onChange={(e) => onChange({ ...value, learnings: e.target.value.split('\n') })} />
      </label>
    </>
  );
}

const clean = (d: ReadDetails): ReadDetails => ({
  ...d,
  rating: d.rating || undefined,
  review: d.review?.trim() || undefined,
  learnings: d.learnings?.map((l) => l.trim()).filter(Boolean),
});

type Mode = 'view' | 'markRead' | 'edit';

export function BookModal({
  book,
  onClose,
  onMarkRead,
  onUpdate,
  onBackToDesk,
  onRemove,
  onSetReading,
  onToggleOnDesk,
}: {
  book: Book;
  onClose: () => void;
  onMarkRead: (details: ReadDetails) => void;
  onUpdate: (patch: Partial<Book>) => void;
  onBackToDesk: () => void;
  onRemove: () => void;
  onSetReading?: (on: boolean) => void;
  onToggleOnDesk?: () => void;
}) {
  const [mode, setMode] = useState<Mode>('view');
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [details, setDetails] = useState<ReadDetails>({
    readAt: book.readAt ?? today(),
    rating: book.rating,
    review: book.review,
    learnings: book.learnings,
  });
  const [info, setInfo] = useState({ title: book.title, author: book.author, pages: book.pages, color: book.color, bookStyle: book.bookStyle });
  const isRead = book.status === 'read';

  return (
    <Modal onClose={onClose} accent={book.color}>
      <header className="card-head">
        {(book.category || book.language) && (
          <div className="card-labels">
            {book.category && <span className="card-label">{book.category}</span>}
            {book.language && <span className="card-label card-label-lang">{book.language}</span>}
          </div>
        )}
        <h2>{book.title}</h2>
        <div className="card-author">{book.author}</div>
        <div className="card-meta">
          {book.pages ? <span>{book.pages} pages</span> : null}
          <span>Added {fmt(book.addedAt)}</span>
          {book.notionId && (
            <a className="card-notion-link" href={`https://www.notion.so/${book.notionId}`} target="_blank" rel="noopener noreferrer">Open in Notion</a>
          )}
        </div>
      </header>

      {mode === 'view' && (
        <>
          {isRead ? (
            <section className="card-body">
              <div className="read-on">
                {book.startedAt && <><span>Started</span> <strong>{fmt(book.startedAt)}</strong></>}
                {book.startedAt && book.readAt && <span className="muted">·</span>}
                {book.readAt && <><span>Finished</span> <strong>{fmt(book.readAt)}</strong></>}
                {book.rating ? <Stars value={book.rating} /> : null}
              </div>
              {book.summary && <p className="book-summary">{book.summary}</p>}
              <h3>Quick review</h3>
              <p className="review">{book.review || <em className="muted">No review yet.</em>}</p>
              <h3>What I learned</h3>
              {book.learnings?.length ? (
                <ul className="learnings">{book.learnings.map((l, i) => <li key={i}>{l}</li>)}</ul>
              ) : (
                <p><em className="muted">Nothing noted yet.</em></p>
              )}
            </section>
          ) : (
            <section className="card-body">
              {book.startedAt && (
                <div className="read-on"><span>Started on</span> <strong>{fmt(book.startedAt)}</strong></div>
              )}
              {book.summary ? (
                <p className="book-summary">{book.summary}</p>
              ) : (
                <p className="muted">Waiting on the pile. When you finish it, mark it as read and it will move to your library.</p>
              )}
            </section>
          )}

          <footer className="card-actions">
            {!isRead && <button className="btn btn-primary" onClick={() => setMode('markRead')}>✓ I've read it</button>}
            {!isRead && onSetReading && (
              <button className="btn" onClick={() => { onSetReading(!book.currentlyReading); onClose(); }}>
                {book.currentlyReading ? '📖 Stop reading' : "I'm reading this"}
              </button>
            )}
            {!isRead && onToggleOnDesk && (
              <button className="btn" onClick={() => { onToggleOnDesk(); onClose(); }}>
                {book.onDesk ? 'Take off my desk' : 'Put on my desk'}
              </button>
            )}
            <button className="btn" onClick={() => setMode('edit')}>Edit</button>
            {isRead && <button className="btn" onClick={onBackToDesk}>Back to the desk</button>}
            <span className="spacer" />
            {confirmRemove ? (
              <>
                <span className="muted small">Remove for good?</span>
                <button className="btn btn-danger" onClick={onRemove}>Yes, remove</button>
                <button className="btn" onClick={() => setConfirmRemove(false)}>No</button>
              </>
            ) : (
              <button className="btn btn-ghost" onClick={() => setConfirmRemove(true)}>Remove</button>
            )}
          </footer>
        </>
      )}

      {mode === 'markRead' && (
        <form
          className="card-body"
          onSubmit={(e) => {
            e.preventDefault();
            onMarkRead(clean(details));
          }}
        >
          <ReadFields value={details} onChange={setDetails} />
          <footer className="card-actions">
            <button type="submit" className="btn btn-primary">Put it in my library</button>
            <button type="button" className="btn" onClick={() => setMode('view')}>Cancel</button>
          </footer>
        </form>
      )}

      {mode === 'edit' && (
        <form
          className="card-body"
          onSubmit={(e) => {
            e.preventDefault();
            onUpdate({
              title: info.title.trim() || book.title,
              author: info.author.trim(),
              pages: info.pages || undefined,
              color: info.color,
              bookStyle: info.bookStyle,
              ...(isRead ? clean(details) : {}),
            });
            setMode('view');
          }}
        >
          <div className="field-row">
            <label className="field grow">
              <span>Title</span>
              <input required value={info.title} onChange={(e) => setInfo({ ...info, title: e.target.value })} />
            </label>
            <label className="field narrow">
              <span>Pages</span>
              <input type="number" min={1} value={info.pages ?? ''} onChange={(e) => setInfo({ ...info, pages: e.target.value ? Number(e.target.value) : undefined })} />
            </label>
          </div>
          <label className="field">
            <span>Author</span>
            <input value={info.author} onChange={(e) => setInfo({ ...info, author: e.target.value })} />
          </label>
          <div className="field">
            <span>Spine colour</span>
            <ColorPicker value={info.color} onChange={(color) => setInfo({ ...info, color })} />
          </div>
          <div className="field">
            <span>Binding style</span>
            <StylePicker value={info.bookStyle} onChange={(bookStyle) => setInfo({ ...info, bookStyle })} />
          </div>
          {isRead && <ReadFields value={details} onChange={setDetails} />}
          <footer className="card-actions">
            <button type="submit" className="btn btn-primary">Save</button>
            <button type="button" className="btn" onClick={() => setMode('view')}>Cancel</button>
          </footer>
        </form>
      )}
    </Modal>
  );
}
