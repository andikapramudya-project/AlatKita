import { h, t, $, svg, I, getLang, setLang, LS, handoff, reportError, toast } from './core.js';
import { accepts } from './ui.js';
import { TOOLS, CATS, GROUPS, POPULAR, byId, groupOf, find } from './tools.js';

const app = $('#app');
const L = {
  dropAny: { id: 'Lepaskan file di mana saja', en: 'Drop the file anywhere' },
  someLeft: { id: 'Tidak dipakai di alat ini: ', en: 'Not used by this tool: ' },
  wrongFile: { id: 'Jenis file ini tidak didukung di alat ini: ', en: 'This tool does not accept this file type: ' },
  h1: { id: 'Mau mengerjakan apa hari ini?', en: 'What do you need to get done?' },
  lede: { id: '{n} alat gratis untuk pekerjaan sehari-hari. File diproses di perangkatmu, tidak pernah diunggah.', en: '{n} free tools for everyday work. Files are processed on your device and never uploaded.' },
  open: { id: 'Buka file', en: 'Open a file' },
  search: { id: 'Cari, misalnya “pas foto”', en: 'Search, e.g. “ID photo”' },
  recent: { id: 'Terakhir dipakai', en: 'Recently used' },
  clearRecent: { id: 'Bersihkan', en: 'Clear' },
  popular: { id: 'Sering dibutuhkan', en: 'Often needed' },
  cats: { id: 'Semua kategori', en: 'All categories' },
  n: { id: '{n} alat', en: '{n} tools' },
  others: { id: 'lainnya', en: 'more' },
  home: { id: 'Beranda', en: 'Home' }, cat: { id: 'Kategori', en: 'Categories' }, find: { id: 'Cari', en: 'Search' }, fav: { id: 'Favorit', en: 'Favourites' },
  favT: { id: 'Alat favorit', en: 'Favourite tools' },
  favP: { id: 'Tersimpan di perangkat ini.', en: 'Saved on this device.' },
  favNone: { id: 'Belum ada favorit. Tekan tanda bintang di samping alat yang sering kamu pakai, lalu alat itu muncul di sini.', en: 'No favourites yet. Press the star next to a tool you use often and it will appear here.' },
  seeAll: { id: 'Lihat semua kategori', en: 'See all categories' },
  findT: { id: 'Cari alat', en: 'Search tools' },
  results: { id: '{n} alat untuk “{q}”', en: '{n} tools for “{q}”' },
  none: { id: 'Tidak ada alat yang cocok dengan “{q}”. Coba kata yang lebih umum, misalnya “foto”, “gaji”, atau “gabung”.', en: 'No tool matches “{q}”. Try a broader word such as “photo”, “salary” or “merge”.' },
  star: { id: 'Tambah ke favorit: ', en: 'Add to favourites: ' }, unstar: { id: 'Hapus dari favorit: ', en: 'Remove from favourites: ' },
  share: { id: 'Bagikan alat ini', en: 'Share this tool' }, copied: { id: 'Tautan tersalin.', en: 'Link copied.' },
  pickedT: { id: '{n} file siap: {f}', en: '{n} file(s) ready: {f}' },
  pickedS: { id: 'Pilih alat. File langsung dibuka di sana.', en: 'Pick a tool. Your files open there straight away.' },
  pickedNone: { id: 'Belum ada alat untuk jenis file ini.', en: 'There is no tool for this file type yet.' },
  more: { id: 'Alat lain di {g}', en: 'More in {g}' },
  demoT: { id: 'Ubah PDF jadi bacaan yang nyaman di HP', en: 'Turn a PDF into comfortable phone reading' },
  demo1: { id: 'Kolom digabung, kata yang terpotong di akhir baris disambung lagi, header dan nomor halaman dibuang.', en: 'Columns merge, words split across lines are rejoined, headers and page numbers are dropped.' },
  demo2: { id: 'Huruf miring, tebal, judul bab, dan gambar tetap ikut, lengkap dengan daftar isi.', en: 'Italics, bold, chapter headings and images come along, with a table of contents.' },
  demo3: { id: 'Hasilnya satu file HTML yang bisa dibaca tanpa internet, atau EPUB untuk aplikasi e-book.', en: 'You get one HTML file that reads without internet, or an EPUB for e-book apps.' },
  demoTry: { id: 'Coba ganti tema dan ukuran huruf', en: 'Try the theme and text size' },
  ctaRead: { id: 'Buka Mode baca', en: 'Open reading mode' },
  often: { id: 'Sering kamu pakai', en: 'You use these often' }, terms: { id: 'Pencarian terakhir', en: 'Recent searches' },
  install: { id: 'Pasang', en: 'Install' }, skip: { id: 'Lewati ke konten', en: 'Skip to content' },
  upd: { id: 'Versi baru sudah siap.', en: 'A new version is ready.' }, reload: { id: 'Muat ulang', en: 'Reload' },
  title: { id: 'AlatKita: alat sehari-hari dalam satu tempat', en: 'AlatKita: everyday tools in one place' },
};
const ICO = {
  home: '<path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5V14h5v6.5"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>',
  star: '<path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.700L12 16.800l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
  share: '<path d="M12 15V4M8 7.500L12 3.500l4 4"/><path d="M5 12v7a1.5 1.5 0 0 0 1.5 1.500h11A1.5 1.5 0 0 0 19 19v-7"/>',
};

