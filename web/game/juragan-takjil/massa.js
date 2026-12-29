// Warga yang tidak tinggal diam: yang kabur habis menabrak diteriaki, dikejar, direkam, lalu videonya menyebar
import { KATA } from './jalanan.js';
const satu = a => a[Math.floor(Math.random() * a.length)];
export class Massa {
  constructor(J) { Object.assign(this, J); this.K = []; this.A = null; }
  // x, z tempat kejadian. maling: yang dikejar pencuri motor
  mulai(x, z, { teriak = ['Woi, tabrak lari! Berhenti!', 'Berhenti lo! Tanggung jawab!', 'Catat pelatnya! Catat!', 'Kejar! Jangan sampai lolos!', 'Woi, berhenti! Orang lo tabrak!', 'Hadang di depan! Hadang!'], n = 3, maling = 0, palak = 0 } = {}) {
    const { P, warga, kejadian: kj, jalanan: jl, peran: pr } = this; if (this.A) return false;
    const L = warga.semua.filter(o => o.g.visible && o.peran === 'jalan' && !(o.jatuh > 0) && !(o.lari > 0) && !o.kj && Math.hypot(o.g.position.x - x, o.g.position.z - z) < 30).sort((a, b) => Math.hypot(a.g.position.x - P.x, a.g.position.z - P.z) - Math.hypot(b.g.position.x - P.x, b.g.position.z - P.z)).slice(0, n);
    for (const o of L) { o.peran = 'kejar'; o.berdiri = null; o.j = null; o.hindar = 1; this.K.push(o); }
    this.A = { x, z, t: 0, teriak, maling, palak, kata: .3, rekam: 0 }; kj.kerumun({ x, z }, { n: 3, kata: ['video', 'video', 'bisik'], lama: 26, rekam: 1, min: 1.5 });
    pr.kabar(maling ? 'Ada yang teriak maling. Warga mengejarmu' : L.length ? 'Warga meneriakimu dan mulai mengejar' : 'Orang-orang mengeluarkan HP dan merekammu', 3000); if (L[0]) jl.ucap(L[0], maling ? 'maling' : 'marah', teriak[0]); return true;
  }
  bubar(viral) {
    const { N, P, kejadian: kj, peran: pr, jalanan: jl } = this, A = this.A; for (const o of this.K) if (o.peran === 'kejar') { o.hindar = 0; o.tuju = null; kj.pulang(o, P); } this.K = []; this.A = null;
    if (viral && A) { N.viral = N.menit + 150; N.viralX = .5; pr.nama(-6); jl.ingat(2); pr.kabar(A.maling ? 'Rekaman kamu membobol motor menyebar di grup warga' : 'Video kamu kabur ramai di grup warga. Pembeli jadi enggan mampir', 4400); pr.catat('Sekali wajahmu viral karena hal buruk, pembeli ingatnya lama. Nama baik itu modal.'); }
  }
  tangkap() {
    const { N, P, M, peran: pr, jalanan: jl } = this, A = this.A, K = this.K.slice(); M.v = 0;
    if (A.maling) { pr.kabar('Warga memegangimu sampai polisi datang', 3000); this.bubar(0); N.langgar = 'curanmor'; if (!pr.kejar) pr.mulaiKejar('polisi', P.x + 7, P.z + 7, 'pemain', null); N.bintang = Math.max(N.bintang, 2); pr.tertangkap(); return; }
    pr.tanya('Dihadang warga', `"${A.palak ? 'Mau ke mana lo? Pedagang kecil dipalak!' : 'Mau ke mana lo? Tanggung jawab dulu!'}" Beberapa orang memegangi ${N.naikMotor ? 'setangmu' : 'lenganmu'}, dan dua HP merekam wajahmu dari dekat.`, [
      [A.palak ? 'Minta maaf dan kembalikan uangnya' : 'Minta maaf dan tanggung jawab', () => { const u = Math.min(N.uang, 100000); N.uang -= u; pr.nama(-2); pr.jiwa(6); N.langgar = ''; N.korban = null; this.bubar(0); if (A.palak) return `Kamu menyerahkan ${pr.rp(u)} ke penjualnya, termasuk ganti rugi. Warga melepasmu, tapi mukamu sudah dihafal.`; return `Kamu membayar ${pr.rp(u)} untuk berobat dan ganti rugi. Warga melepasmu. Rekamannya tetap ada, tapi isinya kamu yang bertanggung jawab.`; }],
      ['Pasrah, tunggu polisi', () => { /* dipegangi warga sampai polisi datang: tidak bisa kabur lagi, langsung diproses polisi */ const lg = A.palak ? 'palak' : (N.langgar || 'lari'); M.v = 0; N.ditahan = 1; setTimeout(() => { pr.kabar('Kamu duduk di trotoar, dipegangi warga. Polisi datang', 3200); this.bubar(0); N.langgar = lg; if (!(pr.kejar && pr.kejar.jenis === 'polisi')) { if (pr.kejar) pr.selesaiKejar(); pr.mulaiKejar('polisi', P.x + 7, P.z + 7, 'pemain', null); } N.bintang = Math.max(N.bintang, 1); N.ditahan = 0; pr.tertangkap(); }, 150); return ''; }],
      ['Melawan', () => { /* dikeroyok: semua yang mengejar ditambah warga dewasa di dekat situ maju bersamaan, memukul dan menendang, yang lain merekam */ const ikut = K.slice(); for (const o of this.warga.semua) { if (ikut.length >= 6) break; if (ikut.includes(o) || !o.g.visible || o.peran !== 'jalan' || o.jatuh > 0 || o.kj) continue; if (Math.hypot(o.g.position.x - P.x, o.g.position.z - P.z) < 13) ikut.push(o); }
        const kata = ['Kurang ajar!', 'Hajar!', 'Sikat aja!', 'Berani ngelawan lo!', 'Udah salah, ngelunjak!', 'Rasain lo!']; ikut.forEach((o, i) => { o.hindar = 0; o.tuju = null; o.dipukul = 0; o.berdiri = null; o.j = null; jl.lawan(o, kata[i % kata.length]); }); jl.keroyok = 1; jl.keroyokLg = A.palak ? 'palak' : A.maling ? 'curanmor' : (N.langgar || 'pukul'); { const k = satu(KATA.aku); jl.terbang(P, k, '#fff'); jl.suara.orang('tantang', 'saya', null, 1, k); } this.K = []; this.bubar(1); this.kejadian.kerumun({ x: P.x, z: P.z }, { n: 4, kata: ['video', 'video', 'video', 'bisik'], lama: 30, rekam: 1, min: 2.6 }); pr.kabar('Warga mengeroyokmu. Beberapa orang merekam', 3200); return ''; }]]);
  }
  langkah(dt) {
    const { N, P, M, peran: pr, jalanan: jl } = this; if (jl.keroyok && !jl.musuh.length && !(jl.amukS && jl.amukS.gel < 7 && !jl.keroyokKabur && !(N.rebah > 0))) { /* kabur dari keroyokan: warga mengejar, bukan lupa */ const kb = jl.keroyokKabur && !(N.rebah > 0) && !pr.adegan && !this.A; jl.keroyok = 0; jl.keroyokKabur = 0; jl.amukS = null; if (kb) { this.mulai(P.x, P.z, { teriak: ['Woi, jangan kabur!', 'Kejar! Jangan sampai lolos!', 'Tangkap orang itu!', 'Kepung! Kepung!'], palak: jl.keroyokLg === 'palak' }); pr.dariJauh(1); } } if (N.ditahan) M.v = 0;
    // menabrak orang lalu tancap gas
    const k = N.korban; if (k && !k.massa && N.naikMotor && Math.abs(M.v) > 4 && Math.hypot(k.o.g.position.x - P.x, k.o.g.position.z - P.z) > 14) { k.massa = 1; this.mulai(k.o.g.position.x, k.o.g.position.z); }
    const A = this.A; if (!A || N.jeda || pr.adegan) return; A.t += dt; let dm = 1e9;
    for (const o of this.K.slice()) { if (o.peran !== 'kejar' || o.jatuh > 0) { this.K.splice(this.K.indexOf(o), 1); continue; } const q = o.g.position, d = Math.hypot(q.x - P.x, q.z - P.z); dm = Math.min(dm, d); o.tuju = { x: P.x, z: P.z, v: N.naikMotor ? 5.4 : 4.9, rot: Math.atan2(P.x - q.x, P.z - q.z) }; }
    if ((A.kata -= dt) < 0 && this.K.length) { A.kata = 2.2 + Math.random() * 1.6; jl.ucap(satu(this.K), A.maling ? 'maling' : 'marah', satu(A.teriak)); }
    if (this.K.length && dm < 1.8 && Math.abs(P.v || 0) < 3.5 && A.t > 1) return this.tangkap();
    if (A.t > 24 || (this.K.length && dm > 75) || (!this.K.length && A.t > 6)) this.bubar(1);
  }
}
