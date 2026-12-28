// Tampilan: bahan yang memantulkan cahaya, genangan, kabut, cahaya sekitar, dan pengolahan gambar akhir.
import * as THREE from 'three';

// 3 = Tinggi (pantulan genangan, bayangan sela, pendar, kabur gerak), 2 = Sedang (pendar dan kabur gerak), 1 = Ringan
export const RUPA = { tingkat: 3, u: { malam: { value: 0 }, gelap: { value: 0 }, uLn: { value: 0 }, uLp: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) }, uLw: { value: Array.from({ length: 10 }, () => new THREE.Color()) }, jam: { value: 0 }, basah: { value: -.6 }, hujan: { value: 0 }, pantul: { value: null }, pantulM: { value: new THREE.Matrix4() }, adaPantul: { value: 0 }, matahari: { value: new THREE.Vector3(0, 1, 0) }, warnaM: { value: new THREE.Color() } } };
const U = RUPA.u;
export const DERAU = `
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float dr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return dr(p)*.5+dr(p*2.03+7.1)*.27+dr(p*4.1+3.3)*.15+dr(p*8.3+1.7)*.08;}
`;
// kabut udara: makin jauh makin pudar, searah matahari lebih hangat
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vArahKabut;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvArahKabut=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;varying vec3 vArahKabut;uniform float fogNear;uniform float fogFar;uniform vec3 uMatahari;uniform vec3 uWarnaM;\n#endif';
THREE.ShaderChunk.fog_fragment = '#ifdef USE_FOG\n{float vFogDepth=length(vArahKabut);float k=max(0.,vFogDepth-fogNear)/(fogFar-fogNear);float f=1.-exp(-3.1*pow(k,1.12));float s=pow(max(dot(normalize(vArahKabut),uMatahari),0.),6.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+uWarnaM*s*.32,min(f,1.));}\n#endif';

export function tempel(m, f, kunci) { // semua bahan lewat sini supaya kabutnya sama
  m.onBeforeCompile = s => { s.uniforms.uMatahari = U.matahari; s.uniforms.uWarnaM = U.warnaM; if (f) f(s); if (m.isMeshStandardMaterial && s.fragmentShader.includes('#include <opaque_fragment>')) { s.uniforms.uLn = U.uLn; s.uniforms.uLp = U.uLp; s.uniforms.uLw = U.uLw; s.fragmentShader = s.fragmentShader.replace('#include <fog_pars_fragment>', '#include <fog_pars_fragment>\n#ifdef USE_FOG\nuniform int uLn;uniform vec4 uLp[10];uniform vec3 uLw[10];vec3 sinarLampu(vec3 n){vec3 w=cameraPosition+vArahKabut,a=vec3(0.);for(int i=0;i<10;i++){if(i>=uLn)break;vec3 l=uLp[i].xyz-w;float d=length(l),k=1.-d/uLp[i].w;if(k<=0.)continue;a+=uLw[i]*k*k*(max(dot(n,l/d),0.)*2.4+.16);}return a;}\n#endif').replace('#include <opaque_fragment>', '#ifdef USE_FOG\nif(uLn>0)outgoingLight+=diffuseColor.rgb*sinarLampu(inverseTransformDirection(normal,viewMatrix));\n#endif\n#include <opaque_fragment>'); } }; m.customProgramCacheKey = () => 'jt' + (kunci || ''); return m;
}
const posisi = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;varying vec3 vNd;').replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 nq=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;nq=mat3(instanceMatrix)*nq;\n#endif\nvD=(modelMatrix*q).xyz;vNd=mat3(modelMatrix)*nq;}'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vD;varying vec3 vNd;' + DERAU); };