// ---------- Saved on this device ----------
const saved = (k) => { try { return (JSON.parse(LS.get(k)) || []).filter(byId); } catch { return []; } };
const FAV = 'pdfdika.fav', RECENT = 'pdfdika.recent';
const USES = 'pdfdika.uses', TERMS = 'pdfdika.terms';
const parse = (k, d) => { try { return JSON.parse(LS.get(k)) || d; } catch { return d; } };
const uses = () => parse(USES, {});
const remember = (id, searched) => {
  LS.set(RECENT, JSON.stringify([id, ...saved(RECENT).filter((x) => x !== id)].slice(0, 12)));
  const u = uses(); u[id] = (u[id] || 0) + 1; LS.set(USES, JSON.stringify(u));
  if (searched && lastQ.length > 2) { LS.set(TERMS, JSON.stringify([lastQ, ...parse(TERMS, []).filter((x) => x.toLowerCase() !== lastQ.toLowerCase())].slice(0, 6))); }
};
/** Tools opened at least twice on this device, most used first. */
const often = (n) => { const u = uses(); return Object.keys(u).filter((id) => u[id] > 1 && byId(id)).sort((a, b) => u[b] - u[a]).slice(0, n).map(byId); };
/** The visitor's own favourites and habits lead, the general list fills the rest. */
const suggested = (n = POPULAR.length) => [...new Set([...often(6), ...POPULAR.map(byId)])].slice(0, n);
const lift = () => { const u = uses(), f = saved(FAV); return (id) => Math.min(u[id] || 0, 6) * 0.8 + (f.includes(id) ? 3 : 0); };

