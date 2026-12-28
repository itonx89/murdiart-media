// Mobil dan motor yang keluar masuk tempat parkir: mal, toko buku, bank, rumah makan, dan bangunan bernama lain di pinggir jalan besar.
// Yang masuk: melambat, menyalakan sein kiri, menepi keluar dari badan jalan ke halaman bangunan, lalu parkir (hilang dari jalan).
// Yang keluar: muncul di halaman, menunggu jalur kosong, lalu masuk ke jalan dan jadi lalu lintas biasa.
// Margo City punya jalan masuk sendiri, jadi kendaraannya benar-benar berbelok dari Margonda, berhenti sebentar di gardu karcis, lalu menuju lahan parkir.
// Hanya bangunan di sisi kiri arah jalan yang dimasuki, sesuai lajur kiri. Tidak ada yang memotong arus dari seberang.
const BUKAN = new Set(['masjid', 'musala', 'sekolah', 'kampus', 'stasiun', 'polisi', 'militer', 'damkar', 'makam']);
const MARGO = { gerbang: [955, -1150], gardu: [977, -1146], parkir: [1012, -1092], keluar: [[950, -1420], [950, -880]] };
export class KeluarMasuk {
  constructor(c) { Object.assign(this, c); this.t = 3; this.L = []; this.S = []; this.ts = 0; this.gil = 0; this.hitung = { masuk: 0, keluar: 0, margoMasuk: 0, margoKeluar: 0 }; }
  // muka bangunan bernama di sekitar pemain yang menghadap jalan besar
  kumpul(P) {
    const D = this.D, S = []; for (const g of D.petak.values()) for (const q of (g && g.userData.toko) || []) {
      const [mx, mz, nx, nz, , nm, jn] = q; if (BUKAN.has(jn) || !nm) continue; const d = Math.hypot(mx - P.x, mz - P.z); if (d > 170) continue; if (jn === 'mal' && Math.hypot(mx - 1110, mz + 1128) < 60) continue;
      const j = D.jalanDekat(mx, mz, r => r.k <= 4 && !r.naik && !r.potong); if (!j || (j.x - mx) * nx + (j.z - mz) * nz < 2) continue; const mundur = j.d - j.j.w / 2; if (mundur < 4.5 || mundur > (jn === 'mal' ? 80 : 30)) continue; /* pelataran mal lebih dalam, mobilnya menuju gardu parkir */
      // arah jalan yang membuat bangunan ada di kiri
      let tx = j.dx, tz = j.dz; /* kiri dari arah (tx, tz) adalah (tz, -tx). Bangunan harus ada di kiri */ if (tz * -nx + -tx * -nz < 0) { tx = -tx; tz = -tz; } S.push({ x: j.x, z: j.z, tx, tz, w: j.j.w, jl: j, mundur, nm, jn, mx, mz });
    }
    this.S = S;
  }
  // sisi jalan (simpul asal, ruas, jarak di ruas) untuk titik q dengan arah tx,tz
  ruas(q, tx, tz) { const D = this.D, a = q.j.id[q.i], b = q.j.id[q.i + 1]; for (const [u, v] of [[a, b], [b, a]]) { const e = (D.tetangga[u] || []).find(t => t[0] === v && t[3] === q.w); if (!e) continue; const U = D.simpul[u], V = D.simpul[v], l = Math.hypot(V[0] - U[0], V[1] - U[1]) || 1; if (((V[0] - U[0]) * tx + (V[1] - U[1]) * tz) / l < .5) continue; return { u, e, s: Math.min(e[2] - .1, Math.hypot(q.x - U[0], q.z - U[1])) }; } return null; }
  // jarak kendaraan dari garis tengah jalan ke arah kiri (positif = sisi kiri, tempat bangunan)
  sisi(v, q) { const g = this.D.jalanDekat(v.x, v.z, j => j === q.jl.j); return g ? (v.x - g.x) * Math.cos(v.r) - (v.z - g.z) * Math.sin(v.r) : 0; }
  // seberapa jauh dari garis tengah kendaraan berhenti di halaman
  sasaran(v, q) { return q.w / 2 + (v.jenis === 'motor' ? Math.min(2.4, q.mundur - .9) : Math.min(5.2, q.mundur - 1.7)); }
  bebas(v) { return v.ok && (v.jenis === 'mobil' || v.jenis === 'motor') && !v.pk && !v.naik && !v.jemput && !v.rt && !(v.rebah > 0) && !v.nabrak; }
  cadangan(P) { const C = this.lalin.v.filter(v => (v.jenis === 'mobil' || v.jenis === 'motor') && !v.pk && !v.naik && !v.jemput && !v.rt && !(v.rebah > 0)).map(v => [v.ok ? Math.hypot(v.x - P.x, v.z - P.z) : 1e6, v]).filter(a => a[0] > 150).sort((a, b) => b[0] - a[0]); return C.length ? C[Math.floor(Math.random() * Math.min(4, C.length))][1] : null; }
  pasang(v, r, geser) { const L = this.lalin; L.keluar(v); Object.assign(v, { e: r.e, u: r.u, s: r.s, q: [], sein: 0, geser, geserT: 0, tGeser: 0, macet: 0, nekat: 0, jalur: null, minta: 0, tahan: 0, minggir: 0, lodd: 0, jemput: null, dicegat: 0, rebah: 0, rt: null, naik: 0, nabrak: 0, nm: undefined, lajur: .2, ok: true }); const t = L.letak(v); v.x = t.x; v.z = t.z; v.y = t.y; v.r = t.r; v.v = 0; v.ax = v.x + Math.sin(v.r) * v.pjg * .6; v.az = v.z + Math.cos(v.r) * v.pjg * .6; v.lr = 0; }
  kosong(x, z, r, kecuali) { const P = this.P; if (Math.hypot(P.x - x, P.z - z) < r + 3) return false; return !this.lalin.v.some(v => v.ok && v !== kecuali && Math.hypot(v.x - x, v.z - z) < r); }
  rute(v, x, z) { const D = this.D, u = v.e[0], S = D.simpul[u], jb = D.jalanDekat(x, z, j => !j.naik && !j.potong) || { x, z }, r = D.rute(S[0], S[1], jb.x, jb.z, false, undefined, [u, v.u]); return r && r.ada && r.n && r.n.length > 1 ? r.n : null; }
  langkah(dt) {
    const { lalin, P, N, D } = this; if (N.tahap !== 'main') return; const buka = N.menit < 1320, masihAda = N.menit < 1365;
    // kendaraan yang sedang masuk atau keluar
    for (let i = this.L.length - 1; i >= 0; i--) {
      const a = this.L[i], v = a.v; a.t += dt; const selesai = hilang => { v.luarJalan = 0; if (hilang) { lalin.keluar(v); v.ok = false; } if (a.maks0) v.maks = a.maks0; v.pk = null; v.rt = a.rt0 || null; v.tGeser = 0; this.L.splice(i, 1); };
      if (!v.ok || v.rebah > 0 || v.nabrak) { selesai(0); continue; }
      if (a.cara === 'tepi') { const s = (a.S.x - v.x) * a.S.tx + (a.S.z - v.z) * a.S.tz;
        if (a.fase === 0) { if (s < 20) { a.fase = 1; a.maks0 = v.maks; v.maks = v.jenis === 'motor' ? 4 : 3.2; a.geser = this.sasaran(v, a.S) - (this.sisi(v, a.S) - (v.geser || 0)); } else if (s > 110 || a.t > 40) selesai(0); }
        else if (a.fase === 1) { v.sein = 1; v.geserT = 4; v.tGeser = 2; const sk = this.sisi(v, a.S), ts = this.sasaran(v, a.S); if (sk > a.S.w / 2 - v.lb - .7 || a.t2 > 0) { a.t2 = (a.t2 || 0) + dt; v.luarJalan = Math.min((v.luarJalan || 0) + dt * (v.jenis === 'motor' ? 1.8 : 1.5), ts - (sk - (v.luarJalan || 0))); } if (sk > ts - .35 || a.t2 > 7) { this.hitung.masuk++; v.tahan = 1.5; a.fase = 2; a.t = 0; } else if (s < -16 || a.t > 60) { v.geserT = 0; selesai(0); } }
        else if (a.fase === 2) { v.tahan = 1; if (a.t > 1.6) selesai(1); }
      } else if (a.cara === 'margo') { const dg = Math.hypot(v.x - MARGO.gardu[0], v.z - MARGO.gardu[1]), dp = Math.hypot(v.x - MARGO.parkir[0], v.z - MARGO.parkir[1]);
        if (!a.karcis && dg < 5.5) { a.karcis = 1; v.tahan = 2.4 + Math.random() * 1.4; } if (dp < 9) { if (!a.tiba) { a.tiba = 1; v.tahan = 2; a.t = 0; } else if (a.t > 1.6) { this.hitung.margoMasuk++; selesai(1); } } else if (a.t > 150 || !v.rt) selesai(0);
      } else if (a.cara === 'keluar') { if (a.t < 1.2) v.tahan = .3; else v.luarJalan = Math.max(0, (v.luarJalan || 0) - dt * 1.5); if (!(v.luarJalan > 0) || a.t > 14) { this.hitung.keluar++; selesai(0); } }
      else if (a.cara === 'margoKeluar') { if (Math.hypot(v.x - MARGO.gerbang[0], v.z - MARGO.gerbang[1]) < 14 || a.t > 120) { this.hitung.margoKeluar++; selesai(0); } }
    }
    if ((this.ts -= dt) < 0) { this.ts = 2.5; this.kumpul(P); }
    if ((this.t -= dt) > 0 || this.L.length >= 5 || !masihAda) return; this.t = 2.6 + Math.random() * 2.6; this.gil++;
    // Margo City: masuk lewat gerbang di Margonda, keluar dari lahan parkir
    const dM = Math.hypot(P.x - 1010, P.z + 1130); if (dM < 260 && this.gil % 2 === 0) {
      if (buka && this.gil % 4 === 0) { const K = lalin.v.filter(v => this.bebas(v) && v.v > 2 && Math.hypot(v.x - MARGO.gerbang[0], v.z - MARGO.gerbang[1]) < 150 && Math.hypot(v.x - MARGO.gerbang[0], v.z - MARGO.gerbang[1]) > 25 && Math.abs(v.x - 950) < 22); for (const v of K.sort(() => Math.random() - .5).slice(0, 3)) { const n = this.rute(v, ...MARGO.parkir); if (!n || n.length > 40) continue; v.rt = n; v.q = []; v.jalur = null; v.pk = 1; this.L.push({ v, cara: 'margo', t: 0 }); return; } }
      else { const q = D.jalanDekat(MARGO.parkir[0], MARGO.parkir[1], j => j.k > 3 && !j.naik), v = q && q.d < 25 && this.kosong(q.x, q.z, 9) ? this.cadangan(P) : null; if (v) { let r = this.ruas(q, q.dx, q.dz) || this.ruas(q, -q.dx, -q.dz); if (r) { this.pasang(v, r, 0); const ke = MARGO.keluar[Math.random() < .5 ? 0 : 1], n = this.rute(v, ke[0], ke[1]); if (n) { v.rt = n; v.q = []; v.jalur = null; v.pk = 1; this.L.push({ v, cara: 'margoKeluar', t: 0 }); return; } v.ok = false; } } }
    }
    // bangunan lain: menepi ke halaman, atau keluar dari halaman
    const S = this.S.filter(s => Math.hypot(s.x - P.x, s.z - P.z) > 14); if (!S.length) return; const s = S[Math.floor(Math.random() * S.length)], tutup = (s.jn === 'mal' || s.jn === 'buku' || s.jn === 'bank' || s.jn === 'super') && !buka;
    if (this.gil % 2) { /* cari kendaraan dulu, baru bangunan di kiri depannya pada jalan yang sama */ const cocok = (v, q) => { if (!v.e || v.e[3] !== q.jl.w) return false; const d = (q.x - v.x) * q.tx + (q.z - v.z) * q.tz, sm = Math.abs((q.x - v.x) * q.tz - (q.z - v.z) * q.tx); return d > 24 && d < 90 && sm < q.w / 2 + .5 && Math.sin(v.r) * q.tx + Math.cos(v.r) * q.tz > .85 && this.sisi(v, q) > -.3 && !((q.jn === 'mal' || q.jn === 'buku' || q.jn === 'bank' || q.jn === 'super') && !buka); };
      for (const v of lalin.v.filter(v => this.bebas(v) && v.v > 2.5 && Math.hypot(v.x - P.x, v.z - P.z) < 190).sort(() => Math.random() - .5).slice(0, 14)) { const q = S.find(q => cocok(v, q)); if (q) { v.pk = 1; this.L.push({ v, cara: 'tepi', S: q, fase: 0, t: 0, geser: 4 }); break; } } }
    else if (!tutup) { const r = this.ruas(s.jl, s.tx, s.tz), v = r && this.kosong(s.x, s.z, 13) ? this.cadangan(P) : null; if (v) { this.pasang(v, r, 0); v.minggir = 1; v.luarJalan = Math.max(0, this.sasaran(v, s) - this.sisi(v, s)); const t = lalin.letak(v); v.x = t.x; v.z = t.z; v.pk = 1; v.sein = -1; this.L.push({ v, cara: 'keluar', t: 0 }); } }
  }
}
