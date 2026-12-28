// Benda yang terpental dan pecah: gravitasi, pantulan, gesekan, dan putaran. Arah lemparnya mengikuti arah dan kecepatan tabrakan
import * as THREE from 'three';
const G = 9.8, acak = (a, b) => a + Math.random() * (b - a), satu = a => a[Math.floor(Math.random() * a.length)];
const WARNA = { gerobak: ['#8a5a34', '#a5794a', '#6d4526', '#d9c7a0', '#c9cdd0'], lapak: ['#8a5a34', '#d9c7a0', '#c4161c', '#e9ebec'], isi: ['#e8b04a', '#d87a3a', '#f1e2c0', '#b9d47a'], bodi: ['#dfe6ea', '#2a2c2f', '#f0a030', '#c4161c', '#9aa3a8'] };
export class Fisika {
  constructor(J) {
    Object.assign(this, J); this.B = []; this.kolam = []; this.bh = {}; this.Q = new THREE.Quaternion(); this.V = new THREE.Vector3(); this.E = new THREE.Euler();
    this.geo = { papan: [new THREE.BoxGeometry(1, .05, .18), .03, .09], panel: [new THREE.BoxGeometry(.62, .03, .5), .02, .25], roda: [new THREE.CylinderGeometry(.3, .3, .07, 14), .04, .3], panci: [new THREE.CylinderGeometry(.17, .14, .2, 10), .1, .15], butir: [new THREE.SphereGeometry(.07, 6, 5), .07, .07] };
  }
  bahan(w) { return this.bh[w] || (this.bh[w] = new THREE.MeshStandardMaterial({ color: w, roughness: .85 })); }
  // m: benda tiga dimensi. v kecepatan [x, y, z] m/detik, w putaran rad/detik (sumbu dunia), r0 tinggi istirahat saat tegak, rs saat rebah
  tambah(m, { v, w = [0, 0, 0], r0 = .03, rs = .03, e = .3, mu = .6, hidup = 40, langkah = Math.PI, buang = 0, saatJatuh = null }) { const b = { m, v: new THREE.Vector3(...v), w: new THREE.Vector3(...w), r0, rs, e, mu, hidup, langkah, buang, saatJatuh, t: 0, tidur: 0, tq: null }; this.B.push(b); return b; }
  hapus(b) { const i = this.B.indexOf(b); if (i < 0) return; this.B.splice(i, 1); b.m.visible = false; if (b.buang) this.scene.remove(b.m); else this.kolam.push(b.m); }
  angkat(b) { const c = Math.abs(this.V.set(0, 1, 0).applyQuaternion(b.m.quaternion).y); return b.r0 * c + b.rs * (1 - c); }
  // pecahan terlempar searah (vx, vz) dengan sebaran yang makin lebar kalau tabrakannya makin kencang
  pecah(x, y, z, vx, vz, laju, n, apa) {
    const W = WARNA[apa] || WARNA.gerobak, J = apa === 'isi' ? ['butir', 'butir', 'panci'] : apa === 'bodi' ? ['panel', 'butir', 'butir', 'butir'] : apa === 'lapak' ? ['papan', 'papan', 'panel', 'butir', 'butir'] : ['papan', 'papan', 'papan', 'panel', 'roda', 'panci', 'butir', 'butir'];
    for (let i = 0; i < n; i++) { const j = apa !== 'isi' && apa !== 'lapak' && apa !== 'bodi' && i < 2 ? 'roda' : satu(J), [g, r0, rs] = this.geo[j], m = this.kolam.pop() || new THREE.Mesh(); m.geometry = g; m.material = this.bahan(j === 'roda' ? '#22252a' : j === 'butir' ? satu(apa === 'bodi' ? WARNA.bodi : WARNA.isi) : j === 'panci' ? '#b9bec4' : satu(W)); m.castShadow = true; m.visible = true; m.scale.setScalar(j === 'papan' ? acak(.6, 1.15) : 1); if (!m.parent) this.scene.add(m);
      m.position.set(x + acak(-.5, .5), y + acak(-.2, .5), z + acak(-.5, .5)); m.quaternion.setFromEuler(this.E.set(acak(0, 6.28), acak(0, 6.28), acak(0, 6.28))); const k = acak(.45, 1.15), sb = laju * .28;
      this.tambah(m, { v: [vx * k + acak(-sb, sb), acak(1.2, 2 + laju * .28), vz * k + acak(-sb, sb)], w: [acak(-1, 1) * (3 + laju * .5), acak(-1, 1) * (2 + laju * .3), acak(-1, 1) * (3 + laju * .5)], r0, rs, e: j === 'butir' ? .45 : j === 'roda' ? .4 : .28, mu: j === 'roda' ? .25 : .65, hidup: acak(38, 55) }); }
  }
  langkah(dt) {
    const D = this.D, Q = this.Q; dt = Math.min(dt, .05);
    for (const b of this.B.slice()) {
      const m = b.m, p = m.position; b.t += dt; if (b.t > b.hidup || Math.abs(p.x - this.P.x) > 130 || Math.abs(p.z - this.P.z) > 130) { this.hapus(b); continue; }
      if (b.tidur) { if (b.tq) { m.quaternion.slerp(b.tq, Math.min(1, dt * 9)); const gy = D.tinggi(p.x, p.z, p.y) + .1 + this.angkat(b); p.y += (gy - p.y) * Math.min(1, dt * 9); if (m.quaternion.angleTo(b.tq) < .01) b.tq = null; } continue; }
      b.v.y -= G * dt; const x0 = p.x, z0 = p.z; p.x += b.v.x * dt; p.y += b.v.y * dt; p.z += b.v.z * dt;
      const dd = D.diDalam(p.x, p.z, .15); if (dd && p.y < (dd.o.H || 9) + .2 && !D.diDalam(x0, z0, .15)) { p.x = x0; p.z = z0; b.v.x *= -b.e; b.v.z *= -b.e; b.w.multiplyScalar(.6); } // membentur tembok
      const wl = b.w.length(); if (wl > .02) { Q.setFromAxisAngle(this.V.copy(b.w).multiplyScalar(1 / wl), wl * dt); m.quaternion.premultiply(Q); }
      const gy = D.tinggi(p.x, p.z, p.y) + .1 + this.angkat(b);
      if (p.y <= gy) {
        p.y = gy; if (b.v.y < -1.3) { const keras = -b.v.y; b.v.y = keras * b.e; b.v.x *= .74; b.v.z *= .74; b.w.multiplyScalar(.6); if (b.saatJatuh) { const f = b.saatJatuh; b.saatJatuh = null; f(b, keras); if (!this.B.includes(b)) continue; } }
        else { b.v.y = 0; const s = Math.hypot(b.v.x, b.v.z), dv = b.mu * G * dt; if (s <= dv) b.v.x = b.v.z = 0; else { b.v.x -= b.v.x / s * dv; b.v.z -= b.v.z / s * dv; } b.w.multiplyScalar(Math.max(0, 1 - 4.5 * dt)); if (s < .25 && b.w.length() < .9) { b.tidur = 1; const E = this.E.setFromQuaternion(m.quaternion, 'YXZ'), st = b.langkah; E.x = Math.round(E.x / st) * st; E.z = Math.round(E.z / st) * st; b.tq = new THREE.Quaternion().setFromEuler(E); } }
      }
    }
  }
}
