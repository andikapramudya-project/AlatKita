// Scientific calculator, unit converter and function graph. Expressions use a small parser, never eval.
import { h, _, form, nf, need, num, onLeave } from '../kit.js';
import { field } from '../ui.js';

const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp, floor: Math.floor, ceil: Math.ceil, round: Math.round };
/** Parse an expression into a function of x. */
export function parse(src, deg = false) {
  const s = src.replace(/\s+/g, '').replace(/×/g, '*').replace(/[÷:]/g, '/').replace(/−/g, '-').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/²/g, '^2').replace(/³/g, '^3').replace(/,/g, '.').toLowerCase(); let i = 0;
  const bad = () => need(false, 'Ekspresinya belum lengkap atau ada yang salah tulis.', 'The expression is incomplete or mistyped.');
  const eat = (c) => (s[i] === c ? (i++, true) : false);
  const add = () => { let a = mul(); for (;;) { if (eat('+')) { const p = a, q = mul(); a = (x) => p(x) + q(x); } else if (eat('-')) { const p = a, q = mul(); a = (x) => p(x) - q(x); } else return a; } };
  const mul = () => { let a = una(); for (;;) { if (eat('*')) { const p = a, q = una(); a = (x) => p(x) * q(x); } else if (eat('/')) { const p = a, q = una(); a = (x) => p(x) / q(x); } else if (i < s.length && /[a-z(\d.]/.test(s[i]) && !s.startsWith('mod', i)) { const p = a, q = pow(); a = (x) => p(x) * q(x); } else if (s.startsWith('mod', i)) { i += 3; const p = a, q = una(); a = (x) => p(x) % q(x); } else return a; } };
  const una = () => { if (eat('-')) { const a = una(); return (x) => -a(x); } eat('+'); return pow(); };
  const pow = () => { const a = post(); if (eat('^')) { const b = una(); return (x) => a(x) ** b(x); } return a; };
  const post = () => { let a = atom(); for (;;) { if (eat('!')) { const p = a; a = (x) => { const n = p(x); if (n < 0 || n > 170 || n % 1) return NaN; let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; }; } else if (eat('%')) { const p = a; a = (x) => p(x) / 100; } else return a; } };
  const atom = () => {
    if (eat('(')) { const a = add(); if (!eat(')') && i < s.length) bad(); return a; }
    let m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(i)); if (m) { i += m[0].length; const v = +m[0]; return () => v; }
    m = /^(asin|acos|atan|sin|cos|tan|sqrt|cbrt|abs|ln|log|exp|floor|ceil|round)/.exec(s.slice(i));
    if (m) { i += m[0].length; const f = FN[m[0]], a = s[i] === '(' ? atom() : pow(); const tr = /^(sin|cos|tan)$/.test(m[0]), inv = /^a(sin|cos|tan)$/.test(m[0]); return (x) => { let v = a(x); if (deg && tr) v = v * Math.PI / 180; let r = f(v); if (deg && inv) r = r * 180 / Math.PI; return r; }; }
    if (s.startsWith('pi', i)) { i += 2; return () => Math.PI; } if (eat('e')) return () => Math.E; if (eat('x')) return (x) => x; bad();
  };
  if (!s) bad(); const f = add(); if (i < s.length) bad(); return f;
}
const tidy = (v) => (Number.isFinite(v) ? +v.toPrecision(12) : v);
const show = (v) => (Number.isFinite(v) ? (Math.abs(v) >= 1e15 || (v && Math.abs(v) < 1e-9) ? v.toExponential(8).replace(/\.?0+e/, 'e') : nf(v, 10)) : _('Tidak terdefinisi', 'Undefined'));

