// Kepala pengganti untuk orang di jalan: wajah khas Asia Tenggara dari "Asia 3D Assets" (CC BY 4.0), sudah disederhanakan.
// Kepala baru ditempel kaku ke tulang kepala, kepala lama dikecilkan di tempat oleh bahan kulitnya. Hanya dimuat di mutu Sedang dan Tinggi.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ambilBiner } from './ambil.js';
import { bahanKulit, RUPA } from './rupa.js';

// jenis orang: [kepala, rambut, [skala, naik, maju], pengali warna kulit, pengali warna rambut]
export const PASANG = {
  p1: ['k_man_01', 'r_side_swept', [1, 0, 0], [1, 1, 1]], p2: ['k_man_02', 'r_textured_fringe', [1, 0, 0], [.84, .72, .64]], p3: ['k_man_04', '', [1, 0, 0], [1.3, 1.2, 1.1]], p4: ['k_man_03', '', [1, 0, 0], [1, 1, 1]], p5: ['k_man_01', 'r_brush_up', [1, 0, 0], [1, 1, 1]],
  w1: ['k_woman_01', 'r_bob', [1, 0, 0], [1, 1, 1]], w3: ['k_woman_02', 'r_ponytail', [1, 0, 0], [.86, .77, .71]],
  // tampang tambahan tokoh utama
  p6: ['k_man_04', 'r_textured_fringe', [1, 0, 0], [1, 1, 1]], p7: ['k_man_03', 'r_side_swept', [1, 0, 0], [1, 1, 1]], w4: ['k_woman_02', 'r_bob', [1, 0, 0], [1, 1, 1]], w5: ['k_woman_01', 'r_ponytail', [1, 0, 0], [1, 1, 1]],
  // tokoh utama dan petugas. Topi dinas polisi dan Satpol PP dari model petugas di paket aset yang sama, dicocokkan ke kepala ini, tanpa lambang resmi
  pemain: ['k_man_02', 'r_brush_up', [1, 0, 0], [1, 1, 1]], polisi: ['k_man_01', 'topi_polisi', [1, 0, 0], [1, 1, 1]], satpol: ['k_man_03', 'topi_satpol', [1, 0, 0], [1, 1, 1]], palak: ['k_man_01', 'r_textured_fringe', [1, 0, 0], [.88, .8, .74]],
};
// titik-titik kepala lama ditandai sekali per model (bobot tulang kepala dan anak-anaknya), berikut letak pangkal tulang kepalanya
export function tandaKepala(sm) {
  const g = sm.geometry; if (g.userData.pk) return g.userData.pk; const B = sm.skeleton.bones, hd = B.find(b => b.name === 'Bip01_Head'), set = new Set(); hd.traverse(b => { const i = B.indexOf(b); if (i >= 0) set.add(i); });
  const si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight'), n = si.count, K = new Float32Array(n); for (let i = 0; i < n; i++) { let w = 0; for (let c = 0; c < 4; c++) if (set.has(si.getComponent(i, c))) w += sw.getComponent(i, c); K[i] = w > .4 ? 1 : 0; } g.setAttribute('kpl', new THREE.BufferAttribute(K, 1));
  return g.userData.pk = new THREE.Vector3().setFromMatrixPosition(sm.skeleton.boneInverses[B.indexOf(hd)].clone().invert()).applyMatrix4(sm.bindMatrix.clone().invert()); /* bukan bindMatrixInverse: yang itu ikut berubah begitu orangnya digambar di dunia, jadi letaknya meleset puluhan meter dan kepala lama tertarik jadi batang ke langit */
}
export class Kepala {
  constructor() { this.G = {}; this.B = {}; this.siap = false; }
  async muat() {
    if (RUPA.tingkat < 2 || this.memuat) return; this.memuat = 1; const L = new GLTFLoader(), N = new Set(); for (const k in PASANG) { N.add(PASANG[k][0]); if (PASANG[k][1]) N.add(PASANG[k][1]); }
    await Promise.all([...N].map(async n => { try { const g = await L.parseAsync(await ambilBiner(`aset/kepala/${n}.glb`), 'aset/kepala/'), J = []; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) { if (o.material.map) o.material.map.anisotropy = 4; J.push({ g: o.geometry.clone().applyMatrix4(o.matrixWorld), map: o.material.map || null, c: o.material.color.clone(), alfa: o.material.transparent || o.material.alphaTest > 0 }); } }); this.G[n] = J; } catch (e) { console.warn('kepala tidak termuat', n, e && e.message); } }));
    this.siap = true;
  }
  ada(j) { return this.siap && PASANG[j] && !!this.G[PASANG[j][0]]; }
  bahan(n, i, w) { const k = n + i + w.join(); if (this.B[k]) return this.B[k]; const q = this.G[n][i], m = bahanKulit(q.map, null); m.color.copy(q.c).multiply(new THREE.Color(w[0], w[1], w[2])); m.roughness = .7; if (!q.alfa) { m.alphaTest = 0; m.side = THREE.FrontSide; } else m.alphaTest = .3; return this.B[k] = m; }
  pasang(o, ref) {
    const q = PASANG[o.jenis], [s, dy, dz] = q[2], g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.copy(ref).multiply(new THREE.Matrix4().makeTranslation(0, -.1 + dy, -.02 + dz)).scale(new THREE.Vector3(s, s, s));
    this.G[q[0]].forEach((_, i) => { const m = new THREE.Mesh(this.G[q[0]][i].g, this.bahan(q[0], i, q[3])); m.castShadow = false; m.frustumCulled = false; g.add(m); });
    if (q[1] && this.G[q[1]]) { const r = new THREE.Group(); this.G[q[1]].forEach((_, i) => { const m = new THREE.Mesh(this.G[q[1]][i].g, this.bahan(q[1], i, q[4] || [1, 1, 1])); m.frustumCulled = false; r.add(m); }); g.add(r); o.rambut = r; }
    o.tulang.Bip01_Head.add(g); o.kepalaBaru = g;
  }
}
