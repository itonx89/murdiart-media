// Kulakan pagi di pasar: beli sayur, ayam, atau sembako, lalu pilih jalan keluarnya.
// Dijual lagi ke warung (untung tipis), dibawa pulang buat Nyak (belanja rumah lebih hemat), atau dipakai jadi bahan takjil (potongan belanja bahan).
// Pelajarannya: selisih harga itu tipis, barang basah cepat turun harganya, dan modal yang berputar dua kali sehari lebih berguna daripada modal yang diam.
// Harga dan selisihnya angka permainan, bukan harga pasar sungguhan.
export const BARANG = {
  sayur: { n: 'Sayur mayur', s: 'ikat besar', h: 15000, u: .17, tahan: 90, susut: .07, bahan: 1 },
  ayam: { n: 'Ayam potong', s: 'ekor', h: 36000, u: .15, tahan: 60, susut: .1, bahan: 0 },
  sembako: { n: 'Sembako', s: 'paket', h: 68000, u: .09, tahan: 1e9, susut: 0, bahan: 1 },
};
export const JB = Object.keys(BARANG);
// gambar kecil di kartu belanja
const GB = {
  sayur: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="56" rx="20" ry="4" fill="#0002"/><path d="M30 54C14 50 8 34 14 16c10 4 18 14 18 30z" fill="#3f9a4c"/><path d="M34 54c16-4 22-20 16-38-10 4-18 14-18 30z" fill="#57b065"/><path d="M32 54c-7-10-7-30 0-44 7 14 7 34 0 44z" fill="#74c37a"/><path d="M32 52V20M22 44l-5-16M42 44l5-16" stroke="#e8f6e4" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="23" y="44" width="18" height="6" rx="3" fill="#c98b3f"/></svg>',
  ayam: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="56" rx="22" ry="4" fill="#0002"/><ellipse cx="32" cy="50" rx="25" ry="7" fill="#e9e4d6"/><ellipse cx="32" cy="48" rx="21" ry="5" fill="#f7f7f2"/><path d="M14 40c-2-12 8-22 20-22s22 8 18 20c-3 8-10 10-19 10s-17-2-19-8z" fill="#f2c9a6"/><path d="M20 30c4-6 12-8 20-6" stroke="#fbe3cd" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M46 26l8-8" stroke="#f2c9a6" stroke-width="7" stroke-linecap="round"/><circle cx="55" cy="16" r="4" fill="#f7f1e6"/><circle cx="57" cy="21" r="3.500" fill="#f7f1e6"/></svg>',
  sembako: '<svg viewBox="0 0 64 64"><ellipse cx="32" cy="57" rx="22" ry="4" fill="#0002"/><path d="M16 22c0-3 3-4 6-4h20c3 0 6 1 6 4l3 28c0 4-3 6-7 6H20c-4 0-7-2-7-6z" fill="#efe6cf"/><path d="M22 18c2-5 3-8 0-12h20c-3 4-2 7 0 12z" fill="#e2d6b8"/><path d="M21 18h22" stroke="#b5653f" stroke-width="3" stroke-linecap="round"/><rect x="20" y="30" width="24" height="15" rx="2" fill="#c8453b"/><path d="M24 37h16" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
};
// warung mana mau barang apa
const MAU = { sayur: ['warteg', 'padang', 'warmindo', 'lele'], ayam: ['warteg', 'padang', 'lele', 'sate', 'nasgor', 'ayam'], sembako: ['madura', 'warteg', 'warmindo', 'angkringan'] };
const SEMUA = [...new Set(Object.values(MAU).flat())], JATAH = 3 /* satu warung paling banyak menampung tiga per jenis dalam sehari */, BATAS = 780 /* pasar basah sampai pukul 13.00 */;
const gabung = L => L.length < 2 ? L.join('') : L.length === 2 ? L.join(' dan ') : L.slice(0, -1).join(', ') + ', dan ' + L[L.length - 1];
const acak = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, bulat = (v, k = 500) => Math.round(v / k) * k;
export class Kulak {
  constructor(c) { Object.assign(this, c); }
  kosong() { return { sayur: 0, ayam: 0, sembako: 0, m: { sayur: 0, ayam: 0, sembako: 0 }, t: { sayur: 0, ayam: 0, sembako: 0 } }; }
  get k() { return this.N.kulak || (this.N.kulak = this.kosong()); }
  get isi() { const k = this.N.kulak; return k ? k.sayur + k.ayam + k.sembako : 0; }
  get muat() { return this.mobil() ? 12 : 6; }
  get buka() { return this.N.menit < BATAS && !this.N.malam; }
  hari() { const U = this.usaha.aktif && this.usaha.U; return U ? U.hari : new Date().getDate(); }
  // harga pasar berubah tiap hari, kira-kira sepuluh persen naik turun
  harga(j) { return bulat(BARANG[j].h * (.9 + acak(this.hari(), j.length * 7.3) * .2)); }
  kabarHarga(j) { const f = this.harga(j) / BARANG[j].h; return f < .96 ? 'hari ini murah' : f > 1.04 ? 'hari ini mahal' : 'harga biasa'; }
  // kesegaran: barang basah turun nilainya kalau kelamaan dibawa tanpa es
  segar(j) { const B = BARANG[j], lama = this.N.menit - (this.k.t[j] || this.N.menit); return Math.max(.45, 1 - Math.max(0, lama - B.tahan) / 30 * B.susut); }
  modal(j) { const k = this.k; return k[j] ? k.m[j] / k[j] : 0; }
  // Warung dekat pasar bisa belanja sendiri, jadi tawarannya tipis. Makin jauh dari pasar tempat barang dibeli, makin berani bayar
  jauh(t) { const k = this.k, d = Math.hypot((t.ax ?? t.x) - (k.px ?? this.PASAR.x), (t.az ?? t.z) - (k.pz ?? this.PASAR.z)); return Math.max(.3, Math.min(1.25, d / 900)); }
  tawaran(j, t) { const B = BARANG[j], f = 1 + B.u * (.8 + acak(t.x + this.hari(), t.z) * .4) * this.jauh(t); return bulat(this.harga(j) * f * this.segar(j)); }
  teksBawa() { const k = this.k; return gabung(JB.filter(j => k[j]).map(j => `${k[j]} ${BARANG[j].s} ${BARANG[j].n.toLowerCase()}`)); }
  // tulisan misi dan isi motor sesudah ada perubahan bawaan, juga sesudah memuat simpanan
  pulih() { this.motorIsi && this.motorIsi(); if (this.isi) this.tugas(`Bawa ${this.teksBawa()}. Ketuk di sini untuk pilih tujuan`); else if (this.N.pagiBebas && this.N.menit < 720) this.tugas('Pagi bebas. Ketuk di sini untuk pilih kegiatan'); }
  // ---------- membeli di pasar ----------
  beli(nmP = 'Pasar Kemiri', lanjutTakjil) {
    const { N, rp, suara } = this, k = this.k, pil = { sayur: 0, ayam: 0, sembako: 0 }, tot = () => JB.reduce((s, j) => s + pil[j] * this.harga(j), 0), jml = () => JB.reduce((s, j) => s + pil[j], 0); this.M.v = 0;
    if (!this.buka) return this.tanya(nmP, 'Los sayur dan daging sudah sepi. Pedagangnya berkemas sejak lewat tengah hari. Kulakan hanya bisa pagi.', [['Belanja bahan takjil saja', () => { lanjutTakjil && lanjutTakjil(); return false; }], ['Pergi dulu', () => '']]);
    const gbr = () => { this.bukaK(`<p class="atas">Kulakan pagi, ${nmP}</p><h2 class="tebal">Beli untuk dijual lagi</h2><p>Bawa ke warung selagi segar, atau pulang buat Nyak. Motormu muat ${this.muat} bawaan, sekarang terisi ${this.isi + jml()}.</p>${JB.map(j => `<div class="baris">${GB[j]}<div>${BARANG[j].n}${k[j] ? `, bawa ${k[j]}` : ''}<small>${rp(this.harga(j))} per ${BARANG[j].s}, ${this.kabarHarga(j)}. ${j === 'sembako' ? 'Tahan lama, untung paling tipis' : j === 'ayam' ? 'Turun harga sesudah 1 jam' : 'Layu sesudah 1,5 jam'}</small></div><div class="atur"><button data-k="${j}" data-n="-1" aria-label="Kurangi ${BARANG[j].n}">−</button><b>${pil[j]}</b><button data-k="${j}" data-n="1" aria-label="Tambah ${BARANG[j].n}">+</button></div></div>`).join('')}<button class="tombol" id="bayar" ${jml() ? '' : 'disabled'}>${jml() ? `Bayar ${rp(tot())}` : 'Pilih dulu barangnya'}</button>${lanjutTakjil ? '<button class="tombol dua" id="tkj">Belanja bahan takjil saja</button>' : ''}<button class="tombol dua" id="batal">Uang ${rp(N.uang)}, tutup</button>`); this.bebas0 && this.bebas0();
      this.kartu.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const j = b.dataset.k, n = +b.dataset.n; if (n > 0 && (tot() + this.harga(j) > N.uang || this.isi + jml() + 1 > this.muat)) { suara.salah(); this.kabar(tot() + this.harga(j) > N.uang ? 'Uangmu tidak cukup' : 'Motormu sudah penuh', 2200); return; } pil[j] = Math.max(0, pil[j] + n); suara.klik(); gbr(); });
      document.getElementById('bayar').onclick = () => { const b = tot(); N.uang -= b; N.kulakBeli = (N.kulakBeli || 0) + b; for (const j of JB) if (pil[j]) { k.m[j] += pil[j] * this.harga(j); k[j] += pil[j]; k.t[j] = N.menit; } k.px = this.P.x; k.pz = this.P.z; this.motorIsi && this.motorIsi(); N.pagiBebas = 0; suara.koin(); this.catat('Kulakan itu soal selisih. Hitung dulu harga beli, harga jual, dan waktu di jalan sebelum membawa barang.'); this.keMana(); };
      const t = document.getElementById('tkj'); if (t) t.onclick = () => { suara.klik(); lanjutTakjil(); }; document.getElementById('batal').onclick = () => this.tutup(); }; gbr();
  }
  // tempat terdekat yang mau membeli barang yang sedang dibawa
  // dua yang terdekat, ditambah satu yang lebih jauh dari pasar dengan tawaran lebih baik
  pembeli() { const k = this.k, P = this.P, mau = t => JB.some(j => k[j] && MAU[j].includes(t.j)), hr = this.hari(), L = this.tempat.sekitar(SEMUA.filter(jn => JB.some(j => k[j] && MAU[j].includes(jn))), 3200).filter(q => mau(q.t) && !(q.t.klk && q.t.klk.h === hr && (q.t.klk.tolak || !JB.some(j => k[j] && MAU[j].includes(q.t.j) && q.t.klk[j] < JATAH)))).map(q => ({ t: q.t, d: q.d, jn: q.t.j, f: this.jauh(q.t) })), dekat = L.slice(0, 2), jauh = L.find(q => !dekat.includes(q) && q.f >= .85); return jauh ? [...dekat, jauh] : L.slice(0, 3); }
  keMana(pesan) {
    const k = this.k, L = this.pembeli(), rm = this.rumah(), km = d => (d / 1000).toFixed(1).replace('.', ',') + ' km', bahan = JB.some(j => k[j] && BARANG[j].bahan);
    if (!this.isi) { this.tutup(); return this.selesai(); }
    this.tanya('Bawaanmu mau dibawa ke mana?', `${pesan ? pesan + ' ' : ''}Di motormu ada ${this.teksBawa()}. Warung dekat pasar menawar tipis karena bisa belanja sendiri. Makin jauh dari pasar, tawarannya makin baik, tapi barang basah keburu layu.`, [
      ...L.map(q => [`${q.t.n}, ${km(q.d)}. Mau ${gabung(JB.filter(j => k[j] && MAU[j].includes(q.jn)).map(j => BARANG[j].n.toLowerCase()))}${q.f >= .85 ? ', tawaran lebih baik' : ''}`, () => { this.keTujuan({ n: q.t.n, x: q.t.ax, z: q.t.az, tmp: 1 }); this.tugas(`Jual kulakan ke ${q.t.n}`); return ''; }]),
      ...(rm ? [['Pulang, buat Nyak. Belanja rumah lebih hemat', () => { this.keTujuan({ n: 'Rumah Babeh', x: rm.ax, z: rm.az, tmp: 1 }); this.tugas('Bawa belanjaan pulang buat Nyak'); return ''; }]] : []),
      ...(bahan ? [['Pakai sendiri jadi bahan takjil', () => this.jadiBahan()]] : []),
      ['Nanti saja, jalan dulu', () => { this.keTujuan(null); this.pulih(); return ''; }]]);
  }
  // ---------- menjual ke warung ----------
  // dipanggil saat pemain masuk ke sebuah tempat. Mengembalikan true kalau kartu tawaran dibuka
  tawar(t, lanjut) {
    const { N, rp } = this, k = this.k; if (!this.isi || !SEMUA.includes(t.j)) return false; const hr = this.hari(); if (!t.klk || t.klk.h !== hr) t.klk = { h: hr, sayur: 0, ayam: 0, sembako: 0, tolak: 0 }; if (t.klk.tolak) return false;
    const mau = JB.filter(j => k[j] && MAU[j].includes(t.j) && t.klk[j] < JATAH); if (!mau.length) { if (JB.some(j => k[j] && MAU[j].includes(t.j))) this.kabar('Warung ini sudah cukup stoknya hari ini. Coba tempat lain', 3600); return false; }
    const isi = mau.map(j => ({ j, n: Math.min(k[j], JATAH - t.klk[j]), h: this.tawaran(j, t) })), total = (f = 1) => isi.reduce((s, q) => s + q.n * bulat(q.h * f), 0), modal = isi.reduce((s, q) => s + q.n * this.modal(q.j), 0), layu = isi.some(q => this.segar(q.j) < .97); this.M.v = 0;
    const jual = f => { const u = total(f); for (const q of isi) { k.m[q.j] -= q.n * this.modal(q.j); k[q.j] -= q.n; t.klk[q.j] += q.n; } N.uang += u; N.kulakJual = (N.kulakJual || 0) + u; this.motorIsi && this.motorIsi(); this.suara.koin(); const laba = u - modal; this.nama && laba > 0 && this.nama(.5); setTimeout(() => this.isi ? this.keMana() : this.selesai(), 900); return `Uang ${rp(u)} kamu terima. ${laba >= 0 ? `Selisihnya ${rp(laba)} dari harga beli.` : `Kamu rugi ${rp(-laba)} dari harga beli.`}${this.isi ? ` Masih ada ${this.teksBawa()}.` : ''}`; };
    this.tanya(t.n, `"Bawa apa itu, Kak?" Pemiliknya melihat bawaanmu.${layu ? ' "Sudah agak layu, ya. Harganya saya kurangi."' : ''}<br>${isi.map(q => `${q.n} ${BARANG[q.j].s} ${BARANG[q.j].n.toLowerCase()}, ditawar ${rp(q.h)} per ${BARANG[q.j].s}`).join('<br>')}<br>Kamu belinya ${rp(bulat(modal, 100))}. Tawaran semuanya <b>${rp(total())}</b>.`, [
      [`Lepas, terima ${rp(total())}`, () => jual(1)],
      ['Tawar sedikit lebih tinggi', () => { const peluang = .35 + Math.min(.4, (N.nama || 0) / 250); if (Math.random() < peluang) return '"Ya sudah, buat langganan." ' + jual(1.05); t.klk.tolak = 1; setTimeout(() => this.keMana('Tawaranmu ditolak di sana.'), 900); return '"Wah, segitu saya tidak dapat untung. Lain kali saja." Warung ini tidak jadi membeli hari ini.'; }],
      ['Tidak jadi, masuk saja', () => { t.klk.tolak = 1; lanjut && setTimeout(lanjut, 50); return ''; }]]);
    return true;
  }
  // ---------- pulang buat Nyak ----------
  // pilihan tambahan di kartu rumah
  pilihanNyak(pergi) { if (!this.isi) return []; const N = this.N, k = this.k; return [[pergi ? 'Taruh belanjaan pasar di dapur buat Nyak' : 'Serahkan belanjaan pasar ke Nyak', () => { const nilai = JB.reduce((s, j) => s + k.m[j], 0), teks = this.teksBawa(); N.hematRumah = (N.hematRumah || 0) + nilai; N.kulak = this.kosong(); this.motorIsi && this.motorIsi(); N.rumahH = 0; this.jiwa && this.jiwa(8); this.nama && this.nama(1); setTimeout(() => this.selesai(1), 900); const hemat = Math.min(30000, N.hematRumah); return `${pergi ? `Kamu menaruh ${teks} di meja dapur. Nyak pasti senang waktu pulang nanti.` : `"Wah, banyak. Makasih ya, Nak." Nyak membawa ${teks} ke dapur.`} Belanja rumah hari ini berkurang ${this.rp(hemat)}${N.hematRumah > 30000 ? ', sisanya cukup untuk besok' : ''}. Masakan Nyak bisa kamu ambil lagi hari ini.`; }]]; }
  // ---------- jadi bahan takjil ----------
  jadiBahan() { const N = this.N, k = this.k; let pot = 0; const jn = []; for (const j of JB) if (k[j] && BARANG[j].bahan) { pot += k.m[j] * 1.03 * this.segar(j); /* sedikit lebih murah daripada harga eceran bahan, bukan jalan pintas */ jn.push(BARANG[j].n.toLowerCase()); k[j] = 0; k.m[j] = 0; } pot = bulat(pot); N.potBahan = (N.potBahan || 0) + pot; this.motorIsi && this.motorIsi(); setTimeout(() => this.isi ? this.keMana() : this.selesai(), 900); return `${jn.join(' dan ')} kamu simpan untuk adonan dan gorengan. Belanja bahan takjil berikutnya dipotong ${this.rp(pot)}.${k.ayam ? ' Ayam tidak dipakai di menu takjilmu, jadi tetap harus dijual atau dibawa pulang.' : ''}`; }
  selesai(diam) { if (!diam) this.kabar('Bawaanmu sudah habis', 2600); this.pagi(); }
  // kalau masih pagi, kembali ke keadaan bebas. Kalau sudah siang, arahkan ke belanja bahan
  pagi() { if (this.N.menit < 720 && this.usaha.aktif) { this.N.pagiBebas = 1; this.keTujuan(null); this.tugas('Pagi bebas. Ketuk di sini untuk pilih kegiatan'); } else this.siang && this.siang(); }
  // barang basah yang tidak terjual sampai malam terbuang
  tutupHari() { const k = this.N.kulak; if (!k) return ''; const rugi = k.m.sayur + k.m.ayam, sisa = k.sayur + k.ayam, sb = k.sembako; this.N.kulak = this.kosong(); if (sb) this.N.hematRumah = (this.N.hematRumah || 0) + k.m.sembako; return sisa ? `${sisa} bawaan basah dari pasar tidak sempat dijual dan terbuang, senilai ${this.rp(bulat(rugi))}.` : sb ? 'Sembako yang belum terjual dipakai di rumah.' : ''; }
}
