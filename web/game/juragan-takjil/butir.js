// Butir: uap, asap, dan debu yang geraknya dihitung kartu grafis.
// Prosesor hanya menulis satu kali saat sebuah butir lahir (tempat, laju, umur, ukuran, warna). Sesudah itu
// letak, besar, dan pudarnya dihitung di dalam shader dari jam, jadi ribuan butir tetap ringan di HP.
import * as THREE from 'three';
export class Butir {
  constructor(scene, n = 1500) {
    this.n = n; this.i = 0; this.kotor = 0; this.t = 0; this.w = 0; this.dt = 0; this.hidup = 0; this.tU = 0; this.tD = 0; this.tK = 0; this.hit = { uap: 0, debu: 0, ribut: 0, jatuh: 0 };
    const g = new THREE.BufferGeometry(), A = (k, s) => { const a = new THREE.BufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
    this.a = { p: A('position', 3), v: A('laju', 3), s: A('sifat', 4), c: A('warna', 4) };
    for (let k = 0; k < n; k++) { this.a.s.array[k * 4] = -1e5; this.a.s.array[k * 4 + 1] = 1; } // lahir jauh di masa lalu berarti mati
    this.u = { t: { value: 0 }, skala: { value: 600 } };
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.u,
      // sifat: x jam lahir, y umur (detik), z besar awal (meter), w besar akhir
      vertexShader: `attribute vec3 laju;attribute vec4 sifat;attribute vec4 warna;uniform float t,skala;varying vec4 vw;
void main(){float u=t-sifat.x,f=u/sifat.y;if(f<0.||f>=1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vw=vec4(0.);return;}
vec3 p=position+laju*(1.-exp(-1.5*u))/1.5;p.x+=sin(u*2.3+position.z*3.1)*.07*u;p.z+=cos(u*1.9+position.x*2.7)*.07*u;
vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(skala*mix(sifat.z,sifat.w,sqrt(f))/max(.5,-mv.z),240.);
vw=vec4(warna.rgb,warna.a*smoothstep(0.,.1,f)*(1.-f)*(1.-f)*(1.-smoothstep(80.,130.,-mv.z)));}`,
      fragmentShader: 'varying vec4 vw;void main(){vec2 c=gl_PointCoord-.5;float d=dot(c,c)*4.;if(d>1.||vw.a<.003)discard;gl_FragColor=vec4(vw.rgb,vw.a*(1.-d)*(1.-d));}'
    }));
    this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; scene.add(this.m);
  }
  // satu butir baru: tempat, laju awal (m/dtk), umur (dtk), besar awal dan akhir (m), warna, pekat 0 sampai 1
  lahir(x, y, z, vx, vy, vz, umur, b0, b1, r, g, b, a) {
    const k = this.i = (this.i + 1) % this.n, A = this.a; A.p.array.set([x, y, z], k * 3); A.v.array.set([vx, vy, vz], k * 3); A.s.array.set([this.t, umur, b0, b1], k * 4); A.c.array.set([r, g, b, a], k * 4);
    this.kotor = 1; this.hidup = Math.max(this.hidup, this.t + umur);
  }
  langkah(skala) {
    const kini = performance.now(); this.dt = Math.min(.05, (kini - (this.w || kini)) / 1000); this.w = kini; this.t += this.dt; this.u.t.value = this.t; this.u.skala.value = skala || 600;
    if (this.kotor) { this.kotor = 0; const A = this.a; A.p.needsUpdate = A.v.needsUpdate = A.s.needsUpdate = A.c.needsUpdate = true; }
    this.m.visible = this.t < this.hidup;
  }
}
