// Penyok nyata: titik-titik bodi didorong masuk di sekitar tempat benturan. Bentuk aslinya disimpan supaya bisa diperbaiki.
const acak = i => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
// L berisi [cx, cy, cz, jari, dalam, ax, ay, az]. Arah (ax, ay, az) adalah arah dorongan
export function bentukPenyok(g, L, lipat) {
  const p = g.attributes.position; if (!g.userData.asal) g.userData.asal = p.array.slice(); const A = g.userData.asal, a = p.array; a.set(A);
  for (const [cx, cy, cz, r, dl, ax, ay, az] of L) { const r2 = r * r; for (let i = 0; i < a.length; i += 3) { const x = A[i] - cx, y = A[i + 1] - cy, z = A[i + 2] - cz, d2 = x * x + y * y + z * z; if (d2 > r2) continue; /* kerut dihitung dari letak titik, supaya titik yang berimpit bergerak bersama dan bodi tidak sobek */ const f = 1 - d2 / r2, k = dl * f * f * (.9 + .2 * acak(Math.round(A[i] * 9) * 7.13 + Math.round(A[i + 1] * 9) * 3.71 + Math.round(A[i + 2] * 9) * 1.37)); a[i] += ax * k; a[i + 1] += ay * k - k * .12; a[i + 2] += az * k; } }
  if (lipat) lipat(a, A); p.needsUpdate = true; g.computeVertexNormals(); if (g.attributes.normal) g.attributes.normal.needsUpdate = true; g.computeBoundingSphere();
}
// penyok untuk mobil di jalan menurut sisi yang kena. p setengah panjang, l setengah lebar
export function penyokMobil(sisi, p, l, kuat = 8) {
  const d = Math.min(.36, .13 + kuat * .018), t = .55 + acak(p * 7 + kuat) * .4;
  const tg = p > 2.6; /* truk, bus, odong-odong: boksnya ikut melesak di sudut atas, karena bidang boks hanya punya titik di sudut-sudutnya */
  if (tg) { if (sisi === 'depan') return [[0, t, p * .98, l * 1.35, d, 0, -.08, -1], [l * .4, 1.9, p * .95, 1.3, d * .8, 0, -.15, -1]]; if (sisi === 'belakang') return [[0, 1.2, -p, l * 1.6, d * 1.2, 0, -.1, 1], [-l * .5, 2.2, -p, 1.5, d * 1.3, 0, -.2, 1]]; const s = sisi === 'kanan' ? 1 : -1, zc = acak(kuat * 3) < .5 ? -p * .78 : p * .1; return [[s * l, 2.25, zc, 1.7, d * 1.5, -s, -.22, 0], [s * l, 1.0, zc * .6, 1.2, d, -s, 0, 0], [s * l, .7, p * .6, .8, d * .7, -s, 0, 0]]; }
  if (sisi === 'depan') return [[l * (acak(kuat) - .5) * .8, t, p * .98, l * 1.35, d, 0, -.08, -1], [l * (acak(kuat * 2) - .5), .95, p * .78, l * .7, d * .45, 0, -.5, -.6]];
  if (sisi === 'belakang') return [[0, t + .1, -p * .95, l * 1.5, d * 1.1, 0, -.1, 1]];
  const s = sisi === 'kanan' ? 1 : -1, z = (acak(kuat * 3) - .5) * p * .9; return [[s * l, t + .15, z, Math.max(.75, p * .55), d * .85, -s, -.05, 0], [s * l, .6, z + p * .3, .6, d * .5, -s, 0, 0]];
}
// penyok untuk motor warga
export function penyokMotorL(sisi, kuat = 8) { const d = Math.min(.13, .05 + kuat * .007); if (sisi === 'depan') return [[0, .6, .75, .32, d * 1.2, 0, -.2, -1]]; if (sisi === 'belakang') return [[0, .75, -.85, .32, d, 0, -.1, 1]]; const s = sisi === 'kanan' ? 1 : -1; return [[s * .27, .6, .1, .4, d, -s, 0, 0], [s * .3, .95, .35, .22, d * .6, -s, -.3, 0]]; }
