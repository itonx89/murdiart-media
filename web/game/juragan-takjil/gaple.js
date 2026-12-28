// Gaple, domino khas Indonesia. Empat pemain, 28 kartu, masing-masing 7.
// Aturan mengikuti uraian pagat.com: pemegang balak kosong membuka putaran pertama,
// yang tidak bisa jalan wajib menutup satu kartu, kartu tertutup ikut dihitung, jumlah mata paling kecil yang menang.
const acakL = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const mata = k => k[0] + k[1];
export function bagi() { const K = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) K.push([a, b]); acakL(K); const T = [0, 1, 2, 3].map(i => K.slice(i * 7, i * 7 + 7)); return { T, mati: [[], [], [], []], meja: [], ki: -1, ka: -1, gil: T.findIndex(t => t.some(k => !k[0] && !k[1])), buka: 1, selesai: 0 }; }
// kartu yang boleh dijalankan pemain i. Tiap pilihan: [indeks kartu, sisi] dengan sisi 'ki' atau 'ka'
export function boleh(G, i) {
  const t = G.T[i], L = []; if (!G.meja.length) { t.forEach((k, n) => { if (!G.buka || (G.buka === 1 ? !k[0] && !k[1] : k[0] === k[1])) L.push([n, 'ka']); }); return L; }
  t.forEach((k, n) => { if (k[0] === G.ki || k[1] === G.ki) L.push([n, 'ki']); if (G.ka !== G.ki && (k[0] === G.ka || k[1] === G.ka)) L.push([n, 'ka']); }); return L;
}
export function taruh(G, i, n, sisi) {
  const k = G.T[i].splice(n, 1)[0]; G.buka = 0;
  if (!G.meja.length) { G.meja.push(k); G.ki = k[0]; G.ka = k[1]; }
  else if (sisi === 'ki') { const d = k[1] === G.ki ? k : [k[1], k[0]]; G.meja.unshift(d); G.ki = d[0]; }
  else { const d = k[0] === G.ka ? k : [k[1], k[0]]; G.meja.push(d); G.ka = d[1]; }
  return k;
}
export const tutupK = (G, i, n) => { const k = G.T[i].splice(n, 1)[0]; G.mati[i].push(k); return k; };
export const habis = G => G.T.some(t => !t.length);
export const maju = G => { G.gil = (G.gil + 1) % 4; };
export const nilaiG = (G, i) => [...G.T[i], ...G.mati[i]].reduce((s, k) => s + mata(k), 0);
// urutan pemenang: jumlah mata paling kecil, lalu kartu tunggal paling kecil, lalu ujung paling kecil
export function urut(G) {
  const kecil = i => { const A = [...G.T[i], ...G.mati[i]]; if (!A.length) return [-1, -1]; const k = A.slice().sort((a, b) => mata(a) - mata(b) || Math.min(...a) - Math.min(...b))[0]; return [mata(k), Math.min(...k)]; };
  return [0, 1, 2, 3].map(i => [i, nilaiG(G, i), ...kecil(i)]).sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3]);
}
// lawan: buang kartu bermata besar dulu, balak didahulukan. Kalau buntu, tutup kartu yang paling kecil
export function npc(G, i) {
  const L = boleh(G, i), t = G.T[i];
  if (L.length) { const [n, s] = L.slice().sort((a, b) => (mata(t[b[0]]) + (t[b[0]][0] === t[b[0]][1] ? 4 : 0)) - (mata(t[a[0]]) + (t[a[0]][0] === t[a[0]][1] ? 4 : 0)))[0]; return { k: taruh(G, i, n, s), s }; }
  let n = 0; t.forEach((k, j) => { if (mata(k) < mata(t[n])) n = j; }); return { k: tutupK(G, i, n), tutup: 1 };
}

