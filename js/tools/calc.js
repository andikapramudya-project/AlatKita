// Calculators: money, work and tax, school and maths, health. One definition per tool, drawn by kit.form().
import { h, _, form, nf, rp, pct, ready, need, isoDate, fromIso, addDays, longDate } from '../kit.js';

const YEAR = new Date().getFullYear();
const D = {};

// ---------- Uang ----------
D.diskon = () => ({
  fields: [
    { k: 'p', type: 'money', label: _('Harga awal', 'Original price'), v: 250000 },
    { k: 'a', type: 'num', label: _('Diskon', 'Discount'), unit: '%', v: 20, half: true },
    { k: 'b', type: 'num', label: _('Diskon tambahan', 'Extra discount'), unit: '%', v: 0, half: true, hint: _('Untuk promo seperti 50% + 20%.', 'For offers such as 50% + 20%.') },
  ],
  compute: ({ p, a, b }) => {
    if (!ready(p, a)) return null; b = b || 0;
    const end = p * (1 - a / 100) * (1 - b / 100);
    return { bigLabel: _('Harga akhir', 'Final price'), big: rp(end), rows: [[_('Hemat', 'You save'), rp(p - end)], [_('Diskon sebenarnya', 'Effective discount'), pct(p ? (1 - end / p) * 100 : 0)]] };
  },
});
D.ppn = () => ({
  fields: [
    { k: 'm', type: 'seg', label: _('Harga yang diisi', 'The price entered is'), opts: [['ex', _('Belum termasuk PPN', 'Before VAT')], ['in', _('Sudah termasuk PPN', 'Including VAT')]] },
    { k: 'p', type: 'money', label: _('Harga', 'Price'), v: 1000000 },
    { k: 'r', type: 'num', label: _('Tarif efektif', 'Effective rate'), unit: '%', v: 11, hint: _('11% untuk barang dan jasa umum (12% × 11/12). Isi 12 untuk barang mewah.', '11% for general goods and services (12% × 11/12). Enter 12 for luxury goods.') },
  ],
  compute: ({ m, p, r }) => {
    if (!ready(p, r)) return null;
    const base = m === 'ex' ? p : p / (1 + r / 100), tax = base * r / 100;
    return { bigLabel: m === 'ex' ? _('Total dengan PPN', 'Total with VAT') : _('Harga sebelum PPN', 'Price before VAT'), big: rp(m === 'ex' ? base + tax : base), rows: [[_('Harga sebelum PPN', 'Price before VAT'), rp(base)], ['PPN', rp(tax)], [_('Total', 'Total'), rp(base + tax)]] };
  },
});
D.cicilan = () => ({
  fields: [
    { k: 'p', type: 'money', label: _('Harga barang atau rumah', 'Price of the item or house'), v: 500000000 },
    { k: 'dp', type: 'num', label: _('Uang muka', 'Down payment'), unit: '%', v: 20, half: true },
    { k: 'r', type: 'num', label: _('Bunga per tahun', 'Interest per year'), unit: '%', v: 9, half: true },
    { k: 'n', type: 'num', label: _('Lama cicilan', 'Term'), unit: _('tahun', 'years'), v: 15, half: true },
    { k: 'm', type: 'select', label: _('Jenis bunga', 'Interest type'), half: true, opts: [['a', _('Anuitas / efektif (KPR)', 'Annuity (mortgage)')], ['f', _('Flat (motor, pinjaman)', 'Flat (vehicle, personal)')]] },
  ],
  compute: ({ p, dp, r, n, m }) => {
    if (!ready(p, r, n) || n <= 0) return null;
    const L = p * (1 - (dp || 0) / 100), N = Math.round(n * 12), i = r / 1200;
    need(N >= 1 && N <= 600, 'Lama cicilan antara 1 bulan dan 50 tahun.', 'The term must be between 1 month and 50 years.');
    const pay = m === 'f' ? L / N + L * i : i ? L * i / (1 - (1 + i) ** -N) : L / N;
    let bal = L; const years = [];
    for (let k = 1, ip = 0, pp = 0; k <= N; k++) {
      const it = m === 'f' ? L * i : bal * i; bal -= pay - it; ip += it; pp += pay - it;
      if (k % 12 === 0 || k === N) { years.push([Math.ceil(k / 12), rp(pp), rp(ip), rp(Math.max(0, bal))]); ip = pp = 0; }
    }
    return { bigLabel: _('Cicilan per bulan', 'Monthly payment'), big: rp(pay), rows: [[_('Uang muka', 'Down payment'), rp(p - L)], [_('Pokok pinjaman', 'Loan amount'), rp(L)], [_('Total bunga', 'Total interest'), rp(pay * N - L)], [_('Total dibayar', 'Total paid'), rp(pay * N)]],
      table: { head: [_('Tahun', 'Year'), _('Pokok', 'Principal'), _('Bunga', 'Interest'), _('Sisa', 'Balance')], rows: years },
      note: _('Bunga dianggap tetap sampai lunas. KPR dengan bunga mengambang bisa berubah setelah masa promo.', 'Assumes a fixed rate for the whole term. Floating-rate mortgages can change after the promo period.') };
  },
});
D.deposito = () => ({
  fields: [
    { k: 'p', type: 'money', label: _('Nominal deposito', 'Deposit amount'), v: 50000000 },
    { k: 'r', type: 'num', label: _('Bunga per tahun', 'Interest per year'), unit: '%', v: 4, half: true },
    { k: 'n', type: 'num', label: _('Tenor', 'Term'), unit: _('bulan', 'months'), v: 12, half: true },
    { k: 't', type: 'num', label: _('Pajak bunga', 'Tax on interest'), unit: '%', v: 20, half: true, hint: _('Umumnya 20% untuk simpanan di atas Rp7,5 juta.', 'Usually 20% for balances above Rp7.5 million.') },
    { k: 'c', type: 'check', label: _('Bunga ikut didepositokan lagi tiap bulan', 'Reinvest the interest every month') },
  ],
  compute: ({ p, r, n, t, c }) => {
    if (!ready(p, r, n)) return null;
    const net = r / 1200 * (1 - (t || 0) / 100), g = c ? p * ((1 + net) ** n - 1) : p * net * n;
    return { bigLabel: _('Uang saat jatuh tempo', 'Balance at maturity'), big: rp(p + g), rows: [[_('Bunga bersih', 'Net interest'), rp(g)], [_('Bunga bersih per bulan (rata-rata)', 'Net interest per month (average)'), rp(g / n)]] };
  },
});
D.investasi = () => ({
  fields: [
    { k: 'p', type: 'money', label: _('Modal awal', 'Starting amount'), v: 1000000 },
    { k: 'm', type: 'money', label: _('Setoran per bulan', 'Monthly contribution'), v: 500000 },
    { k: 'r', type: 'num', label: _('Imbal hasil per tahun', 'Return per year'), unit: '%', v: 7, half: true },
    { k: 'n', type: 'num', label: _('Lama', 'Duration'), unit: _('tahun', 'years'), v: 10, half: true },
    { k: 'inf', type: 'num', label: _('Perkiraan inflasi', 'Expected inflation'), unit: '%', v: 3, half: true },
  ],
  compute: ({ p, m, r, n, inf }) => {
    if (!ready(r, n) || n <= 0) return null; p = p || 0; m = m || 0;
    need(n <= 80, 'Isi lama investasi sampai 80 tahun.', 'Enter up to 80 years.');
    let bal = p, paid = p; const rows = [], i = r / 1200;
    for (let k = 1; k <= Math.round(n * 12); k++) { bal = bal * (1 + i) + m; paid += m; if (k % 12 === 0) rows.push([k / 12, rp(paid), rp(bal - paid), rp(bal)]); }
    return { bigLabel: _('Nilai akhir', 'Final value'), big: rp(bal), rows: [[_('Total disetor', 'Total contributed'), rp(paid)], [_('Hasil investasi', 'Investment gain'), rp(bal - paid)], [_('Setara nilai uang hari ini', 'In today’s money'), rp(bal / (1 + (inf || 0) / 100) ** n)]],
      table: { head: [_('Tahun', 'Year'), _('Disetor', 'Paid in'), _('Hasil', 'Gain'), _('Nilai', 'Value')], rows }, note: _('Perhitungan ini simulasi. Imbal hasil sebenarnya bisa naik atau turun.', 'This is a simulation. Real returns go up and down.') };
  },
});
D.target = () => ({
  fields: [
    { k: 'g', type: 'money', label: _('Target dana', 'Savings goal'), v: 20000000 },
    { k: 's', type: 'money', label: _('Sudah terkumpul', 'Saved so far'), v: 2000000 },
    { k: 'n', type: 'num', label: _('Waktu', 'Time'), unit: _('bulan', 'months'), v: 12, half: true },
    { k: 'r', type: 'num', label: _('Bunga per tahun', 'Interest per year'), unit: '%', v: 0, half: true },
  ],
  compute: ({ g, s, n, r }) => {
    if (!ready(g, n) || n <= 0) return null; s = s || 0; const i = (r || 0) / 1200;
    const left = g - s * (1 + i) ** n, m = left <= 0 ? 0 : i ? left * i / ((1 + i) ** n - 1) : left / n;
    return { bigLabel: _('Perlu ditabung per bulan', 'Save per month'), big: rp(Math.ceil(m)), rows: [[_('Per minggu', 'Per week'), rp(m * 12 / 52)], [_('Per hari', 'Per day'), rp(m * 12 / 365)], [_('Kekurangan sekarang', 'Still needed'), rp(Math.max(0, g - s))]] };
  },
});
D.danadarurat = () => ({
  fields: [
    { k: 'e', type: 'money', label: _('Pengeluaran wajib per bulan', 'Essential spending per month'), v: 4000000 },
    { k: 'st', type: 'select', label: _('Kondisi', 'Situation'), opts: [['6', _('Lajang, gaji tetap (6 bulan)', 'Single, steady income (6 months)')], ['9', _('Menikah tanpa anak (9 bulan)', 'Married, no children (9 months)')], ['12', _('Punya anak atau penghasilan tidak tetap (12 bulan)', 'With children or irregular income (12 months)')], ['3', _('Minimal (3 bulan)', 'Bare minimum (3 months)')]] },
    { k: 's', type: 'money', label: _('Dana yang sudah ada', 'Already saved'), v: 0 }, { k: 'm', type: 'money', label: _('Sanggup menabung per bulan', 'Can save per month'), v: 500000 },
  ],
  compute: ({ e, st, s, m }) => {
    if (!ready(e)) return null; const g = e * st, left = Math.max(0, g - (s || 0));
    return { bigLabel: _('Dana darurat ideal', 'Emergency fund goal'), big: rp(g), rows: [[_('Masih kurang', 'Still needed'), rp(left)], [_('Terkumpul dalam', 'Reached in'), m > 0 ? nf(Math.ceil(left / m), 0) + ' ' + _('bulan', 'months') : '–']] };
  },
});
D.kartukredit = () => ({
  fields: [
    { k: 'b', type: 'money', label: _('Sisa utang', 'Balance owed'), v: 10000000 },
    { k: 'r', type: 'num', label: _('Bunga per bulan', 'Interest per month'), unit: '%', v: 1.75, half: true },
    { k: 'm', type: 'money', label: _('Bayar per bulan', 'Payment per month'), v: 1000000 },
  ],
  compute: ({ b, r, m }) => {
    if (!ready(b, r, m) || !m) return null; let bal = b, n = 0, int = 0; const rows = [];
    need(m > b * r / 100, `Pembayaran harus lebih dari ${rp(b * r / 100)} per bulan. Di bawah itu utang tidak pernah lunas.`, `Pay more than ${rp(b * r / 100)} per month, otherwise the debt never ends.`);
    while (bal > 0.5 && n < 1200) { const i = bal * r / 100, p = Math.min(m, bal + i); int += i; bal += i - p; n++; if (n <= 60) rows.push([n, rp(p), rp(i), rp(bal)]); }
    return { bigLabel: _('Lunas dalam', 'Paid off in'), big: nf(n, 0) + ' ' + _('bulan', 'months'), rows: [[_('Total bunga', 'Total interest'), rp(int)], [_('Total dibayar', 'Total paid'), rp(b + int)]], table: { head: [_('Bulan', 'Month'), _('Bayar', 'Payment'), _('Bunga', 'Interest'), _('Sisa', 'Balance')], rows } };
  },
});
D.inflasi = () => ({
  fields: [
    { k: 'p', type: 'money', label: _('Jumlah uang sekarang', 'Amount today'), v: 1000000 },
    { k: 'r', type: 'num', label: _('Inflasi per tahun', 'Inflation per year'), unit: '%', v: 3, half: true }, { k: 'n', type: 'num', label: _('Berapa tahun', 'Years'), v: 10, half: true },
  ],
  compute: ({ p, r, n }) => (ready(p, r, n) ? { bigLabel: _(`Harga barang yang sama ${nf(n)} tahun lagi`, `Price of the same item in ${nf(n)} years`), big: rp(p * (1 + r / 100) ** n), rows: [[_('Daya beli uangmu nanti', 'What your money will buy'), rp(p / (1 + r / 100) ** n)], [_('Kenaikan harga', 'Price increase'), pct(((1 + r / 100) ** n - 1) * 100)]] } : null),
});
D.margin = () => ({
  fields: [
    { k: 'c', type: 'money', label: _('Modal per barang', 'Cost per item'), v: 50000 },
    { k: 'o', type: 'money', label: _('Biaya lain per barang', 'Other costs per item'), v: 3000, hint: _('Kemasan, ongkir, dan sejenisnya.', 'Packaging, shipping and so on.') },
    { k: 'mo', type: 'seg', label: _('Cara menentukan harga', 'Set the price by'), opts: [['margin', 'Margin'], ['markup', 'Markup'], ['price', _('Harga jual', 'Selling price')]] },
    { k: 'm', type: 'num', label: _('Persentase', 'Percentage'), unit: '%', v: 30, show: (V) => V.mo !== 'price' },
    { k: 's', type: 'money', label: _('Harga jual', 'Selling price'), v: 80000, show: (V) => V.mo === 'price' },
    { k: 'f', type: 'num', label: _('Biaya marketplace', 'Marketplace fee'), unit: '%', v: 0, hint: _('Potongan dari harga jual, kalau ada.', 'Taken from the selling price, if any.') },
  ],
  compute: ({ c, o, mo, m, s, f }) => {
    if (!ready(c)) return null; const cost = c + (o || 0), fee = (f || 0) / 100; let p = s;
    if (mo === 'margin') { need(m / 100 + fee < 1, 'Margin ditambah biaya marketplace harus di bawah 100%.', 'Margin plus fees must be below 100%.'); p = cost / (1 - m / 100 - fee); }
    if (mo === 'markup') p = cost * (1 + m / 100) / (1 - fee);
    if (!ready(p)) return null; const profit = p - p * fee - cost;
    return { bigLabel: _('Harga jual', 'Selling price'), big: rp(p), rows: [[_('Untung per barang', 'Profit per item'), rp(profit)], ['Margin', pct(profit / p * 100)], ['Markup', pct(profit / cost * 100)], [_('Total modal', 'Total cost'), rp(cost)], fee && [_('Potongan marketplace', 'Marketplace fee'), rp(p * fee)]] };
  },
});
D.bep = () => ({
  fields: [
    { k: 'f', type: 'money', label: _('Biaya tetap per bulan', 'Fixed costs per month'), v: 5000000, hint: _('Sewa, gaji, listrik.', 'Rent, wages, electricity.') },
    { k: 'c', type: 'money', label: _('Modal per barang', 'Cost per item'), v: 12000 }, { k: 'p', type: 'money', label: _('Harga jual per barang', 'Selling price per item'), v: 20000 },
    { k: 'g', type: 'money', label: _('Target untung per bulan', 'Profit goal per month'), v: 3000000 },
  ],
  compute: ({ f, c, p, g }) => {
    if (!ready(f, c, p)) return null; need(p > c, 'Harga jual harus lebih tinggi dari modal.', 'The selling price must be higher than the cost.');
    const n = Math.ceil(f / (p - c)), t2 = Math.ceil((f + (g || 0)) / (p - c));
    return { bigLabel: _('Balik modal setelah menjual', 'Break even after selling'), big: nf(n, 0) + ' ' + _('barang', 'items'), rows: [[_('Omzet saat balik modal', 'Revenue at break-even'), rp(n * p)], [_('Untuk mencapai target untung', 'To reach the profit goal'), nf(t2, 0) + ' ' + _('barang', 'items')], [_('Per hari (30 hari)', 'Per day (30 days)'), nf(Math.ceil(t2 / 30), 0) + ' ' + _('barang', 'items')]] };
  },
});
D.splitbill = () => ({
  fields: [
    { k: 'r', type: 'rows', label: _('Pesanan', 'Orders'), cols: [{ k: 'n', label: _('Nama', 'Name') }, { k: 'p', label: _('Jumlah', 'Amount'), type: 'money' }], v: [{ n: _('Orang 1', 'Person 1'), p: 45000 }, { n: _('Orang 2', 'Person 2'), p: 60000 }], add: _('Tambah orang', 'Add person'), hint: _('Nama yang sama otomatis dijumlahkan.', 'Rows with the same name are added together.') },
    { k: 't', type: 'num', label: _('Pajak', 'Tax'), unit: '%', v: 10, half: true }, { k: 's', type: 'num', label: _('Servis', 'Service'), unit: '%', v: 5, half: true },
    { k: 'd', type: 'money', label: _('Potongan harga', 'Discount'), v: 0 },
  ],
  compute: ({ r, t, s, d }) => {
    const by = new Map(); for (const x of r) if (x.p > 0) by.set(x.n.trim() || '–', (by.get(x.n.trim() || '–') || 0) + x.p);
    const sub = [...by.values()].reduce((a, b) => a + b, 0); if (!sub) return null;
    const base = Math.max(0, sub - (d || 0)), sv = base * (s || 0) / 100, tax = (base + sv) * (t || 0) / 100, total = base + sv + tax;
    const lines = [...by].map(([n, p]) => [n, rp(p), rp(p / sub * total)]);
    return { bigLabel: _('Total tagihan', 'Bill total'), big: rp(total), rows: [[_('Subtotal', 'Subtotal'), rp(sub)], [_('Servis', 'Service'), rp(sv)], [_('Pajak', 'Tax'), rp(tax)]], table: { head: [_('Nama', 'Name'), _('Pesanan', 'Order'), _('Bayar', 'Pays')], rows: lines }, text: lines.map((l) => `${l[0]}: ${l[2]}`).join('\n') + `\n${_('Total', 'Total')}: ${rp(total)}`, name: null };
  },
});
D.hargasatuan = () => ({
  fields: [{ k: 'r', type: 'rows', label: _('Produk yang dibandingkan', 'Products to compare'), cols: [{ k: 'n', label: _('Nama', 'Name') }, { k: 'p', label: _('Harga', 'Price'), type: 'money' }, { k: 'q', label: _('Isi (gram, ml, buah)', 'Size (g, ml, pcs)'), type: 'num' }], v: [{ n: _('Kemasan kecil', 'Small pack'), p: 12000, q: 250 }, { n: _('Kemasan besar', 'Large pack'), p: 42000, q: 1000 }] }],
  compute: ({ r }) => {
    const L = r.filter((x) => x.p > 0 && x.q > 0).map((x) => ({ ...x, u: x.p / x.q })).sort((a, b) => a.u - b.u); if (!L.length) return null;
    return { bigLabel: _('Paling hemat', 'Best value'), big: L[0].n || '–', table: { head: [_('Produk', 'Product'), _('Per satuan', 'Per unit'), _('Lebih mahal', 'Costs more')], rows: L.map((x, i) => [x.n, 'Rp' + nf(x.u, 2), i ? pct((x.u / L[0].u - 1) * 100, 0) : '–']) } };
  },
});
D.bbm = () => ({
  fields: [
    { k: 'd', type: 'num', label: _('Jarak tempuh', 'Distance'), unit: 'km', v: 120, half: true }, { k: 'e', type: 'num', label: _('Konsumsi', 'Fuel economy'), unit: 'km/l', v: 12, half: true },
    { k: 'p', type: 'money', label: _('Harga BBM per liter', 'Fuel price per litre'), v: 10000, hint: _('Sesuaikan dengan harga di SPBU.', 'Adjust to the pump price.') }, { k: 't', type: 'money', label: _('Tol dan parkir', 'Tolls and parking'), v: 0 },
    { k: 'n', type: 'num', label: _('Jumlah orang', 'People'), v: 1, half: true }, { k: 'pp', type: 'check', label: _('Pulang pergi', 'Round trip') },
  ],
  compute: ({ d, e, p, t, n, pp }) => {
    if (!ready(d, e, p) || e <= 0) return null; const l = d * (pp ? 2 : 1) / e, c = l * p + (t || 0);
    return { bigLabel: _('Biaya perjalanan', 'Trip cost'), big: rp(c), rows: [[_('BBM terpakai', 'Fuel used'), nf(l, 1) + ' liter'], [_('Biaya BBM', 'Fuel cost'), rp(l * p)], n > 1 && [_('Per orang', 'Per person'), rp(c / n)]] };
  },
});
D.listrik = () => ({
  fields: [
    { k: 'g', type: 'select', label: _('Golongan', 'Tariff class'), opts: [['1444.7', '1.300 – 2.200 VA (Rp1.444,70)'], ['1352', '900 VA nonsubsidi (Rp1.352)'], ['605', '900 VA subsidi (Rp605)'], ['415', '450 VA subsidi (Rp415)'], ['1699.53', '3.500 VA ke atas (Rp1.699,53)'], ['x', _('Isi sendiri', 'Custom')]], v: '1444.7', hint: _('Tarif PLN triwulan IV 2026.', 'PLN tariffs for Q4 2026.') },
    { k: 'x', type: 'num', label: _('Tarif per kWh', 'Rate per kWh'), v: 1444.7, show: (V) => V.g === 'x' },
    { k: 'r', type: 'rows', label: _('Alat listrik', 'Appliances'), cols: [{ k: 'n', label: _('Nama', 'Name') }, { k: 'w', label: 'Watt', type: 'num', w: '64px' }, { k: 'j', label: _('Jam/hari', 'Hours/day'), type: 'num', w: '72px' }], v: [{ n: 'AC ½ PK', w: 400, j: 8 }, { n: _('Kulkas', 'Fridge'), w: 100, j: 24 }, { n: _('Lampu (5)', 'Lamps (5)'), w: 50, j: 10 }], add: _('Tambah alat', 'Add appliance') },
  ],
  compute: ({ g, x, r }) => {
    const tr = g === 'x' ? x : +g; const L = r.filter((a) => a.w > 0 && a.j > 0).map((a) => ({ n: a.n, k: a.w * a.j / 1000 * 30 })); if (!L.length || !ready(tr)) return null;
    const k = L.reduce((s, a) => s + a.k, 0);
    return { bigLabel: _('Perkiraan per bulan', 'Estimate per month'), big: rp(k * tr), rows: [[_('Pemakaian', 'Usage'), nf(k, 1) + ' kWh']], table: { head: [_('Alat', 'Appliance'), 'kWh', _('Biaya', 'Cost')], rows: L.sort((a, b) => b.k - a.k).map((a) => [a.n, nf(a.k, 1), rp(a.k * tr)]) }, note: _('Belum termasuk pajak penerangan jalan dan biaya admin.', 'Excludes street-lighting tax and admin fees.') };
  },
});