function star(tool) {
  const b = h('button', { class: 'star', type: 'button', html: svg(ICO.star) });
  const draw = () => { const on = saved(FAV).includes(tool.id); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', t(on ? L.unstar : L.star) + t(tool.name)); };
  b.addEventListener('click', () => { const f = saved(FAV); LS.set(FAV, JSON.stringify(f.includes(tool.id) ? f.filter((x) => x !== tool.id) : [...f, tool.id])); draw(); });
  draw(); return b;
}
const row = (x) => h('li', null, h('a', { class: 'tool', href: '#/' + x.id, 'data-g': x.group, html: svg(x.icon) }, h('b', null, t(x.name)), h('span', null, t(x.desc))), star(x));
const list = (tools) => h('ul', { class: 'list' }, tools.map(row));
const tiles = (tools) => h('div', { class: 'tiles' }, tools.map((x) => h('a', { class: 'tile', href: '#/' + x.id, 'data-g': x.group, html: svg(x.icon) }, h('span', null, t(x.name)))));
const inGroup = (g) => TOOLS.filter((x) => x.group === g);

const still = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const EASE = 'cubic-bezier(.2, .7, .2, 1)', GENTLE = 'cubic-bezier(.22, 1, .36, 1)';
/** The result list on screen, so any search box can drive it with the keyboard. */
let live = null;

/** Bold the typed words inside a tool name. */
function marked(name, q) {
  const low = name.toLowerCase(), hit = new Array(name.length).fill(false);
  for (const w of q.toLowerCase().split(/\s+/).filter((x) => x.length > 1)) for (let i = low.indexOf(w); i >= 0; i = low.indexOf(w, i + w.length)) hit.fill(true, i, i + w.length);
  const out = [];
  for (let i = 0, j; i < name.length; i = j) { for (j = i + 1; j < name.length && hit[j] === hit[i]; j++); const part = name.slice(i, j); out.push(hit[i] ? h('mark', null, part) : part); }
  return out;
}

/** Results that change in place: rows that stay are kept and glide to their new spot, so typing never flashes. */
function liveResults() {
  const rows = new Map(), title = h('h2'), ul = h('ul', { class: 'list' }), none = h('p'), nothing = h('div', { class: 'empty' }, none, h('a', { class: 'btn', href: '#/kategori' }, t(L.seeAll)));
  const el = h('section', { class: 'block found', 'aria-live': 'polite' }, title, ul, nothing);
  let shown = [], at = 0;
  const select = (i, scroll) => {
    at = Math.max(0, Math.min(i, shown.length - 1));
    shown.forEach((x, k) => rows.get(x.id).classList.toggle('on', k === at && fine.matches));
    if (scroll) rows.get(shown[at]?.id)?.scrollIntoView({ block: 'nearest' });
  };
  const update = (q) => {
    const all = find(q, lift()); shown = all.slice(0, 40);
    const soft = !still.matches, move = soft && el.isConnected;
    const before = new Map(move ? [...ul.children].slice(0, 16).map((li) => [li, li.getBoundingClientRect()]) : []);
    const height = move ? ul.offsetHeight : 0;
    const next = shown.map((x) => {
      let li = rows.get(x.id);
      if (!li) rows.set(x.id, (li = row(x)));
      li.querySelector('b').replaceChildren(...marked(t(x.name), q));
      return li;
    });
    const fresh = soft ? next.slice(0, 16).filter((li) => !before.has(li)) : [];
    ul.getAnimations().forEach((a) => a.cancel());
    ul.replaceChildren(...next);
    for (const li of next.slice(0, 16)) {
      const was = before.get(li); if (!was) continue;
      const now = li.getBoundingClientRect(), dx = was.left - now.left, dy = was.top - now.top;
      if (dx || dy) li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 420, easing: GENTLE });
    }
    // New rows drift up (one after another only when the whole list is new, so no holes open between kept rows),
    // and the panel grows or shrinks to fit instead of jumping
    const step = before.size ? 0 : 40;
    fresh.forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateY(12px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: Math.min(i, 7) * step, easing: GENTLE, fill: 'backwards' }));
    if (height && shown.length && height !== ul.offsetHeight) ul.animate([{ height: height + 'px', overflow: 'hidden' }, { height: ul.offsetHeight + 'px', overflow: 'hidden' }], { duration: 380, easing: GENTLE });
    title.textContent = t(L.results, { n: all.length, q }); none.textContent = t(L.none, { q });
    title.hidden = ul.hidden = !shown.length; nothing.hidden = !!shown.length;
    select(0);
  };
  const key = (e) => {
    if (!el.isConnected || !shown.length) return false;
    if (e.key === 'ArrowDown') select(at + 1, true);
    else if (e.key === 'ArrowUp') select(at - 1, true);
    else if (e.key === 'Enter' && (fine.matches || shown.length === 1)) location.hash = '#/' + shown[at].id;
    else return false;
    e.preventDefault(); return true;
  };
  return { el, update, key };
}
/** Put results (or the given idle content) into a container. Returns a function to call with each new query. */
function searchInto(body, idle) {
  const res = liveResults();
  return (q) => {
    lastQ = q; body.classList.toggle('searching', !!q);
    if (!q) return body.replaceChildren(...idle());
    const enter = !res.el.isConnected;
    if (enter) body.replaceChildren(res.el);
    res.update(q); live = res;
    if (enter && !still.matches) res.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
  };
}

function searchBox(cls, onInput, value = '') {
  const input = h('input', { type: 'search', placeholder: t(L.search), 'aria-label': t(L.findT), value, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search' });
  let frame = 0;
  const flush = () => { cancelAnimationFrame(frame); frame = 0; onInput(input.value.trim()); };
  input.addEventListener('input', () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(flush); });
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; return flush(); }
    if (frame) flush();
    if (!live?.key(e) && e.key === 'Enter') { e.preventDefault(); input.blur(); }
  });
  return { input, el: h('div', { class: 'search ' + cls, html: svg(I.search) }, input) };
}
/** Does this tool open every one of these files? */
function opens(tool, files) {
  if (!tool.accept || (files.length > 1 && !tool.multiple)) return false;
  const a = tool.accept.split(',').map((s) => s.trim().toLowerCase());
  return files.every((f) => a.some((x) => (x[0] === '.' ? f.name.toLowerCase().endsWith(x) : x.endsWith('/*') ? f.type.startsWith(x.slice(0, -1)) : f.type === x)));
}

