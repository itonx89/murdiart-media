// Kisah pemain: avatar, cerita keluarga, motor Babeh, perbaikan rumah, misi harian, poin, dan pelanggan setia.
const bulat = (n, k = 1000) => Math.round(n / k) * k, jepit = (v, a, b) => Math.max(a, Math.min(b, v)), $id = i => document.getElementById(i);

export const AVATAR = [
  { id: 'bayu', jd: 'Baru lulus SMK', j: 'p1', n: 'Bayu', u: '19 tahun', l: 'Baru lulus SMK. Sudah kirim puluhan lamaran, belum ada yang membalas.', s: 'Kuat angkat barang', k: 'Bawaan bertambah 10 porsi' },
  { id: 'laras', jd: 'Cuti kuliah', j: 'w3', jb: '#7d4a5a', n: 'Laras', u: '21 tahun', l: 'Cuti kuliah di semester tiga, karena uang semesteran sudah tidak ada.', s: 'Ramah', k: 'Pembeli lebih sabar menunggu' },
  { id: 'anto', jd: 'Mantan kurir', j: 'pemain', n: 'Anto', u: '27 tahun', l: 'Dulu kurir paket. Kontraknya tidak diperpanjang bulan lalu.', s: 'Hafal jalan', k: 'Bensin lebih irit 15%' },
  { id: 'wulan', jd: 'Kena PHK', j: 'w1', jb: '#33506e', n: 'Wulan', u: '29 tahun', l: 'Kena PHK setelah tujuh tahun kerja di pabrik garmen.', s: 'Teliti menawar', k: 'Harga bahan lebih murah 4%' },
  { id: 'jajang', jd: 'Kerja serabutan', j: 'p3', n: 'Jajang', u: '31 tahun', l: 'Kerja serabutan. Hampir semua orang di gangnya pernah dia bantu.', s: 'Dikenal warga', k: 'Bintang awal lebih tinggi' },
  { id: 'tari', jd: 'Jago masak', j: 'w2', n: 'Tari', u: '34 tahun', l: 'Biasa masak untuk pengajian. Belum pernah jualan sungguhan.', s: 'Jago dapur', k: 'Sudah bisa bubur sumsum' },
];
// penampilan bebas dipasangkan dengan latar cerita mana pun
export const TAMPANG = ['p1', 'w1', 'pemain', 'w3', 'p2', 'p3', 'p5', 'w2', 'p4', 'p6', 'w4', 'p7', 'w5'];
export const KEPALA = j => j === 'p4' ? null : j === 'p5' ? [[0, 'Tanpa'], [2, 'Peci']] : j === 'w2' ? [[1, 'Jilbab']] : j[0] === 'w' ? [[1, 'Jilbab'], [0, 'Tanpa'], [4, 'Topi']] : [[0, 'Tanpa'], [2, 'Peci'], [4, 'Topi']];
export const WARNAK = [['#15161a', 'Hitam'], ['#efece4', 'Putih'], ['#33506e', 'Biru tua'], ['#7d4a5a', 'Marun'], ['#4f6b52', 'Hijau'], ['#c9a27a', 'Krem'], ['#b8433a', 'Merah']];
export const BAJU = [['#8c2430', 'Merah marun'], ['#2f5d8c', 'Biru'], ['#2f7a4d', 'Hijau'], ['#c98b2b', 'Kuning'], ['#5b4b8a', 'Ungu'], ['#2b2e33', 'Hitam'], ['', 'Asli']];
export const SERVIS = {
  mesin: { n: 'Mesin', h: [150000, 450000, 1200000], k: ['Ganti oli dan busi, lebih enteng', 'Turun mesin, lebih kencang', 'Mesin seperti baru, kencang dan irit'] },
  ban: { n: 'Ban dan rem', h: [200000, 500000], k: ['Ban baru, belok lebih lincah', 'Rem cakram, motor lebih nurut'] },
  cat: { n: 'Cat ulang', h: [250000], k: ['Warna baru, tidak kusam lagi. Bintang naik'] },
};
export const MODIF = {
  knalpot: { n: 'Knalpot', o: [['Knalpot SNI', 350000, 'Tarikan lebih ringan, suaranya masih sopan'], ['Knalpot brong', 200000, 'Paling kencang, tapi bisa kena razia dan bintang turun']] },
  pelek: { n: 'Pelek', o: [['Pelek emas', 320000, 'Lebih ringan, belok lebih lincah', '#c9a227'], ['Pelek putih', 280000, 'Bersih dan lebih ringan', '#eceeec'], ['Pelek merah', 300000, 'Gaya balap, lebih lincah', '#c4161c']] },
  jok: { n: 'Jok', o: [['Jok busa tebal', 250000, 'Badan tidak gampang capek, tenaga awal naik']] },
  boks: { n: 'Boks belakang', o: [['Boks 35 liter', 450000, 'Bawaan bertambah 12 porsi']] },
  kaca: { n: 'Pelindung angin', o: [['Kaca depan', 180000, 'Tidak gampang haus di jalan']] },
  led: { n: 'Lampu', o: [['Lampu LED tambahan', 220000, 'Jalan malam jauh lebih terang']] },
  stiker: { n: 'Stiker', o: [['Stiker racing', 90000, 'Garis kuning putih. Gaya dulu, kencang belakangan']] },
};
export const WARNA = ['#d7261e', '#1f62a6', '#1f7a43', '#e0a020', '#e2641e', '#5b4b8a', '#15171b', '#e8e6df'];
export const svOf = U => { const m = U.motor || 0; U.svm = U.svm || { 0: U.sv || {} }; return U.svm[m] || (U.svm[m] = {}); }, mdOf = U => { const m = U.motor || 0; U.mod = U.mod || {}; return U.mod[m] || (U.mod[m] = {}); };
export const gayaMotor = U => { const s = svOf(U), d = mdOf(U); return { cat: s.cat, warna: s.warna, stiker: s.stiker || d.stiker, knalpot: d.knalpot || 0, pelek: d.pelek ? MODIF.pelek.o[d.pelek - 1][3] : null, jok: d.jok, boks: d.boks, rak: d.boks, kaca: d.kaca, led: d.led }; };
export const RUMAHKU = {
  atap: { n: 'Tambal atap bocor', h: 400000, k: 'Tidur nyenyak. Tiap pagi badanmu lebih segar' }, dapur: { n: 'Betulkan dapur', h: 900000, k: 'Nyak bisa bantu masak. Bahan lebih hemat 5%', p: 'atap' }, kamar: { n: 'Kamar untuk Dinda', h: 750000, k: 'Dinda membantumu malam hari. Waktu malam tambah 1 jam', p: 'atap' },
  cat: { n: 'Cat dan pagar', h: 1200000, k: 'Rumah enak dilihat. Bintang naik', p: 'atap' }, teras: { n: 'Warung depan rumah', h: 3000000, k: 'Nyak jaga warung, hasil sekitar Rp90.000 sehari', p: 'dapur' }, tingkat: { n: 'Lantai dua, dua kamar kos', h: 12000000, k: 'Uang kos sekitar Rp260.000 sehari', p: 'teras' },
};
// Perubahan yang tampak dari tiap perbaikan rumah. Isinya harus sama dengan bentuk yang digambar di rumah.js (luar) dan griya.js (dalam)
export const PERUBAHAN = {
  atap: { ringkas: 'Genteng merah, plafon bersih, ember hilang', luar: ['Seng karatan yang berlubang diganti genteng merah', 'Terpal biru dan batu penindihnya dilepas'], dalam: ['Plafon jadi putih bersih, noda rembesan hilang', 'Ember penampung bocor di lantai tidak perlu lagi'] },
  dapur: { ringkas: 'Bangunan dapur di samping, meja keramik, lemari gantung', luar: ['Ada bangunan dapur baru di sisi kiri rumah, lengkap dengan cerobong asap', 'Jendela depan sebelah kiri menyala terang'], dalam: ['Meja kayu diganti meja dapur dengan lemari bawah berpintu hijau', 'Dinding berjelaga jadi keramik putih hijau, ditambah lemari gantung'] },
  kamar: { ringkas: 'Jendela kaca bergorden, meja belajar Dinda', luar: ['Jendela kamar yang ditutup papan diganti jendela kaca bergorden merah muda', 'Ada kotak bunga di bawah jendela'], dalam: ['Gorden jendela kamar jadi merah muda', 'Dinda punya meja belajar di bawah jendela, rak buku, dan gambar yang ditempel di dinding'] },
  cat: { ringkas: 'Dinding krem, kusen hijau, pagar putih', luar: ['Dinding kusam bertambal dicat krem, kusen dan pintu dicat baru', 'Pagar kayu putih dan dua pot tanaman di depan'], dalam: ['Dinding dalam dicat krem terang', 'Kusen jendela dan pintu jadi hijau'] },
  teras: { ringkas: 'Warung bertenda merah putih di depan', luar: ['Warung kecil di depan rumah dengan tenda merah putih', 'Etalase berisi toples dan rencengan jajanan'], dalam: ['Kardus stok warung dan toples ditumpuk dekat pintu depan'] },
  tingkat: { ringkas: 'Dua lantai, balkon, tangga kos di samping', luar: ['Rumah jadi dua lantai dengan balkon berpagar', 'Dua pintu kamar kos di atas dan tangga besi di samping kanan', 'Jemuran penghuni kos di balkon'], dalam: [], catatan: 'Bagian dalam rumah tidak berubah. Kamar kos ada di lantai atas dan tangganya di luar.' },
};
export const HADIAH = [['modal', 100, 'Tambahan modal', 'Rp100.000 langsung masuk ke uangmu'], ['servis', 120, 'Voucher servis motor Babeh', 'Satu tingkat servis gratis, senilai sampai Rp500.000'], ['bahan', 180, 'Bahan bangunan', 'Potongan Rp400.000 untuk perbaikan rumah berikutnya'], ['bensin', 40, 'Bensin penuh', 'Besok berangkat dengan tangki penuh'], ['mutu', 60, 'Bahan bagus sehari', 'Besok pakai bahan bagus dengan harga biasa'], ['stiker', 150, 'Stiker racing', 'Garis kuning putih di motormu. Gaya dulu, kencang belakangan']];
const rata = U => { const b = U.lakuH || []; return b.length ? b.reduce((a, c) => a + c, 0) / b.length : 28; };
export const MISI = {
  laku: { p: 20, t: U => `Laku ${U.misiN || 30} porsi`, f: (N, U) => [N.laku, U.misiN || 30] }, bagi: { p: 15, t: () => 'Kasih takjil gratis ke 2 orang di jalan', f: N => [N.beri || 0, 2] }, sapa: { p: 10, t: () => 'Ajak ngobrol 2 orang', f: N => [N.sapaH || 0, 2] },
  bersih: { p: 15, t: () => 'Tidak kena denda dan tidak menabrak orang', f: N => [N.denda || N.tabrakH ? 0 : N.laku > 0 ? 1 : 0, 1] }, sabar: { p: 15, t: () => 'Paling banyak 1 pembeli pergi, laku minimal 20', f: N => [N.kabur <= 1 && N.laku >= 20 ? 1 : 0, 1] }, habis: { p: 15, t: () => 'Dagangan habis tanpa sisa', f: (N, U, K) => [N.laku > 0 && !K.reduce((s, k) => s + N.stok[k], 0) ? 1 : 0, 1] },
  dua: { p: 20, t: () => 'Buka lapak di 2 tempat', f: (N, U) => [new Set(U.jejak).size, 2], sy: U => U.hari > 2 }, baru: { p: 25, t: () => 'Buka lapak di tempat yang belum pernah', f: (N, U) => [U.jejak.some(i => !(U.pernah || []).includes(i)) ? 1 : 0, 1], sy: U => U.hari > 1 && (U.pernah || []).length < 8 }, titip: { p: 15, t: () => 'Titip dagangan di satu toko', f: N => [N.titip ? 1 : 0, 1], sy: U => U.nib },
};
const BAB = [[U => U.kios || U.lanjut, 'Bab 4, Jadi orang besar'], [U => U.level >= 4 || U.uang > 6e6, 'Bab 3, Kios Babeh'], [U => U.rmh.atap || U.level >= 2, 'Bab 2, Bangkit pelan-pelan'], [() => 1, 'Bab 1, Bertahan dulu']];
const BABAK = [ // cerita kecil di malam hari
  { id: 'buku', sy: U => U.hari >= 2, j: 'Buku resep Babeh', t: () => 'Malam itu kamu membuka lagi buku resep Babeh. Di sampul dalam ada tulisan tangannya, "Kalau rugi, jangan kurangi gulanya. Kurangi gengsinya."', p: 20 },
  { id: 'bocor', sy: U => U.hari >= 2 && !U.rmh.atap, j: 'Hujan di dalam rumah', t: () => 'Ember di ruang tengah penuh lagi. Dinda memindahkan buku sekolahnya ke atas lemari tanpa disuruh. Kamu bisa menambal atap dari menu <b>Rumah</b>.' },
  { id: 'atap', sy: U => U.rmh.atap, j: 'Tidur tanpa ember', t: () => 'Semalaman hujan turun, dan tidak ada yang terbangun. Ember di ruang tengah sekarang jadi pot cabai Nyak.', p: 25 },
  { id: 'mesin', sy: U => (U.svm[0].mesin || 0) >= 1, j: 'Di bawah jok motor', t: () => 'Waktu motor Babeh dibuka, montirnya menemukan kunci pas dan selembar nota lama. Montir itu ternyata langganan kolak Babeh. Dia mengembalikan Rp50.000.', f: U => { U.uang += 50000; } },
  { id: 'rasa', sy: U => U.total >= 150, j: 'Rasanya sama', t: () => 'Seorang ibu makan kolakmu sambil berdiri, lama sekali. "Ini rasanya sama seperti punya babehmu," katanya. Besoknya dia datang bawa empat tetangga.', p: 30, f: U => { U.nama = Math.min(100, U.nama + 4); } },
  { id: 'dapur', sy: U => U.rmh.dapur, j: 'Nyak bangun lebih pagi', t: () => 'Sejak dapurnya dibetulkan, Nyak bangun lebih pagi dari kamu. Kelapa sudah diparut sebelum kamu sempat minta tolong.', p: 25 },
  { id: 'kamar', sy: U => U.rmh.kamar, j: 'Gambar di dinding', t: U => `Dinda akhirnya punya meja sendiri. Di dindingnya dia menempel gambar gerobak, dan di bawahnya ditulis "Kak ${U.av.nm}, bos besar".`, p: 25 },
  { id: 'hendro', sy: U => U.level >= 3, j: 'Tamu bermobil hitam', t: U => `Pak Hendro, pemilik puluhan gerobak di Jakarta, datang ke rumah. Dia mau membeli nama <b>${U.usaha.replace(/[<>&]/g, '')}</b> seharga Rp2.000.000. Kamu tetap jualan, tapi untuk dia.`, P: [['Tolak, ini nama keluarga', U => { U.poin += 80; U.nama = Math.min(100, U.nama + 5); return 'Pak Hendro tertawa kecil dan meninggalkan kartu namanya. Dari dapur, kamu dengar Nyak ikut lega.'; }], ['Ambil uangnya', U => { U.uang += 2000000; U.nama = Math.max(0, U.nama - 18); return 'Uangnya masuk malam itu juga. Besoknya, beberapa pelanggan lama bertanya kenapa rasanya jadi beda.'; }]] },
  { id: 'teras', sy: U => U.rmh.teras, j: 'Warung Nyak', t: () => 'Warung depan rumah buka jam enam pagi. Pembeli pertamanya anak-anak yang mau berangkat sekolah, dan Nyak hafal uang jajan mereka satu-satu.', p: 30 },
  { id: 'setengah', sy: U => U.uang >= 1e7 && !U.kios, j: 'Setengah jalan', t: () => 'Kamu lewat depan kios Babeh malam-malam. Rolling door-nya karatan, tapi tulisan "TAKJIL" di atasnya masih terbaca. Uangmu sudah separuh jalan.', p: 40 },
  { id: 'lunas', sy: U => U.rumah, j: 'Surat rumah', t: () => 'Surat rumah itu akhirnya kamu taruh di pangkuan Nyak. Beliau membacanya dua kali, lalu melipatnya bersama foto Babeh.', p: 60 },
  { id: 'bos', sy: (U, u) => u.kaya() >= 7e7, j: 'Dipanggil Bos', t: () => 'Tukang parkir yang dulu menagih kamu dua ribu sekarang memanggilmu Bos. Kamu tetap bayar dua ribu, dan titip satu bungkus kolak.', p: 60 },
];
// ---------- cerita utama 30 hari, "Porsi ke-31" ----------
// Semua teks tinggal di kode dan dipilih dari hari permainan, jadi data simpan pemain tidak bertambah.
const BAGIAN = [[7, 'Gerobak Babeh'], [14, 'Satu bangku kosong'], [21, 'Orang yang paling akhir pulang'], [30, 'Giliranmu memegang centong']];
const RENCANA = [ // [kegiatan pagi yang boleh dilewati, saran jualan]
  ['', 'Beli bahan di Pasar Kemiri. Coba jual lima porsi kolak di Masjid di Margonda. Sisihkan uang untuk belanja besok.'],
  ['ikut bongkar muat sayur', 'Lihat berapa porsi yang laku kemarin. Pakai angka itu sebagai patokan belanja supaya tidak banyak yang tersisa.'],
  ['cuci motor pelanggan', U => U.level >= 1 ? 'Kamu sudah Pedagang Tetap. Menu Alat usaha terbuka di rumah malam ini.' : 'Untuk naik ke level Pedagang Tetap, sapa tiga orang di jalan dan jual total 30 porsi. Penjualan dihitung sejak hari pertama.'],
  ['cek lokasi dekat stasiun', 'Di Stasiun Depok Baru, siapkan gorengan sebelum penumpang turun dari kereta.'],
  ['pungut botol bekas', 'Kembali ke lapak lama supaya pembeli jadi langganan, atau coba tempat baru.'],
  ['antar penumpang', 'Pilih jualan dekat rumah atau di mal. Hitung apakah tambahan penjualan di mal cukup untuk menutup biaya sewa dan bensin.'],
  ['cek uang untuk rumah', U => U.rmh.atap && U.alat.meja ? 'Sisihkan uang untuk tagihan hari Minggu. Sisanya bisa ditabung untuk kios.' : 'Sisihkan uang untuk tagihan hari Minggu. Kalau sisanya cukup, pilih mau menambal atap atau membeli meja pertama.'],
  ['cek rute ke Balai Kota', 'Kalau ada pesanan 40 porsi dari Balai Kota, kamu bisa menerimanya untuk menambah omzet. Kalau kamu menolak atau tidak ada pesanan, jualan seperti biasa.'],
  ['racik minuman', 'Jual es buah di depan Margo Siti. Hitung berapa untungmu setelah bayar sewa.'],
  ['sebar brosur', 'Pilih bahan biasa supaya modal tidak cepat habis, atau bahan bagus untuk menarik lebih banyak pembeli.'],
  ['cari tempat yang lebih luas', 'Kalau sudah punya meja, coba gelar di samping gerobak. Jika tempatnya sempit, layani pembeli dari gerobak.'],
  ['antar tiga paket', 'Dekat kampus biasanya ramai lebih awal. Kalau baru buka lapak menjelang magrib, coba dekat masjid.'],
  ['cek biaya bazar', 'Ikut bazar kalau sudah buka dan modalmu cukup. Kalau belum, jualan di tempat langganan.'],
  ['cek rute pulang', 'Sisihkan dulu uang untuk tagihan hari Minggu. Kalau stok habis, pilih mau tutup lapak atau belanja lagi untuk pembeli terakhir.'],
  ['cuci piring di warteg', 'Buka buku kas minggu lalu. Pilih satu pengeluaran besar yang bisa kamu kurangi hari ini.'],
  ['cek prakiraan hujan', 'Gunakan tenda atau terpal kalau sudah punya. Kalau perlu beli terpal, sisihkan uangnya sebelum menambah stok.'],
  ['antar dua galon', 'Bawa menu yang paling disukai pembeli di lapak langgananmu. Saat tutup, hitung sisanya.'],
  ['antar pesanan makanan', 'Kirim pesanan toko online sebelum pukul 17.00. Kalau tidak ada pesanan, layani pembeli yang mengantre di lapak.'],
  ['cek harga bahan', 'Pilih resep yang sudah kamu kuasai atau coba satu menu baru kalau tersedia.'],
  ['bantu bongkar sayur', 'Cari tempat teduh. Kalau punya tenda, perhatikan apakah pembeli tetap datang saat hujan.'],
  ['cek tagihan rumah', 'Sisa takjil bisa kamu bagikan di masjid. Kalau punya kulkas, pilihan lainnya adalah menyimpan sebagian untuk besok.'],
  ['cek resep kolak', 'Jual kolak Babeh di dekat masjid. Kalau ada sisa, kamu bisa membagikannya dalam perjalanan pulang.'],
  ['cek modal di pasar', 'Harga bahan naik lagi. Kurangi belanja atau bawa stok sebanyak biasanya kalau permintaan masih tinggi.'],
  ['bandingkan harga alat', U => U.alat.lebar ? 'Tenda lebar sudah terpasang. Sisa uang bisa langsung ditabung untuk kios.' : 'Tenda lebar bisa menarik lebih banyak pembeli. Kalau uang sewa kios hampir terkumpul, pembelian tenda bisa ditunda.'],
  ['sebar brosur', 'Kembali ke lapak favoritmu. Kalau ada pesaing, pilih mau bertahan atau pindah.'],
  ['cek jalan ke masjid', 'Hari Jumat biasanya ramai. Buka lapak lebih awal supaya sempat melayani pembeli yang mengantre.'],
  ['antar penumpang', 'Sebagian pelanggan di stasiun mulai mudik. Coba jualan di mal atau dekat masjid.'],
  ['cek tagihan Minggu terakhir', 'Sebelum membeli alat, sisihkan uang untuk kebutuhan rumah dan belanja bahan dua sore terakhir.'],
  ['ambil pekerjaan singkat', U => U.kios ? 'Kios sudah disewa. Sisihkan modal untuk jualan setelah Lebaran.' : 'Hitung berapa lagi yang kamu butuhkan untuk menyewa kios.'],
  ['menikmati pagi di rumah', U => U.kios ? 'Ini jualan terakhir Ramadan ini. Setelah tutup, cek rekap dan pulang lebih awal.' : 'Setelah jualan terakhir, cek rekap. Kamu bisa menyewa kios kalau uangnya cukup atau membawa pulang sisa modal.'],
];
const NYAK31 = 'Nyak tertawa. "Dulu Babeh pernah pulang habis nganter tiga puluh mangkuk kolak. Pas dia buka panci, udah kosong. Sejak itu, kalau ada pesanan tiga puluh mangkuk, Nyak masak tiga puluh satu. Yang satu Nyak sisihin buat Babeh."';
const UTAMA = { // adegan keluarga di malam hari ke-1, 7, 14, dan 21
  1: ['Tiga puluh satu mangkuk', () => 'Di pinggir halaman buku resep Babeh, Dinda mengenali tulisan tangan Nyak. "Kak, pesanannya cuma tiga puluh mangkuk. Kenapa Nyak masak tiga puluh satu?"<br><br>Ia mencoba membalik halaman. "Waduh, lengket kena santan."'],
  7: ['Nota di balik sampul', U => `${U.rmh.atap ? 'Nyak menanam cabai di ember yang dulu dipakai untuk menampung air hujan.' : 'Atap masih bocor. Dinda membungkus bukunya dengan plastik.'}<br><br>Di balik sampul buku resep Babeh, Dinda menemukan selembar nota. Tulisannya masih jelas. "Tiga puluh dibayar lunas."`],
  14: ['Bangku kosong', () => 'Dinda menggambar sebuah bangku kosong di samping gerobak. "Kakak tahu siapa yang belum makan kalau semua pelanggan udah pulang?"'],
  21: ['Yang ketiga puluh satu', () => NYAK31],
};
export function lengkapi(U) { // simpanan lama tetap jalan
  U.av = U.av || { id: 'anto', nm: 'Anto', w: '' }; U.poin = U.poin || 0; U.sv = U.sv || {}; svOf(U); mdOf(U); U.rmh = U.rmh || {}; U.baca = U.baca || []; U.lakuH = U.lakuH || []; U.pernah = U.pernah || Object.keys(U.setia || {}); U.vc = U.vc || {}; if (!U.misi) acakMisi(U); return U;
}
export function acakMisi(U) { const K = Object.keys(MISI).filter(k => k !== 'laku' && (!MISI[k].sy || MISI[k].sy(U))).sort(() => Math.random() - .5); U.misi = ['laku', ...K.slice(0, 2)]; U.misiN = Math.max(25, Math.min(140, Math.round(rata(U) * 1.08 / 5) * 5)); }
export const sifat = U => (AVATAR.find(a => a.id === (U && U.av && U.av.id)) || AVATAR[2]);

