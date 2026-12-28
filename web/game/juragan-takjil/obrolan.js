// isi obrolan dengan warga dan pengendara
const satu = a => a[Math.floor(Math.random() * a.length)];
const KABAR = {
  p1: ['"Baik, Bang. Cuma lagi nyari kerjaan, udah tiga bulan nganggur."', '"Lumayan. Tadi pagi habis ngelamar di minimarket, doain ya."'], p2: ['"Capek. Rapat dari pagi, sekarang ngejar kereta."', '"Alhamdulillah. Gajian masih seminggu lagi, jadi agak ngirit."'], p3: ['"Aman, Bos. Parkiran sore begini penuh terus."', '"Biasa, jagain jalan. Kalau ada patroli gue duluan yang tahu."'],
  p4: ['"Alhamdulillah sehat, Nak. Masjid lagi ramai, tiap sore ada tadarus."', '"Baik. Bapak lagi ngumpulin takjil buat musafir."'], p5: ['"Orderan lagi gacor, tapi macetnya minta ampun."', '"Sepi, Bang. Dari siang baru narik empat."'], w1: ['"Baik, Mas. Hari ini sudah bantu enam warung bikin NIB."', '"Lumayan padat. Banyak yang baru sadar izin usaha itu gratis."'],
  w2: ['"Sehat, Nak. Ibu mau masak kolak, tapi pisangnya lagi mahal."', '"Alhamdulillah. Cucu Ibu hari ini belajar puasa setengah hari."'], w3: ['"Lagi pusing cari ide konten. Kemarin videoku yang nonton cuma dua puluh."', '"Seru. Aku lagi keliling nyari takjil yang belum viral."']
};
const CERITA = {
  p1: ['"Dulu kerja di pabrik, terus kena pengurangan. Sekarang apa aja dikerjain, yang penting halal."'], p2: ['"Dulu ibu saya jualan nasi uduk. Saya sekolah dari situ, makanya saya hormat sama pedagang."'], p3: ['"Dulu gue juga dagang, Bos. Bangkrut gara-gara semua orang boleh ngutang."'], p4: ['"Bapak dulu narik angkot D02, dua puluh tahun. Dulu Margonda ini masih dua jalur."'],
  p5: ['"Saya nganter kuliah adik pakai motor ini. Satu semester lagi dia lulus."'], w1: ['"Saya mulai dampingi usaha kecil waktu warung ibu saya ditolak pinjaman, cuma karena tidak punya izin."'], w2: ['"Ibu dulu titip kue di sepuluh warung. Kuncinya satu, jangan pernah telat."'], w3: ['"Kontenku pernah ditonton sejuta orang. Besoknya warung yang kurekam kehabisan semua dagangan."']
};
const TIP = ['"Catat uang masuk sama uang keluar, tiap malam. Lima menit cukup."', '"Jangan campur uang dagang sama uang dapur. Itu yang bikin usaha kelihatan jalan padahal bocor."', '"Hitung modal per porsi dulu, baru tentukan harga. Banyak yang laris tapi rugi."', '"Yang sudah pernah beli, hafalin namanya. Biasanya mereka balik lagi bawa teman."', '"Kalau transfer, tunggu uangnya masuk ke rekening. Jangan percaya foto bukti saja."', '"Sisa dagangan sore itu pelajaran. Besok kurangi belanjanya segitu."'];
const CANDA = [['Kenapa kolak selalu tenang? Soalnya udah biasa dimasak emosi.', 1], ['Es buah itu kayak mantan. Segar di awal, akhirnya cair juga.', 1], ['Gorenganku saking larisnya, minyaknya aja minta lembur.', 1], ['Aku jualan takjil biar kalau ditinggal, minimal udah manis.', 0], ['Motor ini irit banget. Saking iritnya, jarang mau nyala.', 1]];
export function pilihanLain(J, o) { // tambahan pilihan di obrolan dengan warga
  const { N, peran, rp, tanya } = J, S = peran.siapa(o), jn = o.dd && o.dd.ojol ? 'p5' : o.jenis, judul = `${S.n}, ${S.p[0].toLowerCase() + S.p.slice(1)}`, r = [];
  const lagi = (p, L) => { tanya(judul, p, [...L, ['Udah dulu, ya', () => { J.ucap(o, 'makasih', 'Oke, hati-hati!'); return ''; }]]); return false; };
  const santai = () => lagi(satu(KABAR[jn] || KABAR.p1), [
    ['Ceritain dong', () => { peran.jiwa(1); return lagi(satu(CERITA[jn] || CERITA.p1), [['Aku juga lagi berjuang', () => { peran.jiwa(2); peran.nama(1); return `${S.n} menepuk bahumu. "Pelan-pelan aja. Yang penting besok buka lagi."`; }], ['Minta saran buat jualan', () => { const t = satu(TIP); J.catat(t.replace(/"/g, '')); return t; }]]); }],
    ['Ajak bercanda', () => { const [c, lucu] = satu(CANDA); J.terbang(J.P, c, '#ffd21f'); if (lucu || Math.random() < .5) { setTimeout(() => J.ucap(o, 'tawa'), 500); peran.jiwa(2); o.akrab = (o.akrab || 0) + 1; return `Kamu bilang, "${c}" ${S.n} ketawa sampai pegang perut.`; } return `Kamu bilang, "${c}" ${S.n} cuma senyum tipis. "Garing, Bang."`; }],
    o.sebar ? ['Lapakku masih buka, lho', () => '"Iya, udah kubilangin temen-temen."'] : ['Titip kabarin lapakku', () => { o.sebar = 1; const n = 1 + (o.akrab ? 1 : 0) + (N.jiwa > 20 ? 1 : 0); if (N.jiwa < -25) return '"Hmm, aku dengar kamu suka bikin ribut. Nanti dulu, deh."'; N.rombong += n; return `"Siap, nanti kuajak yang lain." Sekitar ${n * 2} orang akan mampir ke lapakmu.`; }]
  ]);
  if (o.dipukul || o.dipalak || o.pernah) { r.push(['Minta maaf, kasih Rp20.000', () => { if (N.uang < 20000) return 'Uangmu tidak cukup.'; N.uang -= 20000; o.dipukul = o.dipalak = o.pernah = 0; o.kenal = true; peran.jiwa(8); peran.nama(2); return `${S.n} diam sebentar, lalu mengangguk. "Ya udah. Jangan diulang."`; }]); }
  { const s = J.pasca && J.pasca.soalRibut(o); if (s) r.push(s); }
  r.push(['Ngobrol santai', santai]);
  r.push(['Palak, minta uangnya', () => { setTimeout(() => J.palak(o), 120); return ''; }]);
  return r;
}
const NAMA = ['Bang Rojali', 'Mas Eko', 'Bang Mamat', 'Pak Dul', 'Bang Jupri', 'Mas Bagus', 'Bang Ucok', 'Pak Karyo'];
export function obrolSupir(J, v) { // obrolan dengan pengendara motor, mobil, atau angkot
  const { N, P, peran, rp, tanya, KM } = J, akt = v.jenis === 'angkot', oj = J.lalin.T[v.t].oj, nm = v.nm || (v.nm = satu(NAMA)), isi = KM.reduce((s, k) => s + N.stok[k], 0), apa = v.jenis === 'motor' ? 'motornya' : v.jenis === 'angkot' ? 'angkotnya' : 'mobilnya'; J.suara.orang('sapa', 'c', P);
  const L = []; if (akt) L.push(['Naik, Bang', () => { J.angkot.naik(v); return false; }]); else if (oj) L.push(['Pesan ojek ke suatu tempat', () => { J.naikAngkot('ojek'); return false; }]); else L.push(['Boleh numpang, Bang?', () => { if (N.jiwa > 15 || Math.random() < .35) { J.naikAngkot('numpang'); return false; } return `${nm} menggeleng. "Maaf, lagi buru-buru."`; }]);
  L.push(['Tanya jalan', () => { const r = J.LAPAK.slice().sort((a, b) => J.lajuDi(b, N.menit) - J.lajuDi(a, N.menit))[0]; return `"Jam segini yang ramai di ${r.n}. Kalau mau cepat, lewat jalan besar aja."`; }]);
  if (isi && !v.diberi) L.push(['Kasih takjil', () => { v.diberi = 1; N.stok[J.terbanyak()]--; J.motorIsi(); peran.jiwa(5); peran.nama(2); return `${nm} senyum lebar. "Waduh, makasih. Pas banget lagi kejebak macet."`; }]);
  L.push([`Paksa turun, ambil ${apa}`, () => { setTimeout(() => { if (v.ok) { J.ucap(null, 'umpat', 'Turun!'); J.ambil(v); } }, 120); return ''; }]); L.push(['Lanjut jalan', () => '']);
  tanya(`${nm}, ${akt ? 'sopir angkot' : oj ? 'ojek online' : v.jenis === 'motor' ? 'pengendara motor' : 'pengendara mobil'}`, akt ? '"Naik, Mas? Masih kosong, langsung jalan."' : satu(['"Ada apa, Bang?"', '"Kenapa, Mas? Ban saya kempes?"', '"Iya? Lagi macet juga nih."']), L);
}
