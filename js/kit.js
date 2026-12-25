// Building blocks for the non-PDF tools: live forms, image batches, canvas helpers, copyable output.
import { h, t, getLang, svg, I, icon, download, fmtSize, reportError, toast, UserError, JSZip, stem } from './core.js';
import { dropzone, field, seg, shell, takeHandoff } from './ui.js';

/** Shorthand for two-language strings: _('Simpan', 'Save'). */
export const _ = (id, en) => (getLang() === 'id' ? id : en);
export const locale = () => (getLang() === 'id' ? 'id-ID' : 'en-US');

// ---------- Numbers ----------
export const nf = (n, max = 2, min = 0) => (Number.isFinite(n) ? new Intl.NumberFormat(locale(), { maximumFractionDigits: max, minimumFractionDigits: min }).format(n) : '–');
export const rp = (n) => (Number.isFinite(n) ? (n < 0 ? '-' : '') + 'Rp' + new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Math.abs(Math.round(n))) : '–');
export const pct = (n, d = 2) => nf(n, d) + '%';
/** Reads "1.250.000", "1,250,000", "12,5" and "12.5". Empty or unreadable text gives NaN. */
export function num(s) {
  s = String(s ?? '').replace(/[^\d.,\-]/g, '');
  if (!s) return NaN;
  const c = s.lastIndexOf(','), d = s.lastIndexOf('.');
  if (c > -1 && d > -1) s = c > d ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (c > -1) s = (s.match(/,/g).length > 1 ? s.replace(/,/g, '') : s.replace(',', '.'));
  else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, '');
  return s === '' || s === '-' ? NaN : Number(s);
}
const digits = (s) => String(s).replace(/\D/g, '');
const group = (s) => { const d = digits(s).replace(/^0+(?=\d)/, ''); return d ? new Intl.NumberFormat('id-ID').format(BigInt(d.slice(0, 18))) : ''; };

// ---------- Dates (local, no time zone surprises) ----------
export const isoDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromIso = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const dayNo = (d) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const longDate = (d, wd = true, loc = locale()) => d.toLocaleDateString(loc, { weekday: wd ? 'long' : undefined, day: 'numeric', month: 'long', year: 'numeric' });

// ---------- Output ----------
export async function copyText(s) {
  try { await navigator.clipboard.writeText(s); }
  catch {
    const a = h('textarea', { style: { position: 'fixed', opacity: 0 } }); a.value = s;
    document.body.append(a); a.select(); document.execCommand('copy'); a.remove();
  }
  toast(_('Tersalin.', 'Copied.'));
}
export function textOut(text, name = 'teks.txt', type = 'text/plain;charset=utf-8') {
  const ta = h('textarea', { class: 'textout', readonly: true, spellcheck: 'false', 'aria-label': _('Hasil', 'Result') }); ta.value = text;
  return h('div', { class: 'outbox' }, ta, h('div', { class: 'outacts' },
    h('button', { class: 'btn small', type: 'button', onclick: () => copyText(ta.value) }, icon(I.copy), _('Salin', 'Copy')),
    name && h('button', { class: 'btn small', type: 'button', onclick: () => download(new Blob([ta.value], { type }), name) }, icon(I.download), _('Unduh', 'Download'))));
}
export const table = (head, rows) => h('div', { class: 'tablewrap', tabindex: '0' }, h('table', { class: 'data' },
  head && h('thead', null, h('tr', null, head.map((x) => h('th', { scope: 'col' }, x)))),
  h('tbody', null, rows.map((r) => h('tr', null, r.map((x) => h('td', null, x)))))));
export const dlButtons = (files) => h('div', { class: 'outacts' }, files.map((f, i) => h('button', { class: 'btn small' + (i ? '' : ' primary'), type: 'button', onclick: async () => {
  try { const d = typeof f.data === 'function' ? await f.data() : f.data; download(d, f.name, f.type); } catch (e) { reportError(e); }
} }, icon(I.download), f.label || _('Unduh', 'Download') + ' ' + f.name)));

/** Draws a result object: { big, bigLabel, rows, table, text, name, node, note, files }. */
export function drawOut(o) {
  if (!o) return [];
  if (o instanceof Node) return [o];
  return [
    o.big != null && h('div', { class: 'big' }, o.bigLabel && h('span', null, o.bigLabel), h('strong', null, o.big)),
    o.rows && h('dl', { class: 'facts' }, o.rows.filter(Boolean).map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, v)))),
    o.node, o.text != null && textOut(o.text, o.name, o.type),
    o.files && dlButtons(o.files),
    o.table && table(o.table.head, o.table.rows),
    o.note && h('p', { class: 'note' }, o.note),
  ].filter(Boolean);
}