// permukaan tanah: variasi warna, noda, dan genangan yang memantulkan kota
export function bahanTanah(o) {
  const m = new THREE.MeshStandardMaterial({ map: o.map, normalMap: o.nor || null, color: o.warna ?? 0xffffff, roughness: o.kasar ?? .92, metalness: 0 }); if (o.nor) m.normalScale.set(o.dalam ?? 1, o.dalam ?? 1); if (o.geser) { m.polygonOffset = true; m.polygonOffsetFactor = -o.geser; m.polygonOffsetUnits = -o.geser * 2; }
  return tempel(m, s => {
    posisi(s); Object.assign(s.uniforms, { uBasah: U.basah, uHujan: U.hujan, uPantul: U.pantul, uPantulM: U.pantulM, uAda: U.adaPantul, uJam: U.jam, map2: { value: o.map2 || null } });
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uBasah,uHujan,uAda,uJam;uniform sampler2D uPantul,map2;uniform mat4 uPantulM;float gGen,gLem;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      {float a=fb(vD.xz*.045),b=fb(vD.xz*.31+9.),c=dr(vD.xz*1.7);
      ${o.map2 ? 'vec3 t2=texture2D(map2,vMapUv.yx*.83+.37).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*t2,smoothstep(.47,.58,fb(vD.xz*.07+31.)));' : ''}
      diffuseColor.rgb*=mix(${(o.v0 ?? .68).toFixed(2)},${(o.v1 ?? 1.25).toFixed(2)},a*.6+b*.4);
      ${o.kode === 'aspal' ? `diffuseColor.rgb*=1.-.4*smoothstep(.56,.7,fb(vD.xz*.16+70.));
      {vec2 ci=floor(vD.xz/11.),cf=vD.xz-ci*11.-5.5;float h1=hs(ci+3.1),h2=hs(ci+17.7),h3=hs(ci+41.3);float an=h2*3.14;vec2 q=mat2(cos(an),-sin(an),sin(an),cos(an))*(cf-(vec2(h3,h1)-.5)*4.);
      if(h1<.34){vec2 s=vec2(.7+h2*1.1,.55+h3*.9);float e=max(abs(q.x)-s.x,abs(q.y)-s.y)+(dr(vD.xz*6.)-.5)*.07;float dl=1.-smoothstep(-.02,.03,e),tp=1.-smoothstep(.0,.05,abs(e+.02));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(h3>.5?.58:1.28),dl*.85);diffuseColor.rgb*=1.-.45*tp;}
      else if(h1<.62){float e=length(q*vec2(1.,1.5))-(.22+h3*.5)+(fb(vD.xz*3.)-.5)*.75;diffuseColor.rgb*=1.-.55*(1.-smoothstep(-.12,.2,e));}}` : ''}
      ${o.kode === 'trotoar' ? 'float ks=fb(vD.xz*.6+11.),tt=smoothstep(.57,.72,fb(vD.xz*1.9+3.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33))),.34+.3*ks);diffuseColor.rgb*=1.-.36*tt;' : ''}
      ${o.kode === 'tanah' ? 'float rp=smoothstep(.4,.62,fb(vD.xz*.05+5.)+c*.07);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.86,.36),rp*.85);' : ''}
      float g=fb(vD.xz*.16+17.)*.7+fb(vD.xz*.47+2.)*.3;float bt=${(o.genang ?? .66).toFixed(3)}-uBasah*.13-uHujan*.09;gGen=smoothstep(bt,bt+.016,g)*step(.8,normalize(vNd).y);gLem=smoothstep(bt-.075,bt+.01,g);gLem=max(gLem,uHujan*.8);
      diffuseColor.rgb*=mix(1.,.5,gLem);diffuseColor.rgb*=mix(1.,.55,gGen);}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.42,gLem*.75);roughnessFactor=mix(roughnessFactor,.05,gGen);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec2 r=vec2(dr(vD.xz*5.+uJam*1.6)-.5,dr(vD.xz*5.-uJam*1.4+40.)-.5)*(.012+uHujan*.1);vec3 rp=normalize((viewMatrix*vec4(r.x,1.,r.y,0.)).xyz);normal=normalize(mix(normal,rp,gGen));}`)
      .replace('#include <opaque_fragment>', `if(uAda>.5&&(gGen>.01||gLem>.3)){vec3 V2=normalize(cameraPosition-vD);float F=.05+.95*pow(1.-max(V2.y,0.),4.2);vec2 rr=vec2(dr(vD.xz*3.5+uJam*1.3)-.5,dr(vD.xz*3.5-uJam+30.)-.5)*(.05+uHujan*.35);vec4 pq=uPantulM*vec4(vD.x+rr.x,vD.y,vD.z+rr.y,1.);vec3 pc=texture2DProj(uPantul,pq).rgb;pc=mix(vec3(dot(pc,vec3(.3,.59,.11))),pc,.72);float k=clamp(F*1.1+.1,0.,.86);outgoingLight=mix(outgoingLight,pc*.92+outgoingLight*.12,k*gGen);outgoingLight+=pc*F*.22*gLem*(1.-gGen)*(.35+uHujan);}
      #include <opaque_fragment>`);
  }, 'tanah' + (o.kode || '') + (o.map2 ? 2 : 1) + (o.genang ?? 0) + (o.v0 ?? 0) + (o.v1 ?? 0));
}
// benda berwarna: tiap titik membawa kasar, logam, dan nyala
const PUTAR0 = { value: 0 };
export function bahanPolos(o = {}, o2 = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, metalness: 0, ...o });
  return tempel(m, s => { posisi(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bh;varying vec3 vBh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBh=bh;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBh;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=vBh.x;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=vBh.y;').replace('#include <color_fragment>', '#include <color_fragment>\nif(vBh.x>.6)diffuseColor.rgb*=.8+.32*fb(vD.xz*1.3+vD.y*1.1);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=' + (o2.peta ? 'diffuseColor.rgb' : 'vColor.rgb') + '*(vBh.z>10.5?.1+uMalam*2.6:vBh.z>9.5?.22+uMalam*.75+vRem*1.9:vBh.z>8.5?uMalam*.44:max(vBh.z,0.));').replace('#include <common>', '#include <common>\nuniform float uMalam;varying float vRem;' + (o2.ragam ? 'varying vec3 vCat;' : '')); if (o2.ragam) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', o2.peta ? '#include <color_fragment>\nif(vBh.z<-.5){vec3 kc=vCat;' + (o2.corak ? 'vec3 nb=abs(normalize(vNb));vec4 ck=nb.y>.72?texture2D(uCorak,vec2(vPb.x/uBad.x*.5+.5,(vPb.z/uBad.z*.5+.5)*.5+.5)):texture2D(uCorak,vec2((vPb.x>0.?-1.:1.)*vPb.z/uBad.z*.5+.5,clamp(vPb.y/uBad.y,0.,1.)*.5));if(nb.z>.8&&nb.y<.72)ck=vec4(.012,.05,.27,step(vPb.y,uBad.y*.42)*step(uBad.y*.3,vPb.y));kc=mix(kc,ck.rgb,ck.a);' : '') + 'diffuseColor.rgb*=mix(vec3(1.),kc,clamp(sampledDiffuseColor.a*2.-1.,0.,1.));}diffuseColor.a=1.;' : '#include <color_fragment>\nif(vBh.z<-.5)diffuseColor.rgb*=vCat;'); if (o2.corak) { s.uniforms.uCorak = { value: o2.corak }; s.uniforms.uBad = { value: o2.badan }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPb;varying vec3 vNb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPb=position;vNb=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCorak;uniform vec3 uBad;varying vec3 vPb;varying vec3 vNb;'); } s.uniforms.uMalam = U.malam; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vRem;' + (o2.ragam ? 'attribute vec4 cat;attribute vec3 roda;uniform float uPutar;varying vec3 vCat;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o2.ragam ? 'float rk=floor(cat.a*.5);vCat=cat.rgb;vRem=cat.a-2.*rk;if(roda.x>.5){float ra=rk*.02454369+uPutar,rc=cos(ra),rs=sin(ra);vec2 rd=transformed.yz-roda.yz;transformed.yz=roda.yz+vec2(rc*rd.x-rs*rd.y,rs*rd.x+rc*rd.y);}' : 'vRem=0.;')); /* roda berputar: titik roda diputar mengelilingi porosnya. Sudutnya dari bilangan bulat di saluran keempat warna cat (kendaraan lalu lintas) ditambah sudut milik bahannya sendiri (motor pemain, ambulans) */ if (o2.ragam) { s.uniforms.uPutar = m.userData.putar || PUTAR0; s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif(roda.x>.5){float na=floor(cat.a*.5)*.02454369+uPutar,nc=cos(na),ns=sin(na);objectNormal.yz=vec2(nc*objectNormal.y-ns*objectNormal.z,ns*objectNormal.y+nc*objectNormal.z);}'); } }, 'polos' + (o2.ragam ? 'R' : '') + (o2.peta ? 'P' : '') + (o2.corak ? 'C' : ''));
}
export function bahanDinding(o) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: o.map, normalMap: o.nor, roughnessMap: o.orm, metalnessMap: o.orm, roughness: 1, metalness: 1, emissiveMap: o.nyala, emissive: 0xffffff, emissiveIntensity: 0 }); m.normalScale.set(1.1, 1.1);
  return tempel(m, s => { posisi(s); s.uniforms.plester = { value: o.plester }; s.uniforms.uHujan = U.hujan; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D plester;uniform float uHujan;').replace('#include <color_fragment>', `#include <color_fragment>
    {vec3 an=abs(normalize(vNd));vec2 w=vec2(an.x>an.z?vD.z:vD.x,vD.y);float n=fb(w*vec2(.5,.35)),l=dr(w*vec2(5.2,.22))*.5+dr(w*vec2(14.,.4))*.5;float d=smoothstep(.52,.82,l*(.62+.5*n));diffuseColor.rgb*=mix(1.,.8,d*.7);diffuseColor.rgb*=.84+.26*n;diffuseColor.rgb*=mix(.62,1.,smoothstep(-.1,1.1,vD.y+n*.6-.2));diffuseColor.rgb*=1.-.18*uHujan;}`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    {vec3 an=abs(normalize(vNd));vec2 w=vec2(an.x>an.z?vD.z:vD.x,vD.y)*.55;vec3 pn=texture2D(plester,w).xyz*2.-1.;float jd=clamp(1.-length(vViewPosition)/38.,0.,1.);normal=normalize(normal+(viewMatrix*vec4(an.x>an.z?0.:pn.x,pn.y,an.x>an.z?pn.x:0.,0.)).xyz*.55*jd*step(.5,roughnessFactor));}`); }, 'dinding');
}
export function bahanDaun(map) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: .42, side: THREE.DoubleSide, roughness: .72, metalness: 0, vertexColors: true });
  return tempel(m, s => { posisi(s); s.uniforms.uJam = U.jam; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uJam;').replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
    {float ph=instanceMatrix[3].x*.37+instanceMatrix[3].z*.21;float a=sin(uJam*1.3+ph+position.y*.4)*.045+sin(uJam*3.7+position.x*2.1+position.z*1.7+ph)*.022;transformed.x+=a*position.y*.35;transformed.z+=a*position.y*.22;}
    #endif`);
    // sisi daun selalu memakai arah tajuk, lalu tembus cahaya dari belakang
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;').replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
    {float dk=length(vViewPosition);if(dk<8.5&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(5.,8.5,dk))discard;}`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS>0
    {vec3 L=directionalLights[0].direction;float t=pow(max(dot(normalize(-vViewPosition),L),0.),3.)*.9+.22*max(0.,1.-dot(normal,L));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.15,1.2,.55)*directionalLights[0].color*t*.16;}
    #endif`); }, 'daun');
}
const CAHAYA_ORANG = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    {float tp=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);reflectedLight.indirectDiffuse*=1.5+tp*.9;
    #if NUM_DIR_LIGHTS>0
    vec3 L=directionalLights[0].direction;reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*(.022+.05*tp)*(.6+.4*dot(normal,L));
    #endif
    }`); };
export const bahanKulit = (map, nor) => { const m = new THREE.MeshStandardMaterial({ map, normalMap: nor || null, alphaTest: .4, side: THREE.DoubleSide, roughness: .78, metalness: 0 }); if (nor) m.normalScale.set(1.25, 1.25); return tempel(m, CAHAYA_ORANG, 'kulit'); };
// kulit dengan warna baju yang bisa diganti: jk = bagian baju, uTn = warna dan kekuatannya
// motif kain: 1 parang, 2 kawung, 3 mega mendung, 4 truntum, 5 flanel, 6 lurik, 7 bunga daster, 8 sarung kotak
let kainT = null; export function gambarKain() {
  if (kainT) return kainT; const S = 128, D = new Uint8Array(S * S * 4 * 8), k = document.createElement('canvas'); k.width = k.height = S; const g = k.getContext('2d', { willReadFrequently: true }), W = (x, y, f) => { for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) { g.save(); g.translate(x + a, y + b); f(); g.restore(); } }, E = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
  const M = [
    () => { g.lineWidth = 5; for (let d = -2; d < 5; d++) { g.fillStyle = g.strokeStyle = 'rgb(255,0,0)'; for (let q = -1; q < 9; q++) { const x = q * 16 + d * 64, y = S - q * 16; g.save(); g.translate(x, y); g.rotate(-.785); g.beginPath(); g.moveTo(-9, -13); g.quadraticCurveTo(9, -12, 5, 0); g.quadraticCurveTo(2, 9, 9, 14); g.quadraticCurveTo(-8, 12, -5, 0); g.quadraticCurveTo(-3, -7, -9, -13); g.fill(); g.restore(); } g.strokeStyle = 'rgb(180,255,0)'; g.beginPath(); g.moveTo(d * 64 - 40 - 16, S + 40); g.lineTo(d * 64 + S + 40 - 16, -40); g.stroke(); } },
    () => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (const [ox, oy] of [[0, 0], [32, 32]]) W(i * 64 + ox, j * 64 + oy, () => { for (let q = 0; q < 4; q++) { const a = q * 1.5708 + .785; g.fillStyle = 'rgb(255,0,0)'; E(Math.cos(a) * 15, Math.sin(a) * 15, 13, 7.5, a); g.fillStyle = 'rgb(0,255,0)'; E(Math.cos(a) * 15, Math.sin(a) * 15, 7, 1.6, a); } g.fillStyle = 'rgb(255,120,0)'; E(0, 0, 2.6, 2.6); }); },
    () => { for (const [x, y, r] of [[34, 40, 30], [98, 100, 32], [100, 28, 18], [28, 104, 17]]) W(x, y, () => { for (let q = 0; q < 4; q++) { const e = 1 - q * .25; g.fillStyle = q % 2 ? 'rgb(0,200,0)' : 'rgb(255,0,0)'; for (const [a, b, c] of [[-r * .7, r * .1, r * .55], [0, -r * .25, r * .7], [r * .72, r * .12, r * .5]]) E(a * e, b * e, c * e, c * e * .72); } }); },
    () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) W(i * 32 + (j % 2) * 16, j * 32 + 16, () => { g.fillStyle = 'rgb(255,0,0)'; const b = (i + j) % 2; for (let q = 0; q < 8; q++) { const a = q * .7854; E(Math.cos(a) * 6, Math.sin(a) * 6, b ? 5 : 3, 1.7, a); } g.fillStyle = 'rgb(0,255,0)'; E(0, 0, 2.6, 2.6); }); },
    () => { for (const [x, w, a] of [[8, 34, .5], [60, 8, .9], [84, 22, .4], [116, 4, 1]]) { g.fillStyle = `rgba(255,${x === 60 ? 255 : 0},0,${a})`; g.fillRect(x, 0, w, S); g.fillRect(0, x, S, w); } },
    () => { for (let x = 0; x < S; x += 8) { const v = [255, 90, 0, 190, 40, 255, 0, 120][(x / 8 * 3) % 8 | 0]; g.fillStyle = `rgb(${v},${x % 32 ? 0 : 200},0)`; g.fillRect(x, 0, x % 24 ? 3 : 5, S); } },
    () => { for (const [x, y, r, c] of [[26, 30, 15, 0], [88, 20, 11, 1], [60, 72, 17, 0], [110, 84, 12, 1], [20, 100, 12, 1], [84, 116, 13, 0]]) W(x, y, () => { g.fillStyle = 'rgb(0,150,0)'; E(r * 1.1, r * .8, r * .55, r * .22, .7); E(-r, r * .9, r * .5, r * .2, 2.3); g.fillStyle = c ? 'rgb(255,130,0)' : 'rgb(255,0,0)'; for (let q = 0; q < 5; q++) { const a = q * 1.2566 + x; E(Math.cos(a) * r * .55, Math.sin(a) * r * .55, r * .5, r * .36, a); } g.fillStyle = 'rgb(0,255,0)'; E(0, 0, r * .26, r * .26); }); },
    () => { for (const [x, w, a, c] of [[0, 40, .42, 0], [48, 5, 1, 1], [58, 5, 1, 1], [72, 26, .32, 0], [104, 3, 1, 0], [112, 3, 1, 0], [120, 3, 1, 0]]) { g.fillStyle = `rgba(255,${c ? 255 : 0},0,${a})`; g.fillRect(x, 0, w, S); g.fillRect(0, x, S, w); } }];
  M.forEach((f, i) => { g.fillStyle = '#000'; g.fillRect(0, 0, S, S); f(); D.set(g.getImageData(0, 0, S, S).data, i * S * S * 4); }); const t = kainT = new THREE.DataArrayTexture(D, S, S, 8); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// TN warna atas dan kekuatannya, KS warna jilbab (kode 9), BW warna bawah dan kode motif (atas + 16 x bawah), tinggi 0 sampai 1 dari tumit
const BAJU = `float lm=dot(diffuseColor.rgb,vec3(.3,.59,.11));float mu=mod(mod(BW.a+.5,256.),16.);mu=floor(mu);float ml=floor(mod(BW.a+.5,256.)/16.);float bwh=SK;float kt=SK>.5?1.:smoothstep(.045,.06,TB.x);float pj=mod(floor(BW.a/256.),2.);if(ml>.5&&SK<.5&&BW.a<511.5&&TB.x<.315&&TB.x>.066)discard;
float sat=(max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))/(max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))+.01);
vec3 wk=mix(TN.rgb,BW.rgb,bwh);float mt=mix(mu,ml-1.,bwh);if(mt>.5){vec4 kn=texture(uKain,vec3(vMapUv*(mt>7.5?11.:mt>4.5&&mt<6.5?13.:20.),mt-1.));float lw=dot(wk,vec3(.3,.59,.11));vec3 k1=lw<.16?vec3(.72,.56,.33):wk*.22,k2=lw<.16?vec3(.36,.12,.03):vec3(.8,.62,.3);if(mt>4.5&&mt<6.5||mt>7.5){k1=lw<.2?wk*3.2+.05:wk*.3;k2=vec3(.75,.7,.6);}wk=mix(wk,k1,kn.r*.9);wk=mix(wk,k2,kn.g*.8);}
float ku=ml>.5?kt*(vMapUv.x<.5?1.:0.)*(1.-smoothstep(.3,.45,sat))*step(.02,lm)*max(TN.a,.96):TN.a*max(vJk,TB.y*pj);diffuseColor.rgb=mix(diffuseColor.rgb,wk*(.3+1.5*lm),ku);
if(KS.a>8.5&&vMapUv.x>.5&&sat<.2&&lm>.18&&distance(vMapUv,vec2(.633,HB))>.05)diffuseColor.rgb=KS.rgb*(.25+1.05*lm);
if(SK<.5&&KS.a>.5&&KS.a<1.5){if(vMapUv.y>.5)discard;if(vMapUv.x>.5&&lm<.035&&vMapUv.y<.36&&(vMapUv.x<.67||vMapUv.x>.83||vMapUv.y<.13))diffuseColor.rgb=KS.rgb*.55;}`;
export function bahanKulitWarna(map, nor, d) {
  const m = new THREE.MeshStandardMaterial({ map, normalMap: nor || null, alphaTest: .4, side: THREE.DoubleSide, roughness: .78, metalness: 0 }); if (nor) m.normalScale.set(1.25, 1.25); d = d || {}; const V = a => ({ value: new THREE.Vector4(...a) }); m.tn = V(d.tn || [1, 1, 1, 0]); m.ks = V(d.ks || [0, 0, 0, 0]); m.bw = V(d.bw || [1, 1, 1, 0]); m.sk = { value: d.rok ? 1 : 0 };
  return tempel(m, s => { s.uniforms.uTn = m.tn; s.uniforms.uKs = m.ks; s.uniforms.uBw = m.bw; s.uniforms.uSk = m.sk; s.uniforms.uKain = { value: gambarKain() }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float jk;attribute vec2 tb;varying float vJk;varying vec2 vTb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvJk=jk;vTb=tb;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DArray uKain;uniform vec4 uTn,uKs,uBw;uniform float uSk;varying float vJk;varying vec2 vTb;').replace('#include <map_fragment>', '#include <map_fragment>\n{' + BAJU.replaceAll('TN', 'uTn').replaceAll('KS', 'uKs').replaceAll('BW', 'uBw').replaceAll('TB', 'vTb').replaceAll('SK', 'uSk').replaceAll('HB', '.233') + '}'); CAHAYA_ORANG(s); }, 'kulitwarna');
}
// kerumunan: gerak orang disimpan di gambar, jadi ratusan orang tetap ringan
export function bahanRamai(map, gerak, lebar) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: .4, side: THREE.DoubleSide, roughness: .8, metalness: 0 });
  return tempel(m, s => {
    s.uniforms.uKain = { value: gambarKain() }; s.uniforms.tG = { value: gerak }; s.uniforms.lG = { value: lebar };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform highp sampler2D tG;uniform float lG;attribute vec2 jk;attribute vec2 tb;attribute vec3 fr;attribute vec4 tn;attribute vec4 ks;attribute vec4 bw;attribute vec4 br;varying vec4 vTn;varying vec4 vKs;varying vec4 vBw;varying vec4 vJk;
      vec3 amb(float f,float n){return texelFetch(tG,ivec2(gl_VertexID,int(f)*2+int(n)),0).xyz;}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(mix(amb(fr.x,1.),amb(fr.y,1.),fr.z));').replace('#include <begin_vertex>', 'vec3 transformed=mix(amb(fr.x,0.),amb(fr.y,0.),fr.z);if(jk.y>.5&&jk.y<4.5&&abs(ks.a-jk.y)>.1)transformed=vec3(0.,1.2,0.);vTn=tn;vKs=ks;vBw=bw;vJk=vec4(jk,tb);if(jk.y<-.5){if(abs(br.a+jk.y)>.1)transformed=vec3(0.,1.2,0.);vKs=vec4(br.rgb,1.);vJk.y=1.;}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DArray uKain;varying vec4 vTn;varying vec4 vKs;varying vec4 vBw;varying vec4 vJk;').replace('#include <map_fragment>', '#include <map_fragment>\nif(vJk.y>.5&&vJk.y<4.5)diffuseColor=vec4(vKs.rgb,1.);else{float sKr=vJk.y>4.5?1.:0.;if(sKr>.5)diffuseColor=vec4(vec3(.4),1.);' + BAJU.replaceAll('TN', 'vTn').replaceAll('vJk', 'vJk.x').replaceAll('KS', 'vKs').replaceAll('BW', 'vBw').replaceAll('TB', 'vJk.zw').replaceAll('SK', 'sKr').replaceAll('HB', '.233') + '}');
  }, 'ramai');
}
// Permukaan air: riak kecil yang terus bergerak, warna berubah menurut sudut pandang (kehijauan keruh di dekat kaki, memantulkan langit di kejauhan), kilau matahari, dan garis pantulan lampu jalan pada malam hari. Di tingkat Tinggi air ikut memantulkan kota lewat gambar cermin yang sama dengan genangan.
export function bahanAir() {
  const m = new THREE.MeshStandardMaterial({ color: 0x40564a, roughness: .14, metalness: 0 });
  return tempel(m, s => {
    Object.assign(s.uniforms, { uPantul: U.pantul, uPantulM: U.pantulM, uAda: U.adaPantul, uJam: U.jam, uHujan: U.hujan, uMalam: U.malam });
    /* derau dipasang sesudah ini supaya letaknya di atas fungsi ombak */ s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uAda,uJam,uHujan,uMalam;uniform sampler2D uPantul;uniform mat4 uPantulM;vec2 gRiak;float gOmbak(vec2 q){float t=uJam;return fb(q*.5+vec2(t*.2,t*.12))*.6+fb(q*1.6-vec2(t*.3,-t*.24))*.3+dr(q*5.+vec2(t*.8,t*.6))*.1;}')
      .replace('#include <map_fragment>', `#include <map_fragment>
      {vec2 p=vD.xz;float e=.07,h0=gOmbak(p);gRiak=vec2(h0-gOmbak(p+vec2(e,0.)),h0-gOmbak(p+vec2(0.,e)))/e*(.2+uHujan*.3);diffuseColor.rgb*=mix(.78,1.16,fb(p*.07+3.));}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(gRiak.x,1.,gRiak.y,0.)).xyz);')
      .replace('#include <opaque_fragment>', `{vec3 V2=normalize(cameraPosition-vD),Nw=normalize(vec3(gRiak.x,1.,gRiak.y));float F=.03+.97*pow(1.-max(dot(V2,Nw),0.),5.);
      vec3 pc=vec3(.5,.62,.74)*(1.-uMalam*.93);
      #ifdef USE_FOG
      pc=mix(pc,fogColor,.6);
      #endif
      if(uAda>.5){vec4 pq=uPantulM*vec4(vD.x+gRiak.x*1.8,vD.y,vD.z+gRiak.y*1.8,1.);pc=mix(pc,texture2DProj(uPantul,pq).rgb,.85);}
      outgoingLight=mix(outgoingLight,pc,clamp(F,0.,.92));
      #ifdef USE_FOG
      {vec3 Hm=normalize(uMatahari+V2);outgoingLight+=uWarnaM*pow(max(dot(Nw,Hm),0.),260.)*1.4*(1.-uMalam);}
      for(int i=0;i<10;i++){if(i>=uLn)break;vec3 l=uLp[i].xyz-vD;float d=length(l);vec3 Lh=normalize(l/d+V2);outgoingLight+=uLw[i]*pow(max(dot(Nw,Lh),0.),55.)*3.*clamp(1.-d/(uLp[i].w*4.),0.,1.);}
      #endif
      }
      #include <opaque_fragment>`); posisi(s);
  }, 'air');
}
export const biasa = o => tempel(new THREE.MeshStandardMaterial({ roughness: .85, metalness: 0, ...o }), null, 'biasa');

