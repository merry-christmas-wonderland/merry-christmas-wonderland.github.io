import { bindText, bindAttr } from '../i18n/index.js';
import { loadPublicWishes } from '../services/wishStore.js';

const PAGE_SIZE = 20;
let session = null;

export function openConstellation(onClose = () => {}) {
  const dialog = document.getElementById('constellationDialog');
  if (dialog.open) return;
  const el = Object.fromEntries(['Stars','Status','Wish','Message','Author','Date','Prev','Next','Refresh','Close'].map(key => [key, document.getElementById(`constellation${key}`)]));
  const ac = new AbortController();
  const current = { ac, request: null, offset: 0, hasNext: false, busy: false };
  session = current;
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: ac.signal });
  function controls() {
    el.Prev.disabled = current.busy || current.offset === 0;
    el.Next.disabled = current.busy || !current.hasNext;
    el.Refresh.disabled = current.busy;
  }
  function reveal(row, button) {
    for (const b of el.Stars.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === button));
    // User content stays literal, including markup and words matching translation keys.
    el.Message.textContent = row.wish;
    if (row.nickname) {
      // bindText replaces old translation bindings; then raw nicknames use a fresh node.
      const author = document.createElement('span');
      author.id = 'constellationAuthor'; author.dir = 'auto'; author.textContent = row.nickname;
      el.Author.replaceWith(author); el.Author = author;
    } else {
      const author = document.createElement('span');
      author.id = 'constellationAuthor'; author.dir = 'auto';
      el.Author.replaceWith(author); el.Author = author;
      bindText(author, 'Anonymous stargazer');
    }
    const date = new Date(row.created_at);
    el.Date.dateTime = Number.isFinite(date.valueOf()) ? date.toISOString() : '';
    el.Date.textContent = Number.isFinite(date.valueOf()) ? date.toISOString().slice(0, 10) : '';
    el.Wish.hidden = false;
  }
  async function load(offset) {
    current.request?.abort();
    const request = new AbortController(); current.request = request;
    current.busy = true;
    el.Stars.replaceChildren(); el.Wish.hidden = true;
    bindText(el.Status, 'Gathering wishes from the night sky…'); controls();
    try {
      const rows = await loadPublicWishes({ offset, limit: PAGE_SIZE + 1, signal: request.signal });
      if (session !== current || request.signal.aborted) return;
      current.offset = offset;
      current.hasNext = rows.length > PAGE_SIZE;
      rows.slice(0, PAGE_SIZE).forEach((row, i) => {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'constellation__star';
        button.style.setProperty('--phase', `${(i * 0.37) % 3}s`);
        button.setAttribute('aria-pressed', 'false');
        bindAttr(button, 'aria-label', 'Reveal a Christmas wish');
        const spark = document.createElement('span'); spark.textContent = '✦'; spark.setAttribute('aria-hidden', 'true');
        const number = document.createElement('small'); number.textContent = String(offset+i+1).padStart(2, '0'); number.setAttribute('aria-hidden','true');
        button.append(spark, number);
        listen(button, 'click', () => reveal(row, button));
        el.Stars.appendChild(button);
      });
      bindText(el.Status, rows.length ? 'Choose a glowing star to reveal its wish.' : 'No shared stars yet. The sky is waiting for its first wish!');
      if (!rows.length && offset > 0) { await load(0); return; }
    } catch (error) {
      if (session !== current || request.signal.aborted) return;
      current.hasNext = false;
      bindText(el.Status, 'The stars are hiding for a moment. Try refreshing the sky.');
      console.warn('[wonderland] public wishes unavailable:', error.message);
    } finally {
      if (session === current && current.request === request) { current.busy = false; controls(); }
    }
  }
  listen(el.Close, 'click', () => dialog.close());
  listen(el.Prev, 'click', () => load(Math.max(0, current.offset - PAGE_SIZE)));
  listen(el.Next, 'click', () => load(current.offset + PAGE_SIZE));
  listen(el.Refresh, 'click', () => load(0));
  listen(dialog, 'keydown', event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); dialog.close(); } });
  listen(dialog, 'close', () => {
    current.request?.abort(); ac.abort();
    el.Stars.replaceChildren(); el.Wish.hidden = true; el.Message.textContent = '';
    if (session === current) { session = null; onClose(); }
  });
  dialog.showModal();
  load(0);
}
