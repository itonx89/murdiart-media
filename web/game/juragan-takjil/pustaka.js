// kendaraan dari model 3D seniman dan hasil pindai motor asli (lisensi CC BY, daftar pembuatnya di aset/kredit.txt)
import * as THREE from 'three';
import { bahanPolos } from './rupa.js';
import { Bentuk } from './dunia.js';
import { tambahan } from './motor.js';
import { plat } from './mobil.js';
import { huruf, rodaMotor } from './kendaraan.js';
import { ambilBiner } from './ambil.js';
let H = null, B = null, W = [.003, .002]; const S = {}, mt = {};
export async function muatPustaka(dasar = 'aset/') {
  const [b, t] = await Promise.all([ambilBiner(dasar + 'kendaraan.bin'), new THREE.TextureLoader().loadAsync(dasar + 'kendaraan.webp')]);
  const n = new DataView(b).getUint32(0, true); H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); B = b.slice(4 + n); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.premultiplyAlpha = false; t.anisotropy = 4; S.t = t; W = [6 / H.ukuran[0], 6 / H.ukuran[1]];
}
export const adaPustaka = n => !!(H && H.m[n]);
const lin = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); });
function baca(n, jauh) { const q = H.m[n][jauh ? 'far' : 'near'], k = q.n; return { n: k, p: new Int16Array(B, q.p, k * 3), nr: new Int8Array(B, q.nr, k * 3), c: new Uint8Array(B, q.c, k * 3), b: new Int8Array(B, q.b, k * 3), uv: new Uint16Array(B, q.uv, k * 2), i: q.w === 4 ? new Uint32Array(B, q.i, q.k) : new Uint16Array(B, q.i, q.k) }; }
// Roda tiap model dicari dari bentuknya: kumpulan titik yang menyentuh tanah menandai letak poros, lalu jari-jarinya diukur dari titik tertinggi ban tepat di atas poros
const RD = {}; export const rodaUji = () => RD; export const rodaUkur = n => rodaModel(n, baca(n));
function rodaModel(n, q) { if (RD[n]) return RD[n]; const k = q.n, p = q.p, F = new Float32Array(k * 3), X = i => Math.abs(p[i * 3] / 4000), Y = i => p[i * 3 + 1] / 4000, Zq = i => p[i * 3 + 2] / 4000; let y0 = 1e9; for (let i = 0; i < k; i++) y0 = Math.min(y0, Y(i)); const zs = []; for (let i = 0; i < k; i++) if (Y(i) < y0 + .07) zs.push([Zq(i), X(i)]); zs.sort((a, b) => a[0] - b[0]); let G = [], g = null; for (const [z, x] of zs) { if (!g || z - g.z1 > .2) { g = { z0: z, z1: z, x0: x, x1: x, n: 0 }; G.push(g); } g.z1 = z; g.n++; g.x0 = Math.min(g.x0, x); g.x1 = Math.max(g.x1, x); }
  G = G.filter(g2 => g2.z1 - g2.z0 >= .12 && g2.n >= 6 && g2.x1 - g2.x0 <= .55); const W = []; if (!G.length) return RD[n] = { F, W, R: .3 }; const xa = Math.max(...G.map(g2 => g2.x0)) - .03, xb = Math.max(...G.map(g2 => g2.x1)) + .012, hs = new Uint16Array(234);
  for (const g2 of G) { const zc = (g2.z0 + g2.z1) / 2, B = []; for (let i = 0; i < k; i++) if (X(i) >= xa && X(i) <= xb && Math.abs(Zq(i) - zc) < .6 && Y(i) - y0 < 1.2) B.push([Zq(i) - zc, Y(i) - y0]);
    /* tinggi poros: saat titik pusatnya tepat, titik ban dan pelek mengumpul di beberapa lingkaran saja, jadi sebaran jaraknya paling tajam */ let bs = -1, cy = .3; for (let c = .2; c < .62; c += .002) { hs.fill(0); let nn = 0, sk = 0; for (const [dz, dy] of B) { const d = Math.hypot(dz, dy - c); if (d < c + .012) { hs[Math.floor(d / .003)]++; nn++; } } if (nn < 30) continue; for (let q2 = 0; q2 < 234; q2++) sk += hs[q2] * hs[q2]; sk /= nn; if (sk > bs) { bs = sk; cy = c; } }
    /* jari-jari = lingkaran terluar yang ramai di sekitar tinggi poros (ban menyinggung tanah) */ hs.fill(0); let mx = 0; for (const [dz, dy] of B) { const q2 = Math.floor(Math.hypot(dz, dy - cy) / .003); if (q2 < 234) { hs[q2]++; } } for (let q2 = 0; q2 < 234; q2++) mx = Math.max(mx, hs[q2]); let R = cy; for (let q2 = 0; q2 < 234; q2++) if (Math.abs(q2 * .003 - cy) < .03 && hs[q2] >= mx * .25) R = q2 * .003 + .003; W.push({ z: zc, y: y0 + cy, R, xa, xb }); }
  { /* roda satu kendaraan sama besar. Kalau satu poros terukur lebih besar, yang terukur itu lengkung spakbornya, jadi pakai ukuran terkecil */ const Rm = Math.min(...W.map(w => w.R)), ym = Math.min(...W.map(w => w.y)); for (const w of W) { w.R = Rm; w.y = ym; } }
  for (let i = 0; i < k; i++) for (const w of W) if (X(i) >= w.xa && X(i) <= w.xb && (Y(i) - w.y) ** 2 + (Zq(i) - w.z) ** 2 <= (w.R + .004) ** 2) { F[i * 3] = 1; F[i * 3 + 1] = w.y; F[i * 3 + 2] = w.z; break; }
  return RD[n] = { F, W, R: W.reduce((s2, w) => s2 + w.R, 0) / W.length }; }