// ---------- Fields ----------
/**
 * Builds controls from a list. Types: num, money, text, area, date, time, select, seg, check, color, range, file, rows, password.
 * Returns { els, get } where get() reads every value.
 */
export function controls(list, onChange) {
  const V = {}, parts = [];
  const changed = (heavy) => { sync(); onChange?.(V, heavy); };
  for (const f of list) {
    if (f.sep) { parts.push({ f, el: h('h3', { class: 'fsep' }, f.sep) }); continue; }
    let c, read;
    const v = f.v;
    if (f.type === 'select') {
      c = h('select', { onchange: () => { V[f.k] = c.value; changed(); } }, f.opts.map(([val, l]) => h('option', { value: val, selected: String(val) === String(v) }, l)));
      V[f.k] = String(v ?? f.opts[0][0]);
    } else if (f.type === 'seg') {
      V[f.k] = v ?? f.opts[0][0];
      c = seg(f.opts, V[f.k], (x) => { V[f.k] = x; changed(); });
    } else if (f.type === 'check') {
      const box = h('input', { type: 'checkbox', checked: !!v, onchange: () => { V[f.k] = box.checked; changed(); } });
      V[f.k] = !!v;
      parts.push({ f, el: h('label', { class: 'check' }, box, h('span', null, f.label)) }); continue;
    } else if (f.type === 'range') {
      const out = h('output', { class: 'rv' }, (f.fmt || String)(v));
      const r = h('input', { type: 'range', min: f.min, max: f.max, step: f.step || 1, value: v, 'aria-label': f.label, oninput: () => { V[f.k] = +r.value; out.textContent = (f.fmt || String)(+r.value); changed(); } });
      V[f.k] = v; c = h('div', { class: 'rangerow' }, r, out);
    } else if (f.type === 'rows') {
      c = rowsField(f, (x, silent) => { V[f.k] = x; if (!silent) changed(); });
    } else if (f.type === 'file') {
      c = h('input', { type: 'file', accept: f.accept, multiple: !!f.multiple, onchange: () => { V[f.k] = f.multiple ? [...c.files] : c.files[0] || null; changed(true); } });
      V[f.k] = f.multiple ? [] : null;
    } else if (f.type === 'area') {
      c = h('textarea', { rows: f.lines || 5, placeholder: f.ph, spellcheck: 'false' }); c.value = v ?? ''; V[f.k] = c.value;
      c.addEventListener('input', () => { V[f.k] = c.value; changed(); });
    } else {
      const numeric = f.type === 'num' || f.type === 'money';
      c = h('input', { type: numeric ? 'text' : f.type || 'text', inputmode: f.type === 'money' ? 'numeric' : f.type === 'num' ? 'decimal' : null, placeholder: f.ph, autocomplete: 'off', min: f.min, max: f.max, step: f.step });
      read = () => (f.type === 'money' ? (digits(c.value) ? +digits(c.value) : NaN) : f.type === 'num' ? num(c.value) : c.value);
      c.value = v == null ? '' : f.type === 'money' ? group(v) : f.type === 'num' ? String(v).replace('.', getLang() === 'id' ? ',' : '.') : v;
      V[f.k] = read();
      c.addEventListener('input', () => {
        if (f.type === 'money') {
          const right = digits(c.value.slice(c.selectionStart)).length;
          c.value = group(c.value);
          let i = c.value.length, n = 0; while (i > 0 && n < right) if (/\d/.test(c.value[--i])) n++;
          c.setSelectionRange(i, i);
        }
        V[f.k] = read(); changed();
      });
    }
    let ctl = c;
    if (f.unit || f.type === 'money') { ctl = h('div', { class: 'unitbox' + (f.type === 'money' ? ' pre' : '') }, h('span', null, f.unit || 'Rp'), c); }
    const w = field(f.label, c, f.hint);
    if (ctl !== c) { w.children[0].after(ctl); ctl.append(c); } // field() moved the input, put it back beside its unit
    if (f.half) w.classList.add('half');
    parts.push({ f, el: w, c });
  }
  const sync = () => { for (const p of parts) if (p.f.show) p.el.hidden = !p.f.show(V); };
  sync();
  return { els: parts.map((p) => p.el), V, get: (k) => parts.find((p) => p.f.k === k)?.c };
}

