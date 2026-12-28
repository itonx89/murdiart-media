// Catur sungguhan untuk pos ronda. Aturan lengkap: rokade, en passant, promosi, skak, skakmat, remis buntu.
// Papan 64 kotak, indeks 0 = a8 (kiri atas), 63 = h1. Huruf besar bidak putih, huruf kecil bidak hitam.
const LURUS = [[1, 0], [-1, 0], [0, 1], [0, -1]], SERONG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], KUDA = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], SEMUA = [...LURUS, ...SERONG];
const NILAI = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
export const awal = () => ({ b: ('rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR').split(''), p: true, c: 'KQkq', ep: -1 });
const putih = x => x !== '.' && x < 'a';
const milik = (x, p) => x !== '.' && (x < 'a') === p;

// apakah kotak i diserang oleh pihak p (true = putih)
export function serang(S, i, p) {
  const b = S.b, r = i >> 3, f = i & 7, pr = r + (p ? 1 : -1), P = p ? 'P' : 'p', Nk = p ? 'N' : 'n', K = p ? 'K' : 'k', B = p ? 'B' : 'b', R = p ? 'R' : 'r', Q = p ? 'Q' : 'q';
  if (pr >= 0 && pr < 8) { if (f > 0 && b[pr * 8 + f - 1] === P) return true; if (f < 7 && b[pr * 8 + f + 1] === P) return true; }
  for (const [dr, df] of KUDA) { const y = r + dr, x = f + df; if (y >= 0 && y < 8 && x >= 0 && x < 8 && b[y * 8 + x] === Nk) return true; }
  for (const [dr, df] of SEMUA) { const y = r + dr, x = f + df; if (y >= 0 && y < 8 && x >= 0 && x < 8 && b[y * 8 + x] === K) return true; }
  for (const [dr, df] of SERONG) { let y = r + dr, x = f + df; while (y >= 0 && y < 8 && x >= 0 && x < 8) { const q = b[y * 8 + x]; if (q !== '.') { if (q === B || q === Q) return true; break; } y += dr; x += df; } }
  for (const [dr, df] of LURUS) { let y = r + dr, x = f + df; while (y >= 0 && y < 8 && x >= 0 && x < 8) { const q = b[y * 8 + x]; if (q !== '.') { if (q === R || q === Q) return true; break; } y += dr; x += df; } }
  return false;
}
export const raja = (S, p) => S.b.indexOf(p ? 'K' : 'k');
export const skak = S => serang(S, raja(S, S.p), !S.p);