// ---------- Kerja, pajak, zakat ----------
const JP_CAP = 11086300;
const taxOf = (pkp) => { let left = pkp, tax = 0; for (const [w, r] of [[60e6, .05], [190e6, .15], [250e6, .25], [4500e6, .3], [Infinity, .35]]) { const x = Math.min(left, w); if (x <= 0) break; tax += x * r; left -= x; } return tax; };
D.pph21 = () => ({
  fields: [
    { k: 'g', type: 'money', label: _('Gaji kotor per bulan', 'Gross salary per month'), v: 10000000 }, { k: 'b', type: 'money', label: _('THR dan bonus setahun', 'Bonuses per year'), v: 10000000 },
    { k: 's', type: 'select', label: _('Status pajak (PTKP)', 'Tax status (PTKP)'), opts: [['54', 'TK/0'], ['58.5', 'TK/1'], ['63', 'TK/2'], ['67.5', 'TK/3 · K/2'], ['58.50', 'K/0'], ['63.0', 'K/1'], ['72', 'K/3']], hint: _('TK tidak kawin, K kawin, angka = jumlah tanggungan.', 'TK single, K married, number = dependants.') },
    { k: 'j', type: 'check', label: _('Potong iuran JHT 2% dan JP 1%', 'Deduct JHT 2% and JP 1% contributions'), v: true },
  ],
  compute: ({ g, b, s, j }) => {
    if (!ready(g)) return null; const gross = g * 12 + (b || 0), bj = Math.min(gross * .05, 6e6), iu = j ? (g * .02 + Math.min(g, JP_CAP) * .01) * 12 : 0, ptkp = +s * 1e6;
    const pkp = Math.max(0, Math.floor((gross - bj - iu - ptkp) / 1000) * 1000), tax = taxOf(pkp);
    return { bigLabel: _('PPh 21 setahun', 'Income tax per year'), big: rp(tax), rows: [[_('Rata-rata per bulan', 'Average per month'), rp(tax / 12)], [_('Penghasilan kotor', 'Gross income'), rp(gross)], [_('Biaya jabatan', 'Occupational deduction'), rp(bj)], j && [_('Iuran JHT dan JP', 'JHT and JP contributions'), rp(iu)], ['PTKP', rp(ptkp)], [_('Penghasilan kena pajak', 'Taxable income'), rp(pkp)], [_('Tarif rata-rata', 'Average rate'), pct(gross ? tax / gross * 100 : 0)]],
      note: _('Perkiraan untuk pegawai tetap selama setahun penuh. Potongan Januari sampai November di slip gaji memakai tarif TER, jadi angkanya bisa berbeda, lalu disesuaikan di Desember.', 'An estimate for permanent staff over a full year. Payslips from January to November use the TER rates, so amounts differ and are settled in December.') };
  },
});
D.thr = () => ({
  fields: [
    { k: 'g', type: 'money', label: _('Gaji pokok + tunjangan tetap', 'Base salary + fixed allowances'), v: 5000000 },
    { k: 'a', type: 'date', label: _('Mulai kerja', 'Start date'), v: `${YEAR - 1}-09-01`, half: true }, { k: 'b', type: 'date', label: _('Tanggal hari raya', 'Holiday date'), v: `${YEAR + 1}-03-10`, half: true },
  ],
  compute: ({ g, a, b }) => {
    if (!ready(g) || !a || !b) return null; const A = fromIso(a), B = fromIso(b); need(B > A, 'Tanggal hari raya harus setelah mulai kerja.', 'The holiday must be after the start date.');
    let m = (B.getFullYear() - A.getFullYear()) * 12 + B.getMonth() - A.getMonth(); if (B.getDate() < A.getDate()) m--;
    const v = m >= 12 ? g : m < 1 ? 0 : g * m / 12;
    return { bigLabel: _('THR yang diterima', 'Holiday allowance'), big: rp(v), rows: [[_('Masa kerja', 'Length of service'), `${m} ${_('bulan', 'months')}`], [_('Cara hitung', 'Method'), m >= 12 ? _('1 bulan upah', '1 month of pay') : m < 1 ? _('Belum 1 bulan bekerja', 'Less than 1 month worked') : `${m}/12 × ${_('upah', 'pay')}`]], note: _('Mengikuti Permenaker No. 6 Tahun 2016. THR dibayar paling lambat 7 hari sebelum hari raya. Aturan perusahaan boleh lebih baik dari ini.', 'Follows Permenaker No. 6/2016. It must be paid at least 7 days before the holiday. Company rules may be more generous.') };
  },
});
D.lembur = () => ({
  fields: [
    { k: 'g', type: 'money', label: _('Gaji pokok + tunjangan tetap', 'Base salary + fixed allowances'), v: 5000000 },
    { k: 'h', type: 'num', label: _('Jam lembur di hari kerja', 'Overtime hours on a workday'), v: 2, half: true }, { k: 'd', type: 'num', label: _('Berapa hari', 'Number of days'), v: 1, half: true },
    { k: 'l', type: 'num', label: _('Jam lembur di hari libur', 'Overtime hours on a day off'), v: 0, half: true }, { k: 'w', type: 'select', label: _('Pola kerja', 'Work week'), half: true, opts: [['5', _('5 hari', '5 days')], ['6', _('6 hari', '6 days')]] },
  ],
  compute: ({ g, h: hr, d, l, w }) => {
    if (!ready(g)) return null; const u = g / 173; hr = hr || 0; l = l || 0; const n = w === '5' ? 8 : 7;
    const wk = (Math.min(hr, 1) * 1.5 + Math.max(0, hr - 1) * 2) * u * (d || 0), hol = (Math.min(l, n) * 2 + Math.min(1, Math.max(0, l - n)) * 3 + Math.max(0, l - n - 1) * 4) * u;
    return { bigLabel: _('Upah lembur', 'Overtime pay'), big: rp(wk + hol), rows: [[_('Upah per jam (1/173)', 'Hourly rate (1/173)'), rp(u)], [_('Lembur hari kerja', 'Workday overtime'), rp(wk)], [_('Lembur hari libur', 'Day-off overtime'), rp(hol)]], note: _('Mengikuti UU No. 27 Tahun 2026. Lembur di hari kerja paling lama 4 jam sehari dan 18 jam seminggu.', 'Follows PP No. 35/2021. Workday overtime is limited to 4 hours a day and 18 hours a week.') };
  },
});
D.bpjs = () => ({
  fields: [
    { k: 'g', type: 'money', label: _('Gaji per bulan', 'Salary per month'), v: 6000000 }, { k: 'k', type: 'select', label: _('Risiko kerja (JKK)', 'Work risk (JKK)'), opts: [['0.24', _('Sangat rendah 0,24%', 'Very low 0.24%')], ['0.54', _('Rendah 0,54%', 'Low 0.54%')], ['0.89', _('Sedang 0,89%', 'Medium 0.89%')], ['1.27', _('Tinggi 1,27%', 'High 1.27%')], ['1.74', _('Sangat tinggi 1,74%', 'Very high 1.74%')]] },
    { k: 'c', type: 'money', label: _('Batas upah JP', 'JP wage ceiling'), v: JP_CAP, hint: _('Berlaku mulai Maret 2026, berubah tiap tahun.', 'From March 2026, revised every year.') },
  ],
  compute: ({ g, k, c }) => {
    if (!ready(g)) return null; const kes = Math.min(g, 12e6), jp = Math.min(g, c || Infinity);
    const L = [[_('BPJS Kesehatan', 'Health (BPJS Kesehatan)'), kes * .01, kes * .04], [_('JHT (hari tua)', 'JHT (old age)'), g * .02, g * .037], [_('JP (pensiun)', 'JP (pension)'), jp * .01, jp * .02], [_('JKK (kecelakaan kerja)', 'JKK (work accident)'), 0, g * k / 100], [_('JKM (kematian)', 'JKM (death)'), 0, g * .003]];
    const a = L.reduce((s, x) => s + x[1], 0), b = L.reduce((s, x) => s + x[2], 0);
    return { bigLabel: _('Dipotong dari gaji', 'Deducted from salary'), big: rp(a), rows: [[_('Dibayar perusahaan', 'Paid by the employer'), rp(b)], [_('Total iuran', 'Total contributions'), rp(a + b)], [_('Gaji setelah potongan BPJS', 'Salary after BPJS'), rp(g - a)]], table: { head: [_('Program', 'Programme'), _('Karyawan', 'Employee'), _('Perusahaan', 'Employer')], rows: L.map((x) => [x[0], rp(x[1]), rp(x[2])]) }, note: _('BPJS Kesehatan dihitung dari gaji paling tinggi Rp12.000.000. Tarif JKK bisa lebih rendah karena sebagian dialihkan ke program JKP.', 'Health contributions use a salary of at most Rp12,000,000. JKK can be lower because part of it is moved to the JKP programme.') };
  },
});
D.gajikonversi = () => ({
  fields: [
    { k: 'g', type: 'money', label: _('Upah', 'Pay'), v: 5000000 }, { k: 'u', type: 'seg', label: _('Untuk setiap', 'Per'), v: 'm', opts: [['h', _('Jam', 'Hour')], ['d', _('Hari', 'Day')], ['w', _('Minggu', 'Week')], ['m', _('Bulan', 'Month')], ['y', _('Tahun', 'Year')]] },
    { k: 'j', type: 'num', label: _('Jam per hari', 'Hours per day'), v: 8, half: true }, { k: 'd', type: 'num', label: _('Hari per minggu', 'Days per week'), v: 5, half: true }, { k: 'n', type: 'num', label: _('Naik gaji', 'Pay rise'), unit: '%', v: 0, half: true },
  ],
  compute: ({ g, u, j, d, n }) => {
    if (!ready(g, j, d) || !j || !d) return null; const y = g * (1 + (n || 0) / 100) * { h: j * d * 52, d: d * 52, w: 52, m: 12, y: 1 }[u];
    return { bigLabel: _('Per bulan', 'Per month'), big: rp(y / 12), rows: [[_('Per jam', 'Per hour'), rp(y / 52 / d / j)], [_('Per hari', 'Per day'), rp(y / 52 / d)], [_('Per minggu', 'Per week'), rp(y / 52)], [_('Per tahun', 'Per year'), rp(y)]] };
  },
});
D.zakat = () => ({
  fields: [
    { k: 'm', type: 'seg', label: _('Jenis zakat', 'Type of zakat'), opts: [['p', _('Penghasilan', 'Income')], ['h', _('Harta (maal)', 'Wealth (maal)')], ['f', _('Fitrah', 'Fitrah')]] },
    { k: 'g', type: 'money', label: _('Penghasilan per bulan', 'Income per month'), v: 9000000, show: (V) => V.m === 'p' }, { k: 'o', type: 'money', label: _('Penghasilan lain', 'Other income'), v: 0, show: (V) => V.m === 'p' },
    { k: 'n', type: 'money', label: _('Nisab per bulan', 'Threshold per month'), v: 7640144, show: (V) => V.m === 'p', hint: _('SK BAZNAS No. 15 Tahun 2026.', 'BAZNAS decree No. 15 of 2026.') },
    { k: 'a', type: 'money', label: _('Tabungan, emas, dan investasi', 'Savings, gold and investments'), v: 250000000, show: (V) => V.m === 'h' }, { k: 'u', type: 'money', label: _('Utang jatuh tempo', 'Debts due'), v: 0, show: (V) => V.m === 'h' },
    { k: 'e', type: 'money', label: _('Harga emas per gram', 'Gold price per gram'), ph: _('Lihat harga hari ini', 'Check today’s price'), show: (V) => V.m === 'h', hint: _('Nisab harta setara 85 gram emas.', 'The threshold equals 85 grams of gold.') },
    { k: 'j', type: 'num', label: _('Jumlah jiwa', 'People'), v: 4, half: true, show: (V) => V.m === 'f' }, { k: 'b', type: 'money', label: _('Harga beras per kg', 'Rice price per kg'), v: 16000, show: (V) => V.m === 'f' },
  ],
  compute: (V) => {
    if (V.m === 'f') return ready(V.j, V.b) ? { bigLabel: _('Zakat fitrah', 'Zakat fitrah'), big: rp(V.j * 2.5 * V.b), rows: [[_('Dalam beras', 'In rice'), nf(V.j * 2.5) + ' kg'], [_('Per jiwa', 'Per person'), '2,5 kg']], note: _('Ikuti besaran uang yang ditetapkan BAZNAS atau masjid di daerahmu kalau berbeda.', 'Follow the amount set by your local BAZNAS or mosque if it differs.') } : null;
    const tot = V.m === 'p' ? (V.g || 0) + (V.o || 0) : (V.a || 0) - (V.u || 0), nis = V.m === 'p' ? V.n : V.e * 85;
    need(ready(nis) && nis > 0, V.m === 'p' ? 'Isi nisab per bulan.' : 'Isi harga emas per gram untuk menghitung nisab.', V.m === 'p' ? 'Enter the monthly threshold.' : 'Enter the gold price per gram to work out the threshold.');
    const w = tot >= nis;
    return { bigLabel: w ? _('Zakat 2,5%', 'Zakat 2.5%') : _('Status', 'Status'), big: w ? rp(tot * .025) : _('Belum wajib zakat', 'Not yet obligatory'), rows: [[_('Total dihitung', 'Total counted'), rp(tot)], [_('Nisab', 'Threshold'), rp(nis)]], note: V.m === 'h' ? _('Zakat harta wajib setelah dimiliki satu tahun hijriah (haul).', 'Zakat on wealth is due after one lunar year of ownership (haul).') : null };
  },
});

