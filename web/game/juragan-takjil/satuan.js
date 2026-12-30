// Kendaraan satuan berseragam hitam: motor trail yang dinaiki berdua dan kendaraan taktis lapis baja.
// Ukuran kendaraan taktis mengikuti angka yang dimuat media untuk rantis sekelasnya: panjang sekitar 5,3 m, lebar 1,86 m, tinggi 2,38 m,
// pijakan samping untuk personel berdiri. Bentuk rincinya perkiraan. Tulisan hanya huruf polos, tanpa lambang satuan.
import { Bentuk } from './dunia.js';
import { roda, rodaMotor, huruf } from './kendaraan.js';

const HT = '#15171b', HK = '#1d2025', BJ = '#2b2f35', KR = '#8d949c', PT = '#f2f4f6';

// Motor trail. Arah maju = +z. Jok panjang rata supaya muat dua orang.
export function trailBentuk() {
  const b = new Bentuk();
  rodaMotor(b, .345, .74, .345, .046); rodaMotor(b, .315, -.62, .315, .06);
  b.bahan(.35, .6); for (const s of [-1, 1]) { b.pipa([s * .085, .345, .74], [s * .085, .72, .6], .026, BJ, 8); b.pipa([s * .085, .72, .6], [s * .085, 1.04, .485], .02, KR, 8); b.pipa([s * .07, .36, -.14], [s * .07, .315, -.62], .022, KR, 6); }
  b.pipa([-.1, 1.0, .5], [.1, 1.0, .5], .03, BJ, 8); b.pipa([0, .98, .47], [0, .36, .3], .026, HK, 8); b.pipa([0, .36, .3], [0, .22, -.2], .024, HK, 8); b.pipa([0, .98, .45], [0, .84, -.08], .028, HK, 8); b.pipa([0, .82, -.1], [0, .86, -.78], .022, HK, 8); b.pipa([0, .4, -.2], [0, .82, -.36], .02, HK, 6);
  /* setang lebar dengan palang, pelindung tangan */ b.pipa([-.39, 1.14, .41], [.39, 1.14, .41], .014, BJ, 8); b.pipa([-.14, 1.04, .47], [-.2, 1.14, .41], .014, BJ, 6); b.pipa([.14, 1.04, .47], [.2, 1.14, .41], .014, BJ, 6); b.pipa([-.2, 1.18, .42], [.2, 1.18, .42], .01, BJ, 6);
  b.bahan(.8); for (const s of [-1, 1]) { b.pipa([s * .39, 1.14, .41], [s * .29, 1.14, .41], .02, '#0c0d0f', 8); b.kotak(s * .34, 1.1, .46, .13, .09, .02, HT); }
  /* topeng lampu dan sepatbor depan tinggi */ b.bahan(.5, .1); b.kotak(0, .93, .555, .2, .25, .05, HT); b.elips(0, .83, .78, .075, .02, .3, HT, 12, 5); b.bahan(.12, .1, .7); b.elips(0, 1.06, .585, .062, .055, .02, PT, 12, 5); b.bahan(.5, .1);
  /* tangki, sayap tangki, jok, sepatbor belakang */ b.elips(0, .93, .2, .135, .12, .25, HT, 14, 7); for (const s of [-1, 1]) { b.kotak(s * .15, .74, .32, .025, .22, .3, HK); b.kotak(s * .13, .6, -.4, .025, .2, .3, HK); }
  b.bahan(.9); b.elips(0, .915, -.26, .115, .05, .44, '#0b0c0e', 12, 5); b.bahan(.5, .1); b.elips(0, .87, -.78, .085, .022, .26, HT, 12, 5); b.kotak(0, .68, -1.0, .17, .1, .012, PT);
  /* mesin, pelindung bawah, knalpot naik */ b.bahan(.45, .55); b.kotak(0, .27, -.02, .22, .26, .34, '#3b3f44'); b.kotak(0, .52, .06, .15, .2, .16, '#4a4f55'); b.kotak(0, .2, .1, .2, .03, .42, KR); b.pipa([.1, .5, .16], [.15, .62, -.34], .026, KR, 8); b.pipa([.15, .62, -.34], [.17, .78, -.84], .05, '#30343a', 10, .056);
  /* sok belakang, pijakan pengendara dan pembonceng */ b.pipa([0, .74, -.2], [0, .4, -.38], .03, '#c9a227', 8); b.bahan(.6, .4); b.pipa([-.25, .37, -.1], [.25, .37, -.1], .014, BJ, 6); b.pipa([-.23, .47, -.44], [.23, .47, -.44], .013, BJ, 6);
  /* tiang lampu isyarat di belakang */ b.pipa([0, .88, -.86], [0, 1.36, -.9], .013, BJ, 6); b.kotak(0, 1.36, -.9, .24, .03, .05, BJ);
  for (const s of [-1, 1]) { b.di(s * .166, 0, .32, s * Math.PI / 2); huruf(b, 'POLISI', 0, .8, 0, .013, 1, PT); } b.di(0, 0, 0, 0); b.bahan();
  return b;
}