const TITIK = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const sisiH = n => `<b>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<i${TITIK[n].includes(i) ? ' class="o"' : ''}></i>`).join('')}</b>`;
const kartuH = (k, kls = '') => `<span class="gpK ${kls}">${sisiH(k[0])}${sisiH(k[1])}</span>`;
const GAYA = `.gpK{display:inline-flex;flex-direction:column;background:#fbf6ea;border:1.5px solid #2a2118;border-radius:5px;vertical-align:middle}
.gpK b{display:grid;grid-template-columns:repeat(3,1fr);width:22px;height:22px;padding:2px;box-sizing:border-box}.gpK b+b{border-top:1.5px solid #2a2118}
.gpK i{display:block}.gpK i.o{background:#1d1712;border-radius:50%;margin:1px}
.gpK.rb{flex-direction:row}.gpK.rb b+b{border-top:0;border-left:1.5px solid #2a2118}
.gpK.kc b{width:15px;height:15px;padding:1px}.gpK.kc i.o{margin:.5px}
.gpM{background:#1f6b45;border-radius:12px;padding:8px;display:flex;flex-wrap:wrap;gap:3px;align-items:center;justify-content:center;min-height:54px;max-height:132px;overflow:auto}
.gpM em{color:#e9f5ea;font-style:normal;font-size:13px}
.gpT{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.gpT button{padding:3px;border-radius:8px;background:#efe2c8;min-height:0;border:2px solid transparent}
.gpT button:disabled{opacity:.42}.gpT button.pl{border-color:#d0321f;background:#ffe9a6}
.gpL{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:12.5px;text-align:center}.gpL span{background:#efe2c8;border-radius:10px;padding:5px 3px;line-height:1.25}.gpL span.gl{background:#ffe9a6;font-weight:800}
.gpI{font-size:14px;line-height:1.3;margin:0;min-height:36px}`;
const NAMA = ['Kamu', 'Pak Slamet', 'Bang Jali', 'Pak RT'];

export class Gaple {
  constructor(c) { Object.assign(this, c); this.menang = -1; }
  gaya() { if (!document.getElementById('gpGaya')) { const s = document.createElement('style'); s.id = 'gpGaya'; s.textContent = GAYA; document.head.appendChild(s); } }
  buka1(selesai) {
    this.selesai = selesai; this.gaya();
    this.buka(`<h2 class="tebal">Gaple di pos ronda</h2><p>Empat orang, tiap orang pegang 7 kartu. Sambung kartu yang matanya sama dengan ujung meja. Kalau tidak bisa jalan, kamu wajib menutup satu kartu. Kartu tertutup dan kartu sisa dihitung matanya, yang paling kecil menang. Tidak ada taruhan.</p><button class="tombol" id="gpM">Ikut main</button><button class="tombol dua" id="gpK">Tidak jadi</button>`);
    document.getElementById('gpM').onclick = () => { this.suara.klik(); this.mulai(); }; document.getElementById('gpK').onclick = () => this.pamit();
  }
  mulai() {
    const G = this.G = bagi(); this.pl = -1; this.akhir = '';
    // putaran sesudah yang pertama dibuka pemenang sebelumnya dengan balak. Kalau ia tidak pegang balak, hak buka pindah ke pemain berikutnya yang pegang
    if (this.menang >= 0) { G.buka = 2; let g = this.menang; for (let i = 0; i < 4; i++) { const q = (this.menang + i) % 4; if (G.T[q].some(k => k[0] === k[1])) { g = q; break; } } G.gil = g; }
    this.log = [G.buka === 1 ? `${NAMA[G.gil]} pegang balak kosong, jadi ${G.gil ? 'ia' : 'kamu'} yang membuka.` : `${NAMA[G.gil]} membuka dengan balak.`]; this.jalanLain();
  }
  pilihan() { return boleh(this.G, 0); }
  // lawan jalan satu per satu sampai giliran kembali ke kamu
  jalanLain() {
    const G = this.G; if (this.cekAkhir()) return; if (G.gil === 0) return this.gambar();
    this.gambar(); this.tm = setTimeout(() => {
      if (this.G !== G || this.akhir) return; const i = G.gil, r = npc(G, i);
      this.N.menit += .4; this.log.push(r.tutup ? `${NAMA[i]} tidak bisa jalan, menutup satu kartu.` : `${NAMA[i]} menaruh ${r.k[0]} dan ${r.k[1]}.`); maju(G); this.jalanLain();
    }, 620);
  }
  cekAkhir() {
    const G = this.G; if (!habis(G)) return false; const U = urut(G), m = U[0][0]; this.menang = m; this.akhir = m ? 'kalah' : 'menang';
    this.hasil = U.map(([i, n]) => `${NAMA[i]} ${n} mata`).join(', '); this.log.push(m ? `${NAMA[m]} menang putaran ini.` : 'Kamu menang putaran ini!'); if (this.selesai) this.selesai(this.akhir); this.gambar(); return true;
  }
  gambar() {
    const G = this.G, L = G.gil === 0 && !this.akhir ? this.pilihan() : [], buntu = G.gil === 0 && !this.akhir && !L.length, bisa = new Set(L.map(q => q[0])), ps = this.pl >= 0 ? L.filter(q => q[0] === this.pl) : [];
    const meja = G.meja.length ? G.meja.map(k => kartuH(k, 'kc' + (k[0] === k[1] ? '' : ' rb'))).join('') : '<em>Meja masih kosong</em>';
    const lawan = [1, 2, 3].map(i => `<span class="${G.gil === i && !this.akhir ? 'gl' : ''}">${NAMA[i]}<br>${this.akhir ? G.T[i].map(k => k.join('-')).join(' ') || 'habis' : G.T[i].length + ' kartu'}${G.mati[i].length ? `<br>tutup ${G.mati[i].length}` : ''}</span>`).join('');
    const tangan = G.T[0].map((k, n) => `<button data-n="${n}" class="${n === this.pl ? 'pl' : ''}" ${this.akhir || G.gil !== 0 || (!buntu && !bisa.has(n)) ? 'disabled' : ''} aria-label="kartu ${k[0]} dan ${k[1]}">${kartuH(k)}</button>`).join('');
    const info = this.akhir ? `${this.log[this.log.length - 1]} ${this.hasil}.` : G.gil !== 0 ? `${this.log[this.log.length - 1]} Giliran ${NAMA[G.gil]}.` : buntu ? `${this.log[this.log.length - 1]} Kamu tidak bisa jalan. Pilih satu kartu untuk ditutup.` : ps.length > 1 ? 'Kartu itu cocok di dua ujung. Pilih mau ditaruh di mana.' : `${this.log[this.log.length - 1]} Giliranmu.`;
    this.buka(`<h2 class="tebal">Gaple</h2><p class="gpI">${info}</p><div class="gpL">${lawan}</div><div class="gpM">${meja}</div>${G.meja.length ? `<p class="gpI" style="min-height:0;text-align:center">Ujung meja <b>${G.ki}</b> dan <b>${G.ka}</b>${G.mati[0].length ? `. Kartu yang kamu tutup ${G.mati[0].length}` : ''}</p>` : ''}<div class="gpT">${tangan}</div>${ps.length > 1 ? `<button class="tombol dua" data-s="ki">Taruh di ujung ${G.ki}</button><button class="tombol dua" data-s="ka">Taruh di ujung ${G.ka}</button>` : ''}${this.akhir ? '<button class="tombol" id="gpL">Main lagi</button>' : ''}<button class="tombol dua" id="gpK">${this.akhir ? 'Pamit' : 'Berhenti main'}</button>`); this.bebas && this.bebas();
    this.kartu.querySelectorAll('.gpT [data-n]').forEach(b => b.onclick = () => this.ketuk(+b.dataset.n, buntu, L)); this.kartu.querySelectorAll('[data-s]').forEach(b => b.onclick = () => this.jalan(this.pl, b.dataset.s));
    document.getElementById('gpK').onclick = () => this.pamit(); const l = document.getElementById('gpL'); if (l) l.onclick = () => { this.suara.klik(); this.mulai(); };
  }
  ketuk(n, buntu, L) {
    const G = this.G; if (this.akhir || G.gil !== 0) return; this.suara.klik();
    if (buntu) { const k = tutupK(G, 0, n); this.log.push(`Kamu menutup kartu ${k[0]} dan ${k[1]}.`); this.N.menit += .4; maju(G); this.pl = -1; return this.jalanLain(); }
    const ps = L.filter(q => q[0] === n); if (!ps.length) return; if (ps.length > 1) { this.pl = n; return this.gambar(); } this.jalan(n, ps[0][1]);
  }
  jalan(n, sisi) { const G = this.G, k = taruh(G, 0, n, sisi); this.log.push(`Kamu menaruh ${k[0]} dan ${k[1]}.`); this.N.menit += .4; this.pl = -1; maju(G); this.jalanLain(); }
  pamit() { clearTimeout(this.tm); this.akhir = this.akhir || 'pamit'; this.tutup(); }
}
