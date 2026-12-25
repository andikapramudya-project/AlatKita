// Small notebooks that stay on this device: income and spending, and checklists.
import { h, _, controls, need, rp, isoDate, fromIso, copyText } from '../kit.js';
import { LS, download, icon, I, svg, toast, reportError } from '../core.js';

const read = (k, d) => { try { return JSON.parse(LS.get(k)) || d; } catch { return d; } };
const write = (k, v) => { LS.set(k, JSON.stringify(v)); if (LS.get(k) !== JSON.stringify(v)) toast(_('Browser ini tidak mengizinkan penyimpanan, jadi catatan hilang saat halaman ditutup.', 'This browser blocks storage, so notes are lost when you close the page.'), true); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const btn = (label, ic, fn, cls = '') => h('button', { class: 'btn small ' + cls, type: 'button', onclick: fn }, ic && icon(ic), label);
const note = (s) => h('p', { class: 'note' }, s);

const KAT = ['Makan', 'Transportasi', 'Belanja', 'Tagihan', 'Pulsa & internet', 'Kesehatan', 'Pendidikan', 'Hiburan', 'Keluarga', 'Gaji', 'Usaha', 'Lainnya'];
const KEN = ['Food', 'Transport', 'Shopping', 'Bills', 'Phone & internet', 'Health', 'Education', 'Fun', 'Family', 'Salary', 'Business', 'Other'];
const kat = (k) => _(KAT[k], KEN[k]) || k;

function uang(root) {
  const KEY = 'pdfdika.uang', out = h('section', { class: 'out', 'aria-live': 'polite' }); let data = read(KEY, []), month = isoDate().slice(0, 7);
  const save = () => { write(KEY, data); draw(); };
  const ctl = controls([{ k: 'd', type: 'seg', label: _('Jenis', 'Type'), opts: [['out', _('Pengeluaran', 'Spending')], ['in', _('Pemasukan', 'Income')]] }, { k: 'n', type: 'money', label: _('Jumlah', 'Amount') }, { k: 'k', type: 'select', label: _('Kategori', 'Category'), opts: KAT.map((_x, i) => [i, kat(i)]), half: true }, { k: 't', type: 'date', label: _('Tanggal', 'Date'), v: isoDate(), half: true }, { k: 'c', type: 'text', label: _('Catatan (boleh kosong)', 'Note (optional)') }]);
  const add = () => { try { need(ctl.V.n > 0, 'Isi jumlah uangnya dulu.', 'Enter an amount first.'); need(ctl.V.t, 'Pilih tanggalnya.', 'Choose a date.'); data.push({ id: uid(), d: ctl.V.d, n: ctl.V.n, k: +ctl.V.k, t: ctl.V.t, c: ctl.V.c.trim() }); month = ctl.V.t.slice(0, 7); for (const k of ['n', 'c']) { const e = ctl.get(k); e.value = ''; e.dispatchEvent(new Event('input')); } save(); toast(_('Tercatat.', 'Saved.')); } catch (e) { reportError(e); } };
  const label = (m) => fromIso(m + '-01').toLocaleDateString(_('id-ID', 'en-US'), { month: 'long', year: 'numeric' });
  const move = (n) => { const d = fromIso(month + '-01'); d.setMonth(d.getMonth() + n); month = isoDate(d).slice(0, 7); draw(); };
  const csv = () => { const q = (s) => `"${String(s).replace(/^[=+@-]/, "'$&").replace(/"/g, '""')}"`; download(new Blob(['\uFEFF' + [[_('Tanggal', 'Date'), _('Jenis', 'Type'), _('Kategori', 'Category'), _('Jumlah', 'Amount'), _('Catatan', 'Note')].map(q).join(';'), ...[...data].sort((a, b) => a.t.localeCompare(b.t)).map((r) => [q(r.t), q(r.d === 'in' ? _('Pemasukan', 'Income') : _('Pengeluaran', 'Spending')), q(kat(r.k)), r.n, q(r.c)].join(';'))].join('\r\n')], { type: 'text/csv' }), 'catatan-keuangan.csv'); };
  function draw() {
    const L = data.filter((r) => r.t.startsWith(month)).sort((a, b) => b.t.localeCompare(a.t) || b.id.localeCompare(a.id)), sum = (d) => L.filter((r) => r.d === d).reduce((s, r) => s + r.n, 0), i = sum('in'), o = sum('out'), by = {}; L.filter((r) => r.d === 'out').forEach((r) => (by[r.k] = (by[r.k] || 0) + r.n));
    out.replaceChildren(h('div', { class: 'monthbar' }, h('button', { class: 'mini', type: 'button', 'aria-label': _('Bulan sebelumnya', 'Previous month'), html: svg(I.back), onclick: () => move(-1) }), h('strong', null, label(month)), h('button', { class: 'mini flip', type: 'button', 'aria-label': _('Bulan berikutnya', 'Next month'), html: svg(I.back), onclick: () => move(1) })),
      h('div', { class: 'big' }, h('span', null, _('Sisa bulan ini', 'Left this month')), h('strong', null, rp(i - o))),
      h('dl', { class: 'facts' }, [[_('Pemasukan', 'Income'), i], [_('Pengeluaran', 'Spending'), o]].map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, rp(v))))),
      ...Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => h('div', { class: 'katbar' }, h('span', null, kat(k)), h('span', null, rp(v)), h('i', { style: { width: Math.max(2, v / o * 100) + '%' } }))),
      L.length ? h('ul', { class: 'notes' }, L.map((r) => h('li', null, h('div', null, h('b', null, r.c || kat(r.k)), h('small', null, `${fromIso(r.t).toLocaleDateString(_('id-ID', 'en-US'), { day: 'numeric', month: 'short' })}, ${kat(r.k)}`)), h('span', { class: r.d === 'in' ? 'plus' : '' }, (r.d === 'in' ? '+' : '-') + rp(r.n)), h('button', { class: 'mini', type: 'button', 'aria-label': _('Hapus ', 'Delete ') + (r.c || kat(r.k)), html: svg(I.x), onclick: () => { const old = data; data = data.filter((x) => x !== r); save(); undo(() => { data = old; save(); }); } })))) : h('p', { class: 'hintout' }, _('Belum ada catatan di bulan ini.', 'Nothing noted this month.')),
      h('div', { class: 'outacts' }, data.length > 0 && btn(_('Unduh untuk Excel', 'Download for Excel'), I.download, csv)), note(_('Catatan hanya tersimpan di browser ini. Unduh sesekali sebagai cadangan.', 'Notes are stored only in this browser. Download them now and then as a backup.')));
  }
  const undo = (fn) => { const b = btn(_('Batalkan penghapusan', 'Undo delete'), null, fn); out.prepend(b); setTimeout(() => b.remove(), 8000); };
  root.append(h('div', { class: 'calc' }, h('form', { class: 'inputs', onsubmit: (e) => { e.preventDefault(); add(); } }, ctl.els, h('button', { class: 'btn primary', type: 'submit' }, _('Catat', 'Save'))), out)); draw();
}

