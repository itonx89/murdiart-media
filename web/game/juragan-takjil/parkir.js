// Motor yang diparkir di pinggir jalan. Bisa didekati: ada yang kuncinya tertinggal, sisanya dikunci setang
import * as THREE from 'three';
import { adaMotor, motorPustaka, bahanPustaka } from './pustaka.js';
const satu = a => a[Math.floor(Math.random() * a.length)], CAT = ['#1c1d20', '#c4161c', '#e9ebec', '#1d4fa8', '#3a3d42', '#0f6f72', '#7a1f2b'];
export class Parkir {
  constructor(J) { Object.assign(this, J); this.L = []; this.tg = 3; }
  tambah() {
    const { D, lalin, kejadian: kj, scene } = this, t = kj.titik(18, 46, 1.25); if (!t || this.L.some(p => Math.hypot(p.x - t.x, p.z - t.z) < 14)) return; const T = lalin.T.map((q, i) => [q, i]).filter(([q]) => q.m && adaMotor(q.m)); if (!T.length) return;
    const [q, i] = satu(T), w = satu(CAT), mesh = new THREE.Mesh(motorPustaka(q.m, { cat: w, o: q.o || {} }), bahanPustaka()), r = t.r + (Math.random() < .5 ? 0 : Math.PI) + (Math.random() - .5) * .3; mesh.castShadow = true; mesh.position.set(t.x, .1, t.z); mesh.rotation.set(0, r, .16, 'YXZ'); scene.add(mesh);
    const pd = [t.x, t.z, Math.cos(r), -Math.sin(r), .34, .92]; D.padat.push(pd); this.L.push({ mesh, x: t.x, z: t.z, r, t: i, c: new THREE.Color(w), kunci: Math.random() < .18, pd });
  }
  buang(p, simpan) { const i = this.D.padat.indexOf(p.pd); if (i >= 0) this.D.padat.splice(i, 1); this.scene.remove(p.mesh); if (!simpan) p.mesh.geometry.dispose(); this.L.splice(this.L.indexOf(p), 1); }
  dekat() { const { P, N } = this; if (N.naikMotor || N.curian || N.lapak) return null; for (const p of this.L) if (Math.hypot(p.x - P.x, p.z - P.z) < 2.3) return p; return null; }
  bawa(p, rusak) {
    const { N, peran: pr, jalanan: jl, hukum } = this, o = { t: p.t, jenis: 'motor', c: p.c, x: p.x, y: 0, z: p.z, r: p.r, pjg: 1, lb: .48, ok: true }; this.buang(p); jl.ambil(o, 1);
    N.langgar = 'curanmor'; N.pasalK = rusak ? 'curanmor' : 'curibiasa'; pr.jiwa(-16); pr.nama(-8); jl.ingat(1.6); if (hukum) hukum.tambah('curanmor'); pr.catat(rusak ? 'Merusak kunci lalu membawa motor orang itu pencurian dengan pemberatan. Ancamannya lebih berat dari pencurian biasa.' : 'Kunci yang tertinggal bukan izin. Membawa motornya tetap pencurian.');
  }
  buka(p) {
    const { N, P, peran: pr, wibawa, massa } = this, lihat = this.warga.semua.filter(o => o.g.visible && o.peran === 'jalan' && Math.hypot(o.g.position.x - P.x, o.g.position.z - P.z) < 22).length;
    if (p.kunci) return pr.tanya('Motor parkir', 'Motor ini diparkir di pinggir jalan. Kuncinya masih menggantung di kontak.', [
      ['Titipkan kuncinya ke warung terdekat', () => { p.kunci = 0; p.aman = 1; pr.jiwa(6); pr.nama(2); if (wibawa) wibawa.akamsi(3); return 'Pemilik warung kenal motornya. "Punya Pak Salim itu. Makasih, Mas, jarang ada yang begini."'; }],
      ['Bawa motornya', () => { this.bawa(p, 0); pr.dariJauh(lihat ? .6 : .25); return ''; }],
      ['Biarkan saja', () => '']]);
    pr.tanya('Motor parkir', p.aman ? 'Motor ini sudah aman. Kuncinya kamu titipkan tadi.' : 'Motor ini diparkir di pinggir jalan. Setangnya dikunci.', p.aman ? [['Lanjut jalan', () => '']] : [
      ['Rusak kuncinya', () => { N.menit += 3; const r = Math.random(), sepi = N.malam ? .2 : 0, gagal = r < .3 - sepi + lihat * .04, ketahuan = gagal || r < .62 - sepi + lihat * .05; if (gagal) { massa.mulai(P.x, P.z, { maling: 1, teriak: ['Maling! Maling motor!', 'Tangkap! Jangan sampai lolos!', 'Woi, maling!'] }); N.langgar = 'curanmor'; N.pasalK = 'curanmor'; if (this.hukum) this.hukum.tambah('curanmor'); return 'Kuncinya belum jebol waktu seseorang berteriak dari seberang. "Maling! Maling motor!"'; } this.bawa(p, 1); if (ketahuan) { massa.mulai(p.x, p.z, { maling: 1, teriak: ['Maling! Maling motor!', 'Kejar! Itu motor Pak Salim!', 'Woi, berhenti!'] }); pr.dariJauh(.85); } else pr.dariJauh(.2); return ''; }],
      ['Coba dorong saja', () => { pr.nama(-1); return 'Setangnya terkunci miring, jadi motornya cuma berputar di tempat. Seorang ibu memperhatikanmu dari teras. "Motor siapa itu, Mas?"'; }],
      ['Biarkan saja', () => '']]);
  }
  langkah(dt) { const { N, P } = this; if (N.tahap !== 'main') { for (const p of this.L.slice()) this.buang(p); return; } for (const p of this.L.slice()) if (Math.hypot(p.x - P.x, p.z - P.z) > 95) this.buang(p); if ((this.tg -= dt) < 0) { this.tg = 4; if (this.L.length < 3 && !N.lapak && !N.jeda) this.tambah(); } }
}