// langkah semu: belum diperiksa apakah raja sendiri jadi terbuka
export function semu(S) {
  const b = S.b, p = S.p, L = [];
  for (let i = 0; i < 64; i++) {
    const x = b[i]; if (!milik(x, p)) continue; const t = x.toLowerCase(), r = i >> 3, f = i & 7;
    if (t === 'p') {
      const d = p ? -1 : 1, y = r + d; if (y < 0 || y > 7) continue;
      if (b[y * 8 + f] === '.') { L.push({ a: i, k: y * 8 + f }); if (r === (p ? 6 : 1) && b[(y + d) * 8 + f] === '.') L.push({ a: i, k: (y + d) * 8 + f, t: 'dua' }); }
      for (const df of [-1, 1]) { const xx = f + df; if (xx < 0 || xx > 7) continue; const k = y * 8 + xx, q = b[k]; if (q !== '.' && !milik(q, p)) L.push({ a: i, k }); else if (k === S.ep) L.push({ a: i, k, t: 'ep' }); }
    } else if (t === 'n' || t === 'k') {
      for (const [dr, df] of t === 'n' ? KUDA : SEMUA) { const y = r + dr, xx = f + df; if (y < 0 || y > 7 || xx < 0 || xx > 7) continue; const k = y * 8 + xx; if (!milik(b[k], p)) L.push({ a: i, k }); }
      if (t === 'k') {
        const h = p ? 60 : 4, sK = p ? 'K' : 'k', sQ = p ? 'Q' : 'q', R = p ? 'R' : 'r';
        if (i === h && !serang(S, h, !p)) {
          if (S.c.includes(sK) && b[h + 1] === '.' && b[h + 2] === '.' && b[h + 3] === R && !serang(S, h + 1, !p) && !serang(S, h + 2, !p)) L.push({ a: h, k: h + 2, t: 'rk' });
          if (S.c.includes(sQ) && b[h - 1] === '.' && b[h - 2] === '.' && b[h - 3] === '.' && b[h - 4] === R && !serang(S, h - 1, !p) && !serang(S, h - 2, !p)) L.push({ a: h, k: h - 2, t: 'rq' });
        }
      }
    } else {
      for (const [dr, df] of t === 'b' ? SERONG : t === 'r' ? LURUS : SEMUA) { let y = r + dr, xx = f + df; while (y >= 0 && y < 8 && xx >= 0 && xx < 8) { const k = y * 8 + xx, q = b[k]; if (q === '.') L.push({ a: i, k }); else { if (!milik(q, p)) L.push({ a: i, k }); break; } y += dr; xx += df; } }
    }
  }
  return L;
}
const HAPUS = { 60: 'KQ', 4: 'kq', 63: 'K', 56: 'Q', 7: 'k', 0: 'q' };
export function jalan(S, m) {
  const b = S.b.slice(), x = b[m.a]; b[m.k] = x; b[m.a] = '.';
  if (m.t === 'ep') b[m.k + (S.p ? 8 : -8)] = '.';
  if (m.t === 'rk') { b[m.k - 1] = b[m.k + 1]; b[m.k + 1] = '.'; }
  if (m.t === 'rq') { b[m.k + 1] = b[m.k - 2]; b[m.k - 2] = '.'; }
  if (x === 'P' && m.k < 8) b[m.k] = 'Q'; if (x === 'p' && m.k >= 56) b[m.k] = 'q';
  let c = S.c; for (const q of [m.a, m.k]) if (HAPUS[q]) for (const h of HAPUS[q]) c = c.replace(h, '');
  return { b, p: !S.p, c, ep: m.t === 'dua' ? (m.a + m.k) / 2 : -1 };
}
export const sah = S => semu(S).filter(m => { const T = jalan(S, m); return !serang(T, raja(T, S.p), !S.p); });
export function perft(S, d) { if (!d) return 1; let n = 0; for (const m of sah(S)) n += perft(jalan(S, m), d - 1); return n; }

// nilai papan dari sisi yang sedang jalan
function nilai(S) {
  let v = 0; const b = S.b;
  for (let i = 0; i < 64; i++) {
    const x = b[i]; if (x === '.') continue; const t = x.toLowerCase(), w = x < 'a', r = i >> 3, f = i & 7, tengah = 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(f - 3.5));
    let n = NILAI[t]; if (t === 'n' || t === 'b') n += tengah * 9; else if (t === 'p') n += tengah * 5 + (w ? 6 - r : r - 1) * 6; else if (t === 'q') n += tengah * 2;
    v += w ? n : -n;
  }
  return S.p ? v : -v;
}
function cari(S, d, a, bt, ply) {
  if (!d) return nilai(S);
  const L = semu(S); L.sort((x, y) => (S.b[y.k] !== '.') - (S.b[x.k] !== '.')); let ada = 0;
  for (const m of L) {
    const T = jalan(S, m); if (serang(T, raja(T, S.p), !S.p)) continue; ada = 1;
    const v = -cari(T, d - 1, -bt, -a, ply + 1); if (v > a) { a = v; if (a >= bt) break; }
  }
  if (!ada) return skak(S) ? -99000 + ply : 0;
  return a;
}
// langkah lawan. dalam = 2 untuk main santai, 3 untuk yang jago. acak = seberapa sering ia salah pilih
export function pilih(S, dalam = 2, acak = 0) {
  const L = sah(S); if (!L.length) return null; let terbaik = null, top = -1e9;
  for (const m of L) { const v = -cari(jalan(S, m), dalam - 1, -1e9, 1e9, 1) + (Math.random() - .5) * acak; if (v > top) { top = v; terbaik = m; } }
  return terbaik;
}
const cukup = S => { const s = S.b.filter(x => x !== '.' && x.toLowerCase() !== 'k'); return s.length > 1 || s.some(x => !'nbNB'.includes(x)); };