function daftar(root) {
  const KEY = 'pdfdika.daftar', box = h('section', { class: 'out' }); let data = read(KEY, []);
  const save = () => { write(KEY, data); draw(); }, inp = h('input', { type: 'text', autocomplete: 'off', placeholder: _('Beras 5 kg', 'Rice 5 kg'), 'aria-label': _('Tambahkan ke daftar', 'Add to the list'), enterkeyhint: 'done' });
  const add = (s) => { const L = s.split(/[\n;]+/).map((x) => x.replace(/^\s*[-*•☐☑✓]\s*/, '').trim()).filter(Boolean); if (!L.length) return; L.forEach((t) => data.push({ t, x: false })); save(); };
  inp.addEventListener('paste', (e) => { const s = e.clipboardData.getData('text'); if (s.includes('\n')) { e.preventDefault(); add(s); } });
  const text = () => data.map((r) => (r.x ? '✓ ' : '- ') + r.t).join('\n');
  function draw() {
    const left = data.filter((r) => !r.x).length;
    box.replaceChildren(...(data.length ? [h('p', { class: 'note' }, left ? _(`${left} belum selesai`, `${left} left`) : _('Semua selesai.', 'All done.')),
      h('ul', { class: 'notes' }, [...data].sort((a, b) => a.x - b.x).map((r) => h('li', { class: r.x ? 'done' : '' }, h('label', null, h('input', { type: 'checkbox', checked: r.x, onchange: () => { r.x = !r.x; save(); } }), h('span', null, r.t)), h('button', { class: 'mini', type: 'button', 'aria-label': _('Hapus ', 'Delete ') + r.t, html: svg(I.x), onclick: () => { data.splice(data.indexOf(r), 1); save(); } })))),
      h('div', { class: 'outacts' }, h('a', { class: 'btn small', href: 'https://wa.me/?text=' + encodeURIComponent(text()), target: '_blank', rel: 'noopener' }, _('Kirim lewat WhatsApp', 'Send by WhatsApp')), btn(_('Salin', 'Copy'), I.copy, () => copyText(text())), data.some((r) => r.x) && btn(_('Buang yang selesai', 'Clear finished'), null, () => { data = data.filter((r) => !r.x); save(); }))]
      : [h('p', { class: 'hintout' }, _('Tulis barang atau tugas pertama. Kamu juga bisa menempel daftar dari WhatsApp.', 'Add the first item or task. You can also paste a list.'))]), note(_('Daftar tersimpan di browser ini.', 'The list is stored in this browser.')));
  }
  root.append(h('div', { class: 'stack narrow' }, h('form', { class: 'addrow', onsubmit: (e) => { e.preventDefault(); add(inp.value); inp.value = ''; inp.focus(); } }, inp, h('button', { class: 'btn primary', type: 'submit' }, _('Tambah', 'Add'))), box)); draw();
}

const T = { catatuang: uang, daftarbelanja: daftar };
export function mount(root, tool) { T[tool.id](root); }
export const ids = Object.keys(T);
