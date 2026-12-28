// Mahyong versi dasar. 136 ubin, empat pemain, 13 ubin di tangan.
// Menang (Hu) dengan empat set dan satu pasang. Set boleh tiga ubin kembar (Pung) atau tiga ubin berurutan satu jenis (Chi).
// Belum ada Kong, bunga, dan hitungan poin. Jenis ubin: 0-8 bambu, 9-17 wan, 18-26 bulat, 27-30 angin, 31-33 naga.
const acakL = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const hitung = t => { const c = new Array(34).fill(0); for (const k of t) c[k]++; return c; };
export function baru() { const W = []; for (let k = 0; k < 34; k++) for (let i = 0; i < 4; i++) W.push(k); acakL(W); const T = [0, 1, 2, 3].map(() => W.splice(0, 13).sort((a, b) => a - b)); return { tembok: W, T, buka: [[], [], [], []], buang: [], gil: 0 }; }
function set(c, k) { while (k < 34 && !c[k]) k++; if (k >= 34) return true; if (c[k] >= 3) { c[k] -= 3; const ok = set(c, k); c[k] += 3; if (ok) return true; } if (k < 27 && k % 9 <= 6 && c[k + 1] && c[k + 2]) { c[k]--; c[k + 1]--; c[k + 2]--; const ok = set(c, k); c[k]++; c[k + 1]++; c[k + 2]++; if (ok) return true; } return false; }
// tangan tertutup menang kalau bisa dipecah jadi satu pasang dan sisanya set
export function menang(t) { if (t.length % 3 !== 2) return false; const c = hitung(t); for (let k = 0; k < 34; k++) if (c[k] >= 2) { c[k] -= 2; const ok = set(c, 0); c[k] += 2; if (ok) return true; } return false; }
// seberapa jadi sebuah tangan: set 10, pasang 4, dua ubin berdekatan 3, berselang satu 2
export function skor(c) {
  let top = 0;
  const f = (k, s) => {
    while (k < 34 && !c[k]) k++; if (k >= 34) { if (s > top) top = s; return; }
    if (c[k] >= 3) { c[k] -= 3; f(k, s + 10); c[k] += 3; }
    const urut = k < 27, n = k % 9;
    if (urut && n <= 6 && c[k + 1] && c[k + 2]) { c[k]--; c[k + 1]--; c[k + 2]--; f(k, s + 10); c[k]++; c[k + 1]++; c[k + 2]++; }
    if (c[k] >= 2) { c[k] -= 2; f(k, s + 4); c[k] += 2; }
    if (urut && n <= 7 && c[k + 1]) { c[k]--; c[k + 1]--; f(k, s + 3); c[k]++; c[k + 1]++; }
    if (urut && n <= 6 && c[k + 2]) { c[k]--; c[k + 2]--; f(k, s + 2); c[k]++; c[k + 2]++; }
    const m = c[k]; c[k] = 0; f(k + 1, s); c[k] = m;
  };
  f(0, 0); return top;
}
// ubin yang paling tidak berguna untuk dibuang
export function buangNpc(t, acak = 5) { const c = hitung(t); let pil = t[0], top = -1; for (let k = 0; k < 34; k++) if (c[k]) { c[k]--; const v = skor(c) + (k >= 27 ? .5 : k % 9 === 0 || k % 9 === 8 ? .25 : 0) + Math.random() * acak; c[k]++; if (v > top) { top = v; pil = k; } } return pil; }
export function chiOps(t, k) { if (k >= 27) return []; const n = k % 9, c = hitung(t), O = []; if (n >= 2 && c[k - 2] && c[k - 1]) O.push([k - 2, k - 1]); if (n >= 1 && n <= 7 && c[k - 1] && c[k + 1]) O.push([k - 1, k + 1]); if (n <= 6 && c[k + 1] && c[k + 2]) O.push([k + 1, k + 2]); return O; }
const cabut = (t, k) => { const i = t.indexOf(k); if (i >= 0) t.splice(i, 1); };
// lawan mau mengambil buangan kalau tangannya jadi lebih baik
export function mauNpc(t, k, boleh_chi) {
  const c = hitung(t), v0 = skor(c);
  if (c[k] >= 2) { c[k] -= 2; const v = skor(c) + 10; c[k] += 2; if (v > v0 + 2) return { t: 'pung', pakai: [k, k] }; }
  if (boleh_chi) for (const p of chiOps(t, k)) { c[p[0]]--; c[p[1]]--; const v = skor(c) + 10; c[p[0]]++; c[p[1]]++; if (v > v0 + 3) return { t: 'chi', pakai: p }; }
  return null;
}