const GLIF = { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' }, NAMA = { k: 'raja', q: 'menteri', r: 'benteng', b: 'gajah', n: 'kuda', p: 'pion' };
const GAYA = `.ctB{display:grid;grid-template-columns:repeat(8,1fr);width:min(100%,336px);aspect-ratio:1;margin:0 auto;border:3px solid #5b3a1c;border-radius:6px;overflow:hidden;touch-action:manipulation}
.ctB button{border-radius:0;padding:0;margin:0;min-height:0;font-size:clamp(22px,8.2vw,31px);line-height:1;display:flex;align-items:center;justify-content:center;position:relative;font-family:'Noto Sans Symbols2','Segoe UI Symbol','DejaVu Sans',serif}
.ctB .t{background:#ecd6ac}.ctB .g{background:#b07a45}.ctB .pl{background:#f3d34a}.ctB .lw{background:#e2a23a}.ctB .sk{background:#e2574a}
.ctB .w{color:#fff;text-shadow:0 0 1px #000,0 1px 1px #000,1px 0 1px #000,-1px 0 1px #000,0 -1px 1px #000}.ctB .h{color:#15110d}
.ctB .bs::after{content:'';position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(20,90,40,.55)}.ctB .mk::after{content:'';position:absolute;inset:6%;border-radius:50%;border:3px solid rgba(20,90,40,.7)}
.ctI{font-size:14px;line-height:1.3;margin:0;min-height:36px}`;

export class Catur {
  constructor(c) { Object.assign(this, c); }
  gaya() { if (!document.getElementById('ctGaya')) { const s = document.createElement('style'); s.id = 'ctGaya'; s.textContent = GAYA; document.head.appendChild(s); } }
  buka1(selesai) {
    this.selesai = selesai; this.gaya();
    this.buka(`<h2 class="tebal">Catur di pos ronda</h2><p>Papan catur dibuka di bale-bale. Kamu pegang putih dan jalan duluan. Tidak ada taruhan, yang kalah cukup menyeduh kopi.</p><button class="tombol dua" data-l="0">Lawan Pak Slamet, main santai</button><button class="tombol dua" data-l="1">Lawan Pak Jali, jago pos ronda</button><button class="tombol dua" id="ctK">Tidak jadi</button>`);
    this.kartu.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { this.suara.klik(); this.mulai(+b.dataset.l); }); document.getElementById('ctK').onclick = () => this.pamit('');
  }
  mulai(l) { this.lawan = l ? { n: 'Pak Jali', d: 3, a: 8 } : { n: 'Pak Slamet', d: 2, a: 70 }; this.S = awal(); this.pl = -1; this.akhir = ''; this.lalu = null; this.n = 0; this.tunggu = 0; this.L = sah(this.S); this.gambar(`Giliranmu. Ketuk bidak putih, lalu ketuk kotak tujuannya.`); }
  gambar(info) {
    if (info !== undefined) this.info = info; const { S } = this, sk = !this.akhir && skak(S) ? raja(S, S.p) : -1, T = this.pl >= 0 ? this.L.filter(m => m.a === this.pl) : [];
    const kotak = S.b.map((x, i) => { const t = T.find(m => m.k === i), c = [((i >> 3) + (i & 7)) % 2 ? 'g' : 't', x === '.' ? '' : putih(x) ? 'w' : 'h', i === this.pl ? 'pl' : '', this.lalu && (i === this.lalu.a || i === this.lalu.k) ? 'lw' : '', i === sk ? 'sk' : '', t ? x === '.' && t.t !== 'ep' ? 'bs' : 'mk' : ''].filter(Boolean).join(' '); return `<button class="${c}" data-i="${i}" aria-label="${x === '.' ? 'kosong' : NAMA[x.toLowerCase()] + (putih(x) ? ' putih' : ' hitam')}">${x === '.' ? '' : GLIF[x.toLowerCase()] + '\uFE0E'}</button>`; }).join('');
    this.buka(`<h2 class="tebal">Kamu lawan ${this.lawan.n}</h2><p class="ctI">${this.info}</p><div class="ctB">${kotak}</div>${this.akhir ? '<button class="tombol" id="ctL">Main lagi</button><button class="tombol dua" id="ctK">Pamit</button>' : `<button class="tombol dua" id="ctK">${this.n > 1 ? 'Menyerah' : 'Tidak jadi main'}</button>`}`); this.bebas && this.bebas();
    this.kartu.querySelectorAll('.ctB [data-i]').forEach(b => b.onclick = () => this.ketuk(+b.dataset.i)); const k = document.getElementById('ctK'); if (k) k.onclick = () => this.pamit(this.akhir || this.n < 2 ? '' : `Kamu menyerah. ${this.lawan.n} tertawa kecil. "Lain kali coba lagi, Mas."`); const l = document.getElementById('ctL'); if (l) l.onclick = () => this.mulai(this.lawan.d === 3 ? 1 : 0);
  }
  ketuk(i) {
    if (this.akhir || this.tunggu || !this.S.p) return; const m = this.pl >= 0 && this.L.find(q => q.a === this.pl && q.k === i);
    if (m) { this.suara.klik(); this.langkah(m); if (!this.akhir) { this.tunggu = 1; this.gambar(`${this.lawan.n} sedang berpikir.`); setTimeout(() => this.balas(), 420); } return; }
    if (milik(this.S.b[i], true)) { this.pl = i === this.pl ? -1 : i; this.suara.klik(); return this.gambar(this.L.some(q => q.a === i) || this.pl < 0 ? undefined : 'Bidak itu tidak punya langkah. Pilih bidak lain.'); }
    if (this.pl >= 0) { this.pl = -1; this.gambar(); }
  }
  // jalankan satu langkah untuk pihak yang sedang giliran, lalu periksa akhir permainan
  langkah(m) {
    const p = this.S.p, x = this.S.b[m.a], makan = this.S.b[m.k] !== '.' || m.t === 'ep', promo = x.toLowerCase() === 'p' && (m.k < 8 || m.k >= 56);
    this.S = jalan(this.S, m); this.lalu = m; this.pl = -1; this.n++; this.N.menit += .5; this.L = sah(this.S);
    const siapa = p ? 'Kamu' : this.lawan.n, apa = m.t === 'rk' || m.t === 'rq' ? 'rokade' : `${promo ? 'pion naik jadi menteri' : 'jalankan ' + NAMA[x.toLowerCase()]}${makan ? ', makan bidak' : ''}`; let t = `${siapa} ${apa}. `;
    if (!this.L.length) { if (skak(this.S)) { this.akhir = p ? 'menang' : 'kalah'; t += p ? `Skakmat! ${this.lawan.n} geleng-geleng. "Wah, kalah saya."` : `Skakmat. "Sabar, Mas, namanya juga latihan," kata ${this.lawan.n}.`; } else { this.akhir = 'remis'; t += 'Tidak ada langkah yang bisa dijalankan dan raja tidak sedang diskak. Remis.'; } }
    else if (!cukup(this.S)) { this.akhir = 'remis'; t += 'Bidak yang tersisa tidak cukup untuk skakmat. Remis.'; }
    else if (this.n >= 300) { this.akhir = 'remis'; t += 'Permainan sudah terlalu panjang, disepakati remis.'; }
    else t += skak(this.S) ? (p ? 'Skak!' : 'Rajamu diskak!') : p ? '' : 'Giliranmu.';
    if (this.akhir) { this.tunggu = 0; if (this.selesai) this.selesai(this.akhir); }
    this.gambar(t);
  }
  balas() { if (this.akhir || this.S.p) { this.tunggu = 0; return; } const m = pilih(this.S, this.lawan.d, this.lawan.a); this.tunggu = 0; if (m) this.langkah(m); }
  pamit(t) { this.akhir = this.akhir || 'pamit'; this.tutup(); if (t) this.kabar(t, 3200); }
}
