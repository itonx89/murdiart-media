// Dasbor yang hidup di pandangan pengendara: spidometer dengan jarum dan angka, penunjuk bensin, lampu rem, lampu peringatan.
// Untuk mobil ditambah dasbor, setir yang ikut berputar, tiang kaca, dan spion tengah.
import * as THREE from 'three';
const RAD = Math.PI / 180;
export class Kokpit {
  constructor(scene) {
    const k = this.k = document.createElement('canvas'); k.width = k.height = 256; this.c = k.getContext('2d'); this.tx = new THREE.CanvasTexture(k); this.tx.colorSpace = THREE.SRGBColorSpace; this.tx.anisotropy = 4; this.kunci = ''; this.tg = 0;
    const layar = new THREE.MeshBasicMaterial({ map: this.tx, toneMapped: false }), gelap = new THREE.MeshStandardMaterial({ color: 0x282b31, roughness: .82, metalness: .05 }), abu = new THREE.MeshStandardMaterial({ color: 0x3d424a, roughness: .7 }), krom = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: .35, metalness: .6 });
    // motor: panel bundar yang menempel di atas spidometer bawaan
    this.gm = new THREE.Group(); this.pm = new THREE.Mesh(new THREE.CircleGeometry(.082, 32), layar); const bz = new THREE.Mesh(new THREE.RingGeometry(.08, .094, 32), gelap); this.pm.add(bz); bz.position.z = -.002; this.gm.add(this.pm); this.gm.visible = false; scene.add(this.gm);
    // mobil
    const g = this.gk = new THREE.Group(), B = (w, h, d, x, y, z, m = gelap) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); g.add(q); return q; };
    this.cat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .38, metalness: .35 }); this.kulit = new THREE.MeshStandardMaterial({ color: 0xb9805c, roughness: .75 });
    this.dash = B(1.6, .13, .56, 0, 0, 0); this.dash2 = B(1.6, .34, .1, 0, 0, 0, abu); this.tudung = B(.44, .16, .2, 0, 0, 0); this.pk = new THREE.Mesh(new THREE.CircleGeometry(.086, 28), layar); g.add(this.pk);
    { const k2 = this.k2 = document.createElement('canvas'); k2.width = 256; k2.height = 128; this.c2 = k2.getContext('2d'); this.tx2 = new THREE.CanvasTexture(k2); this.tx2.colorSpace = THREE.SRGBColorSpace; this.kunci2 = ''; } this.tengah = B(.3, .15, .03, 0, 0, 0, gelap); this.layar2 = new THREE.Mesh(new THREE.PlaneGeometry(.27, .135), new THREE.MeshBasicMaterial({ map: this.tx2, toneMapped: false })); g.add(this.layar2);
    this.pelindung = [1, -1].map(s => { const q = B(.34, .12, .02, 0, 0, 0, abu); q.userData.s = s; return q; }); this.tuas = B(.05, .16, .05, 0, 0, 0, abu); this.kenop = B(.06, .05, .06, 0, 0, 0, krom); this.ac = [B(.15, .05, .02, 0, 0, 0, abu), B(.15, .05, .02, 0, 0, 0, abu)];
    this.atap = B(1.7, .05, .6, 0, 0, 0); this.kaca = B(.24, .07, .025, 0, 0, 0, krom); this.tiang = [1, -1].map(s => { const q = B(.08, .86, .08, 0, 0, 0); q.userData.s = s; return q; }); this.pintu = [1, -1].map(s => { const q = B(.05, .5, 1.7, 0, 0, 0, abu); q.userData.s = s; return q; }); this.kap = B(1.6, .1, 1, 0, 0, 0, this.cat);
    const st = this.setir = new THREE.Group(); st.add(new THREE.Mesh(new THREE.TorusGeometry(.172, .019, 10, 28), gelap)); for (const a of [90, 210, 330]) { const j = new THREE.Mesh(new THREE.BoxGeometry(.03, .17, .018), abu); j.position.set(Math.cos(a * RAD) * .085, Math.sin(a * RAD) * .085, 0); j.rotation.z = (a - 90) * RAD; st.add(j); } st.add(new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .03, 14).rotateX(Math.PI / 2), abu)); this.poros = new THREE.Group(); this.poros.add(st);
    // tangan dan lengan sopir di setir
    this.tgn = [1, -1].map(s => { const t = new THREE.Mesh(new THREE.BoxGeometry(.075, .095, .06), this.kulit), l = new THREE.Mesh(new THREE.CylinderGeometry(.034, .042, 1, 8), this.kulit); this.poros.add(t, l); return { s, t, l }; }); g.add(this.poros); g.visible = false; scene.add(g); this.V = new THREE.Vector3(); this.W = new THREE.Vector3(); this.Y = new THREE.Vector3(0, 1, 0);
    this.sr = 0;
  }
  // menghadapkan bidang ke pengendara: sumbu Z bidang condong ke atas dan ke belakang sebesar t derajat dari tegak
  hadap(o, t) { const s = Math.sin(t * RAD), c = Math.cos(t * RAD); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, s, c), new THREE.Vector3(0, c, -s))); }
  lukis(v, maks, bensin, rem, lampu, awas, mobil) {
    const kn = [Math.round(v), maks, Math.round(bensin * 20), rem, lampu, awas, mobil].join(); if (kn === this.kunci) return; const w = performance.now(); if (w - this.tg < 70 && this.kunci) return; this.tg = w; this.kunci = kn;
    const c = this.c, R = 128; c.clearRect(0, 0, 256, 256); c.fillStyle = '#07090c'; c.beginPath(); c.arc(R, R, 127, 0, 7); c.fill(); c.strokeStyle = '#2a2f36'; c.lineWidth = 5; c.beginPath(); c.arc(R, R, 122, 0, 7); c.stroke();
    const a0 = 140, sap = 260, sd = n => (a0 + sap * n / maks) * RAD; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let n = 0; n <= maks; n += 10) { const a = sd(n), bs = n % 20 === 0, r1 = bs ? 94 : 102; c.strokeStyle = n >= maks * .8 ? '#ff5340' : '#e9edf2'; c.lineWidth = bs ? 4 : 2; c.beginPath(); c.moveTo(R + Math.cos(a) * r1, R + Math.sin(a) * r1); c.lineTo(R + Math.cos(a) * 112, R + Math.sin(a) * 112); c.stroke(); if (bs) { c.fillStyle = '#dfe4ea'; c.font = '700 17px system-ui,sans-serif'; c.fillText(String(n), R + Math.cos(a) * 76, R + Math.sin(a) * 76); } }
    c.fillStyle = '#ffffff'; c.font = '800 50px system-ui,sans-serif'; c.fillText(String(Math.round(v)), R, 164); c.fillStyle = '#9aa3ad'; c.font = '700 14px system-ui,sans-serif'; c.fillText('km/jam', R, 194);
    // bensin: balok E sampai F
    { const x = 84, y = 212, l = 88; c.fillStyle = '#20252b'; c.fillRect(x, y, l, 9); c.fillStyle = bensin < .18 ? '#ff5340' : '#ffc21a'; c.fillRect(x, y, l * Math.max(0, Math.min(1, bensin)), 9); c.fillStyle = '#c9d0d8'; c.font = '800 13px system-ui,sans-serif'; c.fillText('E', x - 10, y + 5); c.fillText('F', x + l + 10, y + 5); }
    // lampu penunjuk
    const titik = (x, y, wr, t, ny) => { c.fillStyle = ny ? wr : '#1c2026'; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.fillStyle = ny ? '#0a0c0f' : '#3a414a'; c.font = '800 11px system-ui,sans-serif'; c.fillText(t, x, y + 1); }; titik(92, 118, '#ff3b2a', 'REM', rem); titik(164, 118, '#39d67a', 'LMP', lampu); if (awas) titik(128, 96, '#ffb020', '!', 1);
    // jarum
    { const a = sd(Math.min(maks, v)); c.strokeStyle = '#ff4a30'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(R - Math.cos(a) * 14, R - Math.sin(a) * 14); c.lineTo(R + Math.cos(a) * 100, R + Math.sin(a) * 100); c.stroke(); c.fillStyle = '#2b3037'; c.beginPath(); c.arc(R, R, 11, 0, 7); c.fill(); }
    this.tx.needsUpdate = true;
  }
  // layar tengah: jam game dan nama saluran radio yang sedang diputar
  lukisTengah(jam, radio) { const kn = jam + '|' + radio; if (kn === this.kunci2) return; this.kunci2 = kn; const c = this.c2; c.fillStyle = '#0a1622'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#12324d'; c.fillRect(6, 6, 244, 116); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#eaf4ff'; c.font = '800 54px system-ui,sans-serif'; c.fillText(jam, 128, 46); c.fillStyle = '#ffd24a'; c.font = '700 20px system-ui,sans-serif'; c.fillText(radio, 128, 98); this.tx2.needsUpdate = true; }
  // s berisi keadaan: aktif, mobil, x, y, z, r, miring, model, lb, pjg, tg, kabin (1 kalau sopir duduk di depan sekali), mata [ex, ey, ez], setir, dt
  perbarui(s) {
    this.gm.visible = !!s.aktif && !s.mobil; this.gk.visible = !!s.aktif && !!s.mobil; if (!s.aktif) return;
    if (!s.mobil) { const D = [[1.165, .31, 78], [1.222, .352, 52], [1.27, .36, 50]][s.model] || [1.222, .352, 52]; this.gm.position.set(s.x, s.y, s.z); this.gm.rotation.set(0, s.r, s.miring, 'YXZ'); this.pm.position.set(0, D[0], D[1]); this.hadap(this.pm, D[2]); return; }
    const [ex, ey, ez] = s.mata, lb = s.lb, g = this.gk; g.position.set(s.x, s.y, s.z); g.rotation.set(0, s.r, 0); const L = 2 * lb - .1; if (s.warna) this.cat.color.copy(s.warna); if (s.kulit) this.kulit.color.copy(s.kulit);
    this.dash.scale.x = L / 1.6; this.dash.position.set(0, ey - .42, ez + .78); this.dash2.scale.x = L / 1.6; this.dash2.position.set(0, ey - .64, ez + .52); this.tudung.position.set(ex, ey - .3, ez + .64); this.pk.position.set(ex, ey - .3, ez + .534); this.hadap(this.pk, 78);
    this.tengah.position.set(0, ey - .41, ez + .492); this.layar2.position.set(0, ey - .41, ez + .474); this.hadap(this.layar2, 90); for (const q of this.pelindung) q.position.set(q.userData.s * lb * .5, ey + .285, ez + .42); this.tuas.position.set(0, ey - .62, ez + .34); this.kenop.position.set(0, ey - .53, ez + .34); this.ac[0].position.set(-ex * .55, ey - .3, ez + .498); this.ac[1].position.set(-ex * 1.9, ey - .3, ez + .498);
    this.atap.scale.x = (L + .2) / 1.7; this.atap.position.set(0, ey + .33, ez + .2); this.kaca.position.set(0, ey + .22, ez + .5);
    for (const q of this.tiang) { q.position.set(q.userData.s * (lb - .04), ey - .02, ez + .72); q.rotation.x = -.66; } for (const q of this.pintu) q.position.set(q.userData.s * (lb - .02), ey - .6, ez + .2);
    { const pj = s.pjg - .08 - (ez + 1.05); this.kap.visible = !s.kabin && pj > .3; if (this.kap.visible) { const ky = Math.min(ey - .2, 1.02); this.kap.scale.set((L - .06) / 1.6, 1, pj); this.kap.position.set(0, ky - .05, ez + 1.05 + pj / 2); } }
    this.poros.position.set(ex, ey - .5, ez + .42); this.hadap(this.poros, 62); this.sr += ((s.setir || 0) - this.sr) * Math.min(1, (s.dt || .016) * 8); for (const h of this.tgn) { const a = (h.s > 0 ? 150 : 30) * RAD + Math.max(-1.1, Math.min(1.1, this.sr * 1.9)), V = this.V.set(Math.cos(a) * .172, Math.sin(a) * .172, .03), W = this.W.set(-h.s * .27, -.3, .36); h.t.position.copy(V); h.t.rotation.z = a - Math.PI / 2; const d = W.clone().sub(V), l = d.length(); h.l.position.copy(V).addScaledVector(d, .5); h.l.scale.set(1, l, 1); h.l.quaternion.setFromUnitVectors(this.Y, d.normalize()); }
    this.setir.rotation.z = this.sr * 1.9;
  }
}
