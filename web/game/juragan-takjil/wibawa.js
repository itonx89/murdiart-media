// Wibawa di jalanan: dipalak di lapak, anak kampung, jagoan yang datang berbab, warga yang ingat, dan watak tiap kecamatan
const satu = a => a[Math.floor(Math.random() * a.length)], jepit = (v, a, b) => Math.max(a, Math.min(b, v));

// watak tiap kecamatan (gambaran umum untuk keperluan permainan). f: pengali ramai pembeli menurut jam (menit sejak tengah malam)
export const WATAK = {
  'Beji': ['Kawasan kampus. Es dan gorengan cepat habis, ramainya sebelum jam lima.', m => m < 1020 ? 1.2 : .92],
  'Pancoran Mas': ['Kampung lama dekat pasar. Ramainya menjelang magrib.', m => m > 1035 ? 1.2 : .97],
  'Sukmajaya': ['Perumahan keluarga. Belinya banyak, tapi pilih lapak yang sudah dipercaya.', (m, N) => N.nama >= 50 ? 1.15 : .9],
  'Cimanggis': ['Banyak pabrik dan gudang. Ramainya pas jam pulang kerja.', m => m > 1000 && m < 1075 ? 1.25 : .85],
  'Tapos': ['Pinggiran yang tenang. Pembelinya sedikit tapi sabar.', () => .9],
  'Cilodong': ['Banyak perumahan baru dan kontrakan. Sore ramai anak kos.', m => m > 990 ? 1.1 : .9],
  'Limo': ['Dekat Kubah Emas. Peziarah lapar menjelang magrib, tapi jalannya sempit.', m => m > 1020 ? 1.15 : .95],
  'Sawangan': ['Perumahan baru dan setu. Ramainya sore, waktu orang ngabuburit.', m => m > 1005 ? 1.12 : .9],
  'Bojongsari': ['Pinggiran dekat Parung. Pembelinya jarang, tapi borongan.', () => .9],
  'Cinere': ['Perumahan mapan. Harga agak mahal pun masih dibeli.', () => 1.05],
};
export const watakDi = (kec, m, N) => { const w = WATAK[kec]; return w ? w[1](m, N) : 1; };

// lawan utama, datang satu per bab
const JAGO = [
  { n: 'Bang Codet', butuh: 8, darah: 6, buka: '"Lo yang jualan takjil itu? Gue dengar lo nolak anak buah gue."', menang: '"Lo boleh juga," katanya sambil bangun pelan-pelan. "Tapi gue cuma disuruh. Yang punya lapak-lapak di sini bukan gue."', damai: 'Kalian ngopi di warung. Ternyata dia dulu juga jualan gorengan. "Gue cuma disuruh," katanya pelan. "Yang punya lapak-lapak di sini bukan gue."' },
  { n: 'Bang Gondrong', butuh: 25, darah: 8, teman: 1, buka: '"Codet lembek. Sekarang urusannya sama gue. Tiap lapak di sini setor."', menang: 'Dia terduduk di trotoar sambil memegangi rahang. "Bos Jaya sudah tahu nama lo. Minggu depan dia datang sendiri."', damai: 'Dia menerima takjilmu dan makan sampai habis. "Gue nggak janji apa-apa. Bos Jaya sudah tahu nama lo. Minggu depan dia datang sendiri."' },
  { n: 'Bos Jaya', butuh: 45, bos: 1, buka: 'Laki-laki berkemeja rapi turun dari mobil. "Saya yang punya separuh lapak di kota ini. Ikut saya. Sewamu saya ringankan, kamu setor tiga puluh persen."' },
];

