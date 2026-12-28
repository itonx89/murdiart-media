// Lampu strobo mobil dan motor polisi. Pola kedipnya tiga kali cepat di satu sisi, lalu pindah ke sisi lain.
import * as THREE from 'three';
import { RUPA } from './rupa.js';
let tx = null; function pendar() { if (tx) return tx; const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const f = i / 12; r.addColorStop(f, `rgba(255,255,255,${((1 - f) ** 2.6).toFixed(3)})`); } g.fillStyle = r; g.fillRect(0, 0, 128, 128); return tx = new THREE.CanvasTexture(k); }
const BIRU = new THREE.Color('#2f6dff'), PUTIH = new THREE.Color('#dfe9ff'), V = new THREE.Vector3();
export const SOROT = []; // cahaya biru yang jatuh ke jalan dan dinding, dibaca bingkai ini saja
export class Strobo {
  constructor(g, st, atas, depan = [], b = 1) {
    this.g = g; this.st = st; this.b = b; const buat = (p, w, u) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pendar(), color: w, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); s.position.set(...p); s.scale.setScalar(u); s.visible = false; g.add(s); return s; };
    this.P = atas.map(p => buat(p, BIRU.clone().multiplyScalar(1.7), 1.9 * b)); this.F = depan.map(p => buat(p, PUTIH.clone().multiplyScalar(1.3), .8 * b)); this.pos = atas; this.redup = st.map(s => s.material.color.clone().multiplyScalar(.12)); this.terang = st.map(s => s.material.color.clone().multiplyScalar(2));
  }
  nyala(ms, u, mati) {
    const s = Math.floor(ms / 50) % 14, sisi = s < 7 ? 0 : 1, k = s % 7, on = !mati && k < 6 && k % 2 === 0, m = Math.max(RUPA.u.malam.value, .16); this.st.forEach((l, i) => { l.visible = true; l.material.color.copy(on && i === sisi ? this.terang[i] : this.redup[i]); });
    this.P.forEach((q, i) => { q.visible = on && i === sisi; q.material.opacity = .5 + .5 * m; }); this.F.forEach((q, i) => { q.visible = !mati && Math.floor(ms / 90) % 4 === i * 2; q.material.opacity = .4 + .6 * m; });
    if (on) { V.set(...this.pos[sisi]); this.g.updateMatrixWorld(); this.g.localToWorld(V); SOROT.push([V.x, V.y + .5, V.z, 15 * this.b, 1.1 + 4.4 * m]); }
  }
  padam() { for (const q of [...this.P, ...this.F]) q.visible = false; }
}
