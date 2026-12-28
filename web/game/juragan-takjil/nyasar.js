// Kejadian lucu di lapak: bola nyasar ke gerobak dan layangan putus nyangkut di spanduk.
// Anak-anaknya hanya terdengar dari jauh, tidak pernah berada di dekat kendaraan atau perkelahian.
import * as THREE from 'three';
import { LAPANG } from './lapangan.js';
const acak = (a, b) => a + Math.random() * (b - a), satu = a => a[Math.floor(Math.random() * a.length)];
export class Nyasar {
  constructor(c) { Object.assign(this, c); this.V = new THREE.Vector3(); this.V2 = new THREE.Vector3(); }
  bersih() { if (this.b) this.b.visible = false; if (this.k) this.k.visible = false; if (this.sp) { this.sp.rotation.z = 0; this.sp = null; } this.g().rotation.z = 0; this.f = ''; this.gantung = 0; }
  titik(l, a, y, b, v = new THREE.Vector3()) { const q = this.lok(l, a, b); return v.set(q.x, y + .2, q.z); }
  langkah(dt) {
    if (!(dt > 0)) return; dt = Math.min(dt, .1); const { N } = this, l = N.lapak; if (!l) { if (this.l) { this.l = null; this.bersih(); } return; } if (this.l !== l) { this.l = l; this.bersih(); this.tg = acak(9, 16); }
    const K = N.kejadian; if (this.f) return this.main(dt, l); if (this.gantung) this.goyang(l); if (N.jeda || N.menit > 1052 || N.menit < 890 || N.hujan > .25 || N.malam || (this.tg -= dt) > 0) return; this.tg = acak(24, 40);
    if (K.nyB === undefined) { K.nyB = Math.random() < .75 ? 0 : 1; K.nyL = Math.random() < .75 ? 0 : 1; } const L = []; if (!K.nyB) L.push('nyB'); if (!K.nyL) L.push('nyL'); if (!L.length) return; const p = satu(L); K[p] = 1; p === 'nyB' ? this.mulaiBola(l) : this.mulaiLayang(l);
  }
  mulaiBola(l) {
    if (!this.b) { this.b = this.lapanganKp.bolaBaru(); this.scene.add(this.b); } const s = this.s = Math.random() < .5 ? -1 : 1; this.asal = this.titik(l, s * 8, 1.4, 11); { const d = LAPANG.map(q => [Math.hypot(q[0] - l.x, q[1] - l.z), q]).sort((a, b) => a[0] - b[0])[0]; if (d[0] < 45) this.asal.set(d[1][0], 1.4, d[1][1]); }
    this.kena = this.titik(l, s * .5, .8, .62); this.diam = this.titik(l, s * 2.2, -.08, 1.05); this.f = 'bola'; this.t = 0; this.b.visible = true; this.b.position.copy(this.asal); this.tulis(this.asal, 'Awaaas, bolanya!', '#ffd21f');
  }
  mulaiLayang(l) {
    if (!this.k) { this.k = this.lapanganKp.layangan({ x: LAPANG[0][0] }, Math.floor(Math.random() * 4)); this.k.tl.visible = false; this.k = this.k.m; this.k.scale.setScalar(1.05); } const s = this.s = Math.random() < .5 ? -1 : 1; this.asal = this.titik(l, s * 7, 13, 9); this.kena = this.titik(l, s * .95, 2.52, 1.07); this.f = 'layang'; this.t = 0; this.k.visible = true; this.k.position.copy(this.asal); this.tulis(this.titik(l, 0, 2.2, 2), 'Putuuus! Kejar!', '#ffd21f');
  }
  goyang(l) { const t = performance.now() / 1000; this.k.position.copy(this.kena); this.k.rotation.set(-.12, l.rot, this.s * -.38 + Math.sin(t * 1.9) * .07, 'YXZ'); }
  main(dt, l) {
    const g = this.g(); this.t += dt; const t = this.t;
    if (this.f === 'bola') {
      const A = .95; if (t < A) { const u = t / A; this.b.position.lerpVectors(this.asal, this.kena, u); this.b.position.y += Math.sin(u * Math.PI) * 2.4; } else { if (!this.bk) { this.bk = 1; this.suara.nada(105, .16, .4, 'sine'); this.suara.nada(420, .07, .1, 'triangle', .03); this.tulis(this.kena, 'DUNG!', '#fff'); } const u = Math.min(1, (t - A) / 1.1), h = Math.abs(Math.cos(u * 9.4)) * (1 - u) ** 2 * .75; this.b.position.lerpVectors(this.kena, this.diam, 1 - (1 - u) ** 2); this.b.position.y = this.diam.y + .2 + h; g.rotation.z = Math.sin((t - A) * 26) * .022 * Math.exp(-(t - A) * 3.4); } this.b.rotation.x += dt * 9 * Math.max(0, 1 - t / 2); this.b.rotation.z += dt * 6 * Math.max(0, 1 - t / 2);
      if (t > 2.5 && !this.N.jeda) { this.bk = 0; g.rotation.z = 0; this.f = 'tunggu'; this.tulis(this.asal, 'Baaang, bolanya, Bang!', '#ffd21f'); this.tanyaBola(l); }
    } else if (this.f === 'balik') { const u = Math.min(1, t / 1.05); this.b.position.lerpVectors(this.diam, this.asal, u); this.b.position.y += .2 + Math.sin(u * Math.PI) * 3.4; this.b.rotation.x -= dt * 11; if (u >= 1) { this.b.visible = false; this.f = ''; this.tulis(this.asal, this.ucap, '#fff'); } }
    else if (this.f === 'layang') { const A = 4.2, u = Math.min(1, t / A), e = u * u * (3 - 2 * u), w = (1 - u) * 2.2; this.k.position.lerpVectors(this.asal, this.kena, e); this.k.position.x += Math.sin(t * 2.6) * w; this.k.position.z += Math.cos(t * 2.1) * w * .6; this.k.position.y += Math.sin(t * 3.4) * w * .3; this.k.rotation.set(-.12 - (1 - u) * .7, l.rot + Math.sin(t * 2.2) * (1 - u), this.s * -.38 * e + Math.sin(t * 2.6) * (1 - u) * .8, 'YXZ'); if (u >= 1) { this.gantung = 1; this.goyang(l); if (t > A + .9 && !this.N.jeda) { this.f = 'tunggu'; this.tanyaLayang(); } } }
    else if (this.f === 'turun') { this.k.position.y -= dt * 2.4; this.k.rotation.z += dt * 1.6; if (t > .9) { this.k.visible = false; this.f = ''; } }
    else if (this.f === 'tunggu' && !this.N.jeda && t > 9) { this.f = ''; if (this.b) this.b.visible = false; } /* kartu tertutup tanpa pilihan */
  }
  tendang(u) { this.ucap = u; this.f = 'balik'; this.t = 0; this.suara.nada(130, .09, .3, 'sine'); }
  tanyaBola() {
    const { N } = this, k = this.terbanyak(), ada = N.stok[k] >= 3, n = this.MENU[k].n.toLowerCase(), P = [['Tendang balik bolanya', () => { this.nama(1); this.tendang('Makasih, Baaang!'); return 'Tendanganmu melengkung manis. Dari lapangan terdengar sorakan, "Wih, mantan pemain, ya?"'; }]];
    if (ada) P.push([`Balikin, titip 3 ${n} juga`, () => { N.stok[k] -= 3; N.rugi += 3 * this.MENU[k].modal; this.nama(2); this.tambah(2); this.tendang('Abangnya baik bangeeet!'); return `Kakaknya datang mengambil 3 ${n} buat dimakan pas magrib. Tidak lama kemudian orang tuanya ikut mampir ke lapakmu.`; }]);
    P.push(['Ngomel dulu, baru balikin', () => { this.nama(-1); this.tendang('Abangnya galaaak!'); return 'Kamu ngomel panjang lebar. Bolanya tetap kamu balikin juga.'; }]); this.tanya('Bola nyasar ke gerobak', 'Bola anak-anak dari lapangan mental ke gerobakmu. Untung dagangannya tidak ada yang tumpah.', P);
  }
  tanyaLayang() {
    this.tanya('Layangan nyangkut di spanduk', 'Ada layangan putus, dan nyangkutnya pas di spanduk lapakmu. Orang yang lewat sampai ikut ketawa.', [['Lepas pelan-pelan, balikin', () => { this.gantung = 0; this.f = 'turun'; this.t = 0; this.nama(1); return 'Layangannya utuh. Yang mengejar sampai bilang makasih tiga kali.'; }], ['Biarkan jadi hiasan', () => { this.f = ''; this.tambah(1); return 'Lumayan, lapakmu jadi gampang dikenali. Yang lewat pada menengok.'; }], ['Tarik saja sekuatnya', () => { this.gantung = 0; this.f = 'turun'; this.t = 0; this.sp = this.g().children[1]; this.sp.rotation.z = this.s * -.085; return 'Layangannya lepas, tapi spandukmu ikut miring. Biarlah, namanya juga usaha.'; }]]);
  }
}
