// Jejak di belakang motor: cipratan air saat jalan basah dan asap tipis knalpot saat menarik gas dari pelan.
import * as THREE from 'three';
import { RUPA } from './rupa.js';
export class Jejak {
  constructor(scene, n = 150) {
    this.n = n; this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n); this.v = Array.from({ length: n }, () => ({ l: 0 })); this.i = 0; this.t = 0; this.w = 0; this.hit = { air: 0, asap: 0 };
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('warna', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('besar', new THREE.BufferAttribute(this.s, 1));
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { skala: { value: 600 } }, vertexShader: 'attribute vec4 warna;attribute float besar;varying vec4 vw;uniform float skala;void main(){vw=warna;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=besar*skala/max(.5,-mv.z);gl_Position=projectionMatrix*mv;}', fragmentShader: 'varying vec4 vw;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vw.a<.004)discard;gl_FragColor=vec4(vw.rgb,vw.a*smoothstep(.5,.05,d));}' }));
    this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; scene.add(this.m);
  }
  lepas(x, y, z, vx, vy, vz, besar, umur, warna, a, jatuh) { const k = this.i = (this.i + 1) % this.n, v = this.v[k]; this.p[k * 3] = x; this.p[k * 3 + 1] = y; this.p[k * 3 + 2] = z; v.l = v.u = umur; v.vx = vx; v.vy = vy; v.vz = vz; v.b = besar; v.a = a; v.w = warna; v.j = jatuh; }
  // o: aktif, x y z r, v (m/dtk), gas 0 sampai 1, skala (tinggi layar), malam 0 sampai 1
  langkah(o) {
    const kini = performance.now(), dt = Math.min(.05, (kini - (this.w || kini)) / 1000); this.w = kini; if (!dt) return; const basah = Math.max(RUPA.u.hujan.value, RUPA.u.basah.value); this.t += dt;
    if (o.aktif && this.t > .035) {
      this.t = 0; const sx = Math.sin(o.r), cz = Math.cos(o.r), bx = o.x - sx * .78, bz = o.z - cz * .78, tr = .55 + .45 * (1 - (o.malam || 0));
      if (basah > .2 && o.v > 5) { const k = Math.min(1, (o.v - 5) / 11) * Math.min(1, basah * 1.5); for (let i = 0; i < 2; i++) this.lepas(bx + (Math.random() - .5) * .22, o.y + .1, bz + (Math.random() - .5) * .22, -sx * o.v * .22 + (Math.random() - .5) * .9, 1.1 + Math.random() * 1.6 * k, -cz * o.v * .22 + (Math.random() - .5) * .9, .15 + .2 * k, .5, [.8 * tr, .84 * tr, .88 * tr], .28 * k, 1); this.hit.air++; }
      else if (o.gas > .5 && o.v < 8 && Math.random() < .55) { this.lepas(bx + cz * .17, o.y + .3, bz - sx * .17, -sx * .7, .3, -cz * .7, .13, 1, [.46 * tr, .46 * tr, .47 * tr], .12, 0); this.hit.asap++; }
    }
    let ada = 0; for (let k = 0; k < this.n; k++) { const v = this.v[k]; if (v.l <= 0) { this.c[k * 4 + 3] = 0; continue; } v.l -= dt; ada = 1; const f = Math.max(0, v.l / v.u); v.vy -= (v.j ? 5 : -.3) * dt; if (!v.j) { v.vx *= 1 - dt * 1.5; v.vz *= 1 - dt * 1.5; } this.p[k * 3] += v.vx * dt; this.p[k * 3 + 1] = Math.max((o.y || 0) + .03, this.p[k * 3 + 1] + v.vy * dt); this.p[k * 3 + 2] += v.vz * dt; this.s[k] = v.b * (1 + (1 - f) * (v.j ? 1.6 : 3.2)); this.c[k * 4] = v.w[0]; this.c[k * 4 + 1] = v.w[1]; this.c[k * 4 + 2] = v.w[2]; this.c[k * 4 + 3] = v.a * f; }
    this.m.visible = !!ada; if (ada) { const g = this.m.geometry.attributes; g.position.needsUpdate = g.warna.needsUpdate = g.besar.needsUpdate = true; this.m.material.uniforms.skala.value = o.skala || 600; }
  }
}