/** Repeating rows, e.g. invoice items. cols: [{k, label, type, v, w}] */
function rowsField(f, set) {
  const data = (f.v || [{}]).map((r) => ({ ...r }));
  const box = h('div', { class: 'rowsf' });
  const emit = (silent) => set(data.map((r) => { const o = {}; for (const c of f.cols) o[c.k] = c.type === 'money' ? (digits(r[c.k] ?? '') ? +digits(r[c.k]) : NaN) : c.type === 'num' ? num(r[c.k]) : r[c.k] ?? ''; return o; }), silent);
  const draw = () => box.replaceChildren(
    ...data.map((r, i) => h('div', { class: 'rowf', style: { gridTemplateColumns: f.cols.map((c) => c.w || '1fr').join(' ') + ' 34px' } },
      f.cols.map((c) => {
        if (c.opts) { r[c.k] ??= c.opts[0][0]; return h('select', { 'aria-label': c.label, onchange: (e) => { r[c.k] = e.target.value; emit(); } }, c.opts.map(([v, l]) => h('option', { value: v, selected: String(v) === String(r[c.k]) }, l))); }
        const inp = h('input', { type: c.type === 'time' || c.type === 'date' ? c.type : 'text', inputmode: c.type === 'money' ? 'numeric' : c.type === 'num' ? 'decimal' : null, placeholder: c.label, 'aria-label': c.label + ' ' + (i + 1), value: c.type === 'money' ? group(r[c.k] ?? '') : r[c.k] ?? '' });
        inp.addEventListener('input', () => { if (c.type === 'money') inp.value = group(inp.value); r[c.k] = inp.value; emit(); });
        return inp;
      }),
      h('button', { class: 'mini', type: 'button', 'aria-label': _('Hapus baris', 'Remove row') + ' ' + (i + 1), disabled: data.length < 2, html: svg(I.x), onclick: () => { data.splice(i, 1); draw(); emit(); } }))),
    h('button', { class: 'btn small', type: 'button', onclick: () => { data.push({ ...(f.blank || {}) }); draw(); emit(); box.querySelectorAll('.rowf')[data.length - 1]?.querySelector('input')?.focus(); } }, icon(I.plus), f.add || _('Tambah baris', 'Add row')));
  draw(); emit(true);
  return box;
}

/**
 * A live tool: inputs on the left, result on the right, recalculated while typing.
 * spec: { fields, compute(V), empty, wide } or a function returning one (so text follows the language).
 */
export function form(root, spec) {
  if (typeof spec === 'function') spec = spec();
  const out = h('section', { class: 'out', 'aria-live': 'polite', 'aria-label': _('Hasil', 'Result') });
  let timer, turn = 0;
  const run = async () => {
    const my = ++turn;
    try {
      const o = await spec.compute(ctl.V);
      if (my !== turn) return;
      const nodes = drawOut(o);
      out.replaceChildren(...(nodes.length ? nodes : [h('p', { class: 'hintout' }, spec.empty || _('Isi datanya, hasil langsung muncul di sini.', 'Fill in the details and the result appears here.'))]));
    } catch (e) {
      if (my !== turn) return;
      if (!(e instanceof UserError)) console.error(e);
      out.replaceChildren(h('p', { class: 'hintout bad' }, e.message));
    }
  };
  const ctl = controls(spec.fields, () => { clearTimeout(timer); timer = setTimeout(run, spec.delay ?? 60); });
  root.append(h('div', { class: 'calc' + (spec.wide ? ' wide' : '') }, h('form', { class: 'inputs', onsubmit: (e) => { e.preventDefault(); run(); } }, ctl.els, spec.action && h('button', { class: 'btn', type: 'button', onclick: run }, spec.action)), out));
  run();
  return { V: ctl.V, run, out, get: ctl.get };
}
/** Stops the calculation until every listed value is a usable number. */
export const ready = (...v) => v.every((x) => Number.isFinite(x));
export const need = (ok, id, en) => { if (!ok) throw new UserError(_(id, en)); };