// gabungkan model dengan tambahan buatan sendiri (boks, helm, pelat, papan trayek)
export function bentukPustaka(n, { jauh = 0, b = null, dz = 0, dy = 0, sk = 1, cat = null, warna = null } = {}) {
  /* motor hasil pindai: ban dan sepatbornya menyatu, jadi roda yang berputar dipasang sebagai roda baru yang menutupi roda pindaian. Letak poros, jari-jari, dan setengah tebal ban diukur dari tiap model */ const RM = !jauh && { matik: [-.615, .673, .256, .052], bebek: [-.58, .67, .293, .047], vespa: [-.548, .668, .228, .05] }[n]; if (RM) { b = b || new Bentuk(); for (const zr of [RM[0], RM[1]]) rodaMotor(b, RM[2] * sk + dy, zr * sk + dz, (RM[2] + .008) * sk, RM[3] * sk); } /* bus: empat roda baru dipasang sedikit di luar kulit bodi, karena ban hasil pindainya rata dengan bodi. Letak poros dan jari-jari diukur dari modelnya */ const RB = !jauh && n === 'bus' && [-2.252, 3.323, .47, 1.0, .125]; if (RB) { b = b || new Bentuk(); for (const zr of [RB[0], RB[1]]) for (const sx of [-1, 1]) { b.di(sx * RB[3] * sk, 0, 0, 0); rodaMotor(b, RB[2] * sk + dy, zr * sk + dz, RB[2] * sk, RB[4] * sk); } b.di(0, 0, 0, 0); }
  const q = baca(n, jauh), nb = b ? b.p.length / 3 : 0, N = q.n + nb, P = new Float32Array(N * 3), R = new Float32Array(N * 3), C = new Float32Array(N * 3), U = new Float32Array(N * 2), Z = new Float32Array(N * 3), I = new Uint32Array(q.i.length + (b ? b.i.length : 0));
  for (let i = 0; i < q.n; i++) { for (let j = 0; j < 3; j++) { P[i * 3 + j] = q.p[i * 3 + j] / 4000 * sk + (j === 1 ? dy : j === 2 ? dz : 0); R[i * 3 + j] = q.nr[i * 3 + j] / 127; C[i * 3 + j] = lin[q.c[i * 3 + j]]; Z[i * 3 + j] = j === 2 ? q.b[i * 3 + 2] : q.b[i * 3 + j] / 100; } U[i * 2] = q.uv[i * 2] / 65535; U[i * 2 + 1] = q.uv[i * 2 + 1] / 65535; } I.set(q.i);
  if (b) { P.set(b.p, q.n * 3); R.set(b.n, q.n * 3); C.set(b.c, q.n * 3); if (b.bh.length === nb * 3) Z.set(b.bh, q.n * 3); for (let i = q.n; i < N; i++) { U[i * 2] = W[0]; U[i * 2 + 1] = W[1]; } for (let i = 0; i < b.i.length; i++) I[q.i.length + i] = b.i[i] + q.n; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(R, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('bh', new THREE.BufferAttribute(Z, 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
  if (!jauh) { /* tanda roda: mobil dari bentuk modelnya (bus tidak, kulit bodinya rata dengan ban), motor dari roda baru yang dipasang di atas */ const F = new Float32Array(N * 3); let rR = .3; if (!RM && n !== 'bus') { const rd = rodaModel(n, q); rR = rd.R * sk; for (let i = 0; i < q.n; i++) if (rd.F[i * 3]) { F[i * 3] = 1; F[i * 3 + 1] = rd.F[i * 3 + 1] * sk + dy; F[i * 3 + 2] = rd.F[i * 3 + 2] * sk + dz; } } if (RM) rR = RM[2] * sk; if (RB) rR = RB[2] * sk; for (const [i0, i1, cy, cz] of (b && b.rodaR) || []) for (let i = i0; i < i1; i++) { F[(q.n + i) * 3] = 1; F[(q.n + i) * 3 + 1] = cy; F[(q.n + i) * 3 + 2] = cz; } g.setAttribute('roda', new THREE.BufferAttribute(F, 3)); g.userData.rR = rR; }
  if (cat) { const c = new THREE.Color(cat), A = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const s = i < q.n; A[i * 4] = s ? c.r : 1; A[i * 4 + 1] = s ? c.g : 1; A[i * 4 + 2] = s ? c.b : 1; } g.setAttribute('cat', new THREE.BufferAttribute(A, 4)); } return g;
}
export const bahanPustaka = () => mt.a || (mt.a = bahanPolos({ map: S.t }, { ragam: 1, peta: 1 }));
// bahan tersendiri untuk satu kendaraan yang rodanya diputar lewat sudut milik bahan itu (motor pemain, ambulans)
export const bahanPustakaPutar = () => { const m = bahanPolos({ map: S.t }, { ragam: 1, peta: 1 }); m.userData.putar = { value: 0 }; return m; };
// corak mobil patroli lalu lintas: dasar putih, pita biru dengan panah putih, tulisan di pintu dan kap mesin
let mPol = null; export function bahanPolisi(badan) {
  if (mPol) return mPol; const k = document.createElement('canvas'); k.width = 2048; k.height = 1024; const c = k.getContext('2d'), BR = '#12357f', F = 'italic 900 118px Arial, Helvetica, sans-serif'; c.clearRect(0, 0, 2048, 1024);
  /* setengah bawah kanvas = sisi mobil, depan di kiri atau kanan mengikuti sisinya */
  { const y = q => 1024 - q * 512; c.fillStyle = BR; c.beginPath(); c.moveTo(0, y(.5)); c.lineTo(2048, y(.6)); c.lineTo(2048, y(.27)); c.lineTo(0, y(.27)); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) for (const [a, n] of [[60, 1], [1500, 1]]) { const x = a + i * 54; if (i > 7) continue; c.beginPath(); c.moveTo(x, y(.29)); c.lineTo(x + 26, y(.29)); c.lineTo(x + 56, y(.355)); c.lineTo(x + 26, y(.42)); c.lineTo(x, y(.42)); c.lineTo(x + 30, y(.355)); c.fill(); } c.font = F; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POLISI', 1020, y(.425)); c.fillStyle = '#ffffff'; c.fillRect(0, y(.262), 2048, 6); }
  /* setengah atas = dilihat dari atas, kap mesin di ujung depan */
  { c.fillStyle = BR; c.fillRect(0, 0, 2048, 512); c.fillStyle = '#f3f5f6'; c.beginPath(); c.moveTo(560, 0); c.lineTo(1488, 0); c.lineTo(1330, 150); c.lineTo(718, 150); c.fill(); c.fillRect(420, 168, 1208, 210); c.fillStyle = '#fff'; c.fillRect(0, 158, 2048, 4); }
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; mPol = bahanPolos({ map: S.t }, { ragam: 1, peta: 1, corak: t, badan }); return mPol;
}
// motor: jenis di game dipetakan ke model hasil pindai
const JM = { matik: ['matik', 1.08, .0], maxi: ['matik', 1.13, -.02], listrik: ['matik', 1.04, 0], bebek: ['bebek', 1.03, 0], sport: ['bebek', 1.03, 0], retro: ['vespa', 1.12, .02] };
export const adaMotor = j => !!(JM[j] && adaPustaka(JM[j][0]));
export function motorPustaka(j, { cat = null, o = {}, b = null, jauh = 0 } = {}) { const [n, sk, dz] = JM[j]; if (!jauh || o.boks || o.rak) { b = b || new Bentuk(); tambahan(b, { ...o, stiker: 0 }, [cat || '#ffffff', .2, .15, cat ? 0 : -1]); } return bentukPustaka(n, { sk, dz, b, jauh, cat }); }
function ujung(n, y, d) { const q = baca(n, 0); let z = 0; for (let i = 0; i < q.n; i++) if (Math.abs(q.p[i * 3]) < 900 && Math.abs(q.p[i * 3 + 1] - y * 4000) < 300) z = Math.max(z, q.p[i * 3 + 2] * d); return z / 4000; }
// pelat nomor, papan trayek angkot, lampu taksi
const PL = { kota: [.36, .7], keluarga: [.42, .82], jelajah: [.42, .84], tangguh: [.66, .62], banban: [.4, .82], sedan: [.4, .78], mungil: [.3, .7], pikap: [.52, .5], boks: [.42, .5], boks2: [.44, .5], bus: [.6, .7], angkot: [.42, .6] };
export function mobilPustaka(n, { jauh = 0, kode = '', taksi = 0, kuning = 0, sk = 1 } = {}) {
  const b = new Bentuk(), [a, k] = PL[n]; plat(b, a - .075, ujung(n, a, 1) + .012, 1, kuning, !jauh); plat(b, k - .075, -ujung(n, k, -1) - .012, -1, kuning, !jauh);
  if (kode) { b.bahan(.5); b.kotak(0, 1.86, .74, .86, .22, .06, '#f7f3e4'); b.kotak(0, 1.52, -ujung(n, 1.55, -1) - .02, .5, .16, .012, '#f7f3e4'); if (!jauh) { huruf(b, kode, 0, 1.89, .774, .032, 1, '#c3121a'); huruf(b, kode, 0, 1.89, .706, .032, -1, '#c3121a'); huruf(b, kode, 0, 1.545, -ujung(n, 1.55, -1) - .029, .023, -1, '#c3121a'); } b.bahan(); }
  if (taksi) { b.bahan(.3, 0, .4); b.kotak(0, 1.46, -.05, .5, .13, .16, '#fff6d8'); b.bahan(); } return bentukPustaka(n, { jauh, b, sk });
}