const LIVE = {
  kalkulator(root) {
    let deg = true, ans = 0; const inp = h('input', { class: 'calcin', type: 'text', inputmode: 'none', autocomplete: 'off', spellcheck: 'false', 'aria-label': _('Ekspresi', 'Expression') }), out = h('output', { class: 'calcout', 'aria-live': 'polite' }), hist = h('ul', { class: 'calchist' });
    if (matchMedia('(pointer: fine)').matches) inp.inputMode = 'text';
    const val = () => tidy(parse(inp.value.replace(/ans/gi, `(${ans})`), deg)(0)); const live = () => { try { out.textContent = inp.value ? '= ' + show(val()) : ''; } catch { out.textContent = ''; } };
    const eq = () => { if (!inp.value) return; try { const v = val(); hist.prepend(h('li', null, h('button', { type: 'button', onclick: () => { inp.value = v; live(); } }, h('span', null, inp.value), h('b', null, show(v))))); while (hist.children.length > 8) hist.lastChild.remove(); if (Number.isFinite(v)) { ans = v; inp.value = String(v); } live(); } catch (e) { out.textContent = e.message; } };
    const put = (s) => { const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? a; inp.setRangeText(s, a, b, 'end'); live(); };
    const mode = h('button', { type: 'button', class: 'fn', 'aria-label': _('Satuan sudut', 'Angle unit'), onclick: () => { deg = !deg; mode.textContent = deg ? 'DEG' : 'RAD'; live(); } }, 'DEG');
    const K = [['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['√', 'sqrt('], ['xʸ', '^'], ['ln', 'ln('], ['log', 'log('], ['π', 'π'], ['(', '('], [')', ')'], 'C', '⌫', ['%', '%'], ['÷', '÷'], ['7', '7'], ['8', '8'], ['9', '9'], ['×', '×'], ['4', '4'], ['5', '5'], ['6', '6'], ['−', '−'], ['1', '1'], ['2', '2'], ['3', '3'], ['+', '+'], ['0', '0'], [_(',', '.'), '.'], ['Ans', 'ans'], '='];
    const key = (k) => { const l = Array.isArray(k) ? k[0] : k; const cls = l === '=' ? 'eq' : /^[\d.,]$/.test(l) ? '' : 'fn'; return h('button', { type: 'button', class: cls, 'aria-label': l === 'C' ? _('Hapus semua', 'Clear') : l === '⌫' ? _('Hapus satu', 'Backspace') : null, onclick: () => { if (l === 'C') { inp.value = ''; live(); } else if (l === '⌫') { const a = inp.selectionStart ?? inp.value.length; if (a) inp.setRangeText('', a - 1, a, 'end'); live(); } else if (l === '=') eq(); else put(k[1]); } }, l); };
    const top = h('div', { class: 'keys sci' }, K.slice(0, 9).map(key), mode), main = h('div', { class: 'keys' }, [K[10], K[11], K[12], K[13], ...K.slice(14)].map(key)); top.insertBefore(key(K[9]), mode);
    inp.addEventListener('input', live); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); eq(); } });
    root.append(h('div', { class: 'calcwrap' }, h('div', { class: 'calcpad' }, h('div', { class: 'calcscreen' }, inp, out), top, main), h('section', { class: 'calcside' }, h('h2', null, _('Riwayat', 'History')), hist, h('p', { class: 'note' }, _('Ketik langsung juga bisa, misalnya 2(3+4)^2 atau 15% × 80000. Tekan hasil di riwayat untuk memakainya lagi.', 'You can also type, for example 2(3+4)^2 or 15% × 80000. Press a result in the history to reuse it.')))));
    if (matchMedia('(pointer: fine)').matches) inp.focus();
  },
};

const U = {
  length: ['Panjang', 'Length', { mm: .001, cm: .01, m: 1, km: 1000, inci: .0254, kaki: .3048, yard: .9144, mil: 1609.344, 'mil laut': 1852 }, 'cm', 'inci'],
  mass: ['Berat', 'Weight', { mg: 1e-6, gram: .001, ons: .1, kg: 1, kuintal: 100, ton: 1000, 'pon (lb)': .45359237, 'ounce (oz)': .028349523125 }, 'kg', 'pon (lb)'],
  temp: ['Suhu', 'Temperature', { '°C': 0, '°F': 0, K: 0, '°R': 0 }, '°C', '°F'],
  area: ['Luas', 'Area', { 'cm²': 1e-4, 'm²': 1, are: 100, hektare: 1e4, 'km²': 1e6, 'kaki²': .09290304, acre: 4046.8564224, 'tumbak / ubin': 14.0625 }, 'm²', 'tumbak / ubin'],
  volume: ['Volume', 'Volume', { ml: .001, liter: 1, 'm³': 1000, 'sendok teh': .005, 'sendok makan': .015, 'cup (240 ml)': .24, 'galon (19 l)': 19, 'galon AS': 3.785411784, 'barel': 158.987294928 }, 'liter', 'cup (240 ml)'],
  speed: ['Kecepatan', 'Speed', { 'm/s': 1, 'km/jam': 1 / 3.6, 'mil/jam': .44704, knot: 1852 / 3600 }, 'km/jam', 'mil/jam'],
  time: ['Waktu', 'Time', { 'milidetik': .001, detik: 1, menit: 60, jam: 3600, hari: 86400, minggu: 604800, 'bulan (30 hari)': 2592000, 'tahun (365 hari)': 31536000 }, 'jam', 'menit'],
  data: ['Data', 'Data', { bit: 1 / 8, byte: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1048576, GiB: 1073741824, 'Mbit': 125000 }, 'GB', 'MB'],
  energy: ['Energi & daya', 'Energy', { joule: 1, kJ: 1000, kalori: 4.184, kkal: 4184, Wh: 3600, kWh: 3.6e6, BTU: 1055.05585262 }, 'kkal', 'kJ'],
  power: ['Daya', 'Power', { watt: 1, kW: 1000, 'PK (AC, listrik)': 745.7, 'hp metrik (PS)': 735.49875, 'BTU/jam': .29307107 }, 'PK (AC, listrik)', 'watt'],
  pressure: ['Tekanan', 'Pressure', { Pa: 1, kPa: 1000, bar: 1e5, psi: 6894.757293, atm: 101325, mmHg: 133.322387415 }, 'psi', 'bar'],
};
U.energy[0] = 'Energi';
const toC = { '°C': (v) => v, '°F': (v) => (v - 32) / 1.8, K: (v) => v - 273.15, '°R': (v) => v * 1.25 }, fromC = { '°C': (v) => v, '°F': (v) => v * 1.8 + 32, K: (v) => v + 273.15, '°R': (v) => v * .8 };
LIVE.konversi = (root) => {
  let cat = 'length'; const box = h('div'); const pick = h('select', { onchange: () => { cat = pick.value; draw(); } }, Object.entries(U).map(([k, u]) => h('option', { value: k }, _(u[0], u[1]))));
  const draw = () => { const u = U[cat], ks = Object.keys(u[2]); box.replaceChildren(); form(box, { fields: [{ k: 'v', type: 'num', label: _('Nilai', 'Value'), v: 1 }, { k: 'a', type: 'select', label: _('Dari', 'From'), opts: ks.map((x) => [x, x]), v: u[3], half: true }, { k: 'b', type: 'select', label: _('Ke', 'To'), opts: ks.map((x) => [x, x]), v: u[4], half: true }], compute: ({ v, a, b }) => { if (!Number.isFinite(v)) return null; const cv = (k) => (cat === 'temp' ? fromC[k](toC[a](v)) : v * u[2][a] / u[2][k]); const f = (x) => show(+x.toPrecision(9)); return { bigLabel: `${f(v)} ${a}`, big: `${f(cv(b))} ${b}`, table: { head: [_('Satuan lain', 'Other units'), _('Nilai', 'Value')], rows: ks.filter((k) => k !== a).map((k) => [k, f(cv(k))]) } }; } }); };
  root.append(h('div', { class: 'topfield' }, field(_('Yang dikonversi', 'What to convert'), pick)), box); draw();
};
LIVE.grafik = (root) => {
  form(root, { wide: true, delay: 150, fields: [{ k: 'a', type: 'text', label: 'f(x)', v: 'x^2 - 4' }, { k: 'b', type: 'text', label: _('g(x), boleh kosong', 'g(x), optional'), v: '2sin(x)' }, { k: 'x0', type: 'num', label: _('x dari', 'x from'), v: -6, half: true }, { k: 'x1', type: 'num', label: _('x sampai', 'x to'), v: 6, half: true }, { k: 'n', type: 'num', label: _('Nilai tabel di x', 'Value at x'), v: 1, half: true }], compute: ({ a, b, x0, x1, n }) => {
    if (!a || !(x1 > x0)) return null; const F = [parse(a), b.trim() && parse(b)].filter(Boolean), W = 900, H = 560, N = 900, P = F.map((f) => Array.from({ length: N + 1 }, (_1, i) => { const x = x0 + (x1 - x0) * i / N; return [x, f(x)]; })); const ys = P.flat().map((p) => p[1]).filter(Number.isFinite).sort((p, q) => p - q); need(ys.length, 'Fungsi ini tidak punya nilai di rentang itu.', 'The function has no values in that range.');
    let lo = ys[Math.floor(ys.length * .02)], hi = ys[Math.ceil(ys.length * .98) - 1]; if (hi - lo < 1e-9) { lo -= 1; hi += 1; } const m = (hi - lo) * .08; lo -= m; hi += m; const X = (x) => (x - x0) / (x1 - x0) * W, Yy = (y) => H - (y - lo) / (hi - lo) * H; const step = (r) => { const q = 10 ** Math.floor(Math.log10(r / 6)), k = r / 6 / q; return q * (k > 5 ? 10 : k > 2 ? 5 : k > 1 ? 2 : 1); };
    const ns = 'http://www.w3.org/2000/svg', el = (t, at, tx) => { const e = document.createElementNS(ns, t); for (const k in at) e.setAttribute(k, at[k]); if (tx != null) e.textContent = tx; return e; }; const S = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot', role: 'img', 'aria-label': `f(x) = ${a}` }); const sx = step(x1 - x0), sy = step(hi - lo);
    for (let x = Math.ceil(x0 / sx) * sx; x <= x1; x += sx) { S.append(el('line', { x1: X(x), x2: X(x), y1: 0, y2: H, class: Math.abs(x) < sx / 1e6 ? 'ax' : 'gr' }), el('text', { x: X(x) + 5, y: Math.min(H - 8, Math.max(20, Yy(0) + 20)) }, nf(x, 4))); } for (let y = Math.ceil(lo / sy) * sy; y <= hi; y += sy) { S.append(el('line', { y1: Yy(y), y2: Yy(y), x1: 0, x2: W, class: Math.abs(y) < sy / 1e6 ? 'ax' : 'gr' })); if (Math.abs(y) > sy / 1e6) S.append(el('text', { x: Math.min(W - 60, Math.max(6, X(0) + 6)), y: Yy(y) - 5 }, nf(y, 4))); }
    P.forEach((p, i) => { let d = '', pen = false; for (const [x, y] of p) { const ok = Number.isFinite(y) && Math.abs(y) < (hi - lo) * 20 + Math.abs(hi); d += ok ? `${pen ? 'L' : 'M'}${X(x).toFixed(1)} ${Yy(y).toFixed(1)}` : ''; pen = ok; } S.append(el('path', { d, class: 'fn' + i })); });
    return { node: h('div', { class: 'plotbox' }, S, h('p', { class: 'legend2' }, h('span', { class: 'k0' }, 'f(x) = ' + a), F[1] && h('span', { class: 'k1' }, 'g(x) = ' + b))), rows: Number.isFinite(n) ? [[`f(${nf(n)})`, show(tidy(F[0](n)))], F[1] && [`g(${nf(n)})`, show(tidy(F[1](n)))]] : null };
  } });
};
export function mount(root, tool) { LIVE[tool.id](root); }
export const ids = Object.keys(LIVE);