// ---------- Images ----------
export const IMG = 'image/*,.heic,.heif,.jpg,.jpeg,.png,.webp,.gif,.bmp,.svg,.avif';
export function canvas(w, hh, bg) {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(hh));
  if (bg) { const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
  return c;
}
export async function loadImage(file) {
  let blob = file;
  if (/\.hei[cf]$/i.test(file.name || '') || /hei[cf]/.test(file.type)) {
    try { return toCanvas(await createImageBitmap(file)); } catch { /* browser has no HEIC support */ }
    const { heicTo } = await import('../vendor/heic/heic-to.min.js');
    blob = await heicTo({ blob: file, type: 'image/png' });
  }
  try {
    if (/svg/.test(blob.type) || /\.svg$/i.test(blob.name || '')) throw 0; // SVG needs an <img>
    return toCanvas(await createImageBitmap(blob, { imageOrientation: 'from-image' }));
  } catch {
    const url = URL.createObjectURL(blob);
    try {
      const im = new Image(); im.src = url; await im.decode();
      const c = canvas(im.naturalWidth || 1024, im.naturalHeight || 1024);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c;
    } catch { throw new UserError(_(`“${file.name}” tidak bisa dibaca sebagai gambar.`, `“${file.name}” could not be read as an image.`)); }
    finally { URL.revokeObjectURL(url); }
  }
}
export function toCanvas(src, w = src.width, hh = src.height) { const c = canvas(w, hh); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height); return c; }
/** Good quality downscale: halves repeatedly before the last step. */
export function scaleTo(src, w, hh) {
  w = Math.max(1, Math.round(w)); hh = Math.max(1, Math.round(hh));
  let cur = src;
  while (cur.width / 2 > w && cur.height / 2 > hh) cur = toCanvas(cur, cur.width / 2, cur.height / 2);
  return toCanvas(cur, w, hh);
}
export const blobOf = (c, type = 'image/png', q = 0.9) => new Promise((res, rej) => {
  let s = c;
  if (type === 'image/jpeg') { s = canvas(c.width, c.height, '#fff'); s.getContext('2d').drawImage(c, 0, 0); }
  s.toBlob((b) => (b ? res(b) : rej(new UserError(_('Gambar terlalu besar untuk browser ini.', 'The image is too large for this browser.')))), type, q);
});
export const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
/** Keeps the source format where the browser can write it, otherwise PNG. */
export const keepType = (file) => (/jpe?g|hei[cf]/i.test(file.type + file.name) ? 'image/jpeg' : /webp/i.test(file.type) ? 'image/webp' : 'image/png');
export const fmtField = (extra = {}) => ({ k: 'fmt', type: 'select', label: _('Format hasil', 'Output format'), opts: [['keep', _('Sama seperti asli', 'Same as original')], ['image/jpeg', 'JPG'], ['image/png', 'PNG'], ['image/webp', 'WebP']], ...extra });

export async function zipFiles(files, name) {
  const z = new (await JSZip())(); const seen = {};
  for (const f of files) { let n = f.name; if (seen[n]) n = stem(n) + '-' + (++seen[f.name]) + n.slice(stem(n).length); else seen[n] = 1; z.file(n, f.data); }
  return { name, data: await z.generateAsync({ type: 'blob' }), type: 'application/zip' };
}

/**
 * Batch image tool with a live preview of the selected picture.
 * spec: { fields, process(canvas, V, file) -> canvas | {blob, ext}, suffix, action, type(V, file), info(result) , multiple }
 */