const JN = ['bambu', 'wan', 'bulat'], ANGIN = ['timur', 'selatan', 'barat', 'utara'], NAGA = ['merah', 'hijau', 'putih'];
export const namaU = k => k < 27 ? `${k % 9 + 1} ${JN[Math.floor(k / 9)]}` : k < 31 ? `angin ${ANGIN[k - 27]}` : `naga ${NAGA[k - 31]}`;
const ubin = (k, kls = '') => { const j = k < 27 ? Math.floor(k / 9) : k < 31 ? 3 : 4 + (k - 31), b = k < 27 ? k % 9 + 1 : k < 31 ? 'TSBU'[k - 27] : 'MHP'[k - 31], kc = k < 27 ? JN[j] : k < 31 ? 'angin' : 'naga'; return `<span class="mjU j${j} ${kls}"><b>${b}</b><i>${kc}</i></span>`; };
const GAYA = `.mjU{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:32px;height:42px;background:#fdfaf1;border:1.5px solid #2a2118;border-bottom-width:4px;border-radius:6px;line-height:1;box-sizing:border-box;vertical-align:middle}
.mjU b{font-size:19px;font-weight:800}.mjU i{font-style:normal;font-size:8.5px;font-weight:700;margin-top:2px}
.mjU.j0{color:#18733a}.mjU.j1{color:#b3261e}.mjU.j2{color:#1f4f9a}.mjU.j3{color:#3a3128}.mjU.j4{color:#c0271c}.mjU.j5{color:#18733a}.mjU.j6{color:#6d6457}
.mjU.kc{width:22px;height:30px;border-bottom-width:2.5px;border-radius:4px}.mjU.kc b{font-size:13px}.mjU.kc i{font-size:6px;margin-top:1px}
.mjT{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;justify-items:center}.mjT button{padding:0;background:none;min-height:0;border-radius:6px}.mjT button .mjU{width:100%;max-width:40px;height:46px}
.mjT button.pl{transform:translateY(-7px)}.mjT button.pl .mjU{background:#ffe9a6}.mjT button.br .mjU{border-color:#d0321f}.mjT button:disabled{opacity:.6}
.mjB{background:#1f6b45;border-radius:12px;padding:7px;display:flex;flex-wrap:wrap;gap:3px;justify-content:center;align-items:center;min-height:46px;max-height:110px;overflow:auto}.mjB em{color:#e9f5ea;font-style:normal;font-size:13px}.mjB .tk{outline:3px solid #f3d34a}
.mjL{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:12px;text-align:center}.mjL span{background:#efe2c8;border-radius:10px;padding:5px 3px;line-height:1.3}.mjL span.gl{background:#ffe9a6;font-weight:800}
.mjI{font-size:14px;line-height:1.3;margin:0;min-height:36px}.mjS{font-size:12.5px;margin:0;text-align:center;line-height:1.5}`;
const NAMA = ['Kamu', 'Pak Slamet', 'Bang Jali', 'Pak RT'];

