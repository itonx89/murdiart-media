// Merapikan roda model kendaraan supaya berputar mulus.
// 1. Pusat putar diukur per roda, sebab roda kiri dan kanan bisa berbeda beberapa milimeter.
// 2. Roda depan yang modelnya dibuat sedang berbelok (angkot, truk boks) diluruskan dulu.
// 3. Roda yang lonjong karena modelnya pernah direntangkan ke arah panjang kendaraan (angkot) dibulatkan kembali.
// Tanpa ini roda berputar mengelilingi poros yang salah dan tampak oleng.
const S = 4000, jepit = v => Math.max(-127, Math.min(127, Math.round(v)));
// lingkaran yang paling pas untuk sekumpulan titik [a, b]. Hasil: [pusat a, pusat b, jari-jari]
function pasLingkar(pts) {
  const n = pts.length; let ma = 0, mb = 0; for (const [a, b] of pts) { ma += a; mb += b; } ma /= n; mb /= n;
  let Saa = 0, Sab = 0, Sbb = 0, Saz = 0, Sbz = 0; for (const [a0, b0] of pts) { const a = a0 - ma, b = b0 - mb, z = a * a + b * b; Saa += a * a; Sab += a * b; Sbb += b * b; Saz += a * z; Sbz += b * z; }
  const det = Saa * Sbb - Sab * Sab; if (Math.abs(det) < 1e-12) return null;
  const uc = (Saz * Sbb - Sbz * Sab) / (2 * det), vc = (Sbz * Saa - Saz * Sab) / (2 * det);
  return [ma + uc, mb + vc, Math.sqrt(uc * uc + vc * vc + (Saa + Sbb) / n)];
}
// elips tegak yang paling pas, A z² + B y² + C z + D y = 1. Hasil: [panjang dibagi tinggi, simpangan rata-rata dalam meter]
function pasElips(pts) {
  const M = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; for (const [z, y] of pts) { const f = [z * z, y * y, z, y]; for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) M[i][j] += f[i] * f[j]; M[i][4] += f[i]; } }
  for (let i = 0; i < 4; i++) { let b = i; for (let r = i + 1; r < 4; r++) if (Math.abs(M[r][i]) > Math.abs(M[b][i])) b = r; [M[i], M[b]] = [M[b], M[i]]; if (Math.abs(M[i][i]) < 1e-14) return null; for (let r = 0; r < 4; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let j = i; j < 5; j++) M[r][j] -= f * M[i][j]; } }
  const [A, B, C, D] = M.map((r, i) => r[4] / r[i]); if (!(A > 0 && B > 0)) return null; const K = 1 + C * C / (4 * A) + D * D / (4 * B), a = Math.sqrt(K / A), b = Math.sqrt(K / B), zc = -C / (2 * A), yc = -D / (2 * B);
  let e = 0; for (const [z, y] of pts) e += Math.abs(Math.hypot((z - zc) / a, (y - yc) / b) - 1) * b; return [a / b, e / pts.length];
}
// q: data model (p posisi Int16 per 1/4000 m, nr normal Int8, i indeks). W: poros hasil ukur (z, y, R, xa, xb). F: tanda roda per titik (1, y pusat, z pusat) yang diisi di sini.
// Hasil: daftar roda yang bentuknya diubah, dipakai lagi untuk model jarak jauh
export function rapikanRoda(q, W, y0, F) {
  const k = q.n, p = q.p, nr = q.nr, ix = q.i, X = i => p[i * 3] / S, Y = i => p[i * 3 + 1] / S, Zr = i => p[i * 3 + 2] / S, L = [];
  const tanda = (i, y, z) => { F[i * 3] = 1; F[i * 3 + 1] = y; F[i * 3 + 2] = z; };
  // potongan model yang saling terhubung. Titik berposisi sama dianggap satu
  const par = new Int32Array(k); for (let i = 0; i < k; i++) par[i] = i; const cari = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }, gab = (a, c) => { a = cari(a); c = cari(c); if (a !== c) par[a] = c; };
  const las = new Map(); for (let i = 0; i < k; i++) { const kunci = ((p[i * 3] + 32768) * 65536 + p[i * 3 + 1] + 32768) * 65536 + p[i * 3 + 2] + 32768, j = las.get(kunci); j === undefined ? las.set(kunci, i) : gab(i, j); }
  for (let t = 0; t + 2 < ix.length; t += 3) { gab(ix[t], ix[t + 1]); gab(ix[t + 1], ix[t + 2]); }
  const akarnya = new Int32Array(k), besar = new Int32Array(k); for (let i = 0; i < k; i++) besar[akarnya[i] = cari(i)]++;
  const hs = new Uint16Array(702), RS = [];
  // arah poros roda: saat sudutnya tepat, titik dinding ban dan pelek mengumpul di beberapa bidang tegak lurus poros. h: rentang model ke arah lebar
  const belok = (T, px, pz, Z, h = 1) => { const tajam = th => { const c = Math.cos(th) / h, sn = Math.sin(th); hs.fill(0); for (const i of T) { const b = Math.floor(((X(i) - px) * c - (Z(i) - pz) * sn + .7) / .002); if (b >= 0 && b < 700) hs[b]++; } let sk = 0; for (let b = 0; b < 700; b++) sk += (hs[b] + hs[b + 1]) ** 2; return sk; };
    let dr = 0, bs = tajam(0); for (let d = -45; d <= 45; d++) { const sc = tajam(d * Math.PI / 180); if (sc > bs * 1.02) { bs = sc; dr = d; } }
    if (dr) { const d0 = dr; for (let d = d0 - 1; d <= d0 + 1.001; d += .1) { const sc = tajam(d * Math.PI / 180); if (sc > bs) { bs = sc; dr = d; } } } return Math.abs(dr) < 1.5 ? 0 : dr; };
  // pusat dan jari-jari dari lingkar tapak ban, diukur pada arah poros dr. lonjong: selisih panjang ban (arah gelinding) dengan tingginya, nol kalau bulat
  const ukur = (T, px, pz, Z, dr, h, cv, cy) => { const th = dr * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th), V = i => (Z(i) - pz) * c + (X(i) - px) / h * sn; let Rw = 0, rr = null;
    for (let it = 0; it < 3; it++) { rr = T.map(i => Math.hypot(V(i) - cv, Y(i) - cy)); const r98 = [...rr].sort((a, b) => a - b)[Math.floor(rr.length * .98)], pts = []; for (let j = 0; j < T.length; j++) if (rr[j] > r98 - .02 && rr[j] <= r98 + .003) pts.push([V(T[j]), Y(T[j])]); const f = pts.length >= 16 && pasLingkar(pts); if (!f) return null; cv = f[0]; cy = f[1]; Rw = r98 + .002; }
    let v0 = 1e9, v1 = -1e9, t0 = 1e9, t1 = -1e9; for (const i of T) { const v = V(i), y = Y(i); v0 = Math.min(v0, v); v1 = Math.max(v1, v); t0 = Math.min(t0, y); t1 = Math.max(t1, y); } return { cv, cy, Rw, lonjong: (v1 - v0) - (t1 - t0) }; };
  // potongan ban tiap roda: yang paling banyak titiknya menyentuh tanah di sekitar porosnya
  for (const w of W) for (const s of [1, -1]) { const kena = new Map(); for (let i = 0; i < k; i++) if (X(i) * s > w.xa - .2 && Y(i) < y0 + .05 && Math.abs(Zr(i) - w.z) < w.R + .1) kena.set(akarnya[i], (kena.get(akarnya[i]) || 0) + 1);
    let akar = -1, mx = 0; for (const [r, c] of kena) if (c > mx) { mx = c; akar = r; } RS.push({ w, s, akar: akar >= 0 && besar[akar] <= k * .4 ? akar : -1 }); }
  // kelonjongan ke arah panjang: diukur dari roda yang tidak berbelok, lewat titik terluar ban di tiap arah (bagian atas dilewati, bisa tertutup spakbor). Dipakai hanya kalau dua roda atau lebih sepakat
  const gs = []; for (const r of RS) { if (r.akar < 0) continue; const { w, s } = r, T = []; let px = 0, pz = 0; for (let i = 0; i < k; i++) if (akarnya[i] === r.akar && X(i) * s > 0 && Math.abs(Zr(i) - w.z) < w.R * 1.45 && Y(i) < y0 + w.R * 2.4) { T.push(i); px += X(i); pz += Zr(i); }
    if (T.length < 40 || belok(T, px / T.length, pz / T.length, Zr)) continue; const jauh = new Float32Array(36), di = new Int32Array(36).fill(-1); for (const i of T) { const dz = Zr(i) - w.z, dy = Y(i) - w.y, a = Math.floor((Math.atan2(dy, dz) + Math.PI) / (Math.PI / 18)) % 36, rr = Math.hypot(dz, dy); if (rr > jauh[a]) { jauh[a] = rr; di[a] = i; } }
    const pts = []; for (let a = 0; a < 36; a++) { const sd = -Math.PI + (a + .5) * Math.PI / 18; if (di[a] >= 0 && Math.sin(sd) < .55) pts.push([Zr(di[a]) - w.z, Y(di[a]) - w.y]); } const e = pts.length >= 18 && pasElips(pts); if (e && e[1] < .004) gs.push(e[0]); }
  gs.sort((a, b) => a - b); const gt = gs.length ? (gs[gs.length >> 1] + gs[(gs.length - 1) >> 1]) / 2 : 1, g = gs.length >= 2 && Math.abs(gt - 1) > .06 && gs[gs.length - 1] - gs[0] < .04 ? gt : 1, Z = i => p[i * 3 + 2] / S / g;
  // titik ban tiap roda di ruang yang sudah tidak lonjong
  for (const r of RS) { if (r.akar < 0) continue; const { w, s } = r, T = []; let px = 0, pz = 0; for (let i = 0; i < k; i++) if (akarnya[i] === r.akar && X(i) * s > 0 && (Y(i) - w.y) ** 2 + (Z(i) - w.z / g) ** 2 <= (w.R + .03) ** 2) { T.push(i); px += X(i); pz += Z(i); } if (T.length >= 40) { r.T = T; r.px = px / T.length; r.pz = pz / T.length; } }
  // rentang ke arah lebar: hanya bisa diukur dari roda yang berbelok pada model yang lonjong. Untuk tiap roda dicari nilai yang membuat panjang ban sama dengan tingginya
  if (g !== 1) for (const r of RS) { if (!r.T || !belok(r.T, r.px, r.pz, Z)) continue; let bs = 1; for (let c = .9; c <= 1.1251; c += .01) { const u = ukur(r.T, r.px, r.pz, Z, belok(r.T, r.px, r.pz, Z, c), c, 0, r.w.y); if (u && Math.abs(u.lonjong) < bs) { bs = Math.abs(u.lonjong); r.h = c; } } }
  for (const { w, s, T, px, pz, h = 1 } of RS) { const wz = w.z / g;
    const lama = () => { for (let i = 0; i < k; i++) { const x = X(i) * s; if (x >= w.xa && x <= w.xb && (Y(i) - w.y) ** 2 + (Zr(i) - w.z) ** 2 <= (w.R + .004) ** 2) tanda(i, w.y, w.z); } };
    if (!T) { lama(); continue; }
    const dr = belok(T, px, pz, Z, h), u = ukur(T, px, pz, Z, dr, dr ? h : 1, dr ? 0 : wz - pz, w.y), cz = u ? pz + u.cv : 0;
    if (!u || Math.abs(cz - wz) > .06 || Math.abs(u.cy - w.y) > .04 || Math.abs(u.Rw - w.R) > .04) { lama(); continue; }
    const { cv, cy, Rw } = u;
    if (!dr && g === 1) { const R2 = Math.max(w.R, Math.min(Rw, w.R + .012)) + .004; for (let i = 0; i < k; i++) { const x = X(i) * s; if (x >= w.xa && x <= w.xb && (Y(i) - cy) ** 2 + (Zr(i) - cz) ** 2 <= R2 * R2) tanda(i, cy, cz); } continue; }
    // roda yang berbelok atau lonjong: semua titik roda dipindahkan ke bentuk yang lurus dan bulat. Lebar tapak roda yang berbelok diukur di arah porosnya
    let r; if (dr) { const th = dr * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th); let ua = 1e9, ub = -1e9; for (const i of T) if (Math.hypot((Z(i) - pz) * c + (X(i) - px) / h * sn - cv, Y(i) - cy) > Rw - .02) { const uu = ((X(i) - px) / h * c - (Z(i) - pz) * sn) * s; ua = Math.min(ua, uu); ub = Math.max(ub, uu); } r = { s, px, pz, c, sn, cv, cy, R: Rw, ua, ub, g, h, zr: cz * g, derajat: +dr.toFixed(1) }; }
    else r = { s, px: 0, pz: cz, c: 1, sn: 0, cv: 0, cy, R: Rw, ua: w.xa + .03, ub: w.xb - .012, g, h: 1, zr: cz * g, derajat: 0 };
    L.push(r); if (!dr) { for (const i of pilih(p, k, r, 0)) { pindah(p, nr, i, r); tanda(i, cy, r.zr); } continue; }
    // roda berbelok: tiap potongan model yang seluruhnya berada di dalam tabung roda (ban, pelek, dop, tromol) dipindahkan utuh, supaya tidak ada segitiga yang tertarik antara bagian yang diluruskan dan yang tidak
    const isi = new Map(), posisi = i => { const x = (X(i) - px) / h, z = Z(i) - pz; return [(x * r.c - z * r.sn) * s, z * r.c + x * r.sn - cv, Y(i) - cy]; }; for (let i = 0; i < k; i++) if (X(i) * s > 0 && Math.abs(Z(i) - pz) < Rw + .4) { const [uu, v, y] = posisi(i); if (uu >= r.ua - .15 && uu <= r.ub + .1 && v * v + y * y <= (Rw + .012) ** 2) isi.set(akarnya[i], (isi.get(akarnya[i]) || 0) + 1); }
    let u0 = 1e9, u1 = -1e9; for (let i = 0; i < k; i++) { const ada = isi.get(akarnya[i]); if (!ada || ada < besar[akarnya[i]] * .95 || X(i) * s <= 0) continue; const uu = posisi(i)[0]; u0 = Math.min(u0, uu); u1 = Math.max(u1, uu); pindah(p, nr, i, r); tanda(i, cy, r.zr); }
    if (u0 < u1) { r.ua = u0 + .03; r.ub = u1 - .012; }
  }
  return L;
}
// titik yang termasuk roda r (di dalam tabung roda pada arah porosnya)
function pilih(p, k, r, longgar) { const o = []; for (let i = 0; i < k; i++) { const x = (p[i * 3] / S - r.px) / r.h, z = p[i * 3 + 2] / S / r.g - r.pz; if (p[i * 3] * r.s <= 0 || Math.abs(z) > r.R + .3) continue; const u = (x * r.c - z * r.sn) * r.s, v = z * r.c + x * r.sn - r.cv, y = p[i * 3 + 1] / S - r.cy; if (u >= r.ua - .03 - longgar && u <= r.ub + .012 + longgar && v * v + y * y <= (r.R + .004 + longgar) ** 2) o.push(i); } return o; }
function pindah(p, nr, i, r) { const x = (p[i * 3] / S - r.px) / r.h, z = p[i * 3 + 2] / S / r.g - r.pz; p[i * 3] = Math.round((r.px + x * r.c - z * r.sn) * S); p[i * 3 + 2] = Math.round((r.zr + z * r.c + x * r.sn - r.cv) * S);
  let nx = nr[i * 3], ny = nr[i * 3 + 1], nz = nr[i * 3 + 2] * r.g; const l = 127 / (Math.hypot(nx, ny, nz) || 1); nx *= l; ny *= l; nz *= l; nr[i * 3] = jepit(nx * r.c - nz * r.sn); nr[i * 3 + 1] = jepit(ny); nr[i * 3 + 2] = jepit(nz * r.c + nx * r.sn); }
// model jarak jauh: roda yang sama ikut dirapikan supaya bentuknya tidak berubah saat kendaraan mendekat
export function lurusJauh(q, L) { for (const r of L) for (const i of pilih(q.p, q.n, r, .02)) pindah(q.p, q.nr, i, r); }
