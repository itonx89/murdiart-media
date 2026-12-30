// Langit, awan, bulan, bintang, dan lampu jalan di malam hari
import * as THREE from 'three';
import { SOROT } from './strobo.js';
import { RUPA } from './rupa.js';

function gambarAwan() { // derau berlapis yang tepinya menyambung, dipakai untuk bentuk awan
  const S = 256, a = new Float32Array(S * S), n0 = q => { let s = q * 7919 + 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; }; let sk = .5; for (let o = 0; o < 6; o++) { const G = 4 << o, r = n0(o + 1), g = Float32Array.from({ length: G * G }, r); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * G, v = y / S * G, i = Math.floor(u), j = Math.floor(v); let f = u - i, h = v - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h); const q = (p, t) => g[(t % G) * G + p % G], n = (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - h) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * h; a[y * S + x] += (o < 3 ? 1 - Math.abs(n * 2 - 1) * .55 : n) * sk; } sk *= .52; }
  let mn = 1e9, mx = -1e9; for (const v of a) { mn = Math.min(mn, v); mx = Math.max(mx, v); } const D = new Uint8Array(S * S * 4); for (let i = 0; i < a.length; i++) { D[i * 4] = D[i * 4 + 1] = D[i * 4 + 2] = (a[i] - mn) / (mx - mn) * 255; D[i * 4 + 3] = 255; } const t = new THREE.DataTexture(D, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export function bahanLangit() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { atas: { value: new THREE.Color() }, bawah: { value: new THREE.Color() }, sury: { value: new THREE.Vector3(0, 1, 0) }, cs: { value: new THREE.Color() }, t: { value: 0 }, mendung: { value: 0 }, malam: RUPA.u.gelap, aw: { value: gambarAwan() } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 atas,bawah,sury,cs;uniform float t,mendung,malam;uniform sampler2D aw;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float w(vec2 p){float a=texture2D(aw,p*.055+t*.0006).r,b=texture2D(aw,p*.19-t*.0009+.37).r,c=texture2D(aw,p*.61+t*.0013).r;return a*.62+b*.27+c*.13;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(bawah,atas,pow(smoothstep(0.,.6,y),.62));float s=max(dot(v,sury),0.);c+=cs*(pow(s,1400.)*6.+pow(s,60.)*.32+pow(s,6.)*.13)*(1.-malam);
{float lang=(1.-malam)*(1.-mendung*.8),az=dot(normalize(v.xz+1e-4),normalize(sury.xz+1e-4)),rendah=1.-smoothstep(.06,.5,sury.y),kaki=pow(1.-y,4.5);
c=mix(c,c*vec3(.8,.89,1.1),lang*(1.-s)*.3*smoothstep(.15,.85,y));c+=c*s*s*.16*lang;
c+=cs*kaki*rendah*pow(max(az,0.),2.)*.4*lang;c=mix(c,mix(c,vec3(.56,.5,.7)*dot(bawah,vec3(.45)),.6),kaki*rendah*pow(max(-az,0.),1.4)*.5*lang);
c=mix(c,mix(c,vec3(1.),.25),pow(1.-y,7.)*(1.-rendah)*.5*lang);}
if(malam>.02){vec3 q=v*190.;vec2 g=vec2(atan(v.z,v.x)*95.,v.y*130.),i=floor(g);float r=h(i);vec2 f=fract(g)-.5-(vec2(h(i+7.),h(i+13.))-.5)*.6;float b=smoothstep(.985,1.,r)*smoothstep(.16,.02,length(f))*(.55+.45*sin(t*2.+r*400.));c+=vec3(.8,.88,1.)*b*malam*smoothstep(.05,.3,y)*.9;
vec3 m=normalize(vec3(.42,.5,.62));float e=dot(v,m);vec3 u=normalize(m+vec3(-.012,.008,.006));float bl=smoothstep(.99945,.99957,e),pt=smoothstep(.99945,.99962,dot(v,u));c+=vec3(1.,.96,.84)*malam*(max(0.,bl-pt)*1.7+bl*.05+pow(max(e,0.),420.)*.2+pow(max(e,0.),40.)*.045);c+=vec3(.2,.13,.07)*malam*pow(1.-y,9.)*.55;}
if(y>.012){vec2 p=v.xz/(y+.13)*1.25;float a=w(p),lb=mix(.5,.3,mendung),k=smoothstep(lb,lb+.2,a)*smoothstep(.012,.13,y);if(k>.003){vec2 ds=normalize(sury.xz+.0001)*.34;float a2=w(p+ds),b2=clamp(.62+(a-a2)*2.6,0.,1.);float tb=smoothstep(lb,lb+.42,a);float tr=clamp(dot(bawah,vec3(.42))*1.55,.03,1.);
vec3 pu=mix(vec3(1.),cs,.22)*1.16,by=mix(atas*.75+vec3(.28,.3,.34),bawah,.4);vec3 cw=mix(by*.92,pu,b2*(1.-tb*.28));cw=mix(cw*tr,vec3(.42,.44,.49)*(.75+.4*b2),mendung);cw=mix(cw,atas*1.4+vec3(.035,.04,.055)*b2,malam*.93);cw+=cs*pow(s,10.)*.35*(1.-tb)*(1.-malam)*(1.-mendung);c=mix(c,cw,k*mix(.95,.6,malam));}}
gl_FragColor=vec4(c*1.1,1.);
#include <colorspace_fragment>
}` });
}
// ---------- lampu jalan ----------
const T = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4(), QD = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), W = new THREE.Color(), HANGAT = [1, .74, .4], PUTIH = [.92, .95, 1];
const halus = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export class LampuMalam {
  constructor(scene, D) {
    this.D = D; this.scene = scene; const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 10; i++) { const f = i / 10; r.addColorStop(f, `rgba(255,255,255,${(Math.pow(1 - f, 2.1) * .95).toFixed(3)})`); } g.fillStyle = r; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(k), b = o => new THREE.MeshBasicMaterial({ map: tx, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, ...o }); this.n = RUPA.tingkat >= 2 ? 70 : 40;
    const I = (m, n) => { const q = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), m, n); q.frustumCulled = false; q.count = 0; q.setColorAt(0, W); q.renderOrder = 3; q.visible = false; scene.add(q); return q; };
    this.kolam = I(b({ polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 }), this.n); this.pendar = I(b({}), this.n * 2); this.t = 0; this.L = [];
  }
  perbarui(dt, P, kam, malam, toko, buka) {
    const U = RUPA.u, on = malam > .04; this.kolam.visible = this.pendar.visible = on; const sorot = SOROT.splice(0).sort((a, b) => Math.hypot(a[0] - P.x, a[2] - P.z) - Math.hypot(b[0] - P.x, b[2] - P.z)).slice(0, RUPA.tingkat >= 2 ? 2 : 1), tambahSorot = n => { for (const s of sorot) { U.uLp.value[n].set(s[0], s[1], s[2], s[3]); U.uLw.value[n].setRGB(.1, .3, 1).multiplyScalar(s[4]); n++; } return n; }; if (!on) { U.uLn.value = tambahSorot(0); return; } const e = kam.matrixWorld.elements, kx = e[12], ky = e[13], kz = e[14], fx = -e[8], fz = -e[10];
    if ((this.t -= dt) < 0) { this.t = .3; const L = []; for (const k of this.D.petak.keys()) for (const l of (this.D.lampuJ.get(k) || [])) { const d = Math.hypot(l[0] - P.x, l[1] - P.z); if (d < 210) L.push([d, l[0], l[3] || 6.86, l[1], l[2] ? PUTIH : HANGAT, (l[3] || 7) < 5 ? .6 : 1]); } for (const t of toko) { if (buka && !buka(t)) continue; const d = Math.hypot(t.x - P.x, t.z - P.z); if (d < 70) L.push([d, t.x + Math.sin(t.rot) * 1.1, t.j === 'pom' ? 4.7 : 2.25, t.z + Math.cos(t.rot) * 1.1, t.j === 'pom' ? PUTIH : HANGAT, .55, t.j === 'pom' ? 1.5 : .62]); } /* bohlam lapak pinggir jalan */ for (const k of this.D.petak.keys()) for (const l of (this.D.lampuL.get(k) || [])) { const d = Math.hypot(l[0] - P.x, l[1] - P.z); if (d < 120) L.push([d, l[0], l[3], l[1], HANGAT, .5, .85]); } /* lampu sorot muka mal dan lampu taman */ for (const G of [...Object.values(this.D.malDi || {}).map(m => m.lampu || []), ...Object.values(this.D.lampuKhas || {})]) for (const l of G) { const d = Math.hypot(l[0] - P.x, l[2] - P.z); if (d < 210) L.push([d, l[0], l[1], l[2], l[3] ? PUTIH : HANGAT, l[4], l[5], l[6]]); } L.sort((a, b) => a[0] - b[0]); this.L = L; }
    let n = 0, c = 0, p = 0; const N = U.uLp.value.length, maks = (RUPA.tingkat >= 3 ? N : RUPA.tingkat === 2 ? 7 : 4) - sorot.length; for (const l of this.L) {
      const [, x, y, z, w, kt, jk = 1, mal = 0] = l, dx = x - kx, dz = z - kz, d = Math.hypot(dx, dz), dk = Math.hypot(x - P.x, z - P.z); if (dx * fx + dz * fz < -16) continue; const dekat = 1 - halus(26, 44, dk);
      if (n < maks && dekat > .01) { U.uLp.value[n].set(x, y, z, (y > 5 ? 14.5 : y > 3 ? 10 : 7.5) * jk); U.uLw.value[n].setRGB(...w).multiplyScalar(dekat * malam * (y > 5 ? 1.5 : 1.05)); n++; l.pk = dekat; } else l.pk = 0;
      if (y > 3 && (mal || l.pk < .98) && c < this.n) { M.compose(T.set(x, .26, z), QD, mal ? S.set(27, 27, 1) : y > 5 ? S.set(18, 18, 1) : S.set(11, 11, 1)); this.kolam.setMatrixAt(c, M); W.setRGB(...w).multiplyScalar((mal ? .42 * (1 - l.pk * .45) : .3 * (1 - l.pk * .8)) * malam * (1 - halus(130, 205, dk))); this.kolam.setColorAt(c++, W); }
      if (p < this.n * 2 && d > 1.5 && kt > 0) { const u = (y > 5 ? 1.5 : 1.0) * (1 + d * .012), q = .3 / (d || 1); M.compose(T.set(x - dx * q, y - .06, z - dz * q), kam.quaternion, S.set(u, u, 1)); this.pendar.setMatrixAt(p, M); W.setRGB(...w).multiplyScalar(malam * kt * .95); this.pendar.setColorAt(p++, W); void ky; }
    }
    U.uLn.value = tambahSorot(n); for (const [m, q] of [[this.kolam, c], [this.pendar, p]]) { m.count = q; m.visible = q > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }
}