// ---------- pantulan genangan + pengolahan gambar ----------
const VS = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export class Pasca {
  constructor(ren) {
    this.ren = ren; this.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.q = new THREE.Mesh(g); this.q.frustumCulled = false; this.sc.add(this.q);
    const T = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o }); this.utama = T({ depthBuffer: true, samples: 4 }); this.utama.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.pantul = T({ depthBuffer: true }); this.a1 = T(); this.a2 = T(); this.b1 = T(); this.b2 = T(); this.ao = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.ao2 = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    const M = (f, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 u;' + f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false }), v = x => ({ value: x });
    this.mTerang = M('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*p;c+=min(texture2D(t,u+o).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.9,2.2,l),1.);}', { t: v(null), p: v(new THREE.Vector2()) });
    this.mKabur = M('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316;c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: v(null), p: v(new THREE.Vector2()) });
    this.mAO = M(`uniform highp sampler2D d;uniform mat4 P,I;uniform vec2 uk;vec3 V(vec2 q){vec4 c=I*vec4(q*2.-1.,texture2D(d,q).x*2.-1.,1.);return c.xyz/c.w;}
      void main(){float z=texture2D(d,u).x;if(z>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=V(u);if(p.z<-85.){gl_FragColor=vec4(1.);return;}vec2 e=1./uk;vec3 r1=V(u+vec2(e.x,0.))-p,r2=p-V(u-vec2(e.x,0.)),s1=V(u+vec2(0.,e.y))-p,s2=p-V(u-vec2(0.,e.y));vec3 n=normalize(cross(abs(r1.z)<abs(r2.z)?r1:r2,abs(s1.z)<abs(s2.z)?s1:s2));
      float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,o=0.;float R=mix(.75,1.9,clamp(-p.z/40.,0.,1.)),rs=R*P[1][1]*.5/-p.z;rs=min(rs,.16);for(int i=0;i<9;i++){float f=(float(i)+.6)/9.,t=a+float(i)*2.4;vec2 k=vec2(cos(t)*uk.y/uk.x,sin(t))*rs*sqrt(f);vec3 h=V(u+k)-p;float l=length(h);o+=max(0.,dot(n,h/(l+.0001))-.12)*smoothstep(R*1.7,R*.3,l);}
      o=1.-o/9.*2.1;gl_FragColor=vec4(vec3(mix(clamp(o,0.,1.),1.,smoothstep(50.,85.,-p.z))),1.);}`, { d: v(null), P: v(new THREE.Matrix4()), I: v(new THREE.Matrix4()), uk: v(new THREE.Vector2()) });
    this.mAOk = M('uniform sampler2D t;uniform vec2 p;void main(){float s=0.;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++)s+=texture2D(t,u+(vec2(i,j)-.5)*p).r;gl_FragColor=vec4(vec3(s/16.),1.);}', { t: v(null), p: v(new THREE.Vector2()) });
    this.mAkhir = M(`uniform sampler2D t,b,c,ao;uniform float eks,malam,adaAO,as,tajam,laju;uniform vec2 p;vec3 S(vec2 q){return min(texture2D(t,q).rgb,vec3(14.));}
      vec3 besar(vec2 q){vec2 s=q/p,f1=floor(s-.5)+.5,f=s-f1,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,a=(f1-1.)*p,z=(f1+2.)*p,g=(f1+w2/w12)*p;vec3 o=S(vec2(g.x,a.y))*w12.x*w0.y+S(vec2(a.x,g.y))*w0.x*w12.y+S(g)*w12.x*w12.y+S(vec2(z.x,g.y))*w3.x*w12.y+S(vec2(g.x,z.y))*w12.x*w3.y;return o/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y);}
      vec3 R(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b2=v*(.983729*v+.4329510)+.238081;return a/b2;}
      void main(){vec3 x=tajam>.5?besar(u):S(u),k1=S(u+vec2(p.x,0.)),k2=S(u-vec2(p.x,0.)),k3=S(u+vec2(0.,p.y)),k4=S(u-vec2(0.,p.y)),mn=min(min(k1,k2),min(min(k3,k4),x)),mx=max(max(k1,k2),max(max(k3,k4),x));/* tajamkan menurut kontras setempat, tepi yang sudah tegas tidak dibuat bergaris putih */vec3 am=sqrt(clamp(min(mn,1.6-min(mx,vec3(1.6)))/max(mx,vec3(.001)),0.,1.));float kw=-dot(am,vec3(.333))*(tajam>.5?.17:.12);x=clamp((x+(k1+k2+k3+k4)*kw)/(1.+4.*kw),mn*.82,mx*1.18);/* kabur gerak saat melaju: makin ke tepi layar makin panjang, tengah tetap tajam */if(laju>.01){vec2 dv=u-vec2(.5,.44);float kk=laju*dot(dv,dv)*.032,jt=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 ak=x;for(int i=1;i<=5;i++)ak+=S(u-dv*kk*(float(i)-jt*.6));x=ak/6.;}if(adaAO>.5)x*=mix(vec3(.05,.055,.07),vec3(1.),texture2D(ao,u).r)*1.+0.;
      x+=texture2D(b,u).rgb*(.1+malam*.14)+texture2D(c,u).rgb*(.12+malam*.2);x*=eks;const mat3 mi=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),mo=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=clamp(mo*R(mi*x),0.,1.);
      x=pow(x,vec3(1./2.2));float l=dot(x,vec3(.299,.587,.114));x=mix(vec3(l),x,1.1);x=mix(x,x*x*(3.-2.*x),.3);x+=vec3(-.008,.002,.014)*(1.-l)*(1.-l);x*=vec3(1.012,1.,.985);vec2 q=(u-.5)*vec2(min(as,1.25),min(1./as,1.25));x*=1.-dot(q,q)*.34;x+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;gl_FragColor=vec4(x,1.);}`, { t: v(null), b: v(null), c: v(null), ao: v(null), eks: v(1), malam: v(0), adaAO: v(1), tajam: v(0), laju: v(0), as: v(1), p: v(new THREE.Vector2()) });
    this.kp = new THREE.PerspectiveCamera(); this.kp.layers.set(0); U.pantul.value = this.pantul.texture; this.n = 0;
  }
  ukur(w, h) { w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); this.w = w; this.h = h; this.utama.setSize(w, h); const s = (t, k) => t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); s(this.pantul, 2.4); s(this.a1, 4); s(this.a2, 4); s(this.b1, 10); s(this.b2, 10); s(this.ao, 2); s(this.ao2, 2); }
  lewat(m, ke) { this.q.material = m; this.ren.setRenderTarget(ke); this.ren.render(this.sc, this.kam); }
  cermin(scene, kam, y) { // gambar kota terbalik untuk genangan
    const k = this.kp, p = kam.position, d = new THREE.Vector3(); kam.getWorldDirection(d); if (p.y < y + .05) return; k.position.set(p.x, 2 * y - p.y, p.z); k.up.set(0, -1, 0); k.lookAt(p.x + d.x, 2 * y - p.y - d.y, p.z + d.z); k.projectionMatrix.copy(kam.projectionMatrix); k.projectionMatrixInverse.copy(kam.projectionMatrixInverse); k.near = kam.near; k.far = kam.far; k.updateMatrixWorld(true);
    // potong yang di bawah permukaan jalan
    const bd = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y).applyMatrix4(k.matrixWorldInverse), c = new THREE.Vector4(bd.normal.x, bd.normal.y, bd.normal.z, bd.constant), e = k.projectionMatrix.elements, q = new THREE.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c.multiplyScalar(2 / c.dot(q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w;
    U.pantulM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(k.projectionMatrix).multiply(k.matrixWorldInverse);
    const r = this.ren, sm = r.shadowMap.autoUpdate, sn = r.shadowMap.needsUpdate; r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false; U.adaPantul.value = 0; r.setRenderTarget(this.pantul); r.clear(); r.render(scene, k); r.shadowMap.autoUpdate = sm; r.shadowMap.needsUpdate = sn;
  }
  gambar(scene, kam, o) {
    const r = this.ren, t = RUPA.tingkat; if (t < 2) { r.shadowMap.autoUpdate = true; U.adaPantul.value = 0; r.setRenderTarget(null); r.render(scene, kam); return; }
    this.n++; if (o.hemat) { r.shadowMap.autoUpdate = false; if (this.n % 2) r.shadowMap.needsUpdate = true; } else r.shadowMap.autoUpdate = true; if (t >= 3 && o.pantul) { if (!o.hemat || this.n % 2 === 0 || this.n < 3) this.cermin(scene, kam, .09); U.adaPantul.value = 1; } else U.adaPantul.value = 0;
    r.setRenderTarget(this.utama); r.clear(); r.render(scene, kam); this.info = { calls: r.info.render.calls, tri: r.info.render.triangles }; const ae = r.autoClear; r.autoClear = false; const V = (m, a, b) => m.uniforms.p.value.set(a, b);
    if (t >= 3) { const m = this.mAO.uniforms; m.d.value = this.utama.depthTexture; m.P.value.copy(kam.projectionMatrix); m.I.value.copy(kam.projectionMatrixInverse); m.uk.value.set(this.ao.width, this.ao.height); this.lewat(this.mAO, this.ao); this.mAOk.uniforms.t.value = this.ao.texture; V(this.mAOk, 1 / this.ao.width, 1 / this.ao.height); this.lewat(this.mAOk, this.ao2); }
    this.mTerang.uniforms.t.value = this.utama.texture; V(this.mTerang, 1 / this.w, 1 / this.h); this.lewat(this.mTerang, this.a1); const kb = (a, b, s) => { this.mKabur.uniforms.t.value = a.texture; V(this.mKabur, s / a.width, 0); this.lewat(this.mKabur, b); this.mKabur.uniforms.t.value = b.texture; V(this.mKabur, 0, s / b.height); this.lewat(this.mKabur, a); }; kb(this.a1, this.a2, 1); this.mKabur.uniforms.t.value = this.a1.texture; V(this.mKabur, 0, 0); this.lewat(this.mKabur, this.b1); kb(this.b1, this.b2, 1); kb(this.b1, this.b2, 2);
    const u = this.mAkhir.uniforms; u.t.value = this.utama.texture; u.b.value = this.a1.texture; u.c.value = this.b1.texture; u.ao.value = this.ao2.texture; u.adaAO.value = t >= 3 ? 1 : 0; u.eks.value = o.eks; u.malam.value = o.malam; u.as.value = this.w / this.h; u.tajam.value = this.besar ? 1 : 0; u.laju.value = o.laju || 0; u.p.value.set(1 / this.w, 1 / this.h); this.lewat(this.mAkhir, null); r.autoClear = ae;
  }
}
// cahaya sekitar dari langit
export class Sekitar { constructor(ren, bahanLangit) { this.pm = new THREE.PMREMGenerator(ren); this.sc = new THREE.Scene(); this.sc.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), bahanLangit)); this.tnh = new THREE.Mesh(new THREE.CylinderGeometry(49, 49, 9, 24, 1, true).translate(0, 0, 0), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false })); this.dsr = new THREE.Mesh(new THREE.CircleGeometry(49, 24).rotateX(-Math.PI / 2).translate(0, -4, 0), new THREE.MeshBasicMaterial({ fog: false, toneMapped: false })); this.sc.add(this.tnh, this.dsr); this.rt = null; }
  perbarui(scene, cGedung, cTanah) { this.tnh.material.color.copy(cGedung); this.dsr.material.color.copy(cTanah); const b = this.pm.fromScene(this.sc, .02, .1, 100); if (this.rt) this.rt.dispose(); this.rt = b; scene.environment = b.texture; } }
