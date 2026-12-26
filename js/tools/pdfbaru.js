// Scan with the camera, straighten scans, turn Office and text files into PDF, search many PDFs.
import { h, _, controls, need, canvas, blobOf, loadImage, scaleTo, toCanvas } from '../kit.js';
import { stem, pdfLib, openPdf, openPreview, renderPage, readBytes, JSZip, UserError, svg, I, reportError } from '../core.js';
import { shell, dropzone, takeHandoff } from '../ui.js';
import { singlePdf } from './_single.js';
import { toPDF } from '../doc.js';

const jpeg = async (cv, q = .85) => new Uint8Array(await (await blobOf(cv, 'image/jpeg', q)).arrayBuffer());
const pdfFile = (name, data, summary) => ({ files: [{ name, data }], summary });

/* ---------- Scan with the camera ---------- */

/** Flatten the four-cornered area q (TL, TR, BR, BL as fractions) of src into a rectangle. */
function flatten(src, q) {
  const p = q.map(([x, y]) => [x * src.width, y * src.height]), [p0, p1, p2, p3] = p, len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  let W = Math.max(len(p0, p1), len(p3, p2)), H = Math.max(len(p0, p3), len(p1, p2));
  const k = Math.min(1, 2000 / Math.max(W, H)); W = Math.max(1, Math.round(W * k)); H = Math.max(1, Math.round(H * k));
  const dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], sx = p0[0] - p1[0] + p2[0] - p3[0], dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], sy = p0[1] - p1[1] + p2[1] - p3[1];
  const den = dx1 * dy2 - dx2 * dy1 || 1, g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den;
  const a = p1[0] - p0[0] + g * p1[0], b = p3[0] - p0[0] + hh * p3[0], d = p1[1] - p0[1] + g * p1[1], e = p3[1] - p0[1] + hh * p3[1];
  const S = src.getContext('2d').getImageData(0, 0, src.width, src.height).data, out = canvas(W, H), x = out.getContext('2d'), img = x.createImageData(W, H), D = img.data, mx = src.width - 1.001, my = src.height - 1.001;
  for (let j = 0, o = 0; j < H; j++) {
    const v = (j + .5) / H;
    for (let i = 0; i < W; i++, o += 4) {
      const u = (i + .5) / W, z = g * u + hh * v + 1, X = Math.max(0, Math.min(mx, (a * u + b * v + p0[0]) / z - .5)), Y = Math.max(0, Math.min(my, (d * u + e * v + p0[1]) / z - .5));
      const xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, s = (yi * src.width + xi) * 4, t = s + src.width * 4;
      for (let c = 0; c < 3; c++) D[o + c] = (S[s + c] * (1 - fx) + S[s + 4 + c] * fx) * (1 - fy) + (S[t + c] * (1 - fx) + S[t + 4 + c] * fx) * fy;
      D[o + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0); return out;
}
/** Even out shadows by dividing each pixel by the paper brightness around it, then apply the chosen look. */
function clean(cv, look) {
  if (look === 'asli') return cv;
  const small = scaleTo(cv, Math.max(8, cv.width / 24), Math.max(8, cv.height / 24)), sx = small.getContext('2d'), m = sx.getImageData(0, 0, small.width, small.height), src = m.data.slice(), w = small.width, hh = small.height;
  // The brightest neighbour is the paper, so ink does not darken the estimate
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let best = 0; for (let v = Math.max(0, y - 1); v <= Math.min(hh - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(w - 1, x + 1); u++) best = Math.max(best, src[(v * w + u) * 4 + c]); m.data[(y * w + x) * 4 + c] = best; }
  sx.putImageData(m, 0, 0);
  const paper = toCanvas(small, cv.width, cv.height).getContext('2d').getImageData(0, 0, cv.width, cv.height).data, x = cv.getContext('2d'), img = x.getImageData(0, 0, cv.width, cv.height), p = img.data;
  for (let i = 0; i < p.length; i += 4) {
    for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, (p[i + c] / Math.max(40, paper[i + c])) * 262);
    if (look !== 'warna') { let v = (p[i] * 3 + p[i + 1] * 6 + p[i + 2]) / 10; v = look === 'hitam' ? (v > 185 ? 255 : 0) : v; p[i] = p[i + 1] = p[i + 2] = v; }
  }
  x.putImageData(img, 0, 0); return cv;
}

