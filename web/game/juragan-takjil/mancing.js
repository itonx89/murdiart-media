// Pemancing di tepi danau, empang, dan kali. Pemain bisa ikut mancing; tiap hari Minggu ada lomba mancing di empang.
// Minggu sore sebelum magrib, tepi danau dan setu ramai orang ngabuburit: duduk di bangku plastik, mengobrol, dan lapak takjil dadakan.
import * as THREE from 'three';
import { Bentuk } from './dunia.js';
import { huruf } from './kendaraan.js';
const satu = a => a[Math.floor(Math.random() * a.length)], acak = (a, b) => a + Math.random() * (b - a);
// nama, bobot paling ringan dan paling berat (ons), harga jual per ons (harga game, kira-kira dari harga pasar per kilo), peluang
const IKAN = [['mujair', 1, 4, 3000, 34], ['nila', 2, 6, 3500, 22], ['lele', 2, 7, 2500, 18], ['sepat', .5, 1.5, 2000, 14], ['gabus', 3, 9, 5000, 5]];
const SAMPAH = ['sandal jepit sebelah', 'kantong kresek', 'ranting basah', 'botol plastik'];
const OMONG = ['Dari habis asar baru dapat dua. Sabar itu umpannya, Bang.', 'Mancing itu obat lupa cicilan. Ikannya bonus.', 'Tadi ada yang narik kencang. Pas diangkat, sandal.', 'Ngabuburit paling murah ya begini. Modal cacing sama kopi.', 'Jangan berisik, Bang. Ikannya lagi mikir.'];
const JENIS = ['p1', 'p3', 'p2', 'p5', 'p4', 'p1', 'p3'], JENISN = ['w1', 'p2', 'w3', 'p4', 'w2', 'p1', 'w1', 'p5'];
const SORE = ['Nunggu bedug sambil lihat air, Bang. Adem.', 'Tiap Minggu sore ke sini. Anak-anak senang, dompet aman.', 'Ngabuburit di sini enak. Anginnya gratis.', 'Tadi muter cari takjil, ujungnya duduk di sini dulu.', 'Sebentar lagi magrib. Rasanya jam segini paling lama.'];
const NAMAAIR = [['Danau Kenanga', 637, -1798, 190], ['Danau Mahoni', 194, -2208, 200], ['Danau Agatis', 125, -1396, 150], ['Danau Puspa', 347, -2763, 150], ['Danau Ulin', 411, -3079, 230], ['Danau Salam', 560, -3560, 280]];