// A small live preview of the reader so visitors can feel it before choosing a file.
function demo() {
  const text = getLang() === 'id'
    ? ['Bab 2', 'Kereta Terakhir', 'Peron sudah hampir kosong ketika Sekar sampai. Lampu-lampu kuning memantul di lantai yang baru dipel, dan dari ujung lorong terdengar pengumuman yang diulang dua kali, seolah petugasnya sendiri tidak yakin ada yang mendengar.', 'Ia duduk di bangku paling dekat tangga. Di pangkuannya, sebuah buku tebal terbuka di halaman yang sama sejak minggu lalu.']
    : ['Chapter 2', 'The Last Train', 'The platform was almost empty when Sekar arrived. Yellow lights shone on the freshly mopped floor, and an announcement echoed twice down the corridor, as if the staff were not sure anyone was listening.', 'She sat on the bench nearest the stairs. In her lap, a thick book lay open at the same page it had been on since last week.'];
  let size = 15, theme = 'light';
  const phone = h('div', { class: 'phone', 'data-theme': theme });
  const body = h('div', { class: 'phone-body', style: { fontSize: size + 'px' } },
    h('h4', null, text[0], h('br'), text[1]), h('p', null, text[2]), h('p', null, text[3]));
  const sizeBtn = (label, d, aria) => h('button', { type: 'button', 'aria-label': aria, onclick: () => { size = Math.max(12, Math.min(20, size + d)); body.style.fontSize = size + 'px'; } }, label);
  phone.append(h('div', { class: 'phone-bar' }, h('span', null, t({ id: 'Daftar isi', en: 'Contents' })),
    sizeBtn('A−', -1, t({ id: 'Perkecil huruf', en: 'Smaller text' })), sizeBtn('A+', 1, t({ id: 'Perbesar huruf', en: 'Larger text' }))), body);
  const themes = [['light', t({ id: 'Terang', en: 'Light' })], ['sepia', 'Sepia'], ['dark', t({ id: 'Gelap', en: 'Dark' })]];
  const sw = h('div', { class: 'demo-themes', role: 'group', 'aria-label': t(L.demoTry) });
  const drawSw = () => sw.replaceChildren(...themes.map(([v, l]) => h('button', { type: 'button', class: 'demo-sw sw-' + v, 'aria-pressed': String(v === theme), onclick: () => { theme = v; phone.dataset.theme = v; drawSw(); } }, l)));
  drawSw();
  const page = h('div', { class: 'mini-page', 'aria-hidden': 'true' }, h('div', { class: 'mini-col' }, ...Array.from({ length: 14 }, () => h('i'))), h('div', { class: 'mini-col' }, ...Array.from({ length: 14 }, () => h('i'))));
  return h('section', { class: 'demo' },
    h('div', { class: 'demo-copy' },
      h('h2', null, t(L.demoT)),
      h('ul', null, h('li', null, t(L.demo1)), h('li', null, t(L.demo2)), h('li', null, t(L.demo3))),
      h('a', { class: 'btn', href: '#/reflow' }, t(L.ctaRead))),
    h('div', { class: 'demo-visual' }, page, h('span', { class: 'demo-arrow', html: svg(I.right) }), h('div', { class: 'demo-phone' }, phone, sw)));
}

function index() {
  return h('div', { class: 'index' }, GROUPS.map((g) => {
    const all = inGroup(g.id), top = [...all.filter((x) => POPULAR.includes(x.id)), ...all.filter((x) => !POPULAR.includes(x.id))].slice(0, 5);
    return h('section', null,
      h('h3', null, h('a', { href: '#/kategori/' + g.id, 'data-g': g.id, html: svg(g.icon) }, h('b', null, t(g.name)), h('small', null, t(L.n, { n: all.length })))),
      h('p', null, top.flatMap((x) => [h('a', { href: '#/' + x.id }, t(x.name)), ', ']), h('a', { href: '#/kategori/' + g.id }, t(L.others))));
  }));
}

