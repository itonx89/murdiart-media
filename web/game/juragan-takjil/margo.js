// Pelataran depan Margo City. Malam hari jalan masuknya terang oleh lampu taman, ada menara tanaman rambat di taman depan, dan pengunjung lalu-lalang.
// Menara tanaman mengikuti foto pengunjung di taman depan mal: batang ramping berselimut daun, puncaknya mekar jadi payung rangka kawat, berbunga merah muda.
// Letak persisnya perkiraan, belum dicocokkan dengan foto udara.
import { titikDi } from './dunia.js';
import * as THREE from 'three';
import { adaPustaka, mobilPustaka, bahanPustaka } from './pustaka.js';
import { RUPA } from './rupa.js';
const X0 = 966, X1 = 1098, Z0 = -1196, Z1 = -1076;
const dalam = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1;
function menara(b, x, z, h, rn) {
  b.di(x, 0, z, 0); b.bahan(.95, 0, 9); b.putar(0, 0, 0, [[1.25, 0], [.95, h * .35], [.8, h * .72], [1.1, h * .84], [2.3, h * .94], [3.4, h]], 12, '#3f8f3a');
  for (let i = 0; i < 30; i++) { const a = rn() * 6.283, t = .08 + rn() * .9, r = t < .72 ? 1.25 - t * .6 : .8 + (t - .72) * 9; b.elips(Math.cos(a) * (r + .05), h * t, Math.sin(a) * (r + .05), .16, .16, .16, rn() < .7 ? '#d9589f' : '#f3a6cf', 5, 3); }
  b.bahan(.5, .4, 9); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, a2 = (i + 1) / 12 * 6.283; b.pipa([Math.cos(a) * .85, h * .74, Math.sin(a) * .85], [Math.cos(a) * 3.9, h + .2, Math.sin(a) * 3.9], .035, '#dfe3da', 4); b.pipa([Math.cos(a) * 3.9, h + .2, Math.sin(a) * 3.9], [Math.cos(a2) * 3.9, h + .2, Math.sin(a2) * 3.9], .04, '#dfe3da', 4); }
  b.bahan();
}
export function siapkanMargo(D) {
  D.tambahan.push({ x: 1030, z: -1140, rot: 0, buat: b => {
    let sd = 4711; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, L = [], T = [], bebas = (x, z, r) => !D.diDalam(x, z, r) && !D.masukJalan(x, z, r * .6 + .2);
    // lampu taman di kiri kanan jalan masuk dan jalan parkir
    for (const j of D.jalan) { if (j.k <= 3 || j.naik || j.L < 14) continue; let s = 5, sisi = 1; for (; s < j.L - 4; s += 15) { const p = titikDi(j, s); if (!dalam(p.x, p.z)) continue; sisi = -sisi; const o = sisi * (j.w / 2 + 1.25), x = p.x + p.dz * o, z = p.z - p.dx * o; if (!bebas(x, z, .5) || T.some(q => Math.hypot(q[0] - x, q[1] - z) < 12) || T.length >= 44) continue; T.push([x, z]); } }
    for (const [x, z] of T) { b.di(x, 0, z, 0); b.bahan(.5, .4); b.pipa([0, 0, 0], [0, 3.9, 0], .06, '#2e3338', 6); b.kotak(0, 0, 0, .3, .12, .3, '#2e3338'); b.bahan(.3, 0, 11); b.elips(0, 4.12, 0, .25, .25, .25, '#fff3cf', 8, 6); b.bahan(); L.push([x, 4.2, z, 0, .7, 1.2, 0]); }
    // menara tanaman: cari lahan terbuka paling lega, mulai dari pulau bundaran di depan pintu utama
    const C = []; for (let x = X0 + 8; x < X1 - 14; x += 4) for (let z = Z0 + 8; z < Z1 - 8; z += 4) { if (D.diDalam(x, z, 4.4)) continue; const g = D.jalanDekat(x, z, q => !q.naik), d = g ? g.d - g.j.w / 2 : 99; if (d > 4.6) C.push([Math.min(d, 14) - Math.hypot(x - 1069, z + 1119) * .06, x, z]); }
    C.sort((a, q) => q[0] - a[0]); const M = []; for (const [, x, z] of C) { if (M.length >= 6) break; if (M.some(q => Math.hypot(q[0] - x, q[1] - z) < 9) || T.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.5)) continue; M.push([x, z]); }
    M.forEach(([x, z], i) => { menara(b, x, z, [15, 11.5, 13, 9.5, 12, 10][i], rn); L.push([x + 2.6, 3.6, z + 1.4, 0, 0, 1.3, 0]); });
    // pengunjung: berdiri dan ngobrol di dekat lampu, bubar sesudah mal tutup pukul 22.00
    if (D.km) for (const [x, z] of T) { if (rn() > .42) continue; const a = rn() * 6.283, px = x + Math.cos(a) * 1.3, pz = z + Math.sin(a) * 1.3; if (!bebas(px, pz, .45)) continue; D.km.push([px, pz, a + 1.57, '', .12, 0, 1330, 0, 1]); if (rn() < .6) { const qx = px + Math.cos(a + 1.57) * .8, qz = pz + Math.sin(a + 1.57) * .8; if (bebas(qx, qz, .45)) D.km.push([qx, qz, a - 1.57, '', .12, 0, 1330, 0, 1]); } }
    // mobil parkir di kiri kanan jalan parkir, berderet lalu ada sela. Jalan masuk utama dibiarkan kosong
    const Pk = [], A0 = [958, -1150], A1 = [1069, -1119], keSumbu = (x, z) => { const ux = A1[0] - A0[0], uz = A1[1] - A0[1], t = Math.max(0, Math.min(1, ((x - A0[0]) * ux + (z - A0[1]) * uz) / (ux * ux + uz * uz))); return Math.hypot(x - A0[0] - ux * t, z - A0[1] - uz * t); };
    for (const j of D.jalan) { if (j.k <= 3 || j.naik || j.L < 18) continue; for (const sisi of [-1, 1]) { let sisa = 0, jeda = 0; for (let s = 4; s < j.L - 4; s += 2.75) { const p = titikDi(j, s); if (!dalam(p.x, p.z) || keSumbu(p.x, p.z) < 11 || Math.hypot(p.x - A1[0], p.z - A1[1]) < 24) continue; if (sisa <= 0 && jeda <= 0) { if (rn() < .8) sisa = 3 + Math.floor(rn() * 6); jeda = 1 + Math.floor(rn() * 3); } if (sisa <= 0) { jeda--; continue; } sisa--; const o = sisi * (j.w / 2 + 2.5), x = p.x + p.dz * o, z = p.z - p.dx * o; if (Pk.length >= 64 || D.diDalam(x, z, 1.5) || D.masukJalan(x, z, 1.25) || T.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.7) || M.some(q => Math.hypot(q[0] - x, q[1] - z) < 5.5) || Pk.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.5)) continue; Pk.push([x, z, Math.atan2(-sisi * p.dz, sisi * p.dx) + (rn() < .3 ? Math.PI : 0) + (rn() - .5) * .07, Math.floor(rn() * 3), Math.floor(rn() * 8)]); } } }
    // antrean mobil masuk di jalur kiri jalan masuk, menjelang gardu karcis
    const Q = [], f = q => q.k > 3 && !q.naik; let g = D.jalanDekat(990, -1140, f); if (g && g.d < 9) { let ax = g.dx, az = g.dz; if (ax * (A1[0] - A0[0]) + az * (A1[1] - A0[1]) < 0) { ax = -ax; az = -az; } let cx = g.x, cz = g.z; for (let i = 0; i < 5; i++) { const q = D.jalanDekat(cx, cz, f); if (!q || q.d > 4 || !dalam(q.x, q.z)) break; let dx = q.dx, dz = q.dz; if (dx * ax + dz * az < 0) { dx = -dx; dz = -dz; } const lj = Math.min(q.j.w / 4, 1.7); Q.push([q.x + dz * lj, q.z - dx * lj, Math.atan2(dx, dz), i % 3, (i * 3 + 1) % 8]); ax = dx; az = dz; cx = q.x - dx * 5.7; cz = q.z - dz * 5.7; } }
    Q.length = 0; // antrean diam dihapus: sekarang mobil sungguhan masuk lewat gerbang dan berhenti di gardu karcis, lihat keluarmasuk.js
    D.margoMobil = { parkir: Pk, antre: Q, versi: (D.margoMobil ? D.margoMobil.versi : 0) + 1 };
    (D.lampuKhas || (D.lampuKhas = {})).margo = L; D.margoInfo = { lampu: T.length, menara: M, parkir: Pk.length, antre: Q.length };
  } });
  // deretan tenda makanan di kiri kanan Jalan Akses UI, Kelapa Dua. Satu jangkar per petak peta, tendanya dipasang saat petak itu dibangun
  { const C = D.CH || 240, sel = new Map(); for (const j of D.jalan) if (/akses ui/i.test(j.n || '') && !j.naik) for (let s = 8; s < j.L - 8; s += 13) { const p = titikDi(j, s), k = Math.floor(p.x / C) + ',' + Math.floor(p.z / C); (sel.get(k) || sel.set(k, []).get(k)).push([p.x, p.z, p.dx, p.dz, j.w]); }
    for (const [k, T] of sel) { const [ci, cj] = k.split(',').map(Number); D.tambahan.push({ x: ci * C + C / 2, z: cj * C + C / 2, rot: 0, buat: (b, p, B) => { let sd = (Math.abs(ci * 7919 + cj * 104729) % 2147483646) + 1, n = 0; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, pilih = a => a[Math.floor(rn() * a.length)];
      for (const [x, z, dx, dz, w] of T) for (const s of [-1, 1]) { if (rn() > .62) continue; const nx = s * dz, nz = -s * dx, ex = x + nx * (w / 2 + .7), ez = z + nz * (w / 2 + .7), rot = Math.atan2(-nx, -nz), ada = D.km.length; if ((D.kosong || []).some(l => Math.hypot(l.x - ex, l.z - ez) < 24)) continue; D.pinggir(B, ex - 7 * Math.cos(rot), ez + 7 * Math.sin(rot), rot, rn, pilih, .55 + rn() * .16); if (D.km.length > ada) n++; }
      (D.tendaInfo || (D.tendaInfo = {}))[k] = n; } }); } }
  // keramaian: pelataran Margo City dan sepanjang Jalan Akses UI di Kelapa Dua, yang malamnya penuh tenda makanan
  const R = D.data.ramai; if (R && !R.tambahMalam) { R.tambahMalam = 1; R.push([1040, -1132, 60, 7, 'mal'], [1085, -1125, 45, 6, 'mal']); for (const j of D.jalan) if (/akses ui/i.test(j.n || '')) for (let s = 30; s < j.L; s += 110) { const p = titikDi(j, s); if (!R.some(q => q[4] === 'aksesui' && Math.hypot(q[0] - p.x, q[1] - p.z) < 90)) R.push([p.x, p.z, 45, 4, 'aksesui']); } }
}