export class Mancing {
  constructor(J) {
    Object.assign(this, J); this.A = []; this.B = []; this.cek = 1; this.F = null; this.poli = null;
    const b = new Bentuk(); b.bahan(.5, .2); b.pipa([0, .78, .34], [0, 2.25, 2.55], .012, '#3a2f22', 5, .005); b.pipa([0, .7, .26], [0, .86, .46], .02, '#1f2226', 6); b.bahan(.9); b.pipa([0, 2.25, 2.55], [0, .09, 3.7], .003, '#e9eef2', 3);
    b.bahan(.6, .05); b.kotak(0, 0, .1, .46, .44, .34, '#e7ebee'); b.kotak(0, .44, .1, .5, .07, .38, '#2f6fb5'); b.bahan(.5, .1); b.putar(.52, 0, .2, [[.12, 0], [.15, .26], [.14, .27]], 10, '#2f6fb5'); this.gJoran = b.jadi();
    const p = new Bentuk(); p.bahan(.4); p.elips(0, .03, 0, .035, .05, .035, '#e23b2e', 8, 5); p.pipa([0, .05, 0], [0, .16, 0], .006, '#ffffff', 4); this.gApung = p.jadi();
    const k = new Bentuk(); k.bahan(.5, .05); k.kotak(0, .4, .1, .36, .05, .36, '#c8322b'); for (const [x, z] of [[-.15, -.05], [.15, -.05], [-.15, .25], [.15, .25]]) k.pipa([x * 1.15, 0, .1 + (z - .1) * 1.15], [x, .4, z], .018, '#c8322b', 5); this.gKursi = k.jadi();
    const l = new Bentuk(); l.bahan(.8); l.kotak(0, 0, 0, 1.7, .78, .7, '#8a5a34'); l.kotak(0, .78, 0, 1.8, .04, .8, '#e9e2cf'); for (const x of [-.95, .95]) for (const z of [-.5, .5]) l.pipa([x, 0, z], [x, 2.15, z], .02, '#9aa0a6', 5); l.bahan(.7); l.kotak(0, 2.15, 0, 2.1, .05, 1.2, '#1f6fb5'); l.kotak(0, 1.93, .6, 2.1, .22, .02, '#ffd23a'); l.bahan(.6); huruf(l, 'TAKJIL', 0, 1.96, .615, .032, 1, '#b3261e'); l.bahan(.5); for (const x of [-.55, -.15, .25, .62]) l.putar(x, .82, .05, [[.13, 0], [.15, .1], [.14, .11]], 9, satu(['#e8b04a', '#d96a2b', '#f1ead6', '#7fb069'])); this.gLapak = l.jadi();
  }
  // tepi air di sekitar pemain: titik di darat, 1,3 m dari air, menghadap air
  siapkan() { if (this.poli) return; this.poli = (this.D.data.air || []).map(a => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, L = 0; for (let i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); z0 = Math.min(z0, a[i + 1]); z1 = Math.max(z1, a[i + 1]); } for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) L += (a[j] - a[i]) * (a[j + 1] + a[i + 1]) / 2; L = Math.abs(L); const w = x1 - x0, h = z1 - z0; return { a, x0, x1, z0, z1, luas: L, empang: L > 250 && L < 9000 && L > w * h * .32 && Math.max(w, h) < 190, danau: L >= 9000 && L > w * h * .25 }; }); }
  cari(saring, off = 1.3) {
    const { P, D } = this; this.siapkan(); const dekat = this.poli.filter(p => (!saring || saring(p)) && P.x > p.x0 - 95 && P.x < p.x1 + 95 && P.z > p.z0 - 95 && P.z < p.z1 + 95); if (!dekat.length) return null;
    for (let k = 0; k < 14; k++) { const p = satu(dekat), a = p.a, n = a.length / 2, i = Math.floor(Math.random() * n) * 2, j = (i + 2) % a.length, t = Math.random(), mx = a[i] + (a[j] - a[i]) * t, mz = a[i + 1] + (a[j + 1] - a[i + 1]) * t; let nx = -(a[j + 1] - a[i + 1]), nz = a[j] - a[i]; const l = Math.hypot(nx, nz); if (l < 1.5) continue; nx /= l; nz /= l;
      const d1 = D.diAir(mx + nx * 1.6, mz + nz * 1.6), d2 = D.diAir(mx - nx * 1.6, mz - nz * 1.6); if (d1 === d2) continue; const s = d1 ? -1 : 1, x = mx + nx * s * off, z = mz + nz * s * off, d = Math.hypot(x - P.x, z - P.z);
      if (d < 16 || d > 95 || D.diAir(x, z) || !D.diAir(mx - nx * s * 3.4, mz - nz * s * 3.4) || D.diDalam(x, z, .6) || D.diPadat(x, z, .7) || D.masukJalan(x, z, .3, 9)) continue; if (this.A.some(q => q.ok && Math.hypot(q.x - x, q.z - z) < 9) || this.B.some(q => q.ok && Math.hypot(q.x - x, q.z - z) < 4.5)) continue;
      return { x, z, r: Math.atan2(-nx * s, -nz * s), p }; }
    return null;
  }
  orang(i) { const o = this.warga.buat(JENIS[i % JENIS.length]); o.peran = 'mancing'; o.g.visible = false; this.warga.semua.push(o); const jr = new THREE.Mesh(this.gJoran, this.D.mat.polos), ap = new THREE.Mesh(this.gApung, this.D.mat.polos); jr.castShadow = true; jr.visible = ap.visible = false; this.scene.add(jr); this.scene.add(ap); const k = { o, jr, ap, ok: false, f: Math.random() * 6, sambar: acak(8, 30) }; o.khusus = () => this.obrol(k); return k; }
  papan() { if (this.pp) return this.pp; const b = new Bentuk(); b.bahan(.85); for (const x of [-1.25, 1.25]) b.kotak(x, 0, 0, .09, 2.3, .09, '#6b4a2a'); b.kotak(0, 1.25, 0, 2.7, .95, .06, '#f1ead6'); b.kotak(0, 1.22, -.01, 2.78, 1.01, .04, '#2f6b45'); b.bahan(.6); huruf(b, 'PEMANCINGAN', 0, 1.78, .04, .05, 1, '#1f5a3a'); huruf(b, 'LOMBA TIAP MINGGU', 0, 1.5, .04, .031, 1, '#b3261e'); huruf(b, 'SEWA JORAN 5 RIBU', 0, 1.33, .04, .026, 1, '#30353b'); const m = this.pp = new THREE.Mesh(b.jadi(), this.D.mat.polos); m.castShadow = true; m.visible = false; this.scene.add(m);
    const s = new Bentuk(); s.bahan(.9); for (const x of [-1.9, 1.9]) s.pipa([x, 0, 0], [x, 2.7, 0], .025, '#c9b48a', 5); s.kotak(0, 2.0, 0, 3.8, .62, .02, '#ffd23a'); s.kotak(0, 1.98, -.005, 3.86, .66, .012, '#b3261e'); s.bahan(.6); huruf(s, 'LOMBA MANCING HARI INI', 0, 2.33, .02, .034, 1, '#b3261e'); huruf(s, 'DAFTAR 20 RIBU', 0, 2.08, .02, .028, 1, '#1f2a44'); const q = this.sp = new THREE.Mesh(s.jadi(), this.D.mat.polos); q.castShadow = true; q.visible = false; this.scene.add(q); return m; }
  minggu() { return this.dow() === 6; }
  taruh(k, t) { const { o } = k, c = Math.cos(t.r), s = Math.sin(t.r); Object.assign(k, { ok: true, x: t.x, z: t.z, r: t.r, p: t.p, berdiri: false }); o.g.position.set(t.x, k.berdiri ? .09 : .09 + this.DUDUK, t.z); o.g.rotation.set(0, t.r, 0); o.g.visible = true; o.tuju = { x: t.x, z: t.z, rot: t.r }; o.gaya = k.berdiri ? 'diam' : 'duduk'; o.main(o.gaya, 1, .1); k.jr.position.set(t.x, k.berdiri ? .45 : .09, t.z); k.jr.rotation.y = t.r; k.jr.visible = true; k.ap.position.set(t.x + s * 3.7, .05, t.z + c * 3.7); k.ap.visible = true;
    if (t.p.empang && !(this.ppDi && Math.hypot(this.ppDi.x - this.P.x, this.ppDi.z - this.P.z) < 160)) { const m = this.papan(), px = t.x + c * 2.6 - s * 2.2, pz = t.z - s * 2.6 - c * 2.2; if (!this.D.diAir(px, pz) && !this.D.diDalam(px, pz, .5)) { m.position.set(px, .09, pz); m.rotation.y = t.r + Math.PI; m.visible = true; this.ppDi = { x: px, z: pz, p: t.p }; this.sp.position.set(px - c * 4.4, .09, pz + s * 4.4); this.sp.rotation.y = t.r + Math.PI; } } }
  lepas(k) { k.ok = false; k.o.g.visible = k.jr.visible = k.ap.visible = false; k.o.tuju = null; }
  gerak(dt) {
    const { P, N } = this; if ((this.cek -= dt) < 0) { this.cek = .7;
      for (const k of this.A) if (k.ok && Math.hypot(k.x - P.x, k.z - P.z) > 150) this.lepas(k);
      if (this.ppDi && Math.hypot(this.ppDi.x - P.x, this.ppDi.z - P.z) > 190) { this.pp.visible = this.sp.visible = false; this.ppDi = null; }
      if (this.sp && this.ppDi) this.sp.visible = this.minggu() && !N.malam;
      const mau = N.malam ? 2 : this.minggu() ? 7 : 5, ada = this.A.filter(k => k.ok).length; if (ada < mau) { const t = this.cari(); if (t) { let k = this.A.find(q => !q.ok); if (!k && this.A.length < 7) { k = this.orang(this.A.length); this.A.push(k); } if (k) this.taruh(k, t); } }
      this.sore(); }
    for (const k of this.A) if (k.ok) { k.f += dt; const d = Math.hypot(k.x - P.x, k.z - P.z); if (d > 70) continue; const s = Math.sin(k.r), c = Math.cos(k.r); k.sambar -= dt; let y = .05 + Math.sin(k.f * 1.7) * .012, tarik = 0; if (k.sambar < 0) { tarik = Math.min(1, -k.sambar / .5); y -= Math.sin(Math.min(1, -k.sambar * 2.2) * 3.14) * .09; if (k.sambar < -2.4) { k.sambar = acak(14, 40); if (d < 22 && Math.random() < .6) this.peran.terbang(k.o.g.position, satu(['Dapat!', 'Wah, lepas!', 'Kecil, lepasin lagi', 'Nah, ini baru ikan']), '#fff'); } }
      k.ap.position.y = y; k.jr.rotation.x = -tarik * Math.max(0, 1 - Math.max(0, -k.sambar - 1.2)) * .16; }
  }
  // ---------- ngabuburit Minggu sore ----------
  ngabuburit() { return this.minggu() && !this.N.malam && this.N.menit < 1076; }
  orangSore(i) { const o = this.warga.buat(JENISN[i % JENISN.length]); o.peran = 'mancing'; o.g.visible = false; this.warga.semua.push(o); const m = new THREE.Mesh(this.gKursi, this.D.mat.polos); m.castShadow = true; m.visible = false; this.scene.add(m); const k = { o, m, ok: false }; o.khusus = () => this.obrolSore(k); return k; }
  pasang(k, x, z, r, gaya, p, apa) { const { o } = k; Object.assign(k, { ok: true, x, z, r, p, apa, beli: 0 }); o.g.position.set(x, gaya === 'duduk' ? .09 + this.DUDUK : .09, z); o.g.rotation.set(0, r, 0); o.g.visible = true; o.tuju = { x, z, rot: r }; o.gaya = gaya; o.main(gaya, 1, .1); k.m.visible = false; }
  sore() {
    const { P, N, D } = this, B = this.B; for (const k of B) if (k.ok && (Math.hypot(k.x - P.x, k.z - P.z) > 150 || (!this.ngabuburit() && Math.hypot(k.x - P.x, k.z - P.z) > 38))) { k.ok = false; k.o.g.visible = k.m.visible = false; k.o.tuju = null; }
    if (!this.ngabuburit()) return; const bebas = () => { let k = B.find(q => !q.ok); if (!k && B.length < 8) { k = this.orangSore(B.length); B.push(k); } return k; }; if (B.filter(k => k.ok).length >= 8) return;
    const adaLapak = B.some(k => k.ok && k.apa === 'lapak'), apa = !adaLapak ? 'lapak' : Math.random() < .5 ? 'bangku' : 'pasang', t = this.cari(p => p.danau, apa === 'bangku' ? 1.5 : apa === 'lapak' ? 4.2 : 3); if (!t) return; const c = Math.cos(t.r), s = Math.sin(t.r);
    if (apa === 'bangku') { const k = bebas(); if (!k) return; this.pasang(k, t.x, t.z, t.r, 'duduk', t.p, apa); k.m.geometry = this.gKursi; k.m.position.set(t.x, .09, t.z); k.m.rotation.y = t.r; k.m.visible = true; }
    else if (apa === 'lapak') { const k = bebas(); if (!k) return; const lx = t.x - s * .95, lz = t.z - c * .95; if (D.diAir(lx, lz) || D.diDalam(lx, lz, .9) || D.masukJalan(lx, lz, .6, 9)) return; this.pasang(k, t.x, t.z, t.r + Math.PI, 'diam', t.p, apa); k.m.geometry = this.gLapak; k.m.position.set(lx, .09, lz); k.m.rotation.y = t.r + Math.PI; k.m.visible = true; }
    else { const a = bebas(); if (!a) return; this.pasang(a, t.x, t.z, Math.atan2(c, -s), 'ngobrol', t.p, apa); const b = bebas(); if (b) this.pasang(b, t.x + c * .95, t.z - s * .95, Math.atan2(-c, s), 'ngobrol', t.p, apa); }
    const hr = this.hariKe(); if (this.sdSore !== hr) { this.sdSore = hr; this.peran.kabar('Minggu sore. Tepi danau ramai orang ngabuburit', 3400); }
  }
  // danau atau setu terdekat, untuk daftar tujuan di peta
  tujuan() { const { P } = this; this.siapkan(); let m = 1e9, r = null; for (const p of this.poli) { if (!p.danau) continue; const a = p.a; for (let i = 0; i < a.length; i += 2) { const d = Math.hypot(a[i] - P.x, a[i + 1] - P.z); if (d < m) { m = d; r = { x: a[i], z: a[i + 1] }; } } } if (!r) return null; const nm = NAMAAIR.find(q => Math.hypot(q[1] - r.x, q[2] - r.z) < q[3] + 60); return { n: `Ngabuburit di ${nm ? nm[0] : 'danau terdekat'}`, x: r.x, z: r.z }; }
  obrolSore(k) {
    const { N } = this, P = [], ada = (this.KM || []).filter(q => N.stok[q] > 0);
    if (k.apa === 'lapak') return this.tanya('Lapak takjil dadakan', satu(['Minggu sore begini ramai, Bang. Yang duduk-duduk itu belum pada beli takjil.', 'Saya cuma buka tiap Minggu. Hari lain tepi danau sepi.', 'Rezeki sudah ada yang ngatur. Tawarin saja ke yang lagi duduk.']), [['Lanjut jalan', () => '']]);
    if (ada.length && !k.beli) P.push(['Tawari takjil', () => { k.beli = 1; if (Math.random() < .28) return satu(['Makasih, Bang. Sudah bawa bekal dari rumah.', 'Nanti saja, Bang. Masih lama magribnya.']); const q = satu(ada), n = Math.min(N.stok[q], Math.random() < .4 ? 2 : 1), u = this.jual(q, n); return `Dia beli ${n} ${this.MENU[q].n.toLowerCase()}, bayar ${this.rp(u)}.`; }]);
    P.push(['Lanjut jalan', () => '']); this.tanya('Ngabuburit', k.beli ? 'Makasih ya, Bang. Selamat berbuka nanti.' : satu(SORE), P);
  }
  // ---------- ngobrol dan ikut mancing ----------
  obrol(k) {
    const { N } = this, emp = k.p && k.p.empang, lomba = emp && this.minggu() && !N.malam, P = [];
    if (lomba && !(N.lombaHari === this.hariKe())) P.push([`Ikut lomba, daftar ${this.rp(20000)}`, () => this.mulai(k, 1)]);
    P.push([`Ikut mancing, sewa joran ${this.rp(5000)}`, () => this.mulai(k, 0)], ['Dapat apa hari ini?', () => satu(['Baru dua mujair. Yang gede masih malu-malu.', 'Nihil, Bang. Tapi hati tenang.', 'Tadi dapat lele sejengkal. Sisanya nyamuk.', 'Tiga nila. Lumayan buat lauk buka.'])], ['Lanjut jalan', () => '']);
    this.tanya(lomba ? 'Lomba mancing hari Minggu' : emp ? 'Pemancingan' : 'Pemancing', lomba ? 'Pesertanya sudah berjejer. Enam kali lempar, ikan paling berat yang menang.' : satu(OMONG), P);
  }
  hariKe() { return this.hari() || -1 - this.dow(); }
  mulai(k, lomba) {
    const { N } = this, by = lomba ? 20000 : 5000; if (N.uang < by) return 'Uangmu tidak cukup.'; N.uang -= by; if (lomba) N.lombaHari = this.hariKe();
    this.F = { k, lomba, sisa: lomba ? 6 : 5, ikan: [], sampah: 0, fase: '' }; setTimeout(() => this.lempar(), 80); return false;
  }
  tulis(j, p) { const h = document.querySelector('#lembar h2'), e = document.querySelector('#lembar p'); if (h && j) h.textContent = j; if (e) e.innerHTML = p; }
  lempar() {
    const F = this.F; if (!F) return; if (F.sisa <= 0) return this.hasil(); F.fase = 'tunggu'; F.kena = 0; const tunggu = acak(2400, 7000);
    const dapat = F.ikan.length ? `Sudah dapat ${F.ikan.length} ekor. ` : '';
    this.tanya(F.lomba ? 'Lomba mancing' : 'Mancing', `${dapat}Umpan dilempar, sisa ${F.sisa} kali. Tunggu pelampungnya tenggelam, baru tarik.`, [['Tarik', () => this.tarik()], ['Sudah, cukup', () => { this.henti(); setTimeout(() => this.hasil(), 60); return false; }]]);
    this.henti(); F.t1 = setTimeout(() => { if (this.F !== F || F.fase !== 'tunggu') return; F.fase = 'gigit'; F.kena = performance.now(); this.suara.koin(); this.tulis('Pelampung tenggelam!', '<b>Tarik sekarang!</b>'); F.t2 = setTimeout(() => { if (this.F !== F || F.fase !== 'gigit') return; this.lewat('Telat. Umpannya habis dimakan, ikannya pergi.'); }, 1250); }, tunggu);
  }
  henti() { const F = this.F; if (F) { clearTimeout(F.t1); clearTimeout(F.t2); clearTimeout(F.t3); } }
  lewat(teks) { const F = this.F; if (!F) return; this.henti(); F.fase = 'jeda'; F.sisa--; this.N.menit += 4; this.tulis('', teks); F.t3 = setTimeout(() => this.lempar(), 1500); }
  tarik() {
    const F = this.F; if (!F || F.fase === 'jeda') return false;
    if (F.fase === 'tunggu') { this.suara.salah(); this.lewat('Kecepetan. Pelampungnya belum tenggelam, ikannya kabur.'); return false; }
    if (Math.random() < .14) { F.sampah++; this.lewat(`Berat juga. Ternyata ${satu(SAMPAH)}. Kamu buang ke tempat sampah.`); return false; }
    let r = Math.random() * 93, I = IKAN[0]; for (const q of IKAN) { if ((r -= q[4]) < 0) { I = q; break; } } const ons = Math.round(acak(I[1], I[2]) * 2) / 2; F.ikan.push([I[0], ons, I[3]]); this.suara.koin();
    this.lewat(`Dapat ${I[0]} ${String(ons).replace('.', ',')} ons.`); return false;
  }
  hasil() {
    const F = this.F, { N } = this; if (!F) return; this.henti(); this.F = null; const berat = F.ikan.reduce((s, q) => s + q[1], 0), top = F.ikan.reduce((m, q) => Math.max(m, q[1]), 0), ons = v => String(v).replace('.', ',');
    let teks = F.ikan.length ? `Dapat ${F.ikan.length} ekor, total ${ons(berat)} ons. ` : 'Belum rezeki, tidak dapat ikan. ';
    if (F.lomba) { const lawan = [1, 2, 3, 4, 5].map(() => Math.round(acak(1.5, 8) * 2) / 2).sort((a, b) => b - a), urut = lawan.filter(v => v >= top).length + 1, hadiah = top > 0 ? [150000, 75000, 40000][urut - 1] || 0 : 0;
      teks += top > 0 ? `Ikan terberatmu ${ons(top)} ons, urutan ke-${urut} dari 6 peserta. ` : 'Tanpa ikan, kamu tidak masuk hitungan juri. '; if (hadiah) { N.uang += hadiah; teks += `Hadiahnya ${this.rp(hadiah)}. `; this.peran.nama(urut === 1 ? 3 : 1); } else if (top > 0) teks += 'Belum dapat hadiah. '; }
    /* ikan tidak jadi uang. Dibakar di tempat lalu dibawa buat lauk buka, kalau kantong atau tas masih muat */
    if (F.ikan.length) { const bk = this.bekal && this.bekal(); if (bk && !bk.penuh()) { bk.simpan('Ikan bakar', Math.round(Math.min(46, 14 + berat * 3)), 0); teks += `Ikannya dibakar di tempat lalu dibungkus buat lauk buka. Sudah masuk ${bk.wadah()}.`; } else teks += 'Bawaanmu sudah penuh, jadi ikannya kamu bagi ke pemancing sebelah buat lauk buka.'; }
    this.tanya(F.lomba ? 'Lomba selesai' : 'Selesai mancing', teks, [['Lanjut', () => '']]);
  }
}
Mancing.prototype.DUDUK = -.2;