function scan(root) {
  const items = [], cards = h('div', { class: 'scans' });
  const ui = shell(root, { actionLabel: _('Buat PDF', 'Create PDF'), run: async () => {
    const L = await pdfLib(), doc = await L.PDFDocument.create();
    for (const it of items) {
      const cv = clean(flatten(it.src, it.quad), ctl.V.look), im = await doc.embedJpg(await jpeg(cv, .82));
      const land = cv.width > cv.height, [W, H] = ctl.V.paper === 'foto' ? [cv.width * .36, cv.height * .36] : land ? [841.89, 595.28] : [595.28, 841.89];
      const k = Math.min(W / cv.width, H / cv.height);
      doc.addPage([W, H]).drawImage(im, { x: (W - cv.width * k) / 2, y: (H - cv.height * k) / 2, width: cv.width * k, height: cv.height * k });
    }
    return pdfFile('scan.pdf', await doc.save(), _(`${items.length} halaman.`, `${items.length} page(s).`));
  } });
  const ctl = controls([{ k: 'look', type: 'seg', label: _('Tampilan', 'Look'), v: 'warna', opts: [['warna', _('Bersih', 'Clean')], ['abu', _('Abu-abu', 'Grey')], ['hitam', _('Hitam putih', 'B & W')], ['asli', _('Asli', 'Original')]] }, { k: 'paper', type: 'seg', label: _('Ukuran kertas', 'Paper size'), opts: [['a4', 'A4'], ['foto', _('Sesuai foto', 'As photo')]] }]);
  ui.opts.append(...ctl.els, h('p', { class: 'note' }, _('Geser empat titik ke sudut kertas agar hasilnya lurus.', 'Drag the four dots to the corners of the paper to straighten it.')));
  const cam = h('input', { type: 'file', accept: 'image/*', capture: 'environment', class: 'sr', tabindex: '-1', onchange: () => { add([...cam.files]); cam.value = ''; } });
  const shoot = h('button', { class: 'btn', type: 'button', onclick: () => cam.click() }, h('span', { html: svg(I.upload), style: { width: '20px', display: 'inline-flex' } }), _('Buka kamera', 'Open camera'));
  const pick = dropzone({ accept: 'image/*,.heic,.heif', multiple: true, onFiles: add, label: _('Pilih foto dokumen atau tarik ke sini', 'Choose document photos or drop them here') });
  const more = dropzone({ accept: 'image/*,.heic,.heif', multiple: true, onFiles: add, compact: true, label: _('Tambah dari galeri', 'Add from gallery') });
  const top = h('div', { class: 'scanbar' }, shoot, cam);
  async function add(files) {
    for (const f of files) try {
      let src = await loadImage(f); const k = Math.min(1, 2200 / Math.max(src.width, src.height)); if (k < 1) src = scaleTo(src, src.width * k, src.height * k);
      items.push({ src, quad: [[.02, .02], [.98, .02], [.98, .98], [.02, .98]] });
    } catch (e) { reportError(e); }
    draw();
  }
  function card(it, i) {
    const view = canvas(1, 1), box = h('div', { class: 'quad' }), NS = 'http://www.w3.org/2000/svg';
    const paint = () => { const s = scaleTo(it.src, Math.min(640, it.src.width), it.src.height * Math.min(640, it.src.width) / it.src.width); view.width = s.width; view.height = s.height; view.getContext('2d').drawImage(s, 0, 0); };
    const line = document.createElementNS(NS, 'svg'), poly = document.createElementNS(NS, 'polygon'); line.setAttribute('viewBox', '0 0 100 100'); line.setAttribute('preserveAspectRatio', 'none'); line.append(poly);
    const names = [_('kiri atas', 'top left'), _('kanan atas', 'top right'), _('kanan bawah', 'bottom right'), _('kiri bawah', 'bottom left')];
    const dots = it.quad.map((_q, k) => h('button', { type: 'button', class: 'dot', 'aria-label': _('Sudut ', 'Corner ') + names[k] }));
    const place = () => { poly.setAttribute('points', it.quad.map(([x, y]) => `${x * 100},${y * 100}`).join(' ')); dots.forEach((d, k) => { d.style.left = it.quad[k][0] * 100 + '%'; d.style.top = it.quad[k][1] * 100 + '%'; }); };
    const set = (k, x, y) => { it.quad[k] = [Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y))]; place(); };
    dots.forEach((d, k) => {
      d.addEventListener('pointerdown', (e) => { e.preventDefault(); d.setPointerCapture(e.pointerId); });
      d.addEventListener('pointermove', (e) => { if (!d.hasPointerCapture(e.pointerId)) return; const r = box.getBoundingClientRect(); set(k, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
      d.addEventListener('keydown', (e) => { const m = { ArrowLeft: [-.01, 0], ArrowRight: [.01, 0], ArrowUp: [0, -.01], ArrowDown: [0, .01] }[e.key]; if (m) { e.preventDefault(); set(k, it.quad[k][0] + m[0], it.quad[k][1] + m[1]); } });
    });
    paint(); box.append(view, line, ...dots); place();
    const turn = () => { const s = it.src, r = canvas(s.height, s.width), x = r.getContext('2d'); x.translate(r.width, 0); x.rotate(Math.PI / 2); x.drawImage(s, 0, 0); it.src = r; const q = it.quad.map(([x0, y0]) => [1 - y0, x0]); it.quad = [q[3], q[0], q[1], q[2]]; draw(); };
    return h('figure', { class: 'scan' }, box, h('figcaption', null, h('b', null, _('Halaman ', 'Page ') + (i + 1)),
      h('button', { class: 'btn small', type: 'button', onclick: turn }, _('Putar', 'Rotate')),
      h('button', { class: 'btn small', type: 'button', onclick: () => { items.splice(i, 1); draw(); } }, _('Hapus', 'Remove'))));
  }
  function draw() {
    cards.replaceChildren(...items.map(card));
    ui.stage.replaceChildren(top, ...(items.length ? [cards, more] : [pick]));
    if (!items.length) return ui.hidePanel();
    ui.setReady(true);
  }
  draw();
  const pre = takeHandoff('image/*,.heic,.heif', true); if (pre) add(pre);
}

/* ---------- Straighten tilted scans ---------- */

/** Degrees of tilt: the angle at which dark pixels line up best into rows. */
function tilt(cv) {
  const p = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, X = [], Y = [];
  for (let y = 0; y < cv.height; y += 2) for (let x = 0; x < cv.width; x += 2) { const i = (y * cv.width + x) * 4; if (p[i] + p[i + 1] + p[i + 2] < 380) { X.push(x); Y.push(y); } }
  if (X.length < 200) return 0;
  const score = (deg) => { const t = Math.tan(deg * Math.PI / 180), rows = new Float64Array(cv.height + cv.width); for (let i = 0; i < X.length; i++) rows[Math.round(Y[i] - X[i] * t + cv.width / 2)]++; let s = 0; for (const n of rows) s += n * n; return s; };
  let best = 0, top = score(0);
  for (let a = -10; a <= 10; a += .2) { const s = score(a); if (s > top) { top = s; best = a; } }
  return Math.round(best * 10) / 10;
}
function deskew(root, tool) {
  let ctx; const ui = shell(root, { actionLabel: _('Luruskan halaman', 'Straighten pages'), run: async () => {
    const L = await pdfLib(), src = await openPdf(ctx.bytes), doc = await L.PDFDocument.create(); let fixed = 0;
    for (let i = 1; i <= ctx.doc.numPages; i++) {
      const vp = (await ctx.doc.getPage(i)).getViewport({ scale: 1 }), dpr = Math.min(window.devicePixelRatio || 1, 2);
      const a = tilt(await renderPage(ctx.doc, i, 700 / dpr));
      if (Math.abs(a) < .3) { doc.addPage((await doc.copyPages(src, [i - 1]))[0]); continue; }
      const pg = await renderPage(ctx.doc, i, vp.width * 170 / 72 / dpr), out = canvas(pg.width, pg.height, '#ffffff'), x = out.getContext('2d');
      x.translate(out.width / 2, out.height / 2); x.rotate(-a * Math.PI / 180); x.drawImage(pg, -pg.width / 2, -pg.height / 2);
      doc.addPage([vp.width, vp.height]).drawImage(await doc.embedJpg(await jpeg(out)), { x: 0, y: 0, width: vp.width, height: vp.height }); fixed++;
    }
    need(fixed, 'Semua halaman sudah lurus.', 'Every page is already straight.');
    return pdfFile(stem(ctx.file.name) + '-lurus.pdf', await doc.save(), _(`${fixed} dari ${ctx.doc.numPages} halaman diluruskan.`, `${fixed} of ${ctx.doc.numPages} pages straightened.`));
  } });
  singlePdf(ui, tool, (c) => { ctx = c; ui.opts.append(h('p', { class: 'note' }, _('Kemiringan sampai 10 derajat dikenali otomatis. Halaman yang diluruskan menjadi gambar.', 'Tilts up to 10 degrees are found automatically. Straightened pages become pictures.'))); ui.setReady(true); });
}

/* ---------- Word, Excel and text to PDF ---------- */

/** One file, options, one button. */
function convert(root, { accept, label, fields, run }) {
  let file; const name = h('p', { class: 'note' });
  const ui = shell(root, { actionLabel: _('Buat PDF', 'Create PDF'), run: async () => run(file, ctl.V) });
  const ctl = controls(fields); ui.opts.append(...ctl.els);
  const zone = dropzone({ accept, label, onFiles: ([f]) => { file = f; name.textContent = f.name; ui.setReady(true); } });
  ui.stage.append(h('div', { class: 'stack' }, zone, name));
  const pre = takeHandoff(accept, false); if (pre) { file = pre[0]; name.textContent = file.name; ui.setReady(true); }
}

async function docxBlocks(file) {
  let z; try { z = await new (await JSZip())().loadAsync(file); } catch { throw new UserError(_('File ini tidak bisa dibaca sebagai Word (.docx).', 'This file could not be read as Word (.docx).')); }
  const read = async (p) => { const f = z.file(p); return f ? new DOMParser().parseFromString(await f.async('string'), 'application/xml') : null; };
  const doc = await read('word/document.xml'); need(doc, 'File ini bukan .docx yang utuh.', 'This is not a complete .docx file.');
  const rel = await read('word/_rels/document.xml.rels'), links = {}; for (const r of rel?.getElementsByTagName('Relationship') || []) links[r.getAttribute('Id')] = r.getAttribute('Target');
  const all = (n, tag) => [...n.getElementsByTagNameNS('*', tag)], one = (n, tag) => all(n, tag)[0], val = (n) => n?.getAttribute('w:val');
  const textOf = (p) => all(p, '*').map((n) => (n.localName === 't' ? n.textContent : n.localName === 'tab' && n.parentNode.localName === 'r' ? '    ' : n.localName === 'br' ? '\n' : '')).join('');
  const out = [];
  const paragraph = async (p) => {
    const style = val(one(p, 'pStyle')) || '', head = /^(Title|Judul)$/i.test(style) ? 20 : /(Heading|Judul)\s?1/i.test(style) ? 16 : /(Heading|Judul)\s?\d/i.test(style) ? 13 : 0;
    const runs = all(p, 'r').filter((r) => one(r, 't')), bold = runs.length && runs.every((r) => { const b = one(r, 'b'); return b && val(b) !== '0' && val(b) !== 'false'; }), jc = val(one(p, 'jc'));
    const text = textOf(p), list = one(p, 'numPr');
    for (const blip of all(p, 'blip')) {
      const path = links[blip.getAttribute('r:embed')], f = path && z.file(path.startsWith('/') ? path.slice(1) : 'word/' + path); if (!f || !/\.(png|jpe?g|gif|bmp|webp)$/i.test(path)) continue;
      const ext = one(blip.parentNode.parentNode.parentNode.parentNode.parentNode, 'extent'), im = await loadImage(new File([await f.async('blob')], path.split('/').pop()));
      out.push({ img: await jpeg(toCanvas(im)), w: ext ? +ext.getAttribute('cx') / 12700 : im.width * .75, h: ext ? +ext.getAttribute('cy') / 12700 : im.height * .75, align: jc });
    }
    if (!text.trim()) return out.push({ gap: 8 });
    out.push({ p: (list ? '•  ' : '') + text, b: !!head || !!bold, size: head || undefined, indent: list ? 18 : 0, align: jc === 'both' ? 'justify' : jc === 'center' || jc === 'right' ? jc : 'left', gap: head ? 8 : 4 });
  };
  for (const n of one(doc, 'body').children) {
    if (n.localName === 'p') await paragraph(n);
    else if (n.localName === 'tbl') {
      const rows = all(n, 'tr').map((r) => all(r, 'tc').map((c) => all(c, 'p').map(textOf).join('\n'))), cols = Math.max(0, ...rows.map((r) => r.length)); if (!cols) continue;
      out.push({ table: { rows: rows.map((r) => Array.from({ length: cols }, (_1, i) => r[i] || '')), widths: widths(rows, cols) } }, { gap: 8 });
    } else if (n.localName === 'sdt') for (const p of all(n, 'p')) await paragraph(p);
  }
  return out;
}
const widths = (rows, cols) => Array.from({ length: cols }, (_1, i) => Math.max(4, Math.min(40, Math.max(0, ...rows.slice(0, 200).map((r) => String(r[i] ?? '').length)))));
const textBlocks = (s, md) => s.replace(/\r/g, '').split('\n').map((line) => {
  if (!line.trim()) return { gap: 8 };
  const head = md && /^(#{1,4})\s+(.*)/.exec(line), item = md && /^\s*[-*+]\s+(.*)/.exec(line);
  const plain = (x) => (md ? x.replace(/(\*\*|__|`)/g, '').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)') : x);
  if (head) return { p: plain(head[2]), b: true, size: 20 - head[1].length * 2.5, gap: 8 };
  if (item) return { p: '•  ' + plain(item[1]), indent: 18, gap: 2 };
  return { p: plain(line.replace(/\t/g, '    ')), gap: 2 };
});

const NOTE_LATIN = () => _('Huruf di luar abjad Latin (misalnya Arab atau Jawa) belum bisa ditulis.', 'Non-Latin scripts cannot be written yet.');
const wordpdf = (root) => convert(root, {
  accept: '.docx,.txt,.md,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.wordprocessingml.document', label: _('Pilih file Word, TXT, atau Markdown', 'Choose a Word, TXT or Markdown file'),
  fields: [{ k: 'page', type: 'seg', label: _('Kertas', 'Paper'), opts: [['a4', 'A4'], ['f4', 'F4'], ['letter', 'Letter']] }, { k: 'serif', type: 'seg', label: _('Huruf', 'Font'), opts: [['s', 'Times'], ['n', 'Helvetica']] }],
  run: async (f, V) => {
    need(!/\.doc$/i.test(f.name), 'File .doc lama belum didukung. Simpan dulu sebagai .docx.', 'Old .doc files are not supported. Save as .docx first.');
    const blocks = /\.docx$/i.test(f.name) ? await docxBlocks(f) : textBlocks(await f.text(), /\.md$/i.test(f.name));
    return pdfFile(stem(f.name) + '.pdf', await toPDF(blocks, { page: V.page, serif: V.serif === 's', title: stem(f.name) }), _('Tata letak disederhanakan, jadi periksa hasilnya. ', 'The layout is simplified, so check the result. ') + NOTE_LATIN());
  },
});

const excelpdf = (root) => convert(root, {
  accept: '.xlsx,.csv,.tsv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', label: _('Pilih file Excel (.xlsx) atau CSV', 'Choose an Excel (.xlsx) or CSV file'),
  fields: [{ k: 'page', type: 'seg', label: _('Kertas', 'Paper'), opts: [['auto', _('Otomatis', 'Auto')], ['a4', _('Tegak', 'Portrait')], ['a4l', _('Mendatar', 'Landscape')]] }, { k: 'head', type: 'check', label: _('Baris pertama adalah judul kolom', 'First row holds column names'), v: true }],
  run: async (f, V) => {
    const { readXLSX, parseCSV } = await import('./data.js');
    const sheets = (/\.xlsx$/i.test(f.name) ? await readXLSX(f) : [{ name: stem(f.name), rows: parseCSV(await f.text()) }]).filter((s) => s.rows.length);
    need(sheets.length, 'File ini tidak berisi data.', 'This file has no data.');
    need(sheets.reduce((n, s) => n + s.rows.length, 0) <= 5000, 'Terlalu banyak baris (maksimal 5.000).', 'Too many rows (5,000 at most).');
    const cols = (s) => s.rows.reduce((n, r) => Math.max(n, r.length), 0), most = Math.max(...sheets.map(cols));
    need(most <= 30, 'Terlalu banyak kolom (maksimal 30).', 'Too many columns (30 at most).');
    const blocks = sheets.flatMap((s) => {
      const n = cols(s), rows = s.rows.map((r) => Array.from({ length: n }, (_1, i) => String(r[i] ?? ''))), head = V.head ? rows.shift() : null;
      return [{ p: s.name, b: true, gap: 6 }, { table: { head, rows, widths: widths(head ? [head, ...rows] : rows, n) } }, { gap: 16 }];
    });
    const page = V.page === 'auto' ? (most > 6 ? 'a4l' : 'a4') : V.page;
    return pdfFile(stem(f.name) + '.pdf', await toPDF(blocks, { page, margin: 36, serif: false, size: most > 14 ? 8 : most > 8 ? 9.5 : 11.5, title: stem(f.name) }), _(`${sheets.length} sheet. `, `${sheets.length} sheet(s). `) + NOTE_LATIN());
  },
});

/* ---------- Search words in many PDFs ---------- */

function search(root, tool) {
  const docs = [], out = h('div', { class: 'stack', 'aria-live': 'polite' }), files = h('p', { class: 'note' });
  const q = h('input', { type: 'search', placeholder: _('Ketik kata yang dicari', 'Type the words to find'), 'aria-label': _('Kata yang dicari', 'Words to find') });
  let timer;
  const find = () => {
    const word = q.value.trim().toLowerCase(); out.replaceChildren(); if (word.length < 2 || !docs.length) return;
    let n = 0; const hits = [];
    for (const d of docs) d.pages.forEach((text, i) => {
      const low = text.toLowerCase();
      for (let at = low.indexOf(word); at >= 0; at = low.indexOf(word, at + word.length)) { if (++n <= 200) hits.push(h('li', null, h('b', null, `${d.name}, ${_('hlm.', 'p.')} ${i + 1}`), h('span', null, '…' + text.slice(Math.max(0, at - 50), at), h('mark', null, text.slice(at, at + word.length)), text.slice(at + word.length, at + word.length + 70) + '…'))); }
    });
    out.append(h('p', { class: 'note' }, n ? _(`${n} temuan${n > 200 ? ', 200 pertama ditampilkan' : ''}.`, `${n} match(es)${n > 200 ? ', first 200 shown' : ''}.`) : _('Tidak ditemukan. Untuk hasil scan, jalankan OCR PDF dulu.', 'No match. For scans, run OCR PDF first.')), h('ul', { class: 'hits' }, hits));
  };
  q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(find, 200); });
  const add = async (list) => {
    for (const f of list) try {
      files.textContent = _('Membaca ', 'Reading ') + f.name + '…';
      const d = await openPreview(await readBytes(f)), pages = [];
      for (let i = 1; i <= d.numPages; i++) pages.push((await (await d.getPage(i)).getTextContent()).items.map((x) => x.str + (x.hasEOL ? ' ' : '')).join('').replace(/\s+/g, ' '));
      docs.push({ name: f.name, pages });
    } catch (e) { console.warn(e); reportError(new UserError(_(`“${f.name}” tidak bisa dibaca.`, `“${f.name}” could not be read.`))); }
    files.textContent = docs.map((d) => d.name).join(', '); find();
  };
  root.append(h('div', { class: 'stack narrow' }, dropzone({ accept: tool.accept, multiple: true, onFiles: add }), files, h('div', { class: 'field' }, q), out));
  const pre = takeHandoff(tool.accept, true); if (pre) add(pre);
}

const T = { pdfscan: scan, pdflurus: deskew, wordpdf, excelpdf, pdfcari: search };
export const mount = (root, tool) => T[tool.id](root, tool);
export const ids = Object.keys(T);
