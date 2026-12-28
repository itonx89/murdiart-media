// Keramaian khas jalanan: manusia silver, hajatan yang menutup gang, pasar kaget, kerja bakti, ronda malam, dan arak-arakan (takbiran atau sahur keliling)
import * as THREE from 'three';
import { Bentuk } from './dunia.js';
const satu = a => a[Math.floor(Math.random() * a.length)], acak = (a, b) => a + Math.random() * (b - a);
const NAMA = ['mulaiSilver', 'mulaiHajatan', 'mulaiPasarKaget', 'mulaiKerjaBakti', 'mulaiRonda', 'mulaiArak'];

export class Khas {
  constructor(J) {
    Object.assign(this, J); const kj = this.kejadian; this.m = {}; kj.khas = this; kj.lain = [...(kj.lain || []), ...NAMA, 'mulaiSilver']; for (const n of NAMA) kj[n] = () => this[n]();
    kj.g_khas = (A, dt, dP) => this.gerak(A, dt, dP);
    const hl = kj.halang.bind(kj); kj.halang = () => { const L = hl(), A = kj.acara; if (A && A.hl) for (const p of A.hl) L.push(p); return L; };
    this.perak = new THREE.MeshStandardMaterial({ color: 0xd0d5da, metalness: .6, roughness: .3 });
  }
  jadi(n, buat) { let m = this.m[n]; if (!m) { const b = new Bentuk(); buat(b); m = this.m[n] = new THREE.Mesh(b.jadi(), this.D.mat.polos); m.castShadow = true; m.visible = false; this.scene.add(m); } return m; }
  pasang(m, x, z, r) { m.position.set(x, .09, z); m.rotation.y = r; m.visible = true; return m; }
  orang(n, jenis) { const kj = this.kejadian, L = []; for (let i = 0; i < n; i++) { const o = kj.pinjam(jenis); if (!o) break; o.peran = 'khas'; L.push(o); } return L; }
  batal(L) { for (const o of L) o.peran = 'jalan'; return false; }
  mulai(A) { const kj = this.kejadian, B = A.benda || []; A.j = 'khas'; A.t = 0; A.kata = 2; A.tn = 0; A.nd = 0; A.bersih = () => { for (const m of B) m.visible = false; for (const o of A.L || []) { o.hindar = 0; o.tuju = null; } if (A.usai) A.usai(); }; kj.acara = A; return true; }
  // ---------- manusia silver ----------
  mulaiSilver() {
    const { N, kejadian: kj, peran: pr } = this; if (N.malam) return false; const t = kj.titik(18, 34, 1.2); if (!t) return false; const [o] = this.orang(1, ['p1', 'p3', 'p5', 'p2']); if (!o) return false;
    kj.taruh(o, t.x, t.z, t.r + 3.1416); o.main('diam', 1, .1); const kulit = []; o.g.traverse(b => { if (b.isSkinnedMesh) { kulit.push([b, b.material]); b.material = this.perak; } });
    const kl = this.jadi('kaleng', b => { b.bahan(.4, .6); b.pipa([0, 0, 0], [0, .16, 0], .07, '#b9bec4', 10); }); this.pasang(kl, t.x - Math.sin(t.r) * .55, t.z - Math.cos(t.r) * .55, 0);
    o.khusus = () => pr.tanya('Manusia silver', 'Seluruh badannya dicat perak. Dia berdiri diam seperti patung, lalu membungkuk pelan waktu kamu mendekat.', [
      [`Masukkan ${pr.rp(2000)} ke kalengnya`, () => { if (N.uang < 2000) return 'Recehmu habis.'; N.uang -= 2000; pr.jiwa(2); this.suara.koin(); return '"Makasih, Kak. Semoga dagangannya laris."'; }],
      ...(this.KM.some(k => N.stok[k] > 0) && !o.diberi ? [['Kasih takjil buat buka nanti', () => { N.stok[this.jalanan.terbanyak()]--; this.jalanan.motorIsi(); o.diberi = 1; pr.jiwa(4); pr.nama(1); return 'Dia menerimanya dengan dua tangan. Catnya menempel sedikit di plastiknya.'; }]] : []),
      ['Tanya kenapa mengecat badan', () => '"Kerjaan lagi susah, Kak. Dulu saya kuli angkut. Catnya gatal, tapi sehari bisa dapat buat makan." Dia kembali diam seperti patung.'],
      ['Lanjut jalan', () => '']]);
    return this.mulai({ ragam: 'silver', c: t, L: [o], benda: [kl], lama: acak(70, 110), kalimat: ['Seikhlasnya, Kak', 'Permisi, numpang cari rezeki', 'Buat buka puasa, Kak'], usai: () => { for (const [b, m] of kulit) b.material = m; } });
  }
  // ---------- hajatan menutup gang ----------
  titikGang() { const { D, P } = this; for (let i = 0; i < 16; i++) { const a = (P.r || 0) + acak(-1.3, 1.3), r = acak(24, 46), q = D.jalanDekat(P.x + Math.sin(a) * r, P.z + Math.cos(a) * r, j => j.k >= 6 && j.k <= 7 && j.w >= 3 && j.w <= 6.5 && !j.naik && j.L > 40); if (!q || q.d > 18 || Math.hypot(q.x - P.x, q.z - P.z) < 16 || D.dekatRel(q.x, q.z, 10)) continue; return { x: q.x, z: q.z, r: Math.atan2(q.dx, q.dz), w: q.j.w, dx: q.dx, dz: q.dz }; } return null; }
  mulaiHajatan() {
    const { N, kejadian: kj, peran: pr } = this; if (N.malam) return false; const t = this.titikGang(); if (!t) return false; const L = this.orang(4, ['p2', 'w1', 'w2', 'w3', 'p4', 'p1']); if (L.length < 3) return this.batal(L);
    const td = this.jadi('tenda', b => { const w = 2.5, p = 3.4; b.bahan(.6, .3); for (const x of [-w, w]) for (const z of [-p, 0, p]) b.pipa([x, 0, z], [x, 2.7, z], .035, '#c9cdd0', 6); b.bahan(.85); for (let i = 0; i < 8; i++) { const z0 = -p + i * p / 4, c = i % 2 ? '#f1f3f4' : '#1d4fa8'; b.segi([-w - .2, 2.7, z0], [0, 3.35, z0], [0, 3.35, z0 + p / 4], [-w - .2, 2.7, z0 + p / 4], c); b.segi([0, 3.35, z0], [w + .2, 2.7, z0], [w + .2, 2.7, z0 + p / 4], [0, 3.35, z0 + p / 4], c); }
      for (const z of [-2.2, -1.1, 1.1, 2.2]) for (const x of [-1.6, -.9, .9, 1.6]) { b.kotak(x, 0, z, .4, .44, .4, '#c4161c'); b.kotak(x, .44, z - .18, .4, .4, .05, '#c4161c'); } b.kotak(0, 0, 3.1, 2.6, .76, .7, '#f1e2c0'); for (let i = 0; i < 4; i++) b.pipa([-.9 + i * .6, .76, 3.1], [-.9 + i * .6, .98, 3.1], .16, satu(['#b9bec4', '#d9a24a']), 8); for (const x of [-w - .1, w + .1]) { b.pipa([x, 0, -p - .3], [x * .8, 3.6, -p - .3], .03, '#e8c33a', 5); b.pipa([x * .8, 3.6, -p - .3], [x * .45, 3.1, -p - .3], .025, '#e8c33a', 5); } });
    this.pasang(td, t.x, t.z, t.r); td.scale.x = Math.min(1.3, Math.max(.6, (t.w / 2 + .5) / 2.5)); const c = Math.cos(t.r), s = Math.sin(t.r), di = (a, b) => ({ x: t.x + c * a + s * b, z: t.z - s * a + c * b });
    L.forEach((o, i) => { const p = di([-1.2, 1.2, -.4, .6][i], [3.9, 3.9, -1.6, .2][i]); kj.taruh(o, p.x, p.z, t.r + (i < 2 ? 3.1416 : i * 1.3)); o.main(i % 2 ? 'ngobrol' : 'diam', 1, .1); });
    L[0].khusus = L[1].khusus = () => pr.tanya('Hajatan di gang', '"Mohon maaf, jalannya ditutup dulu, ya. Ada nikahan anak Pak RT. Silakan mampir."', [
      ...(this.KM.reduce((a, k) => a + N.stok[k], 0) >= 5 && !N.hajat ? [[`Tawarkan lima porsi takjil, ${pr.rp(35000)}`, () => { let n = 5; while (n-- > 0) N.stok[this.jalanan.terbanyak()]--; this.jalanan.motorIsi(); N.uang += 35000; N.laku += 5; N.hajat = 1; this.suara.koin(); return '"Wah, pas banget buat tamu yang belum kebagian." Lima porsi dibeli sekaligus.'; }]] : []),
      ...(N.uang >= 20000 && !N.amplop ? [[`Titip amplop ${pr.rp(20000)}`, () => { N.uang -= 20000; N.amplop = 1; pr.nama(3); if (this.wibawa) this.wibawa.akamsi(4); return 'Namamu dicatat di buku tamu. Di kampung, yang seperti ini diingat lama.'; }]] : []),
      ['Putar balik, cari jalan lain', () => '']]);
    return this.mulai({ ragam: 'hajatan', c: t, L, benda: [td], lama: acak(90, 130), hl: [-2.5, 0, 2.5].map(k => ({ x: t.x + s * k, z: t.z + c * k, y: 0 })), kalimat: ['Silakan, silakan, makan dulu', 'Mohon maaf, jalan ditutup sebentar', 'Pengantinnya sebentar lagi keluar'], lagu: [330, 392, 440, 392, 330, 294, 330, 392, 494, 440, 392, 330], tempo: .34, tahu: 'Ada hajatan menutup gang di depan' });
  }
  // ---------- pasar kaget ----------
  mulaiPasarKaget() {
    const { N, kejadian: kj, peran: pr } = this; if (N.malam) return false; const t = kj.titik(22, 40, 2.4, 2.2, 5); if (!t) return false; const L = this.orang(3, ['w1', 'w2', 'w3', 'p4', 'p2']); if (L.length < 2) return this.batal(L);
    const dr = this.jadi('deret', b => { const W = ['#1f7a43', '#c4161c', '#e8a21a']; for (let i = 0; i < 3; i++) { const x = (i - 1) * 2.3; b.bahan(.8); b.kotak(x, 0, 0, 1.7, .5, .9, '#8a5a34'); b.kotak(x, .5, 0, 1.8, .04, 1, '#3b6fb5'); for (let k = 0; k < 6; k++) b.kotak(x - .6 + (k % 3) * .6, .54, -.2 + Math.floor(k / 3) * .42, .42, .14, .3, satu(['#d9432f', '#5fa33a', '#e8b04a', '#f1e2c0', '#7a4a8c'])); for (const a of [-.85, .85]) b.pipa([x + a, 0, -.5], [x + a, 2, -.5], .02, '#c9cdd0', 5); b.segi([x - .95, 2, -.55], [x + .95, 2, -.55], [x + .95, 1.75, .75], [x - .95, 1.75, .75], W[i]); } });
    this.pasang(dr, t.x, t.z, t.r + 3.1416); const c = Math.cos(t.r), s = Math.sin(t.r);
    L.forEach((o, i) => { const a = (i - 1) * 2.3; kj.taruh(o, t.x - c * a - s * .95, t.z + s * a - c * .95, t.r); o.main('ngobrol', 1, .1); o.khusus = () => pr.tanya('Pasar kaget', '"Sayur, bumbu, plastik, gelas! Murah, mumpung baru buka lapak!"', [
      ...(N.uang >= 18000 && !N.kaget ? [[`Beli bahan tambahan, ${pr.rp(18000)}`, () => { N.uang -= 18000; N.kaget = 1; let n = 4; while (n-- > 0) N.stok[satu(this.KM)]++; this.jalanan.motorIsi(); return 'Bahannya cukup untuk empat porsi lagi. Lebih murah dari pasar, tapi adanya tidak tentu.'; }]] : []),
      ['Tanya harga pasaran', () => '"Gula lagi naik, Bang. Kalau jual kolak, jangan samain harga minggu lalu." Catat, harga bahan ikut menentukan harga jual.'],
      ['Lanjut jalan', () => '']]); });
    kj.kerumun({ x: t.x + s * 1.6, z: t.z + c * 1.6 }, { n: 4, kata: ['bisik', 'tawa', 'bisik'], lama: 80, rekam: 0, min: 1 });
    return this.mulai({ ragam: 'pasarkaget', c: t, L, benda: [dr], lama: acak(80, 120), kalimat: ['Murah, murah! Tiga sepuluh ribu!', 'Dipilih, dipilih!', 'Sayur segar, Bu!'], tahu: 'Ada pasar kaget di pinggir jalan' });
  }
  // ---------- kerja bakti ----------
  mulaiKerjaBakti() {
    const { N, kejadian: kj, peran: pr } = this; if (N.malam || N.menit > 1020) return false; const t = kj.titik(20, 38, 1.5); if (!t) return false; const L = this.orang(4, ['p2', 'p4', 'p1', 'p3', 'w1']); if (L.length < 2) return this.batal(L);
    const al = this.jadi('gerobak', b => { b.bahan(.8); b.kotak(0, .35, 0, 1.2, .6, .8, '#d9a21a'); for (const x of [-.62, .62]) b.pipa([x, .32, 0], [x * 1.08, .32, 0], .3, '#22252a', 10); b.pipa([-.4, .9, .4], [-.5, .9, 1.3], .02, '#555a60', 5); b.pipa([.4, .9, .4], [.5, .9, 1.3], .02, '#555a60', 5); for (const [x, z] of [[1.3, .2], [1.6, -.3], [-1.4, .1]]) b.elips(x, .28, z, .3, .3, .26, '#2c2f33', 8, 5); });
    this.pasang(al, t.x, t.z, t.r + 1.2); const c = Math.cos(t.r), s = Math.sin(t.r);
    L.forEach((o, i) => { const a = (i - 1.5) * 2.1; kj.taruh(o, t.x + c * a + s * .2, t.z - s * a + c * .2, t.r + 3.1416 + (i % 2 ? .8 : -.8)); o.main(i % 2 ? 'ngobrol' : 'diam', 1, .1); o.khusus = () => pr.tanya('Kerja bakti', '"Ayo, Mas, ikut sebentar. Selokannya mampet lagi, nanti hujan banjir."', [
      ...(!N.bakti ? [['Ikut bantu sepuluh menit', () => { N.menit += 10; N.bakti = 1; N.lapar = Math.max(0, N.lapar - 4); pr.nama(2); pr.jiwa(4); if (this.wibawa) this.wibawa.akamsi(8); return 'Kamu ikut mengangkat karung sampah. Pak RT menepuk bahumu. "Nah, gini dong warga baru."'; }]] : []),
      ...(this.KM.reduce((q, k) => q + N.stok[k], 0) >= 4 && !N.sumbang ? [['Sumbang empat porsi buat yang kerja', () => { let n = 4; while (n-- > 0) N.stok[this.jalanan.terbanyak()]--; this.jalanan.motorIsi(); N.sumbang = 1; pr.jiwa(5); if (this.wibawa) this.wibawa.akamsi(6); return '"Alhamdulillah, buat buka nanti." Nama lapakmu disebut-sebut sampai ujung gang.'; }]] : []),
      ['Lanjut jalan', () => '']]); });
    return this.mulai({ ragam: 'kerjabakti', c: t, L, benda: [al], lama: acak(80, 110), kalimat: ['Angkat, angkat! Satu, dua!', 'Selokannya mampet lagi', 'Karungnya sini, Pak'], tahu: 'Warga lagi kerja bakti' });
  }
  // ---------- rombongan yang berjalan: ronda malam, takbiran, sahur keliling ----------
  rombongan(A, n, jenis) {
    const { kejadian: kj } = this, t = kj.titik(26, 44, 1.4); if (!t) return false; const L = this.orang(n, jenis); if (L.length < 2) return this.batal(L); const ar = Math.random() < .5 ? 1 : -1, dx = Math.cos(t.r) * ar, dz = -Math.sin(t.r) * ar;
    L.forEach((o, i) => { kj.taruh(o, t.x - dx * i * 1.1, t.z - dz * i * 1.1, Math.atan2(dx, dz)); o.hindar = 1; }); Object.assign(A, { c: { x: t.x, z: t.z, r: t.r }, L, dx, dz, jalan: 1, balik: 0 }); return this.mulai(A);
  }
  mulaiRonda() {
    const { N, peran: pr } = this; if (!N.malam) return false; const A = { ragam: 'ronda', lama: acak(60, 90), kalimat: ['Aman, aman', 'Tok, tok, tok', 'Pintu jangan lupa dikunci, Bu'], ketuk: 1 };
    if (!this.rombongan(A, 2, ['p2', 'p4', 'p1'])) return false; for (const o of A.L) o.khusus = () => pr.tanya('Ronda malam', '"Malam, Mas. Baru pulang jualan? Hati-hati, di ujung gang lampunya mati."', [['Tanya keadaan kampung', () => { if (this.wibawa) this.wibawa.akamsi(1); return '"Aman. Cuma kemarin ada yang minta-minta jatah ke lapak. Kalau kena, bilang kami saja."'; }], ['Lanjut pulang', () => '']]); return true;
  }
  mulaiArak() {
    const { N } = this, hari = this.hari ? this.hari() : 0, takbir = N.malam && hari >= 29, sahur = false; if (!takbir) return false; // hari di game selesai sebelum waktu sahur, jadi yang tampil hanya takbiran
    const ob = this.jadi('bedug', b => { b.bahan(.8); b.kotak(0, .3, 0, .9, .1, 1.3, '#6b4a2a'); for (const x of [-.48, .48]) b.pipa([x, .3, 0], [x * 1.1, .3, 0], .3, '#22252a', 10); b.pipa([0, .75, -.25], [0, .75, .45], .4, '#8a5a34', 12); b.pipa([0, .75, .45], [0, .75, .47], .4, '#efe6cf', 12); for (const x of [-.6, .6]) { b.bahan(.8); b.pipa([x, .4, -.7], [x, 1.9, -.7], .02, '#6b4a2a', 5); b.bahan(.5, 0, 3); b.elips(x, 2, -.7, .07, .13, .07, '#ffb347', 6, 4); } });
    const A = { ragam: takbir ? 'takbiran' : 'sahur', lama: acak(70, 100), benda: [ob], bedug: ob, kalimat: takbir ? ['Allahu akbar, Allahu akbar', 'Besok Lebaran!', 'Minal aidin, Bang!'] : ['Sahur, sahur!', 'Bangun, Bu, sahur!', 'Sahur, Pak RT, sahur!'], dug: 1, tahu: takbir ? 'Rombongan takbiran lewat' : 'Rombongan sahur keliling lewat' };
    if (!this.rombongan(A, 4, ['p1', 'p3', 'p5', 'p2'])) { ob.visible = false; return false; } return true;
  }
  // ---------- jalannya acara ----------
  gerak(A, dt, dP) {
    const { kejadian: kj, peran: pr, D } = this;
    if (A.tahu && !A.kabar && dP < 45) { A.kabar = 1; pr.kabar(A.tahu, 2800); }
    if ((A.kata -= dt) < 0) { A.kata = acak(6, 11); if (dP < 28 && A.kalimat) pr.terbang(satu(A.L).g.position, satu(A.kalimat), '#fff'); }
    if (A.jalan) {
      const c = A.c, n = { x: c.x + A.dx * 1.05 * dt, z: c.z + A.dz * 1.05 * dt }; if (D.masukJalan(n.x, n.z, .4, 9) || D.diDalam(n.x, n.z, .7) || D.diPadat(n.x, n.z, .9) || D.diAir(n.x, n.z)) { A.dx *= -1; A.dz *= -1; A.balik++; } else { c.x = n.x; c.z = n.z; }
      A.L.forEach((o, i) => { o.tuju = { x: c.x - A.dx * (i * 1.15 + (A.bedug ? 1.6 : 0)), z: c.z - A.dz * (i * 1.15 + (A.bedug ? 1.6 : 0)), v: 1.35, rot: Math.atan2(A.dx, A.dz) }; }); if (A.bedug) { A.bedug.position.set(c.x, .09, c.z); A.bedug.rotation.y = Math.atan2(A.dx, A.dz); }
    }
    if ((A.tn -= dt) < 0) {
      if (A.lagu) { A.tn = A.tempo; const f = A.lagu[A.nd++ % A.lagu.length]; kj.bunyi(f, .3, .1, A.c, 'sawtooth'); if (A.nd % 2 === 0) kj.bunyi(88, .16, .28, A.c, 'sine', 0, 52); }
      else if (A.ketuk) { A.tn = A.nd++ % 4 === 3 ? 2.6 : .28; kj.bunyi(760, .07, .16, A.c, 'square', 0, 620); }
      else if (A.dug) { A.tn = [.42, .42, .84][A.nd++ % 3]; kj.bunyi(92, .3, .5, A.c, 'sine', 0, 48); if (A.nd % 3 === 0) kj.bunyi(1500, .05, .06, A.c, 'square'); }
      else A.tn = 9;
    }
    if ((A.t > A.lama && dP > 30) || A.t > A.lama + 50 || A.balik > 6) kj.selesai();
  }
}
