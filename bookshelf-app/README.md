# My Library 📚

A reading app that looks like my study: unread books pile up on the desk,
finished books fly onto the curved maple shelves.

See **PLAN.md** for the full definition and roadmap.

## Run it

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173
```

Build a static version (deployable to Netlify, Vercel, GitHub Pages…):

```bash
npm run build      # output in dist/
npm run preview
```

## How it works

- Click the yellow sticky note (or **+ Add a book**) to add a book to the pile.
- Click a book on the pile → **I've read it** → date, rating, review, what you learned
  → it flies to the next free spot in the library.
- Click a book on a shelf to see when you read it, your review and what you learned.
- **⋯ menu**: download a JSON backup, reload the example books, or start with an empty room.

Data is saved in the browser (localStorage). Everything data-related lives in
`src/store/useLibrary.ts`, so switching to Supabase later only touches that file.

## Where to change things

| I want to change… | File |
|---|---|
| Colours, wood, desk, room layout | `src/styles/room.css` |
| Book cards and forms | `src/components/BookModal.tsx`, `src/styles/ui.css` |
| Number of shelves, decor on each shelf | `src/lib/shelfLayout.ts` (`SHELVES`) |
| Pile positions on the desk | `src/lib/shelfLayout.ts` (`PILE_SPOTS`) |
| Flying-book animation | `src/lib/flight.ts` |
| Example books | `src/data/seed.ts` |