function renderHome() {
  const body = h('div'), picked = h('div'), fileIn = h('input', { type: 'file', multiple: true, class: 'sr', tabindex: '-1', 'aria-hidden': 'true' });
  const idle = () => {
    const rec = saved(RECENT).slice(0, 4).map(byId), fav = saved(FAV).slice(0, 8).map(byId);
    return [
      fav.length && h('section', { class: 'block' }, h('div', { class: 'block-head' }, h('h2', null, t(L.fav)), fav.length === 8 && h('a', { href: '#/favorit' }, t(L.favT))), tiles(fav)),
      rec.length && h('section', { class: 'block' }, h('div', { class: 'block-head' }, h('h2', null, t(L.recent)), h('button', { class: 'linkbtn', type: 'button', onclick: () => { LS.set(RECENT, '[]'); draw(''); } }, t(L.clearRecent))), tiles(rec)),
      h('section', { class: 'block' }, h('h2', null, t(L.popular)), tiles(suggested().filter((x) => !rec.includes(x) && !fav.includes(x)))),
      h('section', { class: 'block' }, h('h2', null, t(L.cats)), index()),
    ].filter(Boolean);
  };
  const draw = searchInto(body, idle);
  const s = searchBox('lg', draw);
  // On a phone the keyboard covers half the screen: bring the box to the top so results have room
  s.input.addEventListener('focus', () => { if (!fine.matches) window.scrollTo({ top: s.el.getBoundingClientRect().top + scrollY - 84, behavior: still.matches ? 'auto' : 'smooth' }); });
  const take = (files) => {
    files = [...files]; if (!files.length) return;
    handoff.files = files;
    const fit = TOOLS.filter((x) => opens(x, files)), top = fit.filter((x) => POPULAR.includes(x.id));
    picked.replaceChildren(h('section', { class: 'picked' }, h('h2', null, t(L.pickedT, { n: files.length, f: files.slice(0, 3).map((f) => f.name).join(', ') })),
      h('p', null, t(fit.length ? L.pickedS : L.pickedNone)), h('div', { class: 'chips' }, [...top, ...fit.filter((x) => !top.includes(x))].map((x) => h('a', { class: 'chip', href: '#/' + x.id, 'data-g': x.group, html: svg(x.icon) }, t(x.name))))));
    picked.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  fileIn.addEventListener('change', () => { take(fileIn.files); fileIn.value = ''; });
  const wall = h('section', { class: 'wall' }, h('h1', null, t(L.h1)), h('p', null, t(L.lede, { n: TOOLS.length })),
    h('div', { class: 'wall-row' }, s.el, h('button', { class: 'btn', type: 'button', onclick: () => fileIn.click() }, h('span', { html: svg(I.upload), style: { width: '20px', display: 'inline-flex' } }), t(L.open)), fileIn));
  wall.addEventListener('dragover', (e) => { e.preventDefault(); wall.classList.add('over'); });
  wall.addEventListener('dragleave', () => wall.classList.remove('over'));
  wall.addEventListener('drop', (e) => { e.preventDefault(); wall.classList.remove('over'); take(e.dataTransfer.files); });
  draw('');
  wall.take = take;
  app.replaceChildren(h('div', { class: 'wrap' }, wall, picked, body));
  document.title = t(L.title);
  if (waiting) { const f = waiting; waiting = null; take(f); }
}

/* A file dragged in from the file manager can be let go anywhere on the page. */
let waiting = null, ownDrag = false, veilTimer = 0;
const veil = $('#veil'), unveil = () => veil.classList.remove('on');
const carriesFiles = (e) => !ownDrag && e.dataTransfer?.types.includes('Files');
/** Places on this page that take files, best first: drop zones, file fields, then fields hidden behind a button. */
function takers(at) {
  const shown = (el) => !el.closest('[hidden]') && el.getClientRects().length > 0;
  const zones = [...app.querySelectorAll('.drop')].filter(shown);
  const fields = [...app.querySelectorAll('input[type=file]')].filter((i) => !i.closest('.drop'));
  const list = [...zones, ...fields.filter((i) => !i.classList.contains('sr') && shown(i)), ...fields.filter((i) => i.classList.contains('sr') && i.parentElement && shown(i.parentElement))];
  const under = at?.closest?.('.field')?.querySelector('input[type=file]');
  return under ? [under, ...list.filter((x) => x !== under)] : list;
}
function give(target, files) {
  if (target.take) return target.take(files);
  const dt = new DataTransfer(); files.forEach((f) => dt.items.add(f)); target.files = dt.files;
  target.dispatchEvent(new Event('change', { bubbles: true }));
}
function receive(files, at) {
  const wall = app.querySelector('.wall'); if (wall) return wall.take(files);
  const targets = takers(at);
  let left = files;
  for (const target of targets) {
    const ok = left.filter((f) => accepts(f, target.accept)); if (!ok.length) continue;
    const now = target.multiple ? ok : ok.slice(0, 1);
    give(target, now); left = left.filter((f) => !now.includes(f));
    if (!left.length) return;
  }
  if (left.length < files.length) return toast(t(L.someLeft) + left.map((f) => f.name).join(', '));
  const tool = byId(location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0]);
  if (tool?.accept) {
    // The tool already shows a file or a result: start it again with the new one
    const ok = files.filter((f) => accepts(f, tool.accept));
    if (!ok.length) return toast(t(L.wrongFile) + files.map((f) => f.name).join(', '), true);
    handoff.files = ok; return window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
  if (targets.length) return toast(t(L.wrongFile) + files.map((f) => f.name).join(', '), true);
  // Nothing here takes files: offer the tools that do, on the home page
  waiting = files; location.hash = '#/';
}
addEventListener('dragstart', () => { ownDrag = true; });
addEventListener('dragend', () => { ownDrag = false; });
addEventListener('dragover', (e) => {
  if (!carriesFiles(e)) return;
  e.preventDefault(); veil.firstElementChild.textContent = t(L.dropAny); veil.classList.add('on');
  clearTimeout(veilTimer); veilTimer = setTimeout(unveil, 400); // dragover repeats while the file is over the page
});
addEventListener('dragleave', (e) => { if (!e.relatedTarget) unveil(); });
addEventListener('drop', (e) => {
  if (!carriesFiles(e)) return;
  unveil(); if (e.defaultPrevented) return; // a drop zone already took it
  e.preventDefault(); receive([...e.dataTransfer.files], e.target);
});

const head = (title, sub, ...rest) => h('header', { class: 'page-head' }, h('h1', null, title), sub && h('p', null, sub), ...rest);
const page = (title, ...kids) => { app.replaceChildren(h('div', { class: 'wrap' }, ...kids)); document.title = `${title} | AlatKita`; };

function renderGroup(g) {
  const all = inGroup(g.id), title = t(g.name), kids = [head(title, t(g.desc))];
  if (g.id === 'pdf') {
    kids.push(h('div', { class: 'jump' }, CATS.map((c) => h('button', { class: 'chip', type: 'button', onclick: () => document.getElementById('s-' + c.id).scrollIntoView({ behavior: 'smooth' }) }, t(c.name)))),
      ...CATS.map((c) => h('section', { class: 'block', id: 's-' + c.id, style: 'scroll-margin-top:130px' }, h('h2', null, t(c.name)), list(all.filter((x) => x.cat === c.id)))), demo());
  } else kids.push(h('section', { class: 'block' }, list(all)));
  page(title, ...kids);
}
const clearBtn = (label, keys, then) => h('button', { class: 'linkbtn', type: 'button', onclick: () => { keys.forEach((k) => LS.set(k, k === USES ? '{}' : '[]')); then(); } }, label);
const block = (title, kid, act) => h('section', { class: 'block' }, h('div', { class: 'block-head' }, h('h2', null, title), act), kid);
/** What to show before anything is typed: past searches, habits, history, then the general list. */
function searchIdle(redraw, pick) {
  const terms = parse(TERMS, []), of = often(6), rec = saved(RECENT).map(byId).filter((x) => !of.includes(x)).slice(0, 6), rest = POPULAR.map(byId).filter((x) => !of.includes(x) && !rec.includes(x));
  return [
    terms.length && block(t(L.terms), h('div', { class: 'chips' }, terms.map((q) => h('button', { class: 'chip', type: 'button', html: svg(I.search), onclick: () => pick(q) }, q))), clearBtn(t(L.clearRecent), [TERMS], redraw)),
    of.length && block(t(L.often), tiles(of)),
    rec.length && block(t(L.recent), tiles(rec), clearBtn(t(L.clearRecent), [RECENT, USES], redraw)),
    block(t(L.popular), tiles(rest)),
  ].filter(Boolean);
}
let pageSearch = null;
function renderSearch() {
  const body = h('div'), top = $('#topSearch input');
  const show = searchInto(body, () => searchIdle(() => show(''), (x) => { s.input.value = x; if (top) top.value = x; show(x); }));
  const s = searchBox('', show, lastQ); pageSearch = (q) => { s.input.value = q; show(q); };
  const header = head(t(L.findT), null, s.el); header.classList.add('find-head');
  page(t(L.findT), header, body); show(lastQ);
  // On wide screens the box in the top bar keeps the cursor
  if (document.activeElement !== top) (top?.offsetParent ? top : s.input).focus({ preventScroll: true });
}
let lastQ = '';
function renderFav() {
  const f = saved(FAV).map(byId), of = often(12).filter((x) => !f.includes(x)).slice(0, 6), rec = saved(RECENT).map(byId).filter((x) => !f.includes(x) && !of.includes(x)).slice(0, 6);
  page(t(L.favT), head(t(L.favT), t(L.favP)), f.length ? h('section', { class: 'block' }, list(f)) : h('div', { class: 'empty' }, h('p', null, t(L.favNone)), !of.length && !rec.length && h('a', { class: 'btn', href: '#/kategori' }, t(L.seeAll))),
    of.length > 0 && block(t(L.often), list(of)), rec.length > 0 && block(t(L.recent), list(rec), clearBtn(t(L.clearRecent), [RECENT, USES], renderFav)));
}

async function renderTool(tool) {
  const g = groupOf(tool.group), root = h('div'), sib = inGroup(tool.group).filter((x) => x !== tool && (!tool.cat || x.cat === tool.cat)), at = Math.max(0, inGroup(tool.group).filter((x) => !tool.cat || x.cat === tool.cat).indexOf(tool));
  const near = [...sib.slice(at), ...sib.slice(0, at)].slice(0, 6);
  const share = h('button', { class: 'star', type: 'button', 'aria-label': t(L.share), title: t(L.share), html: svg(ICO.share), onclick: async () => {
    const d = { title: `${t(tool.name)} | AlatKita`, url: location.href };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share(d).catch(() => {}); else { await navigator.clipboard?.writeText(d.url); toast(t(L.copied)); }
  } });
  page(t(tool.name), h('a', { class: 'crumb', href: '#/kategori/' + g.id, html: svg(I.back) }, t(g.name)),
    h('header', { class: 'tool-head' }, h('span', { class: 'tool-badge', 'data-g': g.id, html: svg(tool.icon) }), h('div', { class: 'tool-title' }, h('h1', null, t(tool.name)), h('p', null, t(tool.desc))), h('div', { class: 'head-acts' }, share, star(tool))),
    root, h('section', { class: 'more' }, h('div', { class: 'block-head' }, h('h2', null, t(L.more, { g: t(g.name) }))), tiles(near)));
  remember(tool.id, cameFrom === '' || cameFrom === 'cari');
  try {
    const mod = await import(`./tools/${tool.module || tool.id}.js`);
    await mod.mount(root, tool);
  } catch (e) { reportError(e); }
}

const TABS = [['', 'home', L.home], ['kategori', 'grid', L.cat], ['cari', null, L.find], ['favorit', 'star', L.fav]];
let here = null, cameFrom = null, turn = 0;
// Going back returns to where you were reading
history.scrollRestoration = 'manual';
const spots = new Map(); let spot = null;
addEventListener('scroll', () => { if (spot) spots.set(spot, scrollY); }, { passive: true });

async function route() {
  const [a, b] = location.hash.replace(/^#\/?/, '').split(/[?#]/)[0].split('/');
  const tool = a && byId(a), g = a === 'kategori' && b && groupOf(b);
  const mine = ++turn, first = !app.childElementCount;
  // Fetch the tool's code first, so the page arrives whole instead of filling in afterwards
  if (tool) await Promise.race([import(`./tools/${tool.module || tool.id}.js`).catch(() => {}), new Promise((done) => setTimeout(done, 350))]);
  if (mine !== turn) return;
  const again = here === a && !b;
  cameFrom = here; here = a;
  const back = history.state?.spot, y = back ? spots.get(back) || 0 : 0;
  spot = null;
  if (!back) history.replaceState({ spot: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }, '');
  document.body.classList.toggle('in-tool', !!tool);
  live = null; pageSearch = null;
  const top = $('#topSearch input'); if (top && a !== 'cari') { top.value = ''; top.blur(); }
  if (tool) renderTool(tool);
  else if (g) renderGroup(g);
  else if (a === 'kategori') page(t(L.cats), head(t(L.cats), t(L.n, { n: TOOLS.length })), h('section', { class: 'block' }, index()));
  else if (a === 'cari') renderSearch();
  else if (a === 'favorit') renderFav();
  else renderHome();
  const cur = tool ? tool.group : g?.id, tab = TABS.some((x) => x[0] === a) ? a : tool ? null : '';
  $('#rail').querySelectorAll('a').forEach((x) => (x.dataset.k === (cur || (tool ? null : a || 'home')) ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
  $('#tabs').querySelectorAll('a').forEach((x) => (x.dataset.k === tab ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
  if (tab !== null) $('#tabs').style.setProperty('--i', TABS.findIndex((x) => x[0] === tab));
  $('#topSearch').classList.toggle('off', !a);
  window.scrollTo({ top: y, behavior: 'instant' });
  spot = history.state?.spot;
  // Only the page fades in; the bars stay still. Tool pages don't slide, or their fixed main button would move too.
  if (!first && !still.matches && !(again && a === 'cari')) app.firstElementChild?.animate(tool ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: EASE });
}

function chrome() {
  $('#langLabel').textContent = getLang() === 'id' ? 'EN' : 'ID';
  $('#langBtn').setAttribute('aria-label', getLang() === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia');
  $('#installLabel').textContent = t(L.install); $('.skip').textContent = t(L.skip);
  $('#year').textContent = new Date().getFullYear();
  $('#rail').replaceChildren(h('a', { href: '#/', 'data-k': 'home', html: svg(ICO.home) }, t(L.home)), h('a', { href: '#/favorit', 'data-k': 'favorit', html: svg(ICO.star) }, t(L.fav)), h('hr'),
    ...GROUPS.map((g) => h('a', { href: '#/kategori/' + g.id, 'data-k': g.id, 'data-g': g.id, html: svg(g.icon) }, t(g.name), h('span', null, inGroup(g.id).length))));
  $('#tabs').replaceChildren(...TABS.map(([k, i, l]) => h('a', { href: '#/' + k, 'data-k': k, html: svg(i ? ICO[i] : I.search) }, t(l))));
  const s = searchBox('', (q) => { lastQ = q; if (pageSearch) pageSearch(q); else if (q) location.hash = '#/cari'; });
  s.input.addEventListener('focus', () => { if (location.hash !== '#/cari') { lastQ = s.input.value.trim(); location.hash = '#/cari'; } });
  $('#topSearch').replaceChildren(...s.el.childNodes);
}

$('#langBtn').addEventListener('click', () => { setLang(getLang() === 'id' ? 'en' : 'id'); chrome(); route(); });
const paintTheme = (v) => { document.documentElement.dataset.theme = v; $('meta[name="theme-color"]').content = v === 'dark' ? '#07080C' : '#EEF1F6'; };
paintTheme(document.documentElement.dataset.theme);
$('#themeBtn').addEventListener('click', () => { const v = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; paintTheme(v); LS.set('pdfdika.theme', v); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => { if (!LS.get('pdfdika.theme')) paintTheme(e.matches ? 'dark' : 'light'); });

// Sliders draw their own filled track, so tell them how full they are
const fill = (r) => { const lo = +(r.min || 0), hi = +(r.max || 100); r.style.setProperty('--p', ((r.value - lo) / (hi - lo)) * 100 + '%'); };
document.addEventListener('input', (e) => { if (e.target.type === 'range') fill(e.target); });
new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.type === 'range') fill(n); else n.querySelectorAll('input[type="range"]').forEach(fill); } }).observe(app, { childList: true, subtree: true });

document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); const s = [$('#app .wall input'), $('#topSearch input'), $('#app .search input')].find((x) => x?.offsetParent && getComputedStyle(x).visibility !== 'hidden'); if (s) s.focus(); else location.hash = '#/cari'; }
});