export class Wibawa {
  constructor(J) {
    Object.assign(this, J); const { peran: pr, jalanan: jl, kejadian: kj } = this; this.kecLalu = ''; this.tJago = 30;
    pr.naikWibawa = n => this.naik(n); pr.cekPalak = () => this.palakLapak();
    // warga ingat perbuatanmu
    const beri = jl.beri.bind(jl); jl.beri = o => { const sdh = o && o.diberi; beri(o); if (o && o.diberi && !sdh) { this.ingat(o, 2); if (this.N.kampungku) this.akamsi(1); } };
    const tolong = pr.tolong.bind(pr); pr.tolong = o => { this.ingat(o, 3); return tolong(o); };
    const tabrak = pr.tabrak.bind(pr); pr.tabrak = o => { this.ingat(o, -3); return tabrak(o); };
    const palak = jl.palak.bind(jl); jl.palak = o => { if (o) this.ingat(o, -3); return palak(o); };
    const hadapi = pr.hadapi.bind(pr); pr.hadapi = o => { if (!o.khusus && !(o.jatuh > 0) && o.peran === 'jalan' && this.sambut(o)) return; return hadapi(o); };
    // acara jalanan baru
    kj.lain = [...(kj.lain || []), 'mulaiTongkrong']; kj.mulaiTongkrong = () => this.mulaiTongkrong(); kj.g_tongkrong = (A, dt, dP) => this.gTongkrong(A, dt, dP); kj.g_jagoan = (A, dt, dP) => this.gJagoan(A, dt, dP);
  }
  naik(n) { const N = this.N, a = Math.round(N.wibawa || 0); N.wibawa = jepit((N.wibawa || 0) + n, 0, 100); if (Math.round(N.wibawa) !== a) this.peran.terbang(this.P, `Wibawa ${n > 0 ? 'naik' : 'turun'}`, n > 0 ? '#ffe08a' : '#ffb1a3'); }
  akamsi(n) { const N = this.N; N.akamsi = jepit((N.akamsi || 0) + n, -50, 100); }
  // ---------- warga yang ingat ----------
  kunci(o) { return o.jenis + '|' + this.peran.siapa(o).n; }
  ingat(o, n) { if (!o || !o.jenis || o.peran === 'dinas') return; const K = this.N.kenal, k = this.kunci(o); K[k] = jepit((K[k] || 0) + n, -9, 9); const L = Object.keys(K); if (L.length > 40) delete K[L[0]]; }
  sambut(o) {
    const { N, P, peran: pr, jalanan: jl } = this, t = performance.now(); if (!(o.cekK > t - 120000)) { o.cekK = t; o.sapaK = 0; const L = Object.keys(N.kenal).filter(k => k.startsWith(o.jenis + '|') && Math.abs(N.kenal[k]) >= 2); if (L.length && o.nm === undefined && Math.random() < .3) o.nm = satu(L).split('|')[1]; }
    const v = N.kenal[this.kunci(o)] || 0; if (o.sapaK || Math.abs(v) < 2) return false; o.sapaK = 1;
    if (v > 0) { pr.terbang(o.g.position, satu(['Eh, yang kemarin baik sama saya!', 'Lho, ketemu lagi. Makasih yang waktu itu, ya', 'Ini dia yang jualan takjil itu']), '#b7f0a0'); pr.nama(1); return false; }
    jl.ucap(o, 'tolong', satu(['Jangan dekat-dekat saya!', 'Kamu lagi? Pergi sana!', 'Saya masih ingat mukamu!'])); this.warga.kabur(o, P, 0); if (v <= -5 && Math.random() < .5) pr.dariJauh(.5); return true;
  }
  // ---------- dipalak di lapak ----------
  palakLapak() {
    const pr = this.peran, { N } = this, l = N.lapak, B = N.bantu; if (!l || N.palak > 1 || N.pembeli < (N.palak ? N.palakLagi : 10)) return false;
    if (N.jiwa < -45 || N.wibawa >= 50) { N.palak = 9; pr.kabar(N.wibawa >= 50 ? 'Preman lewat, mengangguk, lalu jalan terus' : 'Preman lewat, lalu pura-pura tidak lihat kamu', 2600); return false; }
    if (N.jaga || N.akamsi >= 40) { N.palak = 9; if (!N.jaga) this.akamsi(-3); pr.kabar('Anak-anak kampung berdiri di dekat lapakmu. Preman itu putar balik', 3200); return false; }
    if (N.jiwa > 40 && !B.p3) B.p3 = 'Bang Udin'; const o = pr.palak, s = l.sisiKam || 1, p = pr.lok(l, -2.6 * s, .9), d = N.palak ? 30000 : 20000; o.g.visible = true; o.g.position.set(p.x, .2, p.z); o.g.rotation.y = Math.atan2(l.x - p.x, l.z - p.z); o.main('ngobrol'); const hilang = () => { o.g.visible = false; }; N.palak++;
    const pil = []; if (B.p3) pil.push([`Panggil ${B.p3}`, () => { hilang(); N.palak = 9; pr.nama(3); return `${B.p3} datang bareng warga. Orang itu langsung pergi. Kenal tetangga itu memang berguna.`; }]);
    if (N.akamsi >= 20) pil.push(['Panggil anak kampung', () => { hilang(); N.palak = 9; this.akamsi(-5); this.naik(2); return 'Tiga anak tongkrongan datang. "Ini abang kita, Bang. Cari tempat lain." Orang itu pergi tanpa banyak omong.'; }]);
    pil.push(['Tolak baik-baik', () => { hilang(); if (N.wibawa >= 30 || Math.random() < .3) { N.palak = 9; this.naik(3); return '"Maaf, Bang. Saya cuma jualan takjil." Dia menatapmu lama, lalu pergi. Sepertinya dia segan.'; } N.palakLagi = N.pembeli + 5; this.naik(2); pr.nama(-1); return 'Dia tidak pergi jauh. Dia nongkrong di seberang sambil melihat ke lapakmu, dan beberapa pembeli jadi sungkan mampir. Dia pasti balik lagi.'; }]);
    pil.push([`Kasih ${pr.rp(d)}`, () => { hilang(); pr.bayar(d); N.palakLagi = N.pembeli + 8; this.naik(-3); pr.catat('Pungutan liar bisa dilaporkan. Catat waktu, tempat, dan orangnya.'); return 'Dia pergi. Sekali dikasih, dia tahu lapakmu bisa diminta lagi.'; }]);
    pil.push(['Lawan', () => { pr.lawanPalak(o); return ''; }]);
    pil.push(['Lapor polisi', () => { hilang(); N.palak = 9; pr.nama(4); pr.kosongkan(); pr.catat('Pungutan liar bisa dilaporkan. Catat waktu, tempat, dan orangnya.'); return 'Petugas datang mencatat laporanmu. Pembeli yang antre sempat bubar, tapi dia tidak kembali lagi.'; }]);
    pr.tanya(N.palak > 1 ? 'Dia datang lagi' : 'Ada yang minta jatah', `"Jualan di sini ada uang keamanannya, ${pr.rp(d)}. Kalau tidak, saya nongkrong di depan lapakmu."`, pil); return true;
  }
  // ---------- anak tongkrongan ----------
  mulaiTongkrong() {
    const kj = this.kejadian, t = kj.titik(20, 36, 1.6); if (!t) return false; const L = []; for (let i = 0; i < 3; i++) { const o = kj.pinjam(['p1', 'p3', 'p5']); if (!o) break; o.peran = 'khas'; L.push(o); } if (L.length < 2) { L.forEach(o => { o.peran = 'jalan'; }); return false; }
    const c = Math.cos(t.r), s = Math.sin(t.r); L.forEach((o, i) => { const a = (i - 1) * .9; kj.taruh(o, t.x + c * a - s * (i === 1 ? .5 : 0), t.z - s * a - c * (i === 1 ? .5 : 0), t.r + (1 - i) * .5); o.main(i === 1 ? 'ngobrol' : 'diam', 1, .1); o.khusus = () => this.obrolTongkrong(L); });
    kj.acara = { j: 'tongkrong', t: 0, c: t, L, lama: 80 + Math.random() * 40, kata: 3 }; return true;
  }
  gTongkrong(A, dt, dP) { const kj = this.kejadian; if ((A.kata -= dt) < 0) { A.kata = 7 + Math.random() * 6; if (dP < 26) this.peran.terbang(satu(A.L).g.position, satu(['Nongkrong dulu, Bang', 'Sepi kerjaan nih', 'Takjilnya masih ada, Bang?', 'Gitar siapa yang fals?']), '#fff'); } if (A.t > A.lama && dP > 30 || A.t > A.lama + 60) kj.selesai(); }
  obrolTongkrong(L) {
    const { N, peran: pr } = this, isi = this.KM.reduce((s, k) => s + N.stok[k], 0), pil = [];
    if (isi >= 3 && !N.traktir) pil.push(['Traktir takjil tiga porsi', () => { let n = 3; while (n-- > 0) N.stok[this.jalanan.terbanyak()]--; this.jalanan.motorIsi(); N.traktir = 1; this.akamsi(8); pr.jiwa(4); return '"Wah, makasih, Bang!" Mereka makan sambil cerita siapa saja yang suka minta jatah di kampung ini.'; }]);
    if (N.uang >= 15000 && !N.jaga) pil.push([`Kasih kerjaan jaga parkir, ${pr.rp(15000)}`, () => { N.uang -= 15000; N.jaga = 1; this.akamsi(10); return '"Siap, Bang. Lapak sama motor abang kami jagain hari ini." Hari ini tidak akan ada yang berani minta jatah.'; }]);
    pil.push(['Ngobrol saja', () => { this.akamsi(2); const w = WATAK[this.daerah().kec]; return w ? `"Di sini mah gini, Bang. ${w[0]}"` : '"Kalau mau ramai, cari yang dekat masjid atau stasiun, Bang."'; }]);
    pil.push(['Lanjut jalan', () => '']);
    pr.tanya('Anak tongkrongan', N.akamsi >= 20 ? '"Eh, Bang! Sini, duduk dulu."' : '"Jualan apa, Bang? Baru ya di sini?"', pil);
  }
  // ---------- jagoan, satu per bab ----------
  mulaiJagoan() {
    const { N, kejadian: kj } = this, G = JAGO[N.jago || 0]; if (!G) return false; const t = kj.titik(18, 30, 1.5); if (!t) return false; const o = kj.pinjam(['p3', 'p5', 'p1']); if (!o) return false; o.peran = 'khas'; o.nm = G.n; kj.taruh(o, t.x, t.z, t.r + 3.1416); o.main('ngotot', 1, .1);
    const A = kj.acara = { j: 'jagoan', t: 0, c: t, o, G, L: [], lama: 70, kata: 1.2 }; o.khusus = () => this.hadapJagoan(A); N.jagoHari = 1; return true;
  }
  hadapJagoan(A) {
    const { N, peran: pr, jalanan: jl, kejadian: kj } = this, G = A.G, o = A.o, bab = (N.jago || 0) + 1; if (A.duel) return;
    const lanjut = t => { N.jago = (N.jago || 0) + 1; A.habis = 1; return `${t}<br><br><b>Bersambung.</b>`; };
    if (G.bos) return pr.tanya(`Bab ${bab}. ${G.n}`, G.buka, [
      ['Tolak', () => { this.naik(10); return lanjut('Dia tersenyum tipis. "Kita lihat lapak siapa yang masih berdiri habis Lebaran." Mobilnya pergi pelan.'); }],
      ['Terima tawarannya', () => { N.uang += 150000; this.naik(-10); pr.jiwa(-8); return lanjut(`Dia menyelipkan ${pr.rp(150000)} ke sakumu. "Anggap modal." Rasanya seperti baru menandatangani sesuatu yang belum kamu baca.`); }],
      ['Minta waktu berpikir', () => lanjut('"Tiga hari," katanya. Kaca mobilnya naik sebelum kamu sempat menjawab.')]]);
    pr.tanya(`Bab ${bab}. ${G.n}`, G.buka, [
      ['Terima tantangannya', () => { A.duel = 1; o.khusus = null; o.dipukul = 1; jl.lawan(o, 'Maju lo!'); o.darah = o.penuh = G.darah; if (G.teman && N.akamsi < 30) { const k = kj.pinjam(['p1', 'p5', 'p3']); if (k) { const q = o.g.position; kj.taruh(k, q.x + 1.4, q.z + 1.2, o.g.rotation.y); k.dipukul = 1; jl.lawan(k, 'Keroyok!'); A.L.push(k); } } else if (G.teman) pr.kabar('Temannya ditahan anak-anak kampung. Satu lawan satu', 3000); return ''; }],
      ['Ajak ngobrol baik-baik', () => { if (N.akamsi >= 20 || N.jiwa > 30) { this.naik(6); this.akamsi(10); return lanjut(G.damai); } this.naik(-2); return '"Siapa lo, ngajak gue ngobrol?" Dia meludah ke samping. Dia masih berdiri di situ menunggumu.'; }],
      [`Kasih uang rokok ${pr.rp(50000)}`, () => { if (N.uang < 50000) return 'Uangmu tidak sampai segitu. Dia tertawa.'; N.uang -= 50000; this.naik(-6); A.habis = 1; return 'Dia mengantongi uangnya. "Minggu depan lagi, ya." Dia pasti datang lagi.'; }],
      ['Pergi saja', () => { this.naik(-3); A.habis = 1; return ''; }]]);
  }
  gJagoan(A, dt, dP) {
    const { N, peran: pr, kejadian: kj, jalanan: jl } = this, o = A.o; if (A.habis && !N.jeda) return kj.selesai();
    if (!A.duel) { if ((A.kata -= dt) < 0) { A.kata = 6; if (dP < 24) pr.terbang(o.g.position, satu(['Woi, yang jualan takjil! Sini dulu!', 'Gue mau ngomong sama lo!']), '#ffb1a3'); } if (A.t > A.lama && dP > 40) { this.naik(-2); kj.selesai(); } return; }
    if (o.kalah && !A.sudah) { A.sudah = 1; for (const k of A.L) if (jl.musuh.includes(k)) jl.lepasMusuh(k); this.naik(12); jl.antri.push({ t: 2.2, f: () => { N.jago = (N.jago || 0) + 1; pr.tanya(`${A.G.n} tumbang`, `${A.G.menang}<br><br><b>Bersambung.</b>`, [['Lanjut', () => '']]); A.habis = 1; } }); }
    else if (!A.sudah && N.rebah > 0) { A.sudah = 1; this.naik(-6); A.habis = 1; }
    else if (!A.sudah && !jl.musuh.includes(o) && A.t > 4) { A.habis = 1; }
  }
  // ---------- tiap langkah ----------
  langkah(dt) {
    const { N, peran: pr, kejadian: kj } = this; if (N.tahap !== 'main' || N.jeda) return; const d = this.daerah(), kec = d.kec || '';
    N.kampungku = kec === 'Pancoran Mas';
    if (kec && kec !== this.kecLalu) { this.kecLalu = kec; const w = WATAK[kec]; if (w && !N.lapak && !(N.kecTahu || (N.kecTahu = {}))[kec]) { N.kecTahu[kec] = 1; pr.kabar(`Masuk ${kec}. ${w[0]}`, 4200); } }
    const G = JAGO[N.jago || 0]; if (G && !N.jagoHari && !N.lapak && !N.diAngkot && !kj.acara && !pr.kejar && !kj.amb && (N.wibawa || 0) >= G.butuh && (this.tJago -= dt) < 0) { this.tJago = 12; if (this.mulaiJagoan()) pr.kabar(`${G.n} menunggumu di pinggir jalan`, 3200); }
  }
}