// ---------- layar iklan dan mobil di pelataran Margo City ----------
const IKLAN = [
  ['#0c5a3c', '#073524', '#f3cf6a', 'MARHABAN', 'YA RAMADAN', 'Selamat menunaikan ibadah puasa'],
  ['#c9211a', '#7d0f0b', '#ffffff', 'RAMADAN SALE', 'DISKON 70%', 'Sampai malam takbiran'],
  ['#18357a', '#0b1b45', '#ffd21f', 'TAKJIL FM', '', 'Teman ngabuburit warga Depok'],
  ['#fff6e6', '#ffd9a0', '#d0321f', 'murdiart.com', '', 'Untuk kebutuhan digitalmu'],
  ['#f5c518', '#d99a00', '#1b1b1b', 'PASANG IKLAN', 'DI SINI', '08XX-XXXX-XXXX'],
];
const WARNA = ['#e9ebec', '#1c1d20', '#8d9297', '#c4161c', '#1d4fa8', '#3a3d42', '#7a1f2b', '#d9d2c0'], MODEL = ['keluarga', 'kota', 'sedan'];
let layar = null, kv = null, tL = 0, iL = -1, mob = null, tC = 0, vr = -1, antreAda = null;
function gambarIklan(i) {
  const g = kv.getContext('2d'), [c1, c2, ct, a, b, c] = IKLAN[i], W = kv.width, H = kv.height, gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.08)'; for (let q = 0; q < 6; q++) { g.beginPath(); g.arc(W * (.1 + q * .18), H * (q % 2 ? .12 : .9), 60 + q * 9, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ct; const tulis = (t, y, s, w = 900) => { do { g.font = `${w} ${s}px Figtree, sans-serif`; s -= 2; } while (g.measureText(t).width > W * .9 && s > 12); g.fillText(t, W / 2, y); };
  if (b) { tulis(a, H * .27, 74); tulis(b, H * .54, 74); } else tulis(a, H * .4, 92); g.globalAlpha = .92; tulis(c, H * .82, 34, 700); g.globalAlpha = 1;
}
export function langkahMargo(dt, D, P, N, scene) {
  tC -= dt; const cek = tC <= 0; if (cek) tC = .6; if (!cek && !(layar && layar.visible)) return; const dekat = Math.hypot(P.x - 1060, P.z + 1130) < 420;
  // layar iklan: gambar berganti tiap beberapa detik, lebih terang di malam hari
  const v = D.videotron; if (v) {
    if (!layar) { kv = document.createElement('canvas'); kv.width = 512; kv.height = 288; const t = new THREE.CanvasTexture(kv); t.colorSpace = THREE.SRGBColorSpace; layar = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false })); layar.visible = false; scene.add(layar); }
    layar.visible = dekat; if (dekat) { layar.position.set(v.x, v.y, v.z); layar.rotation.y = v.rot; layar.scale.set(v.w, v.h, 1); layar.material.color.setScalar(.72 + (RUPA.u.malam.value || 0) * .5); if ((tL -= dt) < 0 || iL < 0) { tL = 4.5; iL = (iL + 1) % IKLAN.length; gambarIklan(iL); layar.material.map.needsUpdate = true; } }
  }
  if (!cek) return;
  // mobil parkir dan antrean masuk. Antrean bubar sesudah mal tutup pukul 22.00
  const md = D.margoMobil; if (!md || !MODEL.every(adaPustaka)) return;
  if (!mob) { mob = MODEL.map(n => { const gm = mobilPustaka(n, { jauh: RUPA.tingkat < 3 ? 1 : 0 }), kap = 40, c = new THREE.InstancedBufferAttribute(new Float32Array(kap * 4).fill(1), 4); gm.setAttribute('cat', c); const m = new THREE.InstancedMesh(gm, bahanPustaka(), kap); m.frustumCulled = false; m.count = 0; m.visible = false; m.castShadow = RUPA.tingkat >= 3; m.receiveShadow = false; scene.add(m); return m; }); }
  const buka = N.menit < 1320; if (vr !== md.versi || antreAda !== buka) {
    vr = md.versi; antreAda = buka; const M4 = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0), S1 = new THREE.Vector3(1, 1, 1), Qn = new THREE.Quaternion(), V = new THREE.Vector3(), W = new THREE.Color(); for (const m of mob) m.count = 0;
    D.padat = D.padat || []; for (const p of D.margoPadat || []) { const i = D.padat.indexOf(p); if (i >= 0) D.padat.splice(i, 1); } D.margoPadat = [];
    const taruh = ([x, z, r, mi, ci], rem) => { const m = mob[mi % mob.length]; if (m.count >= 40) return; W.set(WARNA[ci % WARNA.length]); m.geometry.attributes.cat.setXYZW(m.count, W.r, W.g, W.b, rem); m.setMatrixAt(m.count++, M4.compose(V.set(x, .075, z), Qn.setFromAxisAngle(Y, r), S1)); const pd = [x, z, Math.cos(r), -Math.sin(r), .86, 2.05]; D.padat.push(pd); D.margoPadat.push(pd); };
    for (const q of md.parkir) taruh(q, 0); if (buka) for (const q of md.antre) taruh(q, 1);
    for (const m of mob) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.cat.needsUpdate = true; }
  }
  for (const m of mob) m.visible = dekat && m.count > 0;
}
