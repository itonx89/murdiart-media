// Komplek pemakaman. Letak dan batas lahannya dari OpenStreetMap (landuse=cemetery, amenity=grave_yard), nama hanya yang tercatat di peta.
// Bentuk makam, tembok keliling, gapura, dan pohon kamboja adalah bentuk umum pemakaman di Jabodetabek, bukan salinan tiap lokasi.
// Makam membujur utara selatan dengan sedikit serong, kepala di utara, seperti lazimnya pemakaman muslim di sini.
import * as THREE from 'three';
import { Bentuk } from './dunia.js';
import { bahanPolos } from './rupa.js';
import { huruf } from './kendaraan.js';
const AZ = 2.705, UX = Math.sin(AZ), UZ = Math.cos(AZ), VX = Math.cos(AZ), VZ = -Math.sin(AZ);
const KRM = ['#e9ebe8', '#9cc3d6', '#8fc0a0', '#2b2d30', '#e3d9bf', '#c9cdd0', '#7fb3c8'];
const acak = (a, b, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
const dalam = (t, x, z) => { let c = 0; for (let i = 0, j = t.length - 1; i < t.length; j = i++) { const a = t[i], b = t[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export class Makam {
  constructor(c) {
    Object.assign(this, c); const { D, data } = this; this.L = data.makam.map((m, i) => { const xs = m.t.map(q => q[0]), zs = m.t.map(q => q[1]); return { ...m, i, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }; });
    for (const m of this.L) D.larang.push([m.x, m.z, Math.sqrt(m.a / 3.14) + 6, 0]);
  }
  gerbang(m) { // titik keliling yang paling dekat ke jalan
    const { D } = this, t = m.t, n = t.length; let bs = null;
    for (let i = 0; i < n; i++) { const a = t[i], b = t[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 7) continue; for (let s = 3.5; s <= L - 3.5; s += 3) { const x = a[0] + (b[0] - a[0]) * s / L, z = a[1] + (b[1] - a[1]) * s / L; if (D.diAspal(x, z, 0) || D.diAspal(x, z, 1) || D.diDalam(x, z, 1.5)) continue; const q = D.jalanDekat(x, z, j => j.w > 2.6 && !j.naik); if (!q || q.d > 30) continue; if (!bs || q.d < bs.d) bs = { x, z, d: q.d, ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, qx: q.x, qz: q.z }; } }
    if (bs) { let nx = bs.uz, nz = -bs.ux; if ((bs.qx - bs.x) * nx + (bs.qz - bs.z) * nz < 0) { nx = -nx; nz = -nz; } bs.r = Math.atan2(nx, nz); } return bs;
  }
  bangun(m) {
    const { D } = this, b = new Bentuk(), t = m.t, n = t.length, G = m.g === undefined ? (m.g = this.gerbang(m)) : m.g, pd = [];
    const bebas = (x, z, r) => !(D.diAspal(x, z, 0) || D.diAspal(x, z, 1) || D.diDalam(x, z, r) || D.diAir(x, z));
    // tembok keliling setinggi dada, berlumut di kaki, terputus di jalan dan di gerbang
    for (let i = 0; i < n; i++) { const a = t[i], c = t[(i + 1) % n], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 1.5) continue; const k = Math.ceil(L / 3), ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L, r = Math.atan2(-uz, ux); let mulai = -1; const tutup = j => { if (mulai < 0) return; const s0 = mulai * L / k, s1 = j * L / k, mx = a[0] + ux * (s0 + s1) / 2, mz = a[1] + uz * (s0 + s1) / 2; if (!m.padat) pd.push([mx, mz, Math.cos(r), -Math.sin(r), (s1 - s0) / 2, .16]); mulai = -1; };
      for (let j = 0; j < k; j++) { const s = (j + .5) * L / k, x = a[0] + ux * s, z = a[1] + uz * s; if (!bebas(x, z, .25) || (G && Math.hypot(x - G.x, z - G.z) < 3.4)) { tutup(j); continue; } if (mulai < 0) mulai = j; const y = D.tinggi(x, z); b.di(x, y, z, r); b.bahan(.9); b.kotak(0, 0, 0, L / k + .02, 1.05, .2, (i + j) % 3 ? '#d6d2c4' : '#cdc9ba'); b.kotak(0, 0, 0, L / k + .02, .22, .24, '#8f9a80'); b.kotak(0, 1.05, 0, L / k + .02, .08, .3, '#b9b5a6'); if (j % 2 === 0) b.kotak(-L / k / 2, 0, 0, .3, 1.3, .3, '#c4c0b2'); } tutup(k); }
    if (G) { // gapura bernama
      const nm = m.n || 'PEMAKAMAN', s = Math.min(.11, 5 / (nm.length * 4)); b.di(G.x, D.tinggi(G.x, G.z), G.z, G.r); b.bahan(.85); for (const sx of [-1, 1]) { b.kotak(sx * 2.9, 0, 0, .7, 3.3, .7, '#d6d2c4'); b.kotak(sx * 2.9, 0, 0, .86, .4, .86, '#8f9a80'); b.kotak(sx * 2.9, 3.3, 0, .9, .16, .9, '#b9b5a6'); if (!m.padat) pd.push([G.x + Math.cos(G.r) * sx * 2.9, G.z - Math.sin(G.r) * sx * 2.9, Math.cos(G.r), -Math.sin(G.r), .4, .4]); }
      b.bahan(.6); b.kotak(0, 2.55, 0, 5.4, .8, .22, '#0b5a3a'); b.kotak(0, 3.35, 0, 6.6, .14, .5, '#b9b5a6'); for (const d of [1, -1]) huruf(b, nm, 0, 2.95 - s * 2.5, d * .12, s, d, '#f4f3ee'); b.bahan(.85); b.kotak(0, 0, 0, 5.1, .05, 3, '#b9b0a0');
    }
    // makam berderet, disisakan lorong untuk peziarah
    const kor = t.map(q => [q[0] * UX + q[1] * UZ, q[0] * VX + q[1] * VZ]), u0 = Math.min(...kor.map(q => q[0])), u1 = Math.max(...kor.map(q => q[0])), v0 = Math.min(...kor.map(q => q[1])), v1 = Math.max(...kor.map(q => q[1])); let jm = 0;
    for (let iu = 0, u = u0 + 2.2; u < u1 - 1.6; u += 3.4, iu++) for (let iv = 0, v = v0 + 1.8; v < v1 - 1.2; v += 2.4, iv++) {
      const lorong = iv % 7 === 3 || iu % 9 === 4, h = acak(iu, iv, m.i), x = u * UX + v * VX + (acak(iv, iu, 3) - .5) * .3, z = u * UZ + v * VZ + (acak(iu, iv, 5) - .5) * .3;
      if (!dalam(t, x, z) || !dalam(t, x + UX * 1.7, z + UZ * 1.7) || !dalam(t, x - UX * 1.7, z - UZ * 1.7) || !dalam(t, x + VX * 1.3, z + VZ * 1.3) || !dalam(t, x - VX * 1.3, z - VZ * 1.3)) continue; if (!bebas(x, z, 1.5) || (G && Math.hypot(x - G.x, z - G.z) < 5.5)) continue; const y = D.tinggi(x, z);
      if (lorong) { if ((iu * 3 + iv) % 11 === 2) this.kamboja(b, x, y, z, 2.6 + h * 1.2); continue; } if (h < .07) continue; jm++; b.di(x, y, z, AZ + (h - .5) * .08); const w = KRM[Math.floor(acak(iv, iu, 9) * KRM.length)];
      if (h < .5) { b.bahan(.3, .05); b.kotak(0, 0, 0, .84, .3, 1.95, w, { t: .9 }); b.bahan(.95); b.kotak(0, .3, 0, .46, .03, 1.5, h < .3 ? '#6a8f45' : '#7a6248'); b.bahan(.3, .05); b.kotak(0, .3, .84, .5, .52, .1, w, { t: .82 }); b.kotak(0, .3, -.84, .3, .26, .08, w); }
      else if (h < .82) { b.bahan(.95); b.elips(0, .02, 0, .44, .2, .96, h < .68 ? '#7d6549' : '#5d8a3c', 6, 4); b.bahan(.8); const k = h < .6 ? '#6b4a2f' : '#d8d4c8'; b.kotak(0, 0, .95, .24, .5, .06, k); b.kotak(0, 0, -.95, .2, .34, .06, k); }
      else { b.bahan(.9); b.kotak(0, 0, 0, .8, .17, 1.9, '#9a9a94'); b.bahan(.95); b.kotak(0, .17, 0, .56, .03, 1.6, '#5d8a3c'); b.bahan(.8); b.kotak(0, .17, .85, .4, .42, .09, '#b9b9b2', { t: .85 }); }
    }
    b.bahan(); b.di(0, 0, 0); if (!m.padat) { D.padat.push(...pd); m.padat = 1; } m.jm = jm;
    const g = new THREE.Mesh(b.jadi(), this.pl || (this.pl = bahanPolos())); g.receiveShadow = true; g.castShadow = jm < 900; this.scene.add(g); return g;
  }
  kamboja(b, x, y, z, H) { // batang abu-abu bercabang, tajuk jarang, bunga putih
    b.di(x, y, z, x * 3 + z); b.bahan(.9); b.pipa([0, 0, 0], [0, H * .45, 0], .12, '#a39b8c', 6, .09); for (let k = 0; k < 3; k++) { const a = k * 2.09 + .4, e = [Math.cos(a) * H * .34, H * .82, Math.sin(a) * H * .34]; b.pipa([0, H * .43, 0], e, .07, '#a39b8c', 5, .04); b.bahan(.95); b.elips(e[0], e[1] + .15, e[2], H * .26, H * .14, H * .26, k % 2 ? '#3f7a3a' : '#4a8a40', 7, 4); b.bahan(.7); b.elips(e[0] + .18, e[1] + H * .16, e[2] - .1, .11, .07, .11, '#f6f2e6', 5, 3); b.elips(e[0] - .2, e[1] + H * .13, e[2] + .16, .1, .07, .1, '#f6f2e6', 5, 3); b.bahan(.9); }
  }
  langkah(P) {
    const t = performance.now(); if (t < (this.tt || 0)) return; this.tt = t + 320; const { D } = this; let n = 0;
    for (const m of this.L) { const dx = Math.max(m.x0 - P.x, 0, P.x - m.x1), dz = Math.max(m.z0 - P.z, 0, P.z - m.z1), d = Math.hypot(dx, dz); if (m.m) { m.m.visible = d < 210; if (d > 520) { this.scene.remove(m.m); m.m.geometry.dispose(); m.m = null; } continue; } if (d < 170 && !n && D.petak.get(Math.floor(m.x / 240) + ',' + Math.floor(m.z / 240))) { n++; m.m = this.bangun(m); } }
  }
}