export function imageTool(root, tool, spec) {
  if (typeof spec === 'function') spec = spec();
  const items = []; let cur = 0, timer, turn = 0;
  const multi = spec.multiple !== false;
  const make = async (it) => {
    it.src ||= await loadImage(it.file);
    const r = await spec.process(it.src, ctl.V, it.file, it);
    if (r?.blob) return r;
    const ty = spec.type ? spec.type(ctl.V, it.file) : ctl.V.fmt && ctl.V.fmt !== 'keep' ? ctl.V.fmt : keepType(it.file);
    return { canvas: r, blob: await blobOf(r, ty, (ctl.V.q ?? 92) / 100), ext: EXT[ty] };
  };
  const ui = shell(root, {
    actionLabel: spec.action || _('Simpan gambar', 'Save images'),
    run: async () => {
      const files = [];
      for (const it of items) { const r = await make(it); files.push({ name: `${stem(it.file.name)}-${spec.suffix}.${r.ext}`, data: r.blob, type: r.blob.type }); if (items.length > 3) it.src = null; }
      const a = items.reduce((s, i) => s + i.file.size, 0), b = files.reduce((s, f) => s + f.data.size, 0);
      const summary = _(`${files.length} gambar, ${fmtSize(a)} menjadi ${fmtSize(b)}.`, `${files.length} image(s), ${fmtSize(a)} to ${fmtSize(b)}.`);
      return { files: files.length > 1 ? [await zipFiles(files, `gambar-${spec.suffix}.zip`), ...files] : files, summary };
    },
  });
  const ctl = controls(spec.fields || [], () => { clearTimeout(timer); timer = setTimeout(show, 120); });
  ui.opts.append(...ctl.els);
  const view = h('div', { class: 'imgview' }), info = h('p', { class: 'note' }), strip = h('div', { class: 'strip' });
  async function show() {
    const it = items[cur]; if (!it) return; const my = ++turn;
    try {
      const r = await make(it); if (my !== turn) return;
      const url = URL.createObjectURL(r.blob); const im = h('img', { src: url, alt: _('Pratinjau hasil', 'Result preview') });
      im.onload = () => URL.revokeObjectURL(url);
      view.replaceChildren(im);
      const px = r.canvas ? `${r.canvas.width} × ${r.canvas.height} px, ` : '';
      info.textContent = `${it.file.name}: ${px}${fmtSize(it.file.size)} → ${fmtSize(r.blob.size)}`;
    } catch (e) { if (my === turn) reportError(e); }
  }
  const open = dropzone({ accept: IMG, multiple: multi, onFiles: add, label: multi ? _('Pilih gambar atau tarik ke sini', 'Choose images or drop them here') : _('Pilih gambar atau tarik ke sini', 'Choose an image or drop it here') });
  const more = dropzone({ accept: IMG, multiple: multi, onFiles: add, compact: true, label: multi ? _('Tambah gambar', 'Add images') : _('Ganti gambar', 'Change image') });
  ui.stage.append(open);
  function draw() {
    if (!items.length) { ui.stage.replaceChildren(open); ui.hidePanel(); return; }
    strip.replaceChildren(...(items.length > 1 ? items.map((it, i) => h('span', { class: 'striptab' + (i === cur ? ' on' : '') },
      h('button', { type: 'button', 'aria-pressed': String(i === cur), onclick: () => { cur = i; draw(); } }, it.file.name),
      h('button', { type: 'button', class: 'mini', 'aria-label': _('Hapus ', 'Remove ') + it.file.name, html: svg(I.x), onclick: () => { items.splice(i, 1); cur = Math.min(cur, items.length - 1); draw(); } }))) : []));
    ui.stage.replaceChildren(strip, view, info, more); ui.setReady(true); show();
  }
  function add(files) { if (!multi) { items.length = 0; cur = 0; } files.forEach((file) => items.push({ file })); draw(); }
  const pre = takeHandoff(IMG, multi); if (pre) add(pre);
  return { items, show, ctl, ui };
}

/** Pick-one-image flow for tools with their own editor. onImage(canvas, file) */
export function oneImage(ui, onImage, accept = IMG) {
  const load = async ([file]) => { try { const c = await loadImage(file); ui.opts.replaceChildren(); ui.stage.replaceChildren(); await onImage(c, file); ui.stage.append(again); } catch (e) { reportError(e); } };
  const again = dropzone({ accept, onFiles: load, compact: true, label: _('Ganti gambar', 'Change image') });
  ui.stage.append(dropzone({ accept, onFiles: load, label: _('Pilih gambar atau tarik ke sini', 'Choose an image or drop it here') }));
  const pre = takeHandoff(accept, false); if (pre) load(pre);
}

/**
 * Draw or adjust rectangles on top of a picture. Boxes are fractions of the image (0..1).
 * mode 'crop': one box with handles, optional fixed ratio. mode 'boxes': drag to add, tap x to remove.
 */
