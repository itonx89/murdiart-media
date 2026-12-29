// Pembatas tengah Jalan Margonda Raya: kanstin beton hitam putih, pagar besi, tanaman rimbun, dan tiang lampu dua lengan.
// Letaknya dihitung dari data jalan (alat2/median.py). Pembatas terputus hanya di bukaan putar balik, simpang, dan zebra,
// jadi kendaraan tidak bisa memotong ke jalur seberang di sembarang tempat.
import * as THREE from 'three'; import { Bentuk } from './dunia.js';
const acak = i => { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
export class Median {
  constructor(scene, D, R) {
    this.M = []; this.t = 0; if (!R || !R.length) return; D.zebraSah(); const Z = D.zbS; let no = 0;
    for (const r0 of R) {
      // titik yang kena zebra dibuang, sisanya dipecah jadi potongan sekitar 48 m supaya yang jauh tidak ikut digambar
      const P = []; let cur = []; for (const p of r0) { if (Z.some(q => { const a = p[0] - q.x, b = p[1] - q.z; return Math.abs(a * q.dx + b * q.dz) < 4.2 && Math.abs(a * -q.dz + b * q.dx) < q.p / 2 + 2; })) { if (cur.length > 2) P.push(cur); cur = []; } else cur.push(p); } if (cur.length > 2) P.push(cur);
      for (const run of P) for (let a = 0; a < run.length - 1; a += 12) { const T = run.slice(a, a + 13); if (T.length < 2) continue; const b = new Bentuk(); let cx = 0, cz = 0;
        for (let i = 0; i < T.length - 1; i++, no++) { const p = T[i], q = T[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), h = Math.atan2(dx, dz), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, W = Math.max(.9, Math.min(1.5, Math.min(p[2], q[2]) - 2.4)), awal = a === 0 && i === 0, akhir = a + i === run.length - 2; cx += mx; cz += mz;
          b.di(mx, .08, mz, h); b.bahan(.9); b.kotak(0, 0, -l / 4, W, .5, l / 2 + .02, no % 2 ? '#17181a' : '#eeeee9'); b.kotak(0, 0, l / 4, W, .5, l / 2 + .02, no % 2 ? '#eeeee9' : '#17181a'); b.kotak(0, .5, 0, W - .26, .05, l, '#4b3a29');
          b.bahan(.55, .3); for (const z of [-l / 2 + .15, 0]) b.kotak(0, .5, z, .06, .82, .06, '#2c6a3b'); b.kotak(0, 1.26, 0, .05, .06, l + .02, '#2c6a3b'); b.kotak(0, .95, 0, .04, .05, l + .02, '#2c6a3b');
          b.bahan(1); b.kotak(0, .55, 0, W - .34, .42, l, '#2c5a28'); for (let k = 0; k < 6; k++) { const r = acak(no * 7 + k), r2 = acak(no * 13 + k * 3), z = -l / 2 + (k + .5) * l / 6 + (r - .5) * .3, s = k % 2 ? 1 : -1; b.elips(s * (.16 + r2 * .14), .88 + r * .2, z, .3 + r2 * .16, .24 + r * .16, .38 + r * .14, ['#2f5f2a', '#3a6f30', '#2a5526', '#44783a', '#356a2c'][Math.floor(r2 * 5)], 5, 3); }
          if (no % 3 === 1) { const r = acak(no * 5); b.pipa([0, .5, .6], [0, 1.5, .6], .035, '#5b4630', 5); b.elips(0, 1.75 + r * .2, .6, .42, .7 + r * .2, .42, '#3f7d36', 7, 5); b.elips(.05, 2.3 + r * .3, .6, .26, .3, .26, '#a5482c', 6, 4); }
          /* pohon peneduh di tengah pembatas, seperti di foto Margonda: batang lurus, tajuk rimbun bertingkat. Tidak ditanam di ruas bertiang lampu */
          if (no % 3 === 0 && no % 9 !== 3) { const r = acak(no * 3 + 1), r2 = acak(no * 11 + 2), H = 2.7 + r * .9, z0 = -.4 + r2 * .8, G = ['#2f6a2c', '#3b7a33', '#2a5c28', '#447f3a']; b.bahan(1); b.pipa([0, .5, z0], [.06 * (r - .5), .5 + H, z0], .11, '#5a4530', 6, .07); for (let k = 0; k < 3; k++) { const a = k * 2.1 + r * 6, e = .55 + r2 * .35; b.pipa([0, .5 + H * .8, z0], [Math.cos(a) * e, .5 + H + .5, z0 + Math.sin(a) * e], .045, '#5a4530', 5); } b.elips(0, .5 + H + .9, z0, 1.5 + r2 * .5, .85 + r * .3, 1.7 + r * .5, G[no % 4], 8, 5); b.elips(.5 * (r - .5), .5 + H + 1.65, z0 + .4 * (r2 - .5), 1.05 + r * .3, .7, 1.2 + r2 * .3, G[(no + 1) % 4], 7, 4); b.elips(-.6 + r, .5 + H + .55, z0 + 1.1 - r2 * 2.2, .9, .55, .95, G[(no + 2) % 4], 6, 4); }
          if (no % 9 === 4) { b.bahan(.5, .5); b.pipa([0, .5, 0], [0, 9, 0], .1, '#8d9398', 8, .06); for (const s of [1, -1]) { b.pipa([0, 8.7, 0], [s * 2.3, 9.35, 0], .045, '#8d9398', 6); b.kotak(s * 2.45, 9.27, 0, .75, .1, .3, '#cfd4d8'); b.bahan(.3, 0, 1); b.kotak(s * 2.45, 9.24, 0, .55, .04, .22, '#fff1c2'); b.bahan(.5, .5); } }
          for (const [ada, z] of [[awal, -l / 2 - .45], [akhir, l / 2 + .45]]) if (ada) { b.bahan(.8); b.kotak(0, 0, z, W * .78, .5, .9, '#f2c21a'); b.kotak(0, .5, z, .1, .95, .1, '#17181a'); b.kotak(0, 1.05, z, .46, .4, .05, '#f2c21a'); }
          const nx = Math.cos(h) * (W / 2 + .1), nz = -Math.sin(h) * (W / 2 + .1), e = (awal ? .9 : 0), f = (akhir ? .9 : 0), ux = dx / l, uz = dz / l, o = D.daftar([[p[0] - ux * e - nx, p[1] - uz * e - nz], [q[0] + ux * f - nx, q[1] + uz * f - nz], [q[0] + ux * f + nx, q[1] + uz * f + nz], [p[0] - ux * e + nx, p[1] - uz * e + nz]], 8, 1, 0); o.H = 1.4; o.median = 1; }
        const m = new THREE.Mesh(b.jadi(), D.mat.polos); m.castShadow = m.receiveShadow = true; m.userData.c = [cx / (T.length - 1), cz / (T.length - 1)]; m.visible = false; scene.add(m); this.M.push(m); } }
  }
  langkah(dt, P) { if ((this.t -= dt) > 0) return; this.t = .6; for (const m of this.M) m.visible = Math.hypot(m.userData.c[0] - P.x, m.userData.c[1] - P.z) < 430; }
}
