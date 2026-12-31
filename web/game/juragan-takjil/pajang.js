// Benda pajangan dari model jadi (pohon, gerobak, kios, perabot lapak). Sumber modelnya "Asia 3D Assets" oleh PandhuWibowo, CC BY 4.0,
// sudah dikecilkan. Hanya dimuat di mutu Sedang dan Tinggi. Di mutu Ringan dunia tetap memakai benda buatan kode, jadi HP kecil tidak terbebani.
// Tiap jenis digambar sekaligus banyak (InstancedMesh). Daftar bendanya dititipkan tiap petak peta di grup.userData.pajang = [[nama, x, y, z, putar, skala], ...].
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ambilBiner } from './ambil.js';
import { RUPA } from './rupa.js';

// nama: [kapasitas, jarak tampak (m), ikut membuat bayangan, skala dasar]
export const JENIS = {
  trembesi: [90, 0, 1, .8], mangga: [90, 0, 1, .62], pisang: [90, 0, 0, .7], kelapa: [60, 0, 0, .75],
  warung: [20, 150, 1, 1], becak: [30, 95, 1, 1],
  bakso1: [40, 130, 1, 1], bakso2: [40, 130, 1, 1], pecel: [24, 150, 1, 1], kopi: [24, 150, 1, 1], boba: [24, 130, 1, 1],
  bangku: [220, 55, 0, 1], kursi: [120, 55, 0, 1], gas: [160, 50, 0, 1], galon: [120, 50, 0, 1], karung: [80, 60, 0, 1], peti: [80, 60, 0, 1], payung: [40, 110, 0, 1],
};
const POHON = { 3: 'kelapa', 4: 'trembesi', 5: 'pisang', 6: 'mangga' }; // nomor jenis pohon di daftar pohon petak

export class Pajang {
  constructor(scene, D) { this.scene = scene; this.D = D; this.J = {}; this.siap = false; this.x = 1e9; this.z = 1e9; this.n = -1; this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(); this.Y = new THREE.Vector3(0, 1, 0); this.w = new THREE.Color(); }
  ada(n) { return !!this.J[n]; }
  async muat() {
    if (this.memuat || RUPA.tingkat < 2) return; this.memuat = 1; const L = new GLTFLoader();
    await Promise.all(Object.keys(JENIS).map(async n => { try { const g = await L.parseAsync(await ambilBiner(`aset/pajang/${n}.glb`), 'aset/pajang/'); this.J[n] = this.siapkan(n, g.scene); } catch (e) { console.warn('pajangan tidak termuat', n, e && e.message); } }));
    this.siap = true; this.n = -1;
  }
  siapkan(n, akar) {
    const [kap, , bayang] = JENIS[n], B = []; akar.updateMatrixWorld(true);
    akar.traverse(o => { if (!o.isMesh) return; const g = o.geometry.clone().applyMatrix4(o.matrixWorld), mt = o.material; if (mt.map) mt.map.anisotropy = 4; mt.envMapIntensity = .7; if (mt.alphaTest > 0 || mt.transparent) mt.side = THREE.DoubleSide; const im = new THREE.InstancedMesh(g, mt, kap); im.count = 0; im.visible = false; im.frustumCulled = false; im.castShadow = !!bayang && !mt.transparent; im.receiveShadow = true; this.scene.add(im); B.push(im); });
    return B;
  }
  // jaring pohon untuk dipakai penggambar pohon yang sudah ada (jarak dekat saja)
  pohon() { const o = {}; for (const k in POHON) if (this.J[POHON[k]]) o[k] = { M: this.J[POHON[k]], k: JENIS[POHON[k]][3] }; return o; }
  // salinan tunggal untuk benda yang bergerak, misalnya gerobak pedagang keliling
  salin(n) { const g = new THREE.Group(); for (const im of this.J[n] || []) { const m = new THREE.Mesh(im.geometry, im.material); m.castShadow = im.castShadow; m.receiveShadow = true; g.add(m); } g.scale.setScalar(JENIS[n][3]); return g; }
  isi(n, x, y, z, r, s = 1) { const M = this.J[n]; if (!M) return; this.q.setFromAxisAngle(this.Y, r); this.m.compose(this.v.set(x, y, z), this.q, this.s.setScalar(s * JENIS[n][3])); for (const m of M) { if (m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count++, this.m); } }
  perbarui(P) {
    if (!this.siap) return; const n = this.D.versi; if (n === this.n && Math.hypot(P.x - this.x, P.z - this.z) < 9) return; this.n = n; this.x = P.x; this.z = P.z;
    const k = RUPA.tingkat >= 3 ? 1.25 : 1; for (const nm in this.J) if (!POHON_NAMA.has(nm)) for (const m of this.J[nm]) m.count = 0;
    for (const g of this.D.petak.values()) { const L = g && g.userData.pajang; if (!L) continue; for (const t of L) { const j = JENIS[t[0]]; if (!j || !this.J[t[0]]) continue; if (Math.hypot(t[1] - P.x, t[3] - P.z) > j[1] * k) continue; this.isi(t[0], t[1], t[2], t[3], t[4], t[5] || 1); } }
    for (const nm in this.J) if (!POHON_NAMA.has(nm)) for (const m of this.J[nm]) { m.instanceMatrix.needsUpdate = true; m.visible = m.count > 0; }
  }
}
const POHON_NAMA = new Set(Object.values(POHON));
