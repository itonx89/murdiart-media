import { ambilBiner } from './ambil.js';
// Radio motor: tiga saluran musik sintetis yang dibuat langsung oleh kode, diselingi suara penyiar dan iklan parodi dari aset/radio.mp3
const AKOR = [[57, 60, 64], [62, 65, 69], [55, 59, 62], [60, 64, 67], [57, 60, 64], [53, 57, 60], [52, 56, 59], [57, 60, 64]], TANGGA = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79], hz = n => 440 * Math.pow(2, (n - 69) / 12);
const AKOR2 = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], HIJAZ = [62, 63, 66, 67, 69, 70, 72, 74, 75], satu = a => a[Math.floor(Math.random() * a.length)];
export const SALURAN = ['Radio Takjil FM', 'Suara Kemiri', 'Radio Bedug Sore'], IKLAN = ['padang', 'murdi', 'bengkel', 'pinjol', 'kelapa', 'lalin'];
export class Musik {
  constructor(c, keluar) { this.c = c; this.g = c.createGain(); this.g.gain.value = 0; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = .45; this.g.connect(f); f.connect(keluar); this.gm = c.createGain(); this.gm.connect(this.g); this.sal = 0; this.tjW = 0; this.wajib = null; this.lk = 0; this.t = 0; this.nd = 4; const n = c.sampleRate, b = this.bising = c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  nada(f, w, l, k, tp = 'triangle', f2) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = tp; o.frequency.setValueAtTime(f, w); if (f2) o.frequency.exponentialRampToValueAtTime(f2, w + l); g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(k, w + .012); g.gain.exponentialRampToValueAtTime(.001, w + l); o.connect(g); g.connect(this.gm); o.start(w); o.stop(w + l + .02); return o; }
  desis(w, l, k, fr) { const c = this.c, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.bising; f.type = 'bandpass'; f.frequency.value = fr; f.Q.value = 1.2; g.gain.setValueAtTime(k, w); g.gain.exponentialRampToValueAtTime(.001, w + l); s.connect(f); f.connect(g); g.connect(this.gm); s.start(w, Math.random() * .5, l + .02); }
  ganti(i) { this.sal = i; this.lk = 0; this.nd = 4; this.wajib = 'id' + i; this.tjW = this.c.currentTime + 1.4; this.muat(); }
  async muat() { if (this.dimuat) return; this.dimuat = 1; try { const [j, b] = await Promise.all([fetch('aset/radio.json').then(r => r.json()), ambilBiner('aset/radio.mp3')]); this.buf = await this.c.decodeAudioData(b); this.klip = j; } catch (e) { this.klip = null; } }
  bicara(n) { const k = this.klip && this.klip[n]; if (!k || !this.buf) return 0; const c = this.c, s = c.createBufferSource(), g = c.createGain(), w = c.currentTime + .05; s.buffer = this.buf; g.gain.value = 2.4; s.connect(g); g.connect(this.g); s.start(w, k[0], k[1]); this.gm.gain.cancelScheduledValues(w); this.gm.gain.setTargetAtTime(.2, w, .15); this.gm.gain.setTargetAtTime(1, w + k[1], .4); return k[1]; }
  langkah(keras) {
    const c = this.c, w = c.currentTime; this.g.gain.setTargetAtTime(keras, w, .4); if (keras < .004) { this.t = 0; return; } const st = 60 / [98, 84, 74][this.sal] / 4; if (!this.t || this.t < w - .2) this.t = w + .06;
    // penyiar dan iklan hanya terdengar saat naik motor
    if (keras >= .15) { this.muat(); if (!this.tjW) this.tjW = w + 22; if (w > this.tjW && this.klip) { const n = this.wajib || (Math.random() < .3 ? 'id' + this.sal : satu(IKLAN.filter(q => q !== this.akhir))); this.wajib = null; if (n[0] !== 'i' || n === 'id' + this.sal) this.akhir = n; this.tjW = w + this.bicara(n) + 38 + Math.random() * 30; } }
    while (this.t < w + .28) {
      const i = this.lk++, s = i % 16, bar = Math.floor(i / 16), t = this.t; this.t += st;
      if (this.sal === 1) { // pop santai
        const B = AKOR2[bar % 4]; if (s === 0 || s === 8 || s === 10) this.nada(92, t, .22, .7, 'sine', 50); if (s === 4 || s === 12) this.desis(t, .09, .4, 1900); if (s % 2 === 0) this.desis(t, .03, .09, 7000); if (s === 0 || s === 6 || s === 8 || s === 14) this.nada(hz(B[0] - 24), t, .28, .5); if (s % 2 === 0) this.nada(hz(B[(s / 2) % 3] + 12), t, st * 1.8, .13); if ((s === 0 || s === 8) && Math.random() < .6) this.nada(hz(B[Math.floor(Math.random() * 3)] + 24), t, st * 6, .15, 'sine'); continue;
      }
      if (this.sal === 2) { // rebana dan suling sore
        if (s === 0 || s === 3 || s === 8 || s === 11) this.nada(105, t, .25, .8, 'sine', 70); if (s === 2 || s === 6 || s === 7 || s === 10 || s === 14) this.desis(t, .05, .35, 2600); if (s === 0) this.nada(hz(38), t, st * 14, .34); if (s % 4 === 0 && Math.random() < .78) { const r = Math.random(); this.nd = Math.max(0, Math.min(HIJAZ.length - 1, (this.nd > 8 ? 4 : this.nd) + (r < .4 ? -1 : r < .8 ? 1 : r < .9 ? 2 : -2))); const o = this.nada(hz(HIJAZ[this.nd]), t, st * 3.7, .27, 'sine'), v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 5; vg.gain.value = 4; v.connect(vg); vg.connect(o.frequency); v.start(t); v.stop(t + st * 3.8); } continue;
      }
      const A = AKOR[bar % 8];
      // kendang: tak dan dung, lalu "dut" yang naik
      if (s === 0 || s === 3 || s === 8 || s === 11) this.desis(t, .07, .5, 2100); if (s === 4 || s === 12) this.nada(96, t, .2, .8, 'sine', 62); if (s === 6 || s === 14) this.nada(70, t, .22, .7, 'sine', 118); if (s % 2 === 0) this.desis(t, .03, s % 4 ? .1 : .16, 7200);
      // bas dan ritem
      if (s === 0 || s === 8 || s === 12) this.nada(hz(A[s === 8 ? 2 : 0] - 24), t, .3, .55); if (s % 4 === 2) for (const n of A) this.nada(hz(n), t, .11, .12, 'square');
      // suling: jalan naik turun di tangga nada, mendarat di nada akor tiap awal birama
      if (s % 2 === 0 && bar % 8 !== 7) { const r = Math.random(); if (s === 0) { const tj = A[Math.floor(r * 3)] + 12; let b = 0; TANGGA.forEach((n, k) => { if (Math.abs(n - tj) < Math.abs(TANGGA[b] - tj)) b = k; }); this.nd = b; } else if (r < .62) this.nd = Math.max(0, Math.min(TANGGA.length - 1, this.nd + (r < .22 ? -1 : r < .44 ? 1 : r < .53 ? 2 : -2))); if (s === 0 || r < .7) { const o = this.nada(hz(TANGGA[this.nd]), t, s === 0 ? st * 3.4 : st * 1.9, .3, 'sine'), v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 5.5; vg.gain.value = 5; v.connect(vg); vg.connect(o.frequency); v.start(t); v.stop(t + st * 3.5); } }
    }
  }
}