// ---------- Hitung & sekolah ----------
D.persen = () => ({
  fields: [
    { k: 'm', type: 'select', label: _('Yang ingin dihitung', 'What to work out'), opts: [['of', _('X% dari Y', 'X% of Y')], ['is', _('X adalah berapa persen dari Y', 'X is what percent of Y')], ['ch', _('Kenaikan atau penurunan dari X ke Y', 'Change from X to Y')], ['up', _('X ditambah Y%', 'X plus Y%')], ['dn', _('X dikurangi Y%', 'X minus Y%')], ['rev', _('Y% dari berapa sama dengan X', 'X is Y% of what')]] },
    { k: 'x', type: 'num', label: 'X', v: 15, half: true }, { k: 'y', type: 'num', label: 'Y', v: 200, half: true },
  ],
  compute: ({ m, x, y }) => { if (!ready(x, y)) return null; const r = { of: x * y / 100, is: x / y * 100, ch: (y - x) / Math.abs(x) * 100, up: x * (1 + y / 100), dn: x * (1 - y / 100), rev: x / y * 100 }[m]; need(Number.isFinite(r), 'Pembagi tidak boleh nol.', 'Cannot divide by zero.'); return { bigLabel: _('Hasil', 'Result'), big: (m === 'ch' && r > 0 ? '+' : '') + nf(r, 4) + (m === 'is' || m === 'ch' ? '%' : '') }; },
});
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
D.pecahan = () => {
  const parse = (s) => { s = s.trim().replace(',', '.'); let m; if ((m = /^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s))) return [(m[1] ? -1 : 1) * (+m[2] * +m[4] + +m[3]), +m[4]]; if ((m = /^(-?\d+)\s*\/\s*(\d+)$/.exec(s))) return [+m[1], +m[2]]; if ((m = /^-?\d*\.?\d+$/.exec(s))) { const k = (s.split('.')[1] || '').length; return [Math.round(+s * 10 ** k), 10 ** k]; } return null; };
  return {
    fields: [{ k: 'a', type: 'text', label: _('Pecahan pertama', 'First fraction'), v: '1 1/2', half: true }, { k: 'b', type: 'text', label: _('Pecahan kedua', 'Second fraction'), v: '3/4', half: true }, { k: 'o', type: 'seg', label: _('Operasi', 'Operation'), opts: [['+', '+'], ['-', '−'], ['*', '×'], ['/', '÷']] }, ],
    compute: ({ a, b, o }) => {
      const A = parse(a), B = parse(b); need(A && B && A[1] && B[1], 'Tulis seperti 3/4, 1 1/2, atau 0,75.', 'Write it like 3/4, 1 1/2 or 0.75.');
      let [n, d] = o === '+' ? [A[0] * B[1] + B[0] * A[1], A[1] * B[1]] : o === '-' ? [A[0] * B[1] - B[0] * A[1], A[1] * B[1]] : o === '*' ? [A[0] * B[0], A[1] * B[1]] : [A[0] * B[1], A[1] * B[0]];
      need(d, 'Tidak bisa dibagi nol.', 'Cannot divide by zero.'); if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g;
      const w = Math.trunc(n / d), r = Math.abs(n % d);
      return { bigLabel: _('Hasil', 'Result'), big: d === 1 ? String(n) : `${n}/${d}`, rows: [r && w && [_('Pecahan campuran', 'Mixed number'), `${w} ${r}/${d}`], [_('Desimal', 'Decimal'), nf(n / d, 8)], [_('Persen', 'Percent'), pct(n / d * 100, 4)]] };
    },
  };
};
D.ipk = () => ({
  wide: true,
  fields: [
    { k: 'r', type: 'rows', label: _('Mata kuliah', 'Courses'), cols: [{ k: 'n', label: _('Nama', 'Name') }, { k: 's', label: 'SKS', type: 'num', w: '64px' }, { k: 'g', label: _('Nilai', 'Grade'), w: '88px', opts: ['A|4', 'A-|3.7', 'B+|3.3', 'B|3', 'B-|2.7', 'C+|2.3', 'C|2', 'D|1', 'E|0'].map((x) => [x.split('|')[1], x.split('|')[0]]) }], v: [{ n: _('Matematika', 'Mathematics'), s: 3, g: '4' }, { n: _('Statistika', 'Statistics'), s: 3, g: '3.3' }, { n: _('Bahasa Indonesia', 'Indonesian'), s: 2, g: '3.7' }], blank: { s: 3, g: '4' }, add: _('Tambah mata kuliah', 'Add course') },
    { k: 'pi', type: 'num', label: _('IPK sebelumnya', 'Previous GPA'), half: true, ph: '3,25' }, { k: 'ps', type: 'num', label: _('SKS sebelumnya', 'Previous credits'), half: true, ph: '60' },
  ],
  compute: ({ r, pi, ps }) => {
    const L = r.filter((x) => x.s > 0); const s = L.reduce((a, x) => a + x.s, 0); if (!s) return null; const q = L.reduce((a, x) => a + x.s * +x.g, 0), ips = q / s, all = ready(pi, ps) ? (q + pi * ps) / (s + ps) : null;
    return { bigLabel: _('IP semester', 'Semester GPA'), big: nf(ips, 2, 2), rows: [[_('Total SKS semester ini', 'Credits this semester'), nf(s)], all != null && [_('IPK keseluruhan', 'Cumulative GPA'), nf(all, 2, 2)], all != null && [_('Total SKS', 'Total credits'), nf(s + ps)]], note: _('Bobot nilai bisa berbeda di tiap kampus.', 'Grade weights can differ between universities.') };
  },
});
D.nilaiakhir = () => ({
  fields: [
    { k: 'r', type: 'rows', label: _('Komponen nilai', 'Components'), cols: [{ k: 'n', label: _('Nama', 'Name') }, { k: 'v', label: _('Nilai', 'Score'), type: 'num', w: '72px' }, { k: 'w', label: _('Bobot %', 'Weight %'), type: 'num', w: '80px' }], v: [{ n: _('Tugas', 'Assignments'), v: 85, w: 30 }, { n: 'UTS', v: 78, w: 30 }, { n: 'UAS', v: '', w: 40 }], hint: _('Kosongkan nilai yang belum ada untuk tahu nilai minimal yang dibutuhkan.', 'Leave a score empty to see the minimum you need.') },
    { k: 'g', type: 'num', label: _('Target nilai akhir', 'Target final score'), v: 80, half: true },
  ],
  compute: ({ r, g }) => {
    const L = r.filter((x) => x.w > 0), done = L.filter((x) => ready(x.v)), w = L.reduce((a, x) => a + x.w, 0); if (!w) return null;
    const got = done.reduce((a, x) => a + x.v * x.w, 0) / w, left = L.filter((x) => !ready(x.v)).reduce((a, x) => a + x.w, 0) / w; const nd = left ? (g - got) / left : null;
    return left ? { bigLabel: _(`Nilai yang dibutuhkan untuk mencapai ${nf(g)}`, `Score needed to reach ${nf(g)}`), big: nd <= 0 ? _('Sudah tercapai', 'Already reached') : nf(nd, 1), rows: [[_('Nilai sementara', 'Points so far'), nf(got, 2)]], note: nd > 100 ? _('Targetnya tidak bisa dicapai lagi dengan nilai maksimal 100.', 'The target is out of reach with a maximum score of 100.') : null } : { bigLabel: _('Nilai akhir', 'Final score'), big: nf(got, 2), note: Math.abs(w - 100) > .01 ? _(`Total bobot ${nf(w)}%, dihitung proporsional.`, `Weights add up to ${nf(w)}%, scaled proportionally.`) : null };
  },
});
D.statistik = () => ({
  fields: [{ k: 'd', type: 'area', label: _('Data', 'Data'), v: '72 85 90 66 85 78 94', hint: _('Pisahkan dengan spasi, titik koma, atau baris baru.', 'Separate with spaces, semicolons or new lines.') }],
  compute: ({ d }) => {
    const a = d.split(/[\s;]+/).map((x) => Number(x.replace(',', '.'))).filter((x, i, l) => Number.isFinite(x) && d.trim()).sort((x, y) => x - y); const n = a.length; if (!n) return null;
    const sum = a.reduce((x, y) => x + y, 0), mean = sum / n, q = (p) => { const i = (n - 1) * p, l = Math.floor(i); return a[l] + (a[Math.min(n - 1, l + 1)] - a[l]) * (i - l); }, ss = a.reduce((x, y) => x + (y - mean) ** 2, 0);
    const c = {}; a.forEach((x) => (c[x] = (c[x] || 0) + 1)); const mx = Math.max(...Object.values(c));
    return { bigLabel: _('Rata-rata', 'Mean'), big: nf(mean, 4), rows: [[_('Banyak data', 'Count'), nf(n)], [_('Jumlah', 'Sum'), nf(sum, 4)], ['Median', nf(q(.5), 4)], ['Modus', mx > 1 ? Object.keys(c).filter((k) => c[k] === mx).map((k) => nf(+k, 4)).join(', ') : _('Tidak ada', 'None')], [_('Terkecil – terbesar', 'Min – max'), nf(a[0], 4) + ' – ' + nf(a[n - 1], 4)], ['Q1 – Q3', nf(q(.25), 4) + ' – ' + nf(q(.75), 4)], [_('Simpangan baku (sampel)', 'Standard deviation (sample)'), n > 1 ? nf(Math.sqrt(ss / (n - 1)), 4) : '–'], [_('Simpangan baku (populasi)', 'Standard deviation (population)'), nf(Math.sqrt(ss / n), 4)]] };
  },
});
D.basis = () => ({
  fields: [{ k: 'n', type: 'text', label: _('Angka', 'Number'), v: '255' }, { k: 'b', type: 'seg', label: _('Basis asal', 'From base'), v: 10, opts: [[2, _('Biner', 'Binary')], [8, _('Oktal', 'Octal')], [10, _('Desimal', 'Decimal')], [16, _('Heksa', 'Hex')]] }],
  compute: ({ n, b }) => {
    n = n.trim().replace(/^0[xbo]/i, '').replace(/\s/g, '').toLowerCase(); if (!n) return null; const ok = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[\da-f]+$/ }[b];
    need(ok.test(n), 'Angka ini tidak cocok dengan basis yang dipilih.', 'This number does not fit the chosen base.'); const v = BigInt((b === 2 ? '0b' : b === 8 ? '0o' : b === 16 ? '0x' : '') + n);
    return { rows: [[_('Desimal', 'Decimal'), v.toString()], [_('Biner', 'Binary'), v.toString(2)], [_('Oktal', 'Octal'), v.toString(8)], [_('Heksadesimal', 'Hexadecimal'), v.toString(16).toUpperCase()]] };
  },
});
D.romawi = () => {
  const R = [['M', 1000], ['CM', 900], ['D', 500], ['CD', 400], ['C', 100], ['XC', 90], ['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]]; const to = (n) => R.reduce((s, [r, v]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
  return { fields: [{ k: 'n', type: 'text', label: _('Angka biasa atau Romawi', 'Ordinary or Roman number'), v: '2026' }], compute: ({ n }) => {
    n = n.trim().toUpperCase(); if (!n) return null; if (/^\d+$/.test(n)) { need(+n >= 1 && +n <= 3999, 'Isi angka 1 sampai 3999.', 'Enter 1 to 3999.'); return { bigLabel: _('Angka Romawi', 'Roman numeral'), big: to(+n) }; }
    let v = 0, i = 0; for (const [r, x] of R) while (n.startsWith(r, i)) { v += x; i += r.length; } need(i === n.length && to(v) === n, 'Penulisan angka Romawi ini tidak tepat.', 'This is not a valid Roman numeral.'); return { bigLabel: _('Angka biasa', 'Ordinary number'), big: String(v) };
  } };
};
D.kpkfpb = () => ({
  fields: [{ k: 'n', type: 'text', label: _('Angka', 'Numbers'), v: '12, 18, 30', hint: _('Pisahkan dengan koma atau spasi.', 'Separate with commas or spaces.') }],
  compute: ({ n }) => {
    const a = (n.match(/\d+/g) || []).map(Number).filter((x) => x > 0); if (!a.length) return null; need(a.every((x) => x <= 1e9) && a.length <= 20, 'Pakai paling banyak 20 angka, masing-masing sampai 1 miliar.', 'Use at most 20 numbers up to 1 billion each.');
    const f = (x) => { const o = []; let y = x; for (let p = 2; p * p <= y; p++) { let k = 0; while (y % p === 0) { y /= p; k++; } if (k) o.push(p + (k > 1 ? '^' + k : '')); } if (y > 1) o.push(y); return o.join(' × ') || '1'; };
    const lcm = a.map(BigInt).reduce((x, y) => { let p = x, q = y; while (q) [p, q] = [q, p % q]; return x / p * y; });
    return { bigLabel: 'KPK', big: lcm.toLocaleString(), rows: [['FPB', nf(a.reduce(gcd))]], table: { head: [_('Angka', 'Number'), _('Faktor prima', 'Prime factors'), _('Prima?', 'Prime?')], rows: a.map((x) => [nf(x), f(x), x > 1 && f(x) === String(x) ? _('Ya', 'Yes') : _('Bukan', 'No')]) } };
  },
});
D.bangun = () => {
  const S = { persegi: [['a'], (a) => ['A', a * a, 'K', 4 * a]], persegipanjang: [['p', 'l'], (p, l) => ['A', p * l, 'K', 2 * (p + l)]], segitiga: [['a', 't'], (a, t) => ['A', a * t / 2]], segitiga3: [['a', 'b', 'c'], (a, b, c) => { need(a + b > c && a + c > b && b + c > a, 'Ketiga sisi ini tidak bisa membentuk segitiga.', 'These sides cannot form a triangle.'); const s = (a + b + c) / 2; return ['A', Math.sqrt(s * (s - a) * (s - b) * (s - c)), 'K', a + b + c]; }], siku: [['a', 'b'], (a, b) => ['A', a * b / 2, 'K', a + b + Math.hypot(a, b), 'S', Math.hypot(a, b)]], lingkaran: [['r'], (r) => ['A', Math.PI * r * r, 'K', 2 * Math.PI * r]], trapesium: [['a', 'b', 't'], (a, b, t2) => ['A', (a + b) * t2 / 2]], jajargenjang: [['a', 't'], (a, t2) => ['A', a * t2]], belahketupat: [['d1', 'd2'], (a, b) => ['A', a * b / 2, 'K', 2 * Math.hypot(a, b)]], kubus: [['s'], (s) => ['V', s ** 3, 'P', 6 * s * s]], balok: [['p', 'l', 't'], (p, l, t2) => ['V', p * l * t2, 'P', 2 * (p * l + p * t2 + l * t2)]], tabung: [['r', 't'], (r, t2) => ['V', Math.PI * r * r * t2, 'P', 2 * Math.PI * r * (r + t2)]], kerucut: [['r', 't'], (r, t2) => ['V', Math.PI * r * r * t2 / 3, 'P', Math.PI * r * (r + Math.hypot(r, t2))]], bola: [['r'], (r) => ['V', 4 / 3 * Math.PI * r ** 3, 'P', 4 * Math.PI * r * r]], limas: [['s', 't'], (s, t2) => ['V', s * s * t2 / 3, 'P', s * s + 2 * s * Math.hypot(s / 2, t2)]] };
  const N = { persegi: ['Persegi', 'Square'], persegipanjang: ['Persegi panjang', 'Rectangle'], segitiga: ['Segitiga (alas, tinggi)', 'Triangle (base, height)'], segitiga3: ['Segitiga (tiga sisi)', 'Triangle (three sides)'], siku: ['Segitiga siku-siku (Pythagoras)', 'Right triangle (Pythagoras)'], lingkaran: ['Lingkaran', 'Circle'], trapesium: ['Trapesium', 'Trapezoid'], jajargenjang: ['Jajar genjang', 'Parallelogram'], belahketupat: ['Belah ketupat', 'Rhombus'], kubus: ['Kubus', 'Cube'], balok: ['Balok', 'Cuboid'], tabung: ['Tabung', 'Cylinder'], kerucut: ['Kerucut', 'Cone'], bola: ['Bola', 'Sphere'], limas: ['Limas persegi', 'Square pyramid'] };
  const lab = { a: _('Sisi a / alas', 'Side a / base'), b: _('Sisi b', 'Side b'), c: _('Sisi c', 'Side c'), p: _('Panjang', 'Length'), l: _('Lebar', 'Width'), t: _('Tinggi', 'Height'), r: _('Jari-jari', 'Radius'), s: _('Sisi', 'Side'), d1: _('Diagonal 1', 'Diagonal 1'), d2: _('Diagonal 2', 'Diagonal 2') }, out = { A: _('Luas', 'Area'), K: _('Keliling', 'Perimeter'), S: _('Sisi miring', 'Hypotenuse'), V: _('Volume', 'Volume'), P: _('Luas permukaan', 'Surface area') };
  return { fields: [{ k: 'k', type: 'select', label: _('Bangun', 'Shape'), v: 'persegipanjang', opts: Object.entries(N).map(([k, v]) => [k, _(...v)]) }, ...Object.entries(lab).map(([k, l], i) => ({ k, type: 'num', label: l, v: 5 + (i % 4), half: true, show: (V) => S[V.k][0].includes(k) }))],
    compute: (V) => { const [ks, f] = S[V.k], a = ks.map((k) => V[k]); if (!ready(...a) || a.some((x) => x <= 0)) return null; const r = f(...a), rows = []; for (let i = 2; i < r.length; i += 2) rows.push([out[r[i]], nf(r[i + 1], 4)]); return { bigLabel: out[r[0]], big: nf(r[1], 4) + (r[0] === 'V' ? _(' satuan³', ' units³') : r[0] === 'A' ? _(' satuan²', ' units²') : ''), rows, note: _('Hasil mengikuti satuan yang kamu pakai, misalnya cm menjadi cm² atau cm³.', 'Results follow your unit, e.g. cm gives cm² or cm³.') }; } };
};
D.kuadrat = () => ({
  fields: [{ k: 'a', type: 'num', label: 'a', v: 1, half: true }, { k: 'b', type: 'num', label: 'b', v: -5, half: true }, { k: 'c', type: 'num', label: 'c', v: 6, half: true, hint: 'ax² + bx + c = 0' }],
  compute: ({ a, b, c }) => {
    if (!ready(a, b, c)) return null; if (!a) { need(b, 'Isi a atau b selain nol.', 'Enter a non-zero a or b.'); return { bigLabel: 'x', big: nf(-c / b, 6) }; }
    const d = b * b - 4 * a * c, m = -b / 2 / a, s = Math.sqrt(Math.abs(d)) / 2 / Math.abs(a);
    return { bigLabel: _('Akar', 'Roots'), big: d > 0 ? `x = ${nf(m + s, 6)}  ${_('atau', 'or')}  ${nf(m - s, 6)}` : d === 0 ? `x = ${nf(m, 6)}` : `x = ${nf(m, 6)} ± ${nf(s, 6)}i`, rows: [[_('Diskriminan', 'Discriminant'), nf(d, 6)], [_('Titik puncak', 'Vertex'), `(${nf(m, 6)}; ${nf(c - b * b / 4 / a, 6)})`], [_('Membuka ke', 'Opens'), a > 0 ? _('atas', 'up') : _('bawah', 'down')]] };
  },
});
D.rasio = () => ({
  fields: [{ k: 'a', type: 'num', label: 'A', v: 2, half: true }, { k: 'b', type: 'num', label: 'B', v: 3, half: true }, { k: 'c', type: 'num', label: _('C (sebanding dengan A)', 'C (matches A)'), v: 10, half: true }, { k: 'm', type: 'seg', label: _('Perbandingan', 'Proportion'), opts: [['s', _('Senilai', 'Direct')], ['b', _('Berbalik nilai', 'Inverse')]] }],
  compute: ({ a, b, c, m }) => { if (!ready(a, b, c)) return null; const r = m === 's' ? b * c / a : a * b / c; need(Number.isFinite(r), 'Pembagi tidak boleh nol.', 'Cannot divide by zero.'); const g = Number.isInteger(a) && Number.isInteger(b) ? gcd(a, b) || 1 : 1; return { bigLabel: 'D', big: nf(r, 6), rows: [[_('Bentuk sederhana A : B', 'A : B simplified'), `${nf(a / g, 6)} : ${nf(b / g, 6)}`], [_('Cara hitung', 'Working'), m === 's' ? 'B × C ÷ A' : 'A × B ÷ C']] }; },
});
D.kombinasi = () => {
  const f = (n) => { let r = 1n; for (let i = 2n; i <= n; i++) r *= i; return r; };
  return { fields: [{ k: 'n', type: 'num', label: _('Banyak pilihan (n)', 'Items available (n)'), v: 10, half: true }, { k: 'r', type: 'num', label: _('Yang diambil (r)', 'Items chosen (r)'), v: 3, half: true }],
    compute: ({ n, r }) => { if (!ready(n, r)) return null; need(Number.isInteger(n) && Number.isInteger(r) && n >= 0 && r >= 0 && r <= n && n <= 500, 'Isi bilangan bulat, dengan r tidak lebih dari n (maksimal 500).', 'Use whole numbers with r not above n (max 500).'); const N = BigInt(n), R = BigInt(r), p = f(N) / f(N - R); const s = (x) => x.toLocaleString(_('id-ID', 'en-US')); return { bigLabel: _('Kombinasi (urutan tidak penting)', 'Combinations (order ignored)'), big: s(p / f(R)), rows: [[_('Permutasi (urutan penting)', 'Permutations (order matters)'), s(p)], n <= 30 && ['n!', s(f(N))]] }; } };
};

// ---------- Kesehatan ----------
const BODY = () => [{ k: 's', type: 'seg', label: _('Jenis kelamin', 'Sex'), opts: [['m', _('Laki-laki', 'Male')], ['f', _('Perempuan', 'Female')]] }, { k: 'w', type: 'num', label: _('Berat', 'Weight'), unit: 'kg', v: 65, half: true }, { k: 't', type: 'num', label: _('Tinggi', 'Height'), unit: 'cm', v: 168, half: true }];
const MED = () => _('Hasil ini perkiraan umum untuk orang dewasa, bukan pengganti saran dokter.', 'A general estimate for adults, not a substitute for medical advice.');
D.bmi = () => ({
  fields: BODY(), compute: ({ s, w, t }) => {
    if (!ready(w, t) || t < 50) return null; const m = t / 100, b = w / m / m; const cat = b < 17 ? _('Sangat kurus', 'Very underweight') : b < 18.5 ? _('Kurus', 'Underweight') : b <= 25 ? 'Normal' : b <= 27 ? _('Gemuk (ringan)', 'Overweight') : _('Obesitas', 'Obese');
    return { bigLabel: 'BMI', big: nf(b, 1), rows: [[_('Kategori (Kemenkes)', 'Category (Indonesian Ministry of Health)'), cat], [_('Berat normal untuk tinggimu', 'Healthy weight for your height'), `${nf(18.5 * m * m, 1)} – ${nf(25 * m * m, 1)} kg`], [_('Berat ideal (Broca)', 'Ideal weight (Broca)'), nf((t - 100) * (s === 'm' ? .9 : .85), 1) + ' kg']], note: MED() };
  },
});
D.kalori = () => ({
  fields: [...BODY(), { k: 'a', type: 'num', label: _('Usia', 'Age'), unit: _('tahun', 'years'), v: 25, half: true }, { k: 'x', type: 'select', label: _('Aktivitas', 'Activity'), opts: [['1.2', _('Jarang bergerak', 'Sedentary')], ['1.375', _('Olahraga 1–3 kali seminggu', 'Exercise 1–3 times a week')], ['1.55', _('Olahraga 3–5 kali seminggu', 'Exercise 3–5 times a week')], ['1.725', _('Olahraga hampir tiap hari', 'Exercise most days')]] }],
  compute: ({ s, w, t, a, x }) => { if (!ready(w, t, a)) return null; const b = 10 * w + 6.25 * t - 5 * a + (s === 'm' ? 5 : -161), d = b * x, k = (v) => nf(v, 0) + ' kkal'; return { bigLabel: _('Kebutuhan kalori per hari', 'Calories needed per day'), big: k(d), rows: [[_('Kalori saat istirahat (BMR)', 'Resting calories (BMR)'), k(b)], [_('Turun berat pelan', 'Slow weight loss'), k(Math.max(1200, d - 400))], [_('Naik berat pelan', 'Slow weight gain'), k(d + 300)], ['Protein', `${nf(w * 1, 0)} – ${nf(w * 1.6, 0)} g`]], note: MED() }; },
});
D.lemak = () => ({
  fields: [...BODY(), { k: 'n', type: 'num', label: _('Lingkar leher', 'Neck'), unit: 'cm', v: 37, half: true }, { k: 'p', type: 'num', label: _('Lingkar pinggang', 'Waist'), unit: 'cm', v: 82, half: true }, { k: 'h', type: 'num', label: _('Lingkar pinggul', 'Hips'), unit: 'cm', v: 95, half: true }],
  compute: ({ s, w, t, n, p, h: hip }) => { if (!ready(w, t, n, p) || (s === 'f' && !ready(hip))) return null; const L = Math.log10; const g = s === 'm' ? p - n : p + hip - n; need(g > 0, 'Periksa lagi ukuran lingkarnya.', 'Check the measurements.'); const f = s === 'm' ? 495 / (1.0324 - .19077 * L(g) + .15456 * L(t)) - 450 : 495 / (1.29579 - .35004 * L(g) + .221 * L(t)) - 450; const wh = p / hip; return { bigLabel: _('Lemak tubuh', 'Body fat'), big: pct(Math.max(2, f), 1), rows: [[_('Berat lemak', 'Fat mass'), nf(w * f / 100, 1) + ' kg'], [_('Berat tanpa lemak', 'Lean mass'), nf(w * (1 - f / 100), 1) + ' kg'], ready(wh) && [_('Rasio pinggang-pinggul', 'Waist-to-hip ratio'), nf(wh, 2) + (wh > (s === 'm' ? .9 : .85) ? _(' (tinggi)', ' (high)') : ' (normal)')]], note: _('Memakai rumus US Navy. ', 'Uses the US Navy formula. ') + MED() }; },
});
D.airminum = () => ({
  fields: [{ k: 'w', type: 'num', label: _('Berat badan', 'Body weight'), unit: 'kg', v: 60, half: true }, { k: 'x', type: 'num', label: _('Olahraga per hari', 'Exercise per day'), unit: _('menit', 'min'), v: 30, half: true }, { k: 'c', type: 'check', label: _('Cuaca panas atau banyak di luar ruangan', 'Hot weather or mostly outdoors') }],
  compute: ({ w, x, c }) => { if (!ready(w)) return null; const l = w * .033 + (x || 0) / 30 * .35 + (c ? .5 : 0); return { bigLabel: _('Kebutuhan air per hari', 'Water per day'), big: nf(l, 1) + ' liter', rows: [[_('Setara gelas 240 ml', 'In 240 ml glasses'), nf(Math.round(l / .24), 0)]], note: MED() }; },
});
D.hpl = () => ({
  fields: [{ k: 'd', type: 'date', label: _('Hari pertama haid terakhir (HPHT)', 'First day of last period'), v: isoDate(addDays(new Date(), -70)) }, { k: 'c', type: 'num', label: _('Panjang siklus', 'Cycle length'), unit: _('hari', 'days'), v: 28, half: true }],
  compute: ({ d, c }) => { if (!d) return null; const a = fromIso(d), sh = (c || 28) - 28, due = addDays(a, 280 + sh), n = Math.floor((Date.now() - addDays(a, sh)) / 864e5); return { bigLabel: _('Hari perkiraan lahir', 'Due date'), big: longDate(due), rows: [n >= 0 && n < 310 && [_('Usia kandungan', 'Pregnancy so far'), _(`${Math.floor(n / 7)} minggu ${n % 7} hari`, `${Math.floor(n / 7)} weeks ${n % 7} days`)], [_('Trimester 2 mulai', 'Second trimester starts'), longDate(addDays(a, 91 + sh), false)], [_('Trimester 3 mulai', 'Third trimester starts'), longDate(addDays(a, 189 + sh), false)], [_('Perkiraan pembuahan', 'Estimated conception'), longDate(addDays(a, 14 + sh), false)]], note: _('Hanya sekitar 1 dari 20 bayi lahir tepat di HPL. Ikuti hasil USG dan saran bidan atau dokter.', 'Only about 1 in 20 babies arrive on the due date. Follow your scan and midwife or doctor.') }; },
});
D.masasubur = () => ({
  fields: [{ k: 'd', type: 'date', label: _('Hari pertama haid terakhir', 'First day of last period'), v: isoDate(addDays(new Date(), -10)) }, { k: 'c', type: 'num', label: _('Panjang siklus', 'Cycle length'), unit: _('hari', 'days'), v: 28, half: true }, { k: 'l', type: 'num', label: _('Lama haid', 'Period length'), unit: _('hari', 'days'), v: 5, half: true }],
  compute: ({ d, c, l }) => { if (!d || !ready(c)) return null; need(c >= 20 && c <= 45, 'Panjang siklus biasanya 20 sampai 45 hari.', 'Cycles are usually 20 to 45 days.'); const a = fromIso(d), f = (x) => x.toLocaleDateString(_('id-ID', 'en-GB'), { day: 'numeric', month: 'short' }); const rows = [0, 1, 2, 3, 4, 5].map((i) => { const s = addDays(a, i * c), o = addDays(s, c - 14); return [f(s) + ' – ' + f(addDays(s, (l || 5) - 1)), f(addDays(o, -5)) + ' – ' + f(addDays(o, 1)), f(o)]; }); return { bigLabel: _('Haid berikutnya', 'Next period'), big: longDate(addDays(a, c)), table: { head: [_('Haid', 'Period'), _('Masa subur', 'Fertile window'), _('Ovulasi', 'Ovulation')], rows }, note: _('Perkiraan untuk siklus teratur. Jangan dipakai sebagai cara KB. Tanggal yang kamu isi tidak disimpan.', 'An estimate for regular cycles. Do not use it as contraception. The dates you enter are not saved.') }; },
});
D.detakjantung = () => ({
  fields: [{ k: 'a', type: 'num', label: _('Usia', 'Age'), unit: _('tahun', 'years'), v: 25, half: true }, { k: 'r', type: 'num', label: _('Detak saat istirahat', 'Resting heart rate'), unit: 'bpm', v: 65, half: true }],
  compute: ({ a, r }) => { if (!ready(a)) return null; const m = 220 - a, b = r || 0, z = (x) => Math.round((m - b) * x + b); return { bigLabel: _('Detak maksimal', 'Maximum heart rate'), big: nf(m, 0) + ' bpm', table: { head: [_('Zona', 'Zone'), 'bpm', _('Manfaat', 'Purpose')], rows: [[.5, _('Pemanasan', 'Warm-up')], [.6, _('Membakar lemak', 'Fat burning')], [.7, _('Kebugaran', 'Aerobic fitness')], [.8, _('Latihan berat', 'Hard training')], [.9, _('Maksimal', 'Maximum effort')]].map(([x, n], i) => [i + 1, `${z(x)} – ${z(x + .1)}`, n]) }, note: MED() }; },
});
D.pace = () => ({
  fields: [{ k: 'd', type: 'num', label: _('Jarak', 'Distance'), unit: 'km', v: 5, half: true }, { k: 't', type: 'text', label: _('Waktu', 'Time'), v: '30:00', half: true, hint: _('menit:detik atau jam:menit:detik', 'min:sec or hour:min:sec') }],
  compute: ({ d, t }) => { const p = t.split(/[:.]/).map(Number); if (!ready(d, ...p) || !d || p.length > 3) return null; const s = p.length === 1 ? p[0] * 60 : p.reduce((a, b) => a * 60 + b, 0), k = s / d; const f = (x) => { x = Math.round(x); const hh = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60), c = String(x % 60).padStart(2, '0'); return hh ? `${hh}:${String(m).padStart(2, '0')}:${c}` : `${m}:${c}`; }; return { bigLabel: 'Pace', big: f(k) + ' /km', rows: [[_('Kecepatan', 'Speed'), nf(3600 / k, 1) + ' km/jam']], table: { head: [_('Jarak', 'Distance'), _('Perkiraan waktu', 'Predicted time')], rows: [['5 km', 5], ['10 km', 10], ['Half marathon', 21.0975], ['Marathon', 42.195]].map(([n, x]) => [n, f(s * (x / d) ** 1.06)]) }, note: _('Perkiraan jarak lain memakai rumus Riegel.', 'Other distances use the Riegel formula.') }; },
});
D.tidur = () => ({
  fields: [{ k: 'm', type: 'seg', label: _('Saya ingin', 'I want to'), opts: [['w', _('Bangun jam', 'Wake up at')], ['s', _('Tidur jam', 'Go to bed at')]] }, { k: 't', type: 'time', label: _('Jam', 'Time'), v: '05:00' }],
  compute: ({ m, t }) => { if (!t) return null; const [a, b] = t.split(':').map(Number), x = a * 60 + b, f = (y) => { y = ((y % 1440) + 1440) % 1440; return `${String(Math.floor(y / 60)).padStart(2, '0')}.${String(y % 60).padStart(2, '0')}`; }; return { bigLabel: m === 'w' ? _('Sebaiknya mulai tidur', 'Best time to go to bed') : _('Sebaiknya bangun', 'Best time to wake up'), big: m === 'w' ? f(x - 465) : f(x + 465), table: { head: [_('Siklus tidur', 'Sleep cycles'), _('Lama tidur', 'Sleep'), _('Jam', 'Time')], rows: [6, 5, 4, 3].map((c) => [c, nf(c * 1.5, 1) + ' ' + _('jam', 'hours'), f(m === 'w' ? x - c * 90 - 15 : x + c * 90 + 15)]) }, note: _('Satu siklus tidur sekitar 90 menit, ditambah 15 menit untuk terlelap. Orang dewasa umumnya butuh 7 jam atau lebih.', 'A sleep cycle is about 90 minutes, plus 15 minutes to fall asleep. Most adults need 7 hours or more.') }; },
});

// ---------- Tambahan: uang ----------
const PECAHAN = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100];
D.uangtunai = () => ({
  fields: PECAHAN.map((p) => ({ k: 'p' + p, type: 'num', label: rp(p), unit: p >= 1000 ? _('lembar', 'notes') : _('keping', 'coins'), v: p === 100000 ? 3 : p === 50000 ? 2 : '', half: true })),
  compute: (V) => {
    const L = PECAHAN.map((p) => [p, Math.max(0, Math.floor(V['p' + p]) || 0)]).filter(([, n]) => n), sum = L.reduce((s, [p, n]) => s + p * n, 0);
    if (!L.length) return null;
    return { bigLabel: _('Total uang', 'Total cash'), big: rp(sum), table: { head: [_('Pecahan', 'Value'), _('Jumlah', 'Count'), 'Total'], rows: L.map(([p, n]) => [rp(p), nf(n, 0), rp(p * n)]) } };
  },
});
/** Payments needed to clear a balance, with interest charged monthly. */
const payoff = (pokok, r, bayar) => { let n = 0, bunga = 0, s = pokok; while (s > 0.5 && n < 1200) { const b = s * r; if (bayar <= b) return null; bunga += b; s = s + b - bayar; n++; } return n < 1200 ? { n, bunga } : null; };
const lama = (n) => (n >= 12 ? _(`${Math.floor(n / 12)} tahun ${n % 12 ? `${n % 12} bulan` : ''}`, `${Math.floor(n / 12)} years ${n % 12 ? `${n % 12} months` : ''}`).trim() : _(`${n} bulan`, `${n} months`));
D.bungaflat = () => ({
  fields: [{ k: 'p', type: 'money', label: _('Uang yang diterima', 'Amount received'), v: 10000000, hint: _('Setelah dipotong biaya admin.', 'After any fees are taken off.') }, { k: 'c', type: 'money', label: _('Cicilan per bulan', 'Monthly payment'), v: 1000000 }, { k: 'n', type: 'num', label: _('Lama cicilan', 'Term'), unit: _('bulan', 'months'), v: 12 }],
  compute: ({ p, c, n }) => {
    if (!ready(p, c, n)) return null; n = Math.floor(n); need(p > 0 && n >= 1 && n <= 600, 'Isi jumlah pinjaman dan lama 1 sampai 600 bulan.', 'Enter an amount and a term of 1 to 600 months.');
    const total = c * n; need(total >= p, 'Total cicilan lebih kecil dari pinjaman. Periksa lagi angkanya.', 'The payments add up to less than the loan. Check the numbers.');
    const pv = (r) => (r ? c * (1 - (1 + r) ** -n) / r : total); let a = 0, b = 1; while (pv(b) > p && b < 1e3) b *= 2; for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (pv(m) > p) a = m; else b = m; }
    return { bigLabel: _('Bunga sebenarnya per tahun', 'Real interest per year'), big: pct(b * 1200, 1), rows: [[_('Bunga flat per bulan', 'Flat rate per month'), pct((total - p) / p / n * 100)], [_('Bunga flat per tahun', 'Flat rate per year'), pct((total - p) / p / n * 1200, 1)], [_('Total dibayar', 'Total paid'), rp(total)], [_('Total bunga dan biaya', 'Interest and fees'), rp(total - p)]], note: _('Bunga flat terlihat kecil karena selalu dihitung dari pinjaman awal. Pakai bunga sebenarnya untuk membandingkan pinjaman.', 'Flat rates look small because they ignore what you already repaid. Compare loans with the real rate.') };
  },
});
D.pelunasan = () => ({
  fields: [{ k: 's', type: 'money', label: _('Sisa pokok pinjaman', 'Remaining balance'), v: 200000000 }, { k: 'r', type: 'num', label: _('Bunga efektif', 'Effective interest'), unit: _('% / tahun', '% / year'), v: 10, half: true }, { k: 'c', type: 'money', label: _('Cicilan sekarang', 'Current payment'), v: 2650000, half: true }, { k: 'x', type: 'money', label: _('Tambahan tiap bulan', 'Extra each month'), v: 500000, half: true }, { k: 'l', type: 'money', label: _('Bayar sekaligus sekarang', 'Lump sum now'), v: 0, half: true }],
  compute: ({ s, r, c, x, l }) => {
    if (!ready(s, r, c)) return null; x = x || 0; l = Math.min(l || 0, s); const a = payoff(s, r / 1200, c); need(a, 'Cicilan ini belum cukup untuk menutup bunganya.', 'This payment does not cover the interest.');
    const b = payoff(s - l, r / 1200, c + x);
    return { bigLabel: _('Bunga yang dihemat', 'Interest saved'), big: rp(a.bunga - b.bunga), rows: [[_('Lunas lebih cepat', 'Paid off sooner by'), a.n - b.n ? lama(a.n - b.n) : '–'], [_('Lama tanpa tambahan', 'Time without extra'), lama(a.n)], [_('Lama dengan tambahan', 'Time with extra'), b.n ? lama(b.n) : _('langsung lunas', 'paid off now')], [_('Bunga tanpa tambahan', 'Interest without extra'), rp(a.bunga)], [_('Bunga dengan tambahan', 'Interest with extra'), rp(b.bunga)]], note: _('Tanyakan biaya penalti pelunasan ke bank sebelum membayar lebih awal.', 'Ask your bank about early repayment fees first.') };
  },
});
D.emas = () => ({
  fields: [{ k: 'g', type: 'num', label: _('Berat', 'Weight'), unit: 'gram', v: 5, half: true }, { k: 'k', type: 'select', label: _('Kadar', 'Purity'), half: true, opts: [['24', '24 karat'], ['23', '23 karat'], ['22', '22 karat'], ['20', '20 karat'], ['18', '18 karat'], ['17', '17 karat'], ['16', '16 karat'], ['14', '14 karat'], ['9', '9 karat']] }, { k: 'h', type: 'money', label: _('Harga emas 24 karat per gram hari ini', 'Today’s 24k price per gram'), hint: _('Lihat harga terbaru di toko atau situs penjual emas.', 'Check a gold seller for the current price.') }, { k: 'o', type: 'num', label: _('Potongan saat dijual', 'Deduction when selling'), unit: '%', v: 0, half: true }, { k: 'b', type: 'money', label: _('Harga beli dulu (boleh kosong)', 'What you paid (optional)'), half: true }],
  empty: _('Isi harga emas per gram hari ini.', 'Enter today’s gold price per gram.'),
  compute: ({ g, k, h: hg, o, b }) => {
    if (!ready(g, hg)) return null; const murni = g * k / 24, v = murni * hg, net = v * (1 - (o || 0) / 100);
    return { bigLabel: _('Perkiraan nilai', 'Estimated value'), big: rp(net), rows: [[_('Emas murni', 'Pure gold'), nf(murni, 3) + ' gram'], o > 0 && [_('Sebelum potongan', 'Before deduction'), rp(v)], ready(b) && b > 0 && [net >= b ? _('Untung', 'Gain') : _('Rugi', 'Loss'), `${rp(Math.abs(net - b))} (${pct(Math.abs(net - b) / b * 100, 1)})`]] };
  },
});
// Multipliers for severance and long service pay by reason, Law 27/2026 articles 236-249
const PHK = [[1, 1.5, 'Perusahaan tutup atas keputusan pemilik', 'Company closed by its owner'], [1, 1, 'Perusahaan tutup karena rugi 2 tahun', 'Closed after 2 years of losses'], [1, 1, 'Perusahaan pailit atau PKPU', 'Bankruptcy or debt suspension'], [1, 1, 'Keadaan memaksa, misalnya bencana', 'Force majeure'], [1, 1, 'Perusahaan bergabung, karyawan tidak mau lanjut', 'Merger, employee declines to stay'], [2, 1, 'Perusahaan bergabung, karyawan tidak diterima', 'Merger, employer does not keep the employee'], [1, 1, 'Pelanggaran setelah SP 1, 2, dan 3', 'Breach after three warning letters'], [2, 1, 'Memasuki usia pensiun', 'Retirement'], [2, 1, 'Meninggal dunia (untuk ahli waris)', 'Death (paid to heirs)'], [2, 2, 'Sakit berkepanjangan atau cacat kerja', 'Long illness or work disability']];
D.pesangon = () => ({
  fields: [
    { k: 'g', type: 'money', label: _('Gaji pokok dan tunjangan tetap', 'Base pay and fixed allowances'), v: 5000000 },
    { k: 't', type: 'num', label: _('Masa kerja', 'Years worked'), unit: _('tahun', 'years'), v: 5, half: true }, { k: 'b', type: 'num', label: _('Tambahan bulan', 'Extra months'), unit: _('bulan', 'months'), v: 0, half: true },
    { k: 'a', type: 'select', label: _('Alasan berhenti', 'Reason'), opts: PHK.map(([, , id, en], n) => [n, _(id, en)]) },
    { k: 'c', type: 'num', label: _('Sisa cuti tahunan', 'Unused annual leave'), unit: _('hari', 'days'), v: 0, half: true }, { k: 'w', type: 'select', half: true, label: _('Hari kerja seminggu', 'Working days a week'), opts: [['21', _('5 hari', '5 days')], ['25', _('6 hari', '6 days')]] },
  ],
  compute: ({ g, t, b, a, c, w }) => {
    if (!ready(g, t)) return null; const y = t + (b || 0) / 12; need(y >= 0 && y <= 60, 'Periksa masa kerjanya.', 'Check the years worked.');
    const up = Math.min(9, Math.floor(y + 1e-9) + 1), pm = y < 3 ? 0 : y >= 24 ? 10 : Math.floor((y + 1e-9) / 3) + 1, [x, z] = PHK[a], cuti = (c || 0) * g / w;
    return { bigLabel: _('Perkiraan total', 'Estimated total'), big: rp(up * x * g + pm * z * g + cuti), rows: [[_(`Uang pesangon (${nf(x)} × ${up} bulan upah)`, `Severance (${nf(x)} × ${up} months)`), rp(up * x * g)], [_(`Penghargaan masa kerja (${nf(z)} × ${pm} bulan upah)`, `Long service pay (${nf(z)} × ${pm} months)`), rp(pm * z * g)], cuti > 0 && [_('Sisa cuti', 'Unused leave'), rp(cuti)]], note: _('Memakai besaran minimal UU No. 27 Tahun 2026 yang berlaku sejak 28 Oktober 2026, untuk karyawan tetap dan belum dipotong pajak. Perjanjian kerja bisa memberi lebih. Aturan pelaksananya masih disusun, jadi pastikan ke HRD atau Dinas Ketenagakerjaan.', 'Uses the minimums in Indonesian Law 27/2026, in force since 28 October 2026, for permanent staff and before tax. Contracts may give more. Detailed rules are still being written, so confirm with HR or the labour office.') };
  },
});

