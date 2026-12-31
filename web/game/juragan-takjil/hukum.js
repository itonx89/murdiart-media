// Hukum di jalan: catatan polisi, mobil patroli yang ikut mengejar, dan pasal KUHP baru (UU 1 Tahun 2023, berlaku 2 Januari 2026)
import * as THREE from 'three';
import { Bentuk } from './dunia.js';
import { HALUS } from './kendaraan.js';
import { Strobo } from './strobo.js';
import { adaPustaka, bentukPustaka, bahanPustaka, bahanPolisi, bahanPustakaPutar } from './pustaka.js';
import { rantisBentuk } from './satuan.js';
const NAMA = { patroli: 'Mobil patroli', rantis: 'Kendaraan taktis', trail: 'Motor trail polisi' };

// p pasal, n nama perbuatan, a ancaman menurut undang-undang, v vonis di dalam game (bulan, karangan)
export const PASAL = {
  curi: { p: 'Pasal 479 ayat (1) KUHP', n: 'pencurian dengan kekerasan', a: 'penjara paling lama 9 tahun', v: 36 },
  palak: { p: 'Pasal 482 ayat (1) KUHP', n: 'pemerasan', a: 'penjara paling lama 9 tahun', v: 18 },
  pukul: { p: 'Pasal 466 ayat (1) KUHP', n: 'penganiayaan', a: 'penjara paling lama 2 tahun 6 bulan atau denda paling banyak Rp50 juta', v: 6 },
  curanmor: { p: 'Pasal 477 ayat (1) KUHP', n: 'pencurian dengan cara merusak', a: 'penjara paling lama 7 tahun', v: 30 },
  curibiasa: { p: 'Pasal 476 KUHP', n: 'pencurian', a: 'penjara paling lama 5 tahun', v: 20 },
  petugas: { p: 'Pasal 466 KUHP', n: 'penganiayaan terhadap petugas yang sedang bertugas', a: 'penjara seperti penganiayaan biasa yang bisa ditambah sepertiga', v: 12 },
};
export const TINGKAT = [[0, 'Bersih'], [10, 'Dicatat'], [30, 'Diincar'], [60, 'Buron']];
export const tingkat = k => TINGKAT.reduce((s, t, i) => k >= t[0] ? i : s, 0);
export const lamanya = b => b >= 12 ? `${Math.floor(b / 12)} tahun${b % 12 ? ` ${b % 12} bulan` : ''}` : `${b} bulan`;
const BOBOT = { pukul: 6, palak: 10, curi: 16, curanmor: 14, petugas: 14, lari: 10 };