export const KISAH = {
  bab() { return BAB.find(b => b[0](this.U))[1]; },
  // ---------- cerita pembuka ----------
  cerita(lanjut) {
    const U = this.U, a = sifat(U), nm = this.aman(U.av.nm), S = [
      ['orang', `${nm}, ${a.u}`, `${a.l} Tinggal bertiga dengan Nyak dan Dinda, adikmu yang masih kelas lima SD, di sebuah gang di Depok.`],
      ['rumah', 'Dua bulan lalu', 'Babeh meninggal. Dua puluh tahun beliau jualan takjil di Margonda, dan dari situlah kalian makan, sekolah, dan mencicil rumah ini.'],
      ['motor', 'Yang ditinggalkan', 'Motor tua yang kadang mogok, buku resep yang lengket kena santan, atap yang bocor, dan cicilan rumah tiap hari Minggu.'],
      ['dapur', 'Mau tidak mau', `Uang di kaleng biskuit tinggal ${this.rp(300000)}. Ramadan mulai besok, dan orang Margonda masih mencari kolak Babeh. Kamu yang harus berangkat.`],
      ['rumah', 'Yang diminta Dinda', 'Nyak ingin usaha keluarga jalan lagi. Dinda cuma ingin buka puasa bertiga denganmu dan Nyak, sekali saja selama Ramadan ini.'],
      ['kios', 'Kios Babeh', `Kios Babeh masih kosong. Pak Haji Darwis menunggu sampai malam takbiran. "Kumpulkan ${this.rp(20000000)}, kios itu saya sewakan ke kamu, bukan ke orang lain."`]]; let i = 0;
    const g = () => { const [s, j, t] = S[i]; this.sorot(s); this.buka(`<p class="atas">${i + 1} dari ${S.length}</p><h2 class="tebal">${j}</h2><p>${t}</p><button class="tombol" id="inf">${i === S.length - 1 ? 'Mulai hari pertama' : 'Lanjut'}</button>${i < S.length - 1 ? '<button class="tautan" id="lwt">Lewati cerita</button>' : ''}`, 1); $id('inf').onclick = () => { this.suara.klik(); if (++i < S.length) g(); else { this.sorot(''); lanjut(); } }; const l = $id('lwt'); if (l) l.onclick = () => { this.sorot(''); lanjut(); }; }; g();
  },
  // saran jualan hari ini di layar rencana pagi. Berhenti saat pemain masuk main bebas
  rencanaHtml() { const U = this.U, h = U.hari; if (U.lanjut || h < 1 || h > RENCANA.length) return ''; const [pg, sr] = RENCANA[h - 1], s = typeof sr === 'function' ? sr(U) : sr, bg = BAGIAN.find(b => h <= b[0])[1]; return `<div class="ajar rcn"><b>${bg}. Saran hari ini</b><span>${s}</span>${h >= 2 && pg ? `<small>Kalau mulai pagi, kamu bisa ${pg}. Boleh dilewati.</small>` : ''}</div>`; },
  // penutup cerita: dipakai di malam takbiran, atau lebih awal kalau kios sudah disewa dan pemain memilih melihat hasil akhir
  penutup(lanjut) {
    const U = this.U, S = []; if (U.hari < 21) S.push(['Yang ketiga puluh satu', NYAK31]);
    S.push([U.kios ? 'Papan nama Babeh' : 'Gerobak di teras', `${U.kios ? 'Nyak membalik papan nama Babeh. Di belakangnya masih ada coretan tinggi badanmu waktu kecil.' : 'Nyak mengelap gerobak di teras. "Besok kita pikirin lagi tempat jualannya. Sekarang masuk dulu."'}<br><br>Malam itu, kalian bertiga akhirnya duduk bersama. Nyak menaruh semangkuk kolak di meja. Sejak sore, ia sudah menyisihkannya untukmu.`]);
    S.push(['Porsi ke-31', 'Dinda menggeser mangkuk itu ke depanmu. "Porsi ke-31, Kak."<br><br>"Kok buat aku?"<br><br>"Ya siapa lagi yang pulang paling akhir? Sini, kita makan bertiga."']);
    let i = 0; const g = () => { const [j, t] = S[i]; this.info(j, t, () => (++i < S.length ? g() : lanjut())); }; g();
  },
  babak(lanjut) { // satu cerita tiap malam
    const U = this.U, m = !U.lanjut && UTAMA[U.hari]; if (m && U.ceritaH !== U.hari) { U.ceritaH = U.hari; this.simpan(); return this.info(m[0], m[1](U), lanjut); }
    const b = BABAK.find(q => !U.baca.includes(q.id) && q.sy(U, this)); if (!b || U.ceritaH === U.hari) return lanjut(); U.baca.push(b.id); U.ceritaH = U.hari; if (b.f) b.f(U); if (b.p) U.poin += b.p; this.simpan(); if (b.P) return this.pilih(b.j, b.t(U), b.P.map(([n, f]) => [n, () => { const t = f(U); this.simpan(); this.info(b.j, t, lanjut); }])); this.info(b.j, b.t(U) + (b.p ? `<br><b class="poin">+${b.p} poin</b>` : ''), lanjut);
  },
  // ---------- misi dan poin ----------
  misiHtml(N) { const U = this.U; return `<div class="tugasL"><b>Misi hari ini, dapat poin</b>${U.misi.map(k => { const m = MISI[k], [a, b] = N ? m.f(N, U, this.KM) : [0, 1], ok = N && a >= b; return `<span class="${ok ? 'ok' : ''}">${m.t(U)}${ok ? ', beres' : ` (+${m.p} poin)`}</span>`; }).join('')}</div>`; },
  hitungPoin(N) { const U = this.U; let p = Math.floor(N.laku / 6); const n = U.misi.filter(k => { const m = MISI[k], [a, b] = m.f(N, U, this.KM); if (a >= b) p += m.p; return a >= b; }).length; if (n === 3) p += 15; U.poin += p; U.lakuH = [...U.lakuH, N.laku].slice(-4); for (const i of U.jejak) if (!U.pernah.includes(i)) U.pernah.push(i); this.dapat = { p, n, h: this.misiHtml(N) }; },
  r_poin() {
    const U = this.U; this.daftar('Poin dan hadiah', `Poinmu <b class="poin">${U.poin}</b>. Poin datang dari misi harian, porsi yang laku, naik level, dan cerita.`, HADIAH.map(([k, p, n, d]) => { const pny = k === 'servis' && U.vc.servis || k === 'bahan' && U.vc.bahan || k === 'bensin' && U.vc.bensin || k === 'mutu' && U.vc.mutu || k === 'stiker' && svOf(U).stiker; return `<div class="beli"><div><b>${n}</b><small>${pny && k !== 'stiker' ? 'Sudah ditukar, tinggal dipakai' : d}</small></div><button data-h="${k}" ${pny || U.poin < p ? 'disabled' : ''}>${pny ? 'Punya' : p + ' poin'}</button></div>`; }).join(''), () => this.kartu.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const h = HADIAH.find(q => q[0] === b.dataset.h); if (U.poin < h[1]) return this.suara.salah(); U.poin -= h[1]; if (h[0] === 'modal') { U.uang += 100000; U.awal += 100000; } else if (h[0] === 'stiker') { svOf(U).stiker = 1; this.terapkan(); } else U.vc[h[0]] = 1; this.suara.koin(); this.kabar(`${h[2]} sudah ditukar`); this.simpan(); this.r_poin(); }));
  },
  // ---------- pelanggan setia ----------
  r_langgan() {
    const U = this.U, { rp } = this, L = Object.entries(U.setia).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 6); this.daftar('Pelanggan setia', 'Makin sering kamu jualan di satu tempat, makin banyak yang jadi langganan. Kalau lama ditinggal, mereka pindah.', `${L.length ? `<div class="setia">${L.map(([i, v]) => `<span>${this.nl(i)}<i style="--p:${Math.round(v)}%"></i></span>`).join('')}</div>` : '<p class="catat">Belum ada langganan. Buka lapak dulu.</p>'}<button class="tempat" id="krt"><b>Kartu cap, beli 10 gratis 1</b><span>${U.kartu === undefined ? rp(60000) : U.kartu ? 'Aktif' : 'Berhenti'}</span><p>Pembeli lebih sering balik, dan pelanggan setia tumbuh dua kali lebih cepat. Biayanya 1 porsi gratis tiap 10 porsi laku.${U.kartu ? ` Kemarin kamu memberi ${U.kartuH || 0} porsi gratis.` : ''}</p></button>`, () => { $id('krt').onclick = () => { if (U.kartu === undefined) { if (U.uang < 60000) { this.suara.salah(); return this.kabar('Uangmu belum cukup'); } U.uang -= 60000; U.awal -= 60000; U.kartu = 1; this.suara.koin(); this.catat('Program pelanggan setia itu biaya. Hitung porsi gratisnya, lalu bandingkan dengan tambahan pembelinya.'); } else { U.kartu = U.kartu ? 0 : 1; this.suara.klik(); } this.simpan(); this.r_langgan(); }; });
  },
  // ---------- motor Babeh ----------