export class Mahyong {
  constructor(c) { Object.assign(this, c); }
  gaya() { if (!document.getElementById('mjGaya')) { const s = document.createElement('style'); s.id = 'mjGaya'; s.textContent = GAYA; document.head.appendChild(s); } }
  buka1(selesai) {
    this.selesai = selesai; this.gaya();
    this.buka(`<h2 class="tebal">Mahyong</h2><p>Empat orang, tiap orang pegang 13 ubin. Tiap giliran kamu ambil satu ubin, lalu buang satu. Kamu menang, disebut <b>Hu</b>, kalau tanganmu jadi empat set dan satu pasang.</p><p><b>Pung</b> tiga ubin kembar, boleh ambil buangan siapa saja. <b>Chi</b> tiga ubin berurutan satu jenis, hanya dari buangan pemain sebelum kamu. Ini versi dasar, belum ada Kong dan hitungan poin. Tidak ada taruhan.</p><p class="mjS">Ubin angka ada tiga jenis, yaitu bambu, wan, dan bulat, dari 1 sampai 9. Ada juga ubin angin T S B U dan naga M H P.</p><button class="tombol" id="mjM">Ikut main</button><button class="tombol dua" id="mjK">Tidak jadi</button>`);
    document.getElementById('mjM').onclick = () => { this.suara.klik(); this.mulai(); }; document.getElementById('mjK').onclick = () => this.pamit();
  }
  mulai() { this.G = baru(); this.akhir = ''; this.pl = -1; this.fase = ''; this.ops = null; this.log = 'Ubin dibagi. Kamu jalan duluan.'; this.giliran(0, true); }
  giliran(i, ambil) {
    const G = this.G; if (this.akhir) return; G.gil = i; G.ambil = -1;
    if (ambil) { if (!G.tembok.length) return this.tamat('seri'); G.ambil = G.tembok.pop(); G.T[i].push(G.ambil); }
    if (i === 0) { this.fase = 'buang'; this.bisaHu = ambil && menang(G.T[0]); this.pl = -1; return this.gambar(); }
    this.fase = ''; this.gambar(); this.tm = setTimeout(() => { if (this.G !== G || this.akhir) return; if (ambil && menang(G.T[i])) return this.tamat('hu', i, -1); this.buang(i, buangNpc(G.T[i])); }, 560);
  }
  buang(i, k) { const G = this.G; cabut(G.T[i], k); G.T[i].sort((a, b) => a - b); G.buang.push([k, i]); this.N.menit += .3; this.log = `${NAMA[i]} membuang ${namaU(k)}.`; this.klaim(i, k); }
  klaim(i, k) {
    const G = this.G;
    if (i !== 0) { const hu = menang([...G.T[0], k]), pung = hitung(G.T[0])[k] >= 2, chi = i === 3 ? chiOps(G.T[0], k) : []; if (hu || pung || chi.length) { this.fase = 'klaim'; this.ops = { i, k, hu, pung, chi }; return this.gambar(); } }
    this.klaimNpc(i, k, null);
  }
  // urutan hak: Hu dulu, lalu Pung, lalu Chi
  klaimNpc(i, k, kamu) {
    const G = this.G; this.ops = null; this.fase = '';
    for (let d = 1; d < 4; d++) { const j = (i + d) % 4; if (j && menang([...G.T[j], k])) { G.T[j].push(k); G.buang.pop(); return this.tamat('hu', j, i); } }
    if (kamu) return this.ambilBuang(0, kamu, i, k);
    for (let d = 1; d < 4; d++) { const j = (i + d) % 4; if (!j) continue; const m = mauNpc(G.T[j], k, false); if (m) return this.ambilBuang(j, m, i, k); }
    const j = (i + 1) % 4; if (j) { const m = mauNpc(G.T[j], k, true); if (m && m.t === 'chi') return this.ambilBuang(j, m, i, k); }
    this.giliran(j, true);
  }
  ambilBuang(j, m, i, k) { const G = this.G; G.buang.pop(); for (const q of m.pakai) cabut(G.T[j], q); G.buka[j].push([...m.pakai, k].sort((a, b) => a - b)); this.log = `${NAMA[j]} ${m.t === 'pung' ? 'Pung' : 'Chi'} ${namaU(k)} dari buangan ${i ? NAMA[i] : 'kamu'}.`; this.giliran(j, false); }
  tamat(jenis, j, dari) {
    this.fase = ''; this.ops = null; this.akhir = jenis === 'seri' ? 'seri' : j ? 'kalah' : 'menang';
    this.log = jenis === 'seri' ? 'Ubin di tembok habis dan belum ada yang Hu. Putaran ini seri.' : j ? `${NAMA[j]} Hu${dari < 0 ? ' dari ubin yang ia ambil sendiri' : ` dari buangan ${dari ? NAMA[dari] : 'kamu'}`}.` : `Hu! Tanganmu jadi${dari < 0 ? ' dari ubin yang kamu ambil sendiri' : ` berkat buangan ${NAMA[dari]}`}.`;
    this.pemenang = jenis === 'seri' ? -1 : j; if (this.selesai) this.selesai(this.akhir); this.gambar();
  }
  gambar() {
    const G = this.G, o = this.ops, giliranKu = this.fase === 'buang' && !this.akhir, setH = M => M.map(s => `<span style="white-space:nowrap">${s.map(k => ubin(k, 'kc')).join('')}</span>`).join(' ');
    const lawan = [1, 2, 3].map(i => `<span class="${G.gil === i && !this.akhir ? 'gl' : ''}">${NAMA[i]}<br>${G.T[i].length} ubin${G.buka[i].length ? `<br>${setH(G.buka[i])}` : ''}</span>`).join('');
    const bg = G.buang.slice(-21), buangH = bg.length ? bg.map(([k], n) => ubin(k, 'kc' + (n === bg.length - 1 && !this.akhir ? ' tk' : ''))).join('') : '<em>Belum ada buangan</em>';
    let br = giliranKu ? G.T[0].lastIndexOf(G.ambil) : -1; const urutT = G.T[0].map((k, n) => [k, n]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const tangan = urutT.map(([k, n]) => `<button data-n="${n}" class="${n === this.pl ? 'pl' : ''}${n === br ? ' br' : ''}" ${giliranKu ? '' : 'disabled'} aria-label="${namaU(k)}">${ubin(k)}</button>`).join('');
    const info = this.akhir ? this.log : this.fase === 'klaim' ? `${this.log} Kamu bisa mengambil ubin itu.` : giliranKu ? `${G.ambil >= 0 ? `Kamu mengambil ${namaU(G.ambil)}. ` : `${this.log} `}${this.bisaHu ? 'Tanganmu sudah jadi!' : this.pl >= 0 ? 'Ketuk sekali lagi untuk membuangnya.' : 'Ketuk ubin yang mau dibuang.'}` : `${this.log} Giliran ${NAMA[G.gil]}.`;
    const tombol = this.akhir ? '<button class="tombol" id="mjLg">Main lagi</button>' : this.fase === 'klaim' ? `${o.hu ? '<button class="tombol" data-a="hu">Hu, menang</button>' : ''}${o.pung ? `<button class="tombol dua" data-a="pung">Pung ${namaU(o.k)}</button>` : ''}${o.chi.map((p, n) => `<button class="tombol dua" data-a="chi" data-c="${n}">Chi ${[...p, o.k].sort((a, b) => a - b).map(q => q % 9 + 1).join(' ')} ${JN[Math.floor(o.k / 9)]}</button>`).join('')}<button class="tombol dua" data-a="lewat">Lewati</button>` : giliranKu && this.bisaHu ? '<button class="tombol" data-a="huS">Hu, menang</button>' : '';
    const buka = this.akhir && this.pemenang > 0 ? `<p class="mjS">Tangan ${NAMA[this.pemenang]}<br>${G.T[this.pemenang].slice().sort((a, b) => a - b).map(k => ubin(k, 'kc')).join('')} ${setH(G.buka[this.pemenang])}</p>` : '';
    this.buka(`<h2 class="tebal">Mahyong</h2><p class="mjI">${info}</p><div class="mjL">${lawan}</div><div class="mjB">${buangH}</div><p class="mjS">Sisa tembok ${G.tembok.length} ubin${G.buka[0].length ? `. Set kamu ${setH(G.buka[0])}` : ''}</p>${buka}<div class="mjT">${tangan}</div>${tombol}<button class="tombol dua" id="mjK">${this.akhir ? 'Pamit' : 'Berhenti main'}</button>`); this.bebas && this.bebas();
    this.kartu.querySelectorAll('.mjT [data-n]').forEach(b => b.onclick = () => this.ketuk(+b.dataset.n)); this.kartu.querySelectorAll('[data-a]').forEach(b => b.onclick = () => this.aksi(b.dataset.a, +b.dataset.c || 0));
    document.getElementById('mjK').onclick = () => this.pamit(); const l = document.getElementById('mjLg'); if (l) l.onclick = () => { this.suara.klik(); this.mulai(); };
  }
  ketuk(n) { if (this.fase !== 'buang' || this.akhir) return; this.suara.klik(); if (this.pl !== n) { this.pl = n; return this.gambar(); } const k = this.G.T[0][n]; this.pl = -1; this.fase = ''; this.buang(0, k); }
  aksi(a, c) {
    const G = this.G, o = this.ops; this.suara.klik();
    if (a === 'huS') return this.tamat('hu', 0, -1); if (!o) return;
    if (a === 'hu') { G.T[0].push(o.k); G.buang.pop(); return this.tamat('hu', 0, o.i); }
    this.klaimNpc(o.i, o.k, a === 'pung' ? { t: 'pung', pakai: [o.k, o.k] } : a === 'chi' ? { t: 'chi', pakai: o.chi[c] } : null);
  }
  pamit() { clearTimeout(this.tm); this.akhir = this.akhir || 'pamit'; this.tutup(); }
}