export class Hukum {
  constructor(J) {
    Object.assign(this, J); this.U = []; this.kol = { patroli: [], rantis: [], trail: [] }; this.tg = 0; this.lg = '';
    const jl = this.jalanan, lp = jl.lapor.bind(jl); jl.lapor = (o, apa, j, n) => { lp(o, apa, j, n); this.tambah(apa); };
    const kj = this.kejadian, hl = kj.halang.bind(kj); kj.halang = () => { const L = hl(); for (const u of this.U) for (const k of [-1.4, 1.4]) L.push({ x: u.x + Math.sin(u.r) * k, z: u.z + Math.cos(u.r) * k, y: u.y || 0 }); return L; };
  }
  tambah(apa) { const N = this.N, a = tingkat(N.krim || 0); N.krim = Math.min(100, (N.krim || 0) + (BOBOT[apa] || 0)); const b = tingkat(N.krim); if (b > a) this.jalanan.kabar(`Catatan polisimu sekarang ${TINGKAT[b][1]}`, 3000); }
  // Mobil patroli berselang-seling dua jenis yang memang dipakai kepolisian: sedan dan SUV. Coraknya sama: dasar putih, pita biru, panah putih
  mobil() {
    const g = new THREE.Group(), J = ['sedan', 'jelajah'].filter(j => adaPustaka(j)), jn = J.length ? J[(this.nMobil = (this.nMobil || 0) + 1) % J.length] : ''; let m;
    if (jn) m = new THREE.Mesh(bentukPustaka(jn, { cat: '#eef1f3' }), bahanPustaka()); else { const b = new Bentuk(); HALUS.mobil(b, '#eef1f3', 'mpv'); m = new THREE.Mesh(b.jadi(), this.D.mat.polos); } m.castShadow = true; g.add(m);
    m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, P = m.geometry.attributes.position, zd = bb.max.z;
    /* tinggi dan letak atap kabin diukur dari modelnya, supaya batang lampu duduk tepat di atap dan bukan di palang bak */ let at = 0, zs = 0, nz = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) < .3 && P.getZ(i) > -.75 && P.getZ(i) < .7 && P.getY(i) > at) at = P.getY(i); for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) < .3 && P.getZ(i) > -.75 && P.getZ(i) < .7 && P.getY(i) > at - .035) { zs += P.getZ(i); nz++; } const zc = nz ? zs / nz : -.12; let lb = .6; for (let i = 0; i < P.count; i++) if (Math.abs(P.getZ(i) - zc) < .2 && P.getY(i) > at - .08) lb = Math.max(lb, Math.abs(P.getX(i)));
    if (jn) { m.material = bahanPolisi(new THREE.Vector3(bb.max.x, bb.max.y, bb.max.z), jn); }
    { const b = new Bentuk(), w = Math.min(1.18, lb * 2 - .1); /* batang lampu selebar atap: kaki, rumah lampu, pengeras suara di tengah */ b.bahan(.35, .5); for (const s of [-1, 1]) b.kotak(s * w * .36, at - .02, zc, .1, .05, .26, '#22252b'); b.kotak(0, at + .025, zc, w, .04, .26, '#2b2f36'); b.bahan(.15, .2); b.kotak(0, at + .06, zc, .22, .09, .22, '#e8ebee'); b.bahan(.5, .4); for (let i = 0; i < 4; i++) b.kotak(0, at + .075 + i * .018, zc + .112, .18, .006, .004, '#3a3f45');
      /* tanduk depan dari pipa hitam, antena di belakang, lampu sorot di tiang kaca */ b.bahan(.5, .5); for (const s of [-1, 1]) { b.pipa([s * .42, .3, zd + .04], [s * .42, .74, zd + .07], .028, '#17191c', 7); b.pipa([s * .42, .74, zd + .07], [s * .62, .7, zd - .08], .024, '#17191c', 6); } b.pipa([-.42, .74, zd + .07], [.42, .74, zd + .07], .028, '#17191c', 7); b.pipa([-.42, .5, zd + .055], [.42, .5, zd + .055], .022, '#17191c', 6);
      b.pipa([.3, at - .04, zc - .5], [.32, at + .78, zc - .62], .006, '#0c0d0f', 4); b.putar(.3, at - .06, zc - .5, [[.025, 0], [.02, .05]], 6, '#17191c'); const t = new THREE.Mesh(b.jadi(), this.D.mat.polos); t.castShadow = true; g.add(t); }
    /* lampu isyarat polisi berwarna biru di kedua sisi (UU 22 Tahun 2009 Pasal 59 ayat 5) */
    if (!this.kotak) { this.kotak = new THREE.CapsuleGeometry(.062, .28, 4, 10).rotateZ(Math.PI / 2).scale(1, 1, 1.35); } const xl = Math.min(.36, lb - .22), st = [-1, 1].map(q => { const l = new THREE.Mesh(this.kotak, new THREE.MeshBasicMaterial({ color: new THREE.Color('#2a6bff').multiplyScalar(2.2) })); l.position.set(q * xl, at + .105, zc); g.add(l); return l; });
    g.visible = false; this.scene.add(g); return { tipe: 'patroli', jn, hl: Math.max(2.25, zd + .1), hw: Math.max(.95, bb.max.x), g, st, putar: m.material.userData.putar, rR: m.geometry.userData.rR || .32, strobo: new Strobo(g, st, [[-xl, at + .1, zc], [xl, at + .1, zc]], [[-.42, .52, zd + .02], [.42, .52, zd + .02]]) };
  }
  // kendaraan taktis satuan berseragam hitam
  rantis() {
    const g = new THREE.Group(), b = rantisBentuk(), m = new THREE.Mesh(bentukPustaka('', { b, cat: '#ffffff' }), bahanPustakaPutar()); m.geometry.userData.rR = .56; m.castShadow = true; g.add(m);
    if (!this.kotak) { this.kotak = new THREE.CapsuleGeometry(.062, .28, 4, 10).rotateZ(Math.PI / 2).scale(1, 1, 1.35); } const st = [-1, 1].map(q => { const l = new THREE.Mesh(this.kotak, new THREE.MeshBasicMaterial({ color: new THREE.Color('#2a6bff').multiplyScalar(2.2) })); l.position.set(q * .42, 2.44, .5); l.scale.setScalar(1.3); g.add(l); return l; });
    g.visible = false; this.scene.add(g); return { tipe: 'rantis', hl: 2.8, hw: 1.1, g, st, putar: m.material.userData.putar, rR: .56, strobo: new Strobo(g, st, [[-.42, 2.47, .5], [.42, 2.47, .5]], [[-.46, 1.05, 2.72], [.46, 1.05, 2.72]], 1.15) };
  }
  // motor trail dinaiki dua petugas berseragam hitam
  trail() { const q = this.peran.trailBaru(); q.g.visible = false; this.scene.add(q.g); return { tipe: 'trail', jenis: 'polisi', hl: 1.05, hw: .42, g: q.g, st: q.st, strobo: q.strobo }; }
  unit(tipe) { return tipe === 'rantis' ? this.rantis() : tipe === 'trail' ? this.trail() : this.mobil(); }
  datang(tipe = 'patroli') {
    const { P, D } = this, lb = tipe === 'rantis' ? 6 : tipe === 'trail' ? 4 : 5; for (let i = 0; i < 12; i++) {
      const a = Math.random() * 6.283, r = 70 + Math.random() * 40, q = D.jalanDekat(P.x + Math.sin(a) * r, P.z + Math.cos(a) * r, j => j.k <= 5 && !j.naik && j.w >= lb); if (!q || q.d > 30 || Math.hypot(q.x - P.x, q.z - P.z) < 55) continue;
      const u = this.kol[tipe].pop() || this.unit(tipe); Object.assign(u, { x: q.x, z: q.z, y: D.tinggi(q.x, q.z, 0), r: Math.atan2(P.x - q.x, P.z - q.z), v: 0, rt: null, rtT: 0, sl: 0, t: 0, dekat: 0, pergi: 0, px: undefined, pz: undefined, ox: (Math.random() - .5) * 5, oz: (Math.random() - .5) * 5 }); u.g.visible = true; u.g.position.set(u.x, u.y + .1, u.z); u.g.rotation.set(0, u.r, 0); this.U.push(u);
      { const n = this.U.filter(v => v.tipe === tipe).length; this.jalanan.kabar(n === 1 ? `${NAMA[tipe]} ikut mengejar` : `${NAMA[tipe]} bertambah`, 2400); } return true;
    } return false;
  }
  lepas(u) { u.g.visible = false; u.strobo.padam(); const i = this.U.indexOf(u); if (i >= 0) this.U.splice(i, 1); this.kol[u.tipe].push(u); }
  bersih() { for (const u of this.U.slice()) this.lepas(u); }
  // mobil patroli benda padat: tidak boleh menembus pemain, motornya, atau mobil yang ia bawa.
  // Mengembalikan data benturan kalau keduanya bersentuhan.
  tumbuk(u) { const { N, P, peran } = this, M = peran.M, cr = N.curian, mob = !!(N.naikMotor && cr && cr.mobil), hl = u.hl || 2.25, hw = u.hw || .95, rp = N.naikMotor ? (mob ? Math.max(cr.lb + .25, 1.15) : .55) : .38; if (N.diAngkot || Math.abs((P.y || 0) - (u.y || 0)) > 1.6) return null; const s = Math.sin(u.r), c = Math.cos(u.r), dx = P.x - u.x, dz = P.z - u.z, a = dx * s + dz * c, b = dx * c - dz * s, pa = hl + rp - Math.abs(a), pb = hw + rp - Math.abs(b); if (pa <= 0 || pb <= 0) return null;
    let nx, nz, dalam; const sp = pb < pa; if (sp) { const g = Math.sign(b) || 1; nx = c * g; nz = -s * g; dalam = pb; } else { const g = Math.sign(a) || 1; nx = s * g; nz = c * g; dalam = pa; } const pvx = N.naikMotor ? Math.sin(M.r) * M.v : 0, pvz = N.naikMotor ? Math.cos(M.r) * M.v : 0, vm = (s * u.v) * nx + (c * u.v) * nz, vp = -(pvx * nx + pvz * nz), tutup = vm + vp;
    u.x -= nx * dalam * .7; u.z -= nz * dalam * .7; const q = { x: P.x + nx * dalam * .3, y: P.y, z: P.z + nz * dalam * .3 }; this.D.batasi(q, N.naikMotor ? .48 : .32); P.x = q.x; P.z = q.z; if (N.naikMotor) { M.x = q.x; M.z = q.z; } u.g.position.set(u.x, (u.y || 0) + .1, u.z); if (tutup > .5) u.v *= .35; return { tutup, vm, vp, nx, nz, sp, mob }; }
  langkah(dt) {
    const { N, P, peran } = this, k = peran.kejar, tk = tingkat(N.krim || 0);
    if (N.langgar !== this.lg) { this.lg = N.langgar; if (N.langgar === 'lari' || N.langgar === 'petugas') this.tambah(N.langgar); }
    if (N.tahap !== 'main') { if (this.U.length) this.bersih(); return; }
    const aktif = !!k && k.jenis === 'polisi' && k.tuju === 'pemain' && !k.pulang && !peran.adegan;
    /* siapa yang turun: catatan rendah hanya mobil patroli berseragam biasa. Diincar: satuan berseragam hitam dengan kendaraan taktis dan motor trail. Buron: semuanya dikerahkan */
    const lebih = Math.max(0, N.bintang - 1), perlu = !aktif ? [] : tk >= 3 ? ['rantis', 'patroli', 'trail', 'patroli'].slice(0, 2 + lebih) : tk === 2 ? ['rantis', 'trail'].slice(0, 1 + lebih) : ['patroli', 'patroli'].slice(0, lebih);
    if (aktif && k.t > 4 && (this.tg -= dt) < 0) { const ada = {}; for (const u of this.U) ada[u.tipe] = (ada[u.tipe] || 0) + 1; const kurang = perlu.find(t => ada[t] > 0 ? (ada[t]--, false) : true); this.tg = 1; if (kurang) { if (tk >= 3 && !this.semua) { this.semua = 1; this.jalanan.kabar('Kamu buron. Semua satuan dikerahkan', 2800); } this.tg = tk >= 3 ? 3.5 : 6; this.datang(kurang); } } if (!aktif) this.semua = 0;
    if (this.tbT > 0) this.tbT -= dt; this.vm = Math.max(Math.abs(peran.M.v), (this.vm || 0) - dt * 5); /* laju motor sesaat sebelum tersentuh */ 
    const sudahPutar = new Set(); /* mobil patroli sejenis memakai satu bahan, jadi sudut rodanya dimajukan sekali saja per langkah */
    for (const u of this.U.slice()) {
      if (!Number.isFinite(u.x + u.z + u.r + u.v)) { this.lepas(u); continue; } u.t += dt; if (u.putar && !sudahPutar.has(u.putar) && sudahPutar.add(u.putar)) u.putar.value = (u.putar.value + Math.max(-.52, Math.min(.52, (u.v || 0) * dt / (u.rR || .4))) + 6.2831853) % 6.2831853; /* roda berputar sesuai laju */ const dp = Math.hypot(P.x - u.x, P.z - u.z); u.strobo.nyala(performance.now(), u); if (aktif && dp < 110) peran.suara.sirine(dp, u, 1);
      if (peran.adegan) { u.v = 0; continue; }
      if (!aktif) { this.tumbuk(u); if (u.px === undefined) { u.px = u.x + Math.sin(u.r + 2.6) * 180; u.pz = u.z + Math.cos(u.r + 2.6) * 180; u.rt = null; } u.pergi += dt; peran.setir(u, u.px, u.pz, dt, 12); if (u.pergi > 14 || dp > 150) this.lepas(u); continue; }
      u.px = undefined; u.pergi = 0; const lihat = !!k.lihat, c = k.cari && Number.isFinite(k.cari.x + k.cari.z) ? k.cari : null, tx = lihat ? P.x : c ? c.x : k.lx ?? P.x, tz = lihat ? P.z : c ? c.z : k.lz ?? P.z;
      const nm = NAMA[u.tipe]; peran.setir(u, tx + (lihat ? 0 : u.ox * 3), tz + (lihat ? 0 : u.oz * 3), dt, 19 + N.bintang + (tk >= 2 ? 3 : 0) + (u.tipe === 'rantis' ? -2.5 : u.tipe === 'trail' ? 1.5 : 0));
      { const kt = this.tumbuk(u), pt = this.kejadian && this.kejadian.pental; if (this.sgT > 0) this.sgT -= dt; if (u.tipe !== 'trail' && kt && kt.tutup > 4.5 && N.naikMotor && !(N.rebah > 0) && !N.kecelakaan && !(this.sgT > 0) && pt) { this.sgT = 2.5; const M = peran.M;
          if (kt.mob) { /* mobil lawan mobil: dipepet, laju turun, mobil terputar sedikit, bodinya penyok */ M.v *= .4; M.r += (kt.sp ? Math.sign(kt.nx * Math.cos(M.r) - kt.nz * Math.sin(M.r)) || 1 : (Math.random() < .5 ? -1 : 1)) * .32; if (pt.penyok) pt.penyok(-kt.nx, -kt.nz, kt.tutup); if (pt.suara && pt.suara.senggol) pt.suara.senggol(); peran.kabar(kt.vm > kt.vp ? `${nm} memepet mobilmu!` : `Kamu menabrak ${nm.toLowerCase()}`, 2400); if (kt.vp > kt.vm) (N.langgar = 'petugas', peran.nama(-3)); }
          else if (!pt.sibuk()) { /* motor: yang lebih kencang menentukan arah terpentalnya */ if (kt.vp > kt.vm) { if (pt.kena(Math.sin(M.r), Math.cos(M.r), Math.min(13, Math.max(6, kt.tutup)), null, 1) !== false) { peran.kabar(`Kamu menabrak ${nm.toLowerCase()}`, 2400); (N.langgar = 'petugas', peran.nama(-3)); } } else if (pt.kena(kt.nx, kt.nz, Math.min(13, Math.max(6, kt.tutup)), null, 0) !== false) { this.tbT = 8; peran.kabar(`${nm} menabrak motormu!`, 2600); const tp = u.tipe; this.jalanan.antri.push({ t: 3.6, f: () => { if (peran.kejar && !peran.adegan) { peran.dariMobil = true; peran.dariTipe = tp; peran.tertangkap(); } } }); return; } } } }
      /* tingkat bahaya sudah tinggi: mobil patroli tidak lagi menunggu, motor yang masih melaju dipepet dan ditabrak dari belakang, lalu pengendaranya ditangkap */
      { const pt = this.kejadian && this.kejadian.pental, ganas = tk >= 2 || N.bintang >= 3; if (u.tipe !== 'trail' && ganas && lihat && u.t > 3 && dp < 3.3 && N.naikMotor && this.vm > 4 && !(N.rebah > 0) && !N.kecelakaan && !(this.tbT > 0) && pt && !pt.sibuk()) { const kuat = Math.min(13, Math.max(7.5, Math.abs(u.v || 12) * .55 + 3)); if (pt.kena(Math.sin(u.r), Math.cos(u.r), kuat, null, 0) !== false) { this.tbT = 8; u.v = (u.v || 0) * .25; peran.kabar(`${nm} menabrak motormu dari belakang!`, 2800); const tp = u.tipe; this.jalanan.antri.push({ t: 3.6, f: () => { if (peran.kejar && !peran.adegan) { peran.dariMobil = true; peran.dariTipe = tp; peran.tertangkap(); } } }); return; } } }
      u.dekat = lihat && dp < 6 && u.t > 3 ? u.dekat + dt : Math.max(0, u.dekat - dt);
      if (lihat && !(N.rebah > 0) && ((dp < 8 && Math.abs(P.v) < 3 && u.dekat > .3) || u.dekat > 1.6)) { (peran.dariMobil = true, peran.tertangkap()); return; }
      if (dp > 230) this.lepas(u);
    }
  }
}
