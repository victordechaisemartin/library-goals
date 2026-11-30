# My Library — App Plan

## 1. Concept

A personal reading app that looks like my study: a curved, light-maple built-in
library wrapping around a corner desk.

- **The desk** holds a pile of the books I haven't read yet.
- **The library** holds every book I've finished.
- When I finish a book, I mark it as read and it **flies off the pile onto the
  next free spot on the shelves**.
- Clicking any book opens it: for a read book I see **when I read it, my rating,
  a quick review and what I learned**.

## 2. Core user stories (v1)

| # | As a reader I want to… | So that… |
|---|---|---|
| 1 | add a book I want to read | it appears on top of the pile on my desk |
| 2 | click a book on the pile | I see title, author, pages, when I added it |
| 3 | mark a book as read (date, rating, review, learnings) | it moves from the desk to the library, with an animation |
| 4 | click a book on the shelf | I see when I read it, my review and what I learned |
| 5 | edit a review or move a book back to the desk | I can fix mistakes / re-read |
| 6 | see a quick count of read vs to-read | the monitor on the desk shows my stats |
| 7 | have my data kept between visits | nothing is lost when I close the app |

## 3. Screens & interactions

**Main scene (the room)** — one screen, everything happens here.
- Ceiling with the round light glow.
- Three library bays, like the photo: left bay angled toward me, curved center
  bay, right bay angled toward me. Light maple wood, shelves with a slight curve.
- Read books stand upright as spines (colour + gold bands + title), filled in
  the order they were finished: center bay first, then left, then right.
- A few decor objects on the shelves (trophy, duck, vase, globe) to make it feel lived-in.
- Back wall behind the desk covered with a photo collage.
- Corner desk: monitor (shows reading stats), green cutting mat, keyboard,
  and the **pile of unread books** (stacked horizontally, newest on top;
  spills into a second pile when it gets tall).
- Cabinets with brass knobs below the desk.
- "+ Add a book" sticky note on the desk.

**Book card (modal)** — opens on click.
- Unread: title, author, pages, added date → buttons *Mark as read*, *Edit*, *Remove*.
- Read: read date, star rating, quick review, "What I learned" list →
  *Edit*, *Back to the desk*, *Remove*.

**Mark-as-read form** — date finished (default today), rating 1–5, quick
review, what I learned (one idea per line). Saving closes the card and plays
the flight animation.

**Add book form** — title, author, pages, spine colour.

## 4. Data model

```ts
type Book = {
  id: string;
  title: string;
  author: string;
  pages?: number;          // drives spine thickness
  color: string;           // spine colour
  status: 'unread' | 'read';
  addedAt: string;         // ISO date — order in the pile
  readAt?: string;         // date I finished it (shown on the card)
  shelvedAt?: number;      // when it went to the library — order on the shelves
  rating?: number;         // 1–5
  review?: string;
  learnings?: string[];
};
```

v1 stores `Book[]` in the browser (localStorage). The store is isolated in
`src/store/` so it can be swapped for a database later without touching the UI.

## 5. Visual spec (from the photo)

- **Wood:** light maple / birch, `#e4c697 → #c99f68`, with soft grain and darker
  shelf undersides.
- **Ceiling:** off-white with a big bright round glow in the middle.
- **Books on shelves:** leather tones — burgundy, oxblood, forest, navy,
  chocolate, tan, plus a few modern colours (yellow, sky blue, white) like the
  paperbacks on the right in the photo. Gold bands and gold serif title.
- **Desk:** same maple, curved front edge, green cutting mat, black monitor on a
  riser, keyboard + mouse.
- **Back wall:** dense collage of small photos.
- **Perspective:** side bays rotated in 3D toward the viewer to recreate the corner.
- **Typography:** classic serif (Georgia / Iowan) for the UI, cards like library index cards.

## 6. Tech choices

| Need | Choice | Why |
|---|---|---|
| App | React + TypeScript + Vite | fast dev server, typed data model, easy to deploy anywhere |
| Styling | Plain CSS (no UI kit) | the look is fully custom (wood, books) |
| Animation | Web Animations API | the flying book is a one-off keyframe animation; no dependency |
| Data v1 | localStorage | zero setup, works offline |
| Data v2 | Supabase (Postgres + auth) | sync across phone & computer, backups |
| Scene sizing | fixed 1440×960 "stage" scaled to the window | the room always looks like the photo, on any screen |

## 7. Roadmap

**Phase 0 — Define** ✅ this document.

**Phase 1 — Set up** ✅ Vite + React + TS project, folder structure, seed data.

**Phase 2 — Scene** ✅ library bays, shelves, desk, monitor, photo wall, pile.

**Phase 3 — Interactions** ✅ add book, book card, mark as read + flight
animation, edit, move back to desk, remove, localStorage.

**Phase 4 — Polish (next)**
- Hover effects: book slides out slightly from the shelf / lifts on the pile.
- Search & filter (author, year read, rating); highlight matches on the shelves.
- Real photos on the photo wall (upload my own).
- Sound: soft "thud" when a book lands.
- Import/export JSON backup.

**Phase 5 — Smarter books**
- Search by title/ISBN with the Open Library API → auto-fill author, pages, cover.
- Spine colour picked automatically from the cover.
- Flip a book to see its cover in the card.

**Phase 6 — Everywhere**
- Supabase: account, sync between devices.
- Mobile layout (portrait: library on top, pile scrolls below) + installable PWA.
- Yearly stats on the monitor ("2026: 14 books, 4,200 pages"), reading goal.
- More rooms when the library is full.

## 8. Project structure

```
src/
  main.tsx, App.tsx       entry + app state wiring
  types.ts                Book type
  store/useLibrary.ts     reducer + localStorage persistence
  data/seed.ts            example books (delete from the app any time)
  lib/shelfLayout.ts      which book goes on which shelf
  lib/flight.ts           pile → shelf flight animation
  components/
    Room.tsx              scaled stage, ceiling light
    Library.tsx           bays + shelves + decor
    BookSpine.tsx         a standing book
    Desk.tsx              desk, monitor, mat, photo wall, sticky note
    BookPile.tsx          stacked unread books
    BookModal.tsx         book card + mark-as-read / edit form
    AddBookModal.tsx      add a book
  styles/room.css, ui.css
```
