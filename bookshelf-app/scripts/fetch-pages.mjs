/**
 * One-time script: fetch page counts from Open Library and patch notion-books.json.
 * Run: node scripts/fetch-pages.mjs
 */

import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dir = dirname(fileURLToPath(import.meta.url));
const DATA = join(__dir, '../src/data/notion-books.json');
const UA = 'my-library-goals/1.0 (personal reading app; contact via github)';

function normalize(s) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function fetchPages(title, author) {
  const params = new URLSearchParams({ title, limit: '5', fields: 'title,number_of_pages_median' });
  if (author) params.set('author', author);
  const url = `https://openlibrary.org/search.json?${params}`;
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return null;
  const data = await res.json();
  const normTitle = normalize(title);
  for (const doc of (data.docs ?? [])) {
    if (!doc.number_of_pages_median) continue;
    const docTitle = normalize(doc.title ?? '');
    if (docTitle.includes(normTitle) || normTitle.includes(docTitle)) {
      return doc.number_of_pages_median;
    }
  }
  // Fallback: take first result with pages
  return data.docs?.find(d => d.number_of_pages_median)?.number_of_pages_median ?? null;
}

const books = JSON.parse(readFileSync(DATA, 'utf8'));
let fetched = 0;
let failed = 0;

for (let i = 0; i < books.length; i++) {
  const b = books[i];
  if (b.pages) continue; // already has pages

  process.stdout.write(`[${i + 1}/${books.length}] ${b.title} … `);
  try {
    const pages = await fetchPages(b.title, b.author);
    if (pages) {
      b.pages = pages;
      fetched++;
      process.stdout.write(`${pages} pages\n`);
    } else {
      failed++;
      process.stdout.write('not found\n');
    }
  } catch (e) {
    failed++;
    process.stdout.write(`error: ${e.message}\n`);
  }
  await sleep(1000);
}

writeFileSync(DATA, JSON.stringify(books, null, 2) + '\n');
console.log(`\nDone. ${fetched} page counts added, ${failed} not found.`);