export function regions(src, { mode, onChange = () => {} }) {
  const view = scaleTo(src, Math.min(src.width, 1100), src.height * Math.min(1, 1100 / src.width));
  const layer = h('div', { class: 'vlayer' });
  const wrap = h('div', { class: 'canvas-wrap imgregion', style: { aspectRatio: `${src.width} / ${src.height}`, maxWidth: `min(100%, calc(66vh * ${src.width / src.height}))` } }, view, layer);
  const boxes = mode === 'crop' ? [{ x: 0.1, y: 0.1, w: 0.8, h: 0.8 }] : [];
  let ratio = 0;
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const css = (b) => ({ left: b.x * 100 + '%', top: b.y * 100 + '%', width: b.w * 100 + '%', height: b.h * 100 + '%' });
  const pt = (e) => { const r = layer.getBoundingClientRect(); return [lim((e.clientX - r.left) / r.width, 0, 1), lim((e.clientY - r.top) / r.height, 0, 1)]; };
  const track = (e, mv, up) => {
    e.preventDefault(); layer.setPointerCapture(e.pointerId);
    const m = (ev) => mv(...pt(ev)); const u = () => { layer.removeEventListener('pointermove', m); layer.removeEventListener('pointerup', u); layer.removeEventListener('pointercancel', u); up?.(); draw(); onChange(boxes); };
    layer.addEventListener('pointermove', m); layer.addEventListener('pointerup', u); layer.addEventListener('pointercancel', u);
  };
  function fix(b, sx, sy) { // keep the ratio while resizing from a corner
    if (!ratio) return; const R = ratio * src.height / src.width; // w/h in fractions
    let w = b.w, hh = w / R; const maxH = sy < 0 ? b.y + b.h : 1 - b.y; if (hh > maxH) { hh = maxH; w = hh * R; }
    if (sx < 0) b.x += b.w - w; if (sy < 0) b.y += b.h - hh; b.w = w; b.h = hh;
  }
  function draw() {
    if (mode === 'crop') {
      const b = boxes[0];
      const el = h('div', { class: 'cropbox', style: css(b) }, ['nw', 'ne', 'sw', 'se'].map((k) => h('span', { class: 'hd ' + k, 'data-k': k })));
      layer.replaceChildren(el);
    } else layer.replaceChildren(...boxes.map((b, i) => h('div', { class: 'vbox ghost', style: css(b) }, h('button', { class: 'rm', type: 'button', 'aria-label': _('Hapus area', 'Remove area'), html: svg(I.x), onpointerdown: (e) => e.stopPropagation(), onclick: () => { boxes.splice(i, 1); draw(); onChange(boxes); } }))));
  }
  layer.addEventListener('pointerdown', (e) => {
    const [px, py] = pt(e);
    if (mode === 'crop') {
      const b = boxes[0], k = e.target.dataset?.k, o = { ...b };
      if (k) {
        const L = k.includes('w'), T = k.includes('n'), R = o.x + o.w, B = o.y + o.h;
        track(e, (x, y) => { const x0 = L ? lim(x, 0, R - 0.02) : o.x, x1 = L ? R : lim(x, o.x + 0.02, 1), y0 = T ? lim(y, 0, B - 0.02) : o.y, y1 = T ? B : lim(y, o.y + 0.02, 1); Object.assign(b, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }); fix(b, L ? -1 : 1, T ? -1 : 1); draw(); onChange(boxes, true); });
      } else if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        track(e, (x, y) => { b.x = lim(o.x + x - px, 0, 1 - b.w); b.y = lim(o.y + y - py, 0, 1 - b.h); draw(); onChange(boxes, true); });
      }
    } else {
      const b = { x: px, y: py, w: 0, h: 0 }; boxes.push(b);
      track(e, (x, y) => { b.x = Math.min(px, x); b.y = Math.min(py, y); b.w = Math.abs(x - px); b.h = Math.abs(y - py); draw(); }, () => { if (b.w < 0.01 || b.h < 0.01) boxes.splice(boxes.indexOf(b), 1); });
    }
  });
  draw();
  return { el: wrap, boxes, setRatio(r) {
    ratio = r; if (!r) return; const R = r * src.height / src.width; let w = 0.9, hh = w / R; if (hh > 0.9) { hh = 0.9; w = hh * R; }
    Object.assign(boxes[0], { w, h: hh, x: (1 - w) / 2, y: (1 - hh) / 2 }); draw(); onChange(boxes);
  } };
}

/** Load a classic (non-module) vendor script once and return its global. */
export function globalLib(name, rel) {
  return window[name] ? Promise.resolve(window[name]) : new Promise((res, rej) => { const s = document.createElement('script'); s.src = new URL('../vendor/' + rel, import.meta.url).href; s.onload = () => res(window[name]); s.onerror = rej; document.head.append(s); });
}
/** Runs a cleanup function when the visitor leaves this tool. */
export function onLeave(fn) { window.addEventListener('hashchange', fn, { once: true }); }
export { h, t, seg, field };