// Kendaraan taktis lapis baja 4x4, serba hitam. Arah maju = +z.
export function rantisBentuk() {
  const b = new Bentuk(), W = .93;
  /* lambung bawah dan kap mesin */ b.bahan(.6, .25);
  b.badan([[2.62, .74, 1.14, .8, .74], [2.4, .68, 1.26, .9, .82], [1.55, .68, 1.36, W, .86], [1.5, .68, 1.36, W, W], [-2.66, .68, 1.36, W, W]], HT);
  /* kabin dan ruang personel jadi satu kotak baja, dinding sedikit miring ke dalam */ b.badan([[1.52, 1.36, 1.38, W, .9], [1.08, 1.36, 2.2, W, .8], [-2.5, 1.36, 2.2, W, .8], [-2.66, 1.36, 2.02, W, .83]], HK);
  /* kaca depan dua bidang berbingkai tebal */ { const n = Math.hypot(.82, .44), ny = .44 / n, nz = .82 / n, e = .014, zy = y => 1.52 - (y - 1.38) / .82 * .44; for (const s of [-1, 1]) { const x0 = s < 0 ? -.72 : .06, x1 = s < 0 ? -.06 : .72; b.bahan(.06, .5); b.segi([x0, 1.56 + ny * e, zy(1.56) + nz * e], [x1, 1.56 + ny * e, zy(1.56) + nz * e], [x1 * .93, 2.06 + ny * e, zy(2.06) + nz * e], [x0 * .93, 2.06 + ny * e, zy(2.06) + nz * e], '#0a0e12'); } b.bahan(.6, .25); }
  /* jendela samping kecil dengan lubang tembak di bawahnya */ for (const s of [-1, 1]) { for (const [z, d] of [[.72, .5], [-.2, .56], [-1.4, .5]]) { b.bahan(.5, .3); b.kotak(s * .875, 1.6, z, .02, .44, d + .1, BJ); b.bahan(.06, .5); b.kotak(s * .882, 1.65, z, .02, .32, d, '#0a0e12'); b.bahan(.5, .4); b.elips(s * .915, 1.5, z, .012, .05, .05, BJ, 10, 5); } }
  /* sepatbor kotak, pijakan samping, pegangan atap untuk personel berdiri */ b.bahan(.75, .1); for (const s of [-1, 1]) { for (const z of [1.62, -1.5]) b.kotak(s * 1.0, 1.08, z, .2, .07, 1.3, HT); b.kotak(s * 1.03, .44, .06, .24, .05, 1.9, BJ); for (const z of [.9, -.78]) b.pipa([s * 1.03, .46, z], [s * .9, .7, z], .02, BJ, 6); b.bahan(.4, .6); b.pipa([s * .78, 2.3, 1.0], [s * .78, 2.3, -2.35], .022, BJ, 8); for (const z of [1.0, -.1, -1.2, -2.35]) b.pipa([s * .78, 2.2, z], [s * .78, 2.3, z], .018, BJ, 6); b.bahan(.75, .1); }
  /* roda besar */ for (const s of [-1, 1]) for (const z of [1.62, -1.5]) roda(b, s * .94, .5, z, .5, .17, { n: 24, palang: 6 });
  /* tanduk depan, lampu, kisi */ b.bahan(.5, .5); for (const s of [-1, 1]) { b.pipa([s * .5, .58, 2.76], [s * .5, 1.22, 2.76], .035, BJ, 8); b.pipa([s * .5, .9, 2.76], [s * .8, .9, 2.62], .03, BJ, 8); } b.pipa([-.8, .62, 2.74], [.8, .62, 2.74], .04, BJ, 8); b.pipa([-.5, 1.22, 2.76], [.5, 1.22, 2.76], .035, BJ, 8); b.kotak(0, .52, 2.6, 1.7, .2, .16, BJ);
  b.bahan(.6, .2); b.kotak(0, .84, 2.625, .76, .24, .02, '#0b0c0e'); b.bahan(.12, .1, .7); for (const s of [-1, 1]) b.kotak(s * .6, .88, 2.63, .2, .15, .02, PT); b.bahan(.3, .1, .5); for (const s of [-1, 1]) { b.kotak(s * .78, .9, -2.67, .12, .2, .02, '#c8141c'); b.kotak(s * .78, 1.12, -2.67, .12, .08, .02, '#e8a516'); }
  /* palka atap, dudukan lampu isyarat, pengeras suara, antena, saringan udara tinggi */ b.bahan(.6, .3); b.putar(0, 2.2, -.5, [[.4, 0], [.4, .07], [.34, .09], [0, .09]], 20, HT); b.kotak(0, 2.2, .72, 1.3, .05, .28, BJ); b.kotak(0, 2.25, .72, .22, .09, .2, '#dfe3e7'); b.pipa([.6, 2.2, -2.3], [.6, 3.1, -2.36], .008, BJ, 5); b.pipa([W + .02, 1.3, 1.5], [W - .1, 2.12, 1.14], .045, HT, 8);
  /* pintu belakang dengan ban serep dan pijakan */ b.di(0, 0, -2.72, Math.PI / 2); roda(b, 0, 1.3, 0, .48, .15, { n: 20, palang: 6 }); b.di(0, 0, 0, 0); b.bahan(.75, .1); b.kotak(0, .44, -2.82, 1.5, .05, .26, BJ);
  /* tulisan polos di kedua sisi */ for (const s of [-1, 1]) { b.di(s * (W + .006), 0, .06, s * Math.PI / 2); huruf(b, 'POLISI', 0, .78, 0, .052, 1, PT); } b.di(0, 0, 0, 0); b.bahan();
  return b;
}