let deferred;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; $('#installBtn').hidden = false; });
$('#installBtn').addEventListener('click', async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('#installBtn').hidden = true; });

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (had && !$('.update')) document.body.append(h('div', { class: 'update', role: 'status' }, h('span', null, t(L.upd)), h('button', { class: 'btn small', type: 'button', onclick: () => location.reload() }, t(L.reload))));
  });
}

// A soft light under the glass that follows the mouse, or the finger while it touches the screen
const glow = $('#glow'), aim = { x: 0, y: 0 }, pos = { x: 0, y: 0 };
let trailing = 0;
function trail() {
  pos.x += (aim.x - pos.x) * 0.14; pos.y += (aim.y - pos.y) * 0.14;
  glow.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
  trailing = Math.abs(aim.x - pos.x) + Math.abs(aim.y - pos.y) > 0.6 ? requestAnimationFrame(trail) : 0;
}
function shine(x, y) {
  if (still.matches) return;
  aim.x = x; aim.y = y;
  if (!glow.classList.contains('on')) { pos.x = x; pos.y = y; glow.classList.add('on'); }
  trailing ||= requestAnimationFrame(trail);
}
const dim = () => glow.classList.remove('on');
addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') shine(e.clientX, e.clientY); }, { passive: true });
document.documentElement.addEventListener('mouseleave', dim);
// Touch events keep firing while the page scrolls, pointer events don't
for (const type of ['touchstart', 'touchmove']) addEventListener(type, (e) => shine(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
for (const type of ['touchend', 'touchcancel']) addEventListener(type, (e) => { if (!e.touches.length) dim(); }, { passive: true });

// "Start over" sends a made-up hashchange: that one begins at the top again
window.addEventListener('hashchange', (e) => { if (!e.isTrusted) spots.delete(history.state?.spot); route(); });
chrome();
route();