// ---------- Tambahan: kesehatan ----------
D.tensi = () => ({
  fields: [{ k: 's', type: 'num', label: _('Angka atas (sistolik)', 'Upper (systolic)'), unit: 'mmHg', v: 118, half: true }, { k: 'd', type: 'num', label: _('Angka bawah (diastolik)', 'Lower (diastolic)'), unit: 'mmHg', v: 76, half: true }],
  compute: ({ s, d }) => {
    if (!ready(s, d)) return null; need(s >= 50 && s <= 300 && d >= 30 && d <= 200 && s > d, 'Periksa angkanya. Angka atas harus lebih besar dari angka bawah.', 'Check the numbers. The upper one must be larger.');
    const K = [[180, 110, _('Hipertensi derajat 3', 'Grade 3 hypertension')], [160, 100, _('Hipertensi derajat 2', 'Grade 2 hypertension')], [140, 90, _('Hipertensi derajat 1', 'Grade 1 hypertension')], [130, 85, _('Normal tinggi', 'High normal')], [120, 80, 'Normal'], [0, 0, 'Optimal']], i = K.findIndex(([a, b]) => s >= a || d >= b), low = s < 90 || d < 60;
    return { bigLabel: _('Kategori', 'Category'), big: low && i === 5 ? _('Rendah', 'Low') : K[i][2], table: { head: [_('Kategori', 'Category'), _('Atas', 'Upper'), _('Bawah', 'Lower')], rows: [['Optimal', '< 120', '< 80'], ['Normal', '120–129', '80–84'], [K[3][2], '130–139', '85–89'], [K[2][2], '140–159', '90–99'], [K[1][2], '160–179', '100–109'], [K[0][2], '≥ 180', '≥ 110']] }, note: i === 0 ? _('Angka ini sangat tinggi. Ukur ulang setelah istirahat 5 menit. Jika tetap tinggi, atau ada nyeri dada, sesak, lemah separuh badan, atau pandangan kabur, segera ke IGD.', 'This is very high. Rest 5 minutes and measure again. If it stays high, or there is chest pain, breathlessness, weakness on one side or blurred vision, go to an emergency room now.') : _('Satu kali ukur belum cukup untuk memastikan. Ukur beberapa kali di hari berbeda dan bicarakan dengan dokter.', 'One reading is not a diagnosis. Measure on several days and talk to a doctor.') };
  },
});
const MET = [[3.5, 'Jalan santai', 'Walking'], [4.8, 'Jalan cepat', 'Brisk walking'], [8.3, 'Lari 8 km/jam', 'Running 8 km/h'], [9.8, 'Lari 10 km/jam', 'Running 10 km/h'], [6.8, 'Bersepeda sedang', 'Cycling, moderate'], [5.8, 'Berenang santai', 'Swimming, easy'], [5.5, 'Bulu tangkis', 'Badminton'], [7, 'Futsal atau sepak bola', 'Football'], [6.5, 'Basket', 'Basketball'], [5, 'Senam aerobik', 'Aerobics'], [3.5, 'Angkat beban', 'Weight training'], [2.5, 'Yoga', 'Yoga'], [11, 'Lompat tali', 'Skipping'], [4, 'Naik tangga', 'Climbing stairs'], [3.3, 'Bersih-bersih rumah', 'Housework']];
D.kaloribakar = () => ({
  fields: [{ k: 'a', type: 'select', label: _('Kegiatan', 'Activity'), opts: MET.map(([, i, e], n) => [n, _(i, e)]) }, { k: 'w', type: 'num', label: _('Berat badan', 'Weight'), unit: 'kg', v: 60, half: true }, { k: 't', type: 'num', label: _('Lama', 'Duration'), unit: _('menit', 'min'), v: 30, half: true }],
  compute: ({ a, w, t }) => { if (!ready(w, t)) return null; const c = (m) => m * w * t / 60; return { bigLabel: _('Kalori terbakar', 'Calories burned'), big: `${nf(c(MET[a][0]), 0)} kkal`, rows: [[_('Setara nasi putih', 'About as much white rice'), `${nf(c(MET[a][0]) / 1.3, 0)} gram`]], table: { head: [_('Kegiatan lain', 'Other activities'), 'kkal'], rows: MET.filter((_x, i) => i !== +a).sort((x, y) => y[0] - x[0]).map(([m, i, e]) => [_(i, e), nf(c(m), 0)]) }, note: _('Perkiraan rata-rata. Hasil tiap orang berbeda.', 'An average estimate. Results differ from person to person.') }; },
});
D.biayarokok = () => ({
  fields: [{ k: 'n', type: 'num', label: _('Rokok per hari', 'Cigarettes a day'), unit: _('batang', 'sticks'), v: 12, half: true }, { k: 'i', type: 'num', label: _('Isi per bungkus', 'Per pack'), unit: _('batang', 'sticks'), v: 16, half: true }, { k: 'h', type: 'money', label: _('Harga per bungkus', 'Price per pack'), v: 35000 }, { k: 'y', type: 'num', label: _('Sudah berapa lama', 'For how long'), unit: _('tahun', 'years'), v: 5 }],
  compute: ({ n, i, h: hr, y }) => { if (!ready(n, i, hr) || i <= 0) return null; const d = n / i * hr; return { bigLabel: _('Pengeluaran per tahun', 'Spent per year'), big: rp(d * 365), rows: [[_('Per hari', 'Per day'), rp(d)], [_('Per bulan', 'Per month'), rp(d * 365 / 12)], y > 0 && [_(`Selama ${nf(y)} tahun`, `Over ${nf(y)} years`), rp(d * 365 * y)], [_('Jika berhenti 10 tahun', 'Saved by quitting for 10 years'), rp(d * 3650)]], note: _('Ingin berhenti? Layanan konseling Kemenkes ada di 0800-177-6565.', 'Want to quit? Indonesia’s free quitline is 0800-177-6565.') }; },
});

export function mount(root, tool) { form(root, D[tool.id]); }
export const ids = Object.keys(D);