r_motorku() { // malam hari montir dipanggil ke rumah, siang hari lebih murah di bengkel
    const U = this.U, S = svOf(U), d = mdOf(U), ada = Object.keys(d).filter(k => d[k]).length, H = 25000; this.daftar(U.motor ? 'Motormu' : 'Motor Babeh', `${U.motor ? '' : `Bebek tua, dibeli Babeh dari hasil jualan dua Ramadan. ${S.mesin ? 'Suaranya sudah jauh lebih halus. ' : 'Kadang harus diengkol tiga kali baru hidup. '}`}Modif dan pilih warna ada di <b>bengkel</b>, buka siang hari dan ada di peta. Malam ini montir bisa datang ke rumah, ongkosnya ${this.rp(H)}.`, `<div id="fotoRumah"></div>${ada ? `<p class="catat">Modif terpasang ${ada} dari ${Object.keys(MODIF).length}.</p>` : ''}${['mesin', 'ban'].map(k => { const s = SERVIS[k], lv = S[k] || 0, h = s.h[lv], gr = U.vc.servis && h && h <= 500000; return `<div class="beli"><div><b>${s.n}, tingkat ${lv} dari ${s.h.length}</b><small>${h ? s.k[lv] : 'Sudah yang terbaik'}</small></div><button data-s="${k}" ${h ? '' : 'disabled'}>${h ? gr ? 'Pakai voucher' : this.rp(h + H) : 'Penuh'}</button></div>`; }).join('')}`, () => { this.fotoMotor($id('fotoRumah')); this.kartu.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const k = b.dataset.s, h = SERVIS[k].h[S[k] || 0], jadi = () => { S[k] = (S[k] || 0) + 1; this.terapkan(); }; if (U.vc.servis && h <= 500000) { U.vc.servis = 0; jadi(); this.suara.koin(); this.simpan(); return this.r_motorku(); } this.beliAset(h + H, jadi, () => this.r_motorku()); }); });
  },
  // ---------- rumah ----------
  hargaRumah(k, toko) { return Math.max(50000, Math.round(RUMAHKU[k].h * (toko ? .9 : 1) / 1000) * 1000 - (this.U.vc.bahan ? 400000 : 0)); },
  r_rumahku() {
    const U = this.U, R = U.rmh, n = Object.keys(R).filter(k => R[k]).length; this.daftar('Rumah Babeh', `${['Atapnya bocor di tiga tempat dan catnya mengelupas.', 'Sudah tidak bocor. Pelan-pelan jadi rumah lagi.', 'Mulai terasa seperti rumah yang dulu.', 'Tetangga mulai ikut betulkan rumahnya juga.', 'Babeh pasti senang melihatnya.', 'Rumah paling ramai di gang ini.', 'Tidak ada yang menyangka dulu atapnya bocor.'][n]} Kalau beli sendiri di <b>toko bangunan</b> siang hari, harganya 10% lebih murah. ${U.vc.bahan ? '<b>Potongan bahan bangunan Rp400.000 siap dipakai.</b>' : ''}`, `<div id="fotoRumah"></div>${Object.entries(RUMAHKU).map(([k, r]) => this.beliHtml(k, r.n, `${r.k}. ${PERUBAHAN[k].ringkas}`, this.hargaRumah(k), R[k], !R[k] && r.p && !R[r.p] ? `Setelah ${RUMAHKU[r.p].n.split(' ')[0].toLowerCase()} ${({ atap: 'atap', dapur: 'dapur', teras: 'warung' })[r.p]}` : '')).join('')}`, () => { this.fotoRumah($id('fotoRumah')); this.kartu.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const k = b.dataset.b, h = this.hargaRumah(k); let jadi = 0; this.beliAset(h, () => { R[k] = U.hari; U.vc.bahan = 0; if (k === 'cat') U.nama = Math.min(100, U.nama + 6); this.terapkan(); jadi = 1; }, () => jadi && this.tunjukRenov ? this.tunjukRenov(k, () => this.r_rumahku()) : this.r_rumahku()); }); });
  },
  hasilRumah() { const R = this.U.rmh; return (R.teras ? 90000 : 0) + (R.tingkat ? 260000 : 0); },
  nilaiKisah() { const U = this.U; return Object.keys(U.rmh || {}).reduce((s, k) => s + (U.rmh[k] ? RUMAHKU[k].h * .7 : 0), 0) + Object.keys(SERVIS).reduce((s, k) => s + SERVIS[k].h.slice(0, svOf(U)[k] || 0).reduce((a, b) => a + b, 0) * .4, 0); },
};
export { bulat, jepit };
