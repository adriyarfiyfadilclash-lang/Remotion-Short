// Bahan PBR yang dilukis lewat kode (tanpa foto): kayu, tanah, batu, seng, ijuk, daun. Corak dihitung dari letak benda, jadi tidak berulang.
import * as THREE from "three";
import { kanvas } from "../kampung/bahan";

export const DERAU = `
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float f3(vec3 p){ return n3(p)*.5+n3(p*2.03+7.)*.27+n3(p*4.1+3.)*.15+n3(p*8.3)*.08; }`;
/** Isi: `t` = tinggi (0-1) untuk tonjolan, `c` = pengali warna, `ks` = kekasaran. q = letak lokal, w = letak dunia, s = angka acak benda. */
const CORAK = {
  kayu: `vec3 g=q*vec3(1.1,17.,17.)+s*37.; float se=f3(g+vec3(0.,n3(q*vec3(1.6,3.,3.)+s*9.)*5.,0.)); float gl=n3(g*vec3(1.7,2.6,2.6)); t=se*.7+gl*.3; float lapuk=smoothstep(.45,.75,f3(w*1.3+s*5.));
    c=mix(vec3(.60,.50,.46),vec3(1.22,1.16,1.06),smoothstep(.25,.72,t))*(.80+.42*s); c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.05,1.1,1.02),lapuk*.45); c=mix(c,c*vec3(.55,.70,.52),smoothstep(.28,-.08,w.y)*.8); ks=.86;`,
  tanah: `float a=f3(w*.9),b=f3(w*4.3+4.),k=n3(w*22.); t=a*.35+b*.45+k*.2; c=mix(vec3(.66,.60,.62),vec3(1.26,1.17,1.0),smoothstep(.3,.68,t)); float r=smoothstep(.46,.62,f3(w*.7+9.)); c=mix(c,vec3(.62,.92,.42)*(.75+.5*b),r*smoothstep(.22,.5,w.y)); c*=mix(vec3(.55,.52,.56),vec3(1.),smoothstep(.0,.22,w.y)); ks=mix(.45,.95,smoothstep(.0,.2,w.y));`,
  batu: `float a=f3(q*3.+s*20.),b=f3(q*11.+s*9.); t=a*.6+b*.4; c=mix(vec3(.62,.62,.70),vec3(1.2,1.15,1.06),smoothstep(.3,.68,t))*(.8+.4*s); c=mix(c,vec3(.55,.75,.40),smoothstep(.5,.66,f3(w*2.4+2.))*.6*smoothstep(.0,.3,w.y)); ks=.88;`,
  seng: `float a=f3(w*1.1),b=f3(vec3(q.x*9.,q.y*9.,q.z*1.5)+s*4.); t=b; float kr=smoothstep(.44,.66,a*.6+b*.4); c=mix(vec3(1.05)*(.85+.3*b),vec3(.92,.48,.28)*(.7+.5*b),kr); ks=mix(.5,.95,kr);`,
  ijuk: `vec3 g=q*vec3(26.,3.,3.)+s*11.; float a=f3(g),b=n3(q*vec3(60.,4.,4.)); t=a*.6+b*.4; c=mix(vec3(.48,.42,.42),vec3(1.28,1.16,.96),smoothstep(.3,.72,t))*(.75+.5*s); c=mix(c,vec3(.52,.68,.36),smoothstep(.55,.72,f3(w*1.4))*.5); ks=1.;`,
  tembok: `float a=f3(w*1.6+s*3.),b=f3(w*9.); t=a*.5+b*.5; c=mix(vec3(.86,.84,.86),vec3(1.10,1.08,1.04),smoothstep(.3,.7,a)); float rb=smoothstep(.62,.72,f3(w*vec3(1.1,1.6,1.1)+11.)); c=mix(c,vec3(.80,.66,.56),rb*.55); float nd=smoothstep(1.05,.32,w.y+.5*(f3(w*vec3(2.4,.6,2.4))-.5)); c=mix(c,c*vec3(.62,.66,.52),nd*.75); ks=.93;`,
  aspal: `float a=f3(w*.8),b=n3(w*26.),d=f3(w*3.1+5.); t=b*.6+d*.4; c=mix(vec3(.74,.73,.78),vec3(1.18,1.15,1.10),a*.5+b*.35); float rt=abs(f3(w*1.3+9.)-.5); c*=mix(.62,1.,smoothstep(.0,.012,rt)); c=mix(c,c*.72,smoothstep(.60,.68,f3(w*1.9+2.))*.6); ks=.92;`,
  polos: `t=f3(w*5.); c=vec3(.86+.28*t); ks=.85;`,
};
export type Jenis = keyof typeof CORAK;
const CACHE = new Map<string, THREE.MeshStandardMaterial>();
/** Lapisan noda yang ikut permukaan papan: R = seberapa cepat genangan sampai ke situ, G = kotoran, B = jejak basah. */
export const NODA = { uNoda: { value: null as THREE.Texture | null }, uBasah: { value: 0 } };
export const lukisan = (jenis: Jenis, warna: string, timbul = 1, noda = false, /** Untuk benda yang bergerak: angka acaknya tetap, supaya coraknya tidak berganti tiap frame. */ bergerak = false) => {
  const kunci = `${jenis}-${warna}-${timbul}-${noda}-${bergerak}`; const ada = CACHE.get(kunci); if (ada) return ada;
  const m = new THREE.MeshStandardMaterial({ color: warna, roughness: 0.85, side: jenis === "seng" ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, ANGIN, NODA);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 lQ,lW; varying float lS;").replace("#include <begin_vertex>", `#include <begin_vertex>
  mat4 mm = modelMatrix;
#ifdef USE_INSTANCING
  mm = modelMatrix * instanceMatrix;
#endif
  vec3 sk = vec3( length( mm[0].xyz ), length( mm[1].xyz ), length( mm[2].xyz ) );
  lQ = position * sk; lW = ( mm * vec4( position, 1. ) ).xyz; lS = ${bergerak ? ".37" : "fract( sin( dot( mm[3].xyz, vec3( 12.98, 78.2, 37.7 ) ) ) * 437.58 )"};`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 lQ,lW; varying float lS; uniform sampler2D uNoda; uniform float uBasah,uT,uAir; uniform vec3 uWarnaSinar;${DERAU}\nfloat lT; float lK;`)
      .replace("#include <map_fragment>", `{ vec3 q=lQ,w=lW,c=vec3(1.); float s=lS,t=.5,ks=.85; ${CORAK[jenis]} ${noda ? `vec4 nd=texture2D(uNoda,vec2((w.x+1.2)/2.4,(4.7-w.z)/10.)); float ws=max(smoothstep(1.02-uBasah,1.07-uBasah,nd.r),nd.b*.8); c=mix(c,c*vec3(.52,.47,.45),nd.g); c*=mix(1.,.46,ws); ks=mix(ks,.10,ws); t=mix(t,.5,ws*.75);` : ""} diffuseColor.rgb*=c; lT=t; lK=ks; }`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = lK;")
      .replace("#include <normal_fragment_maps>", `{ vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition); float dx=dFdx(lT),dy=dFdy(lT); vec3 r1=cross(sy,normal),r2=cross(normal,sx); float d=dot(sx,r1); float jauh=smoothstep(16.,4.,vViewPosition.z);
        normal=normalize(abs(d)*normal-${(0.022 * timbul).toFixed(4)}*jauh*sign(d)*(dx*r1+dy*r2)*-1.); }`);
    // Cahaya tidak langsung: tanah memantulkan warna hangat ke bagian bawah benda, air memantulkan cahaya yang bergerak
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `{ vec3 nW=inverseTransformDirection(normal,viewMatrix); float dkt=smoothstep(3.2,.2,lW.y);
      outgoingLight+=diffuseColor.rgb*uWarnaSinar*vec3(.30,.21,.13)*max(0.,.35-nW.y)*dkt;
      vec2 kp=vec2(lW.x+lW.z*.7,lW.y*1.6+lW.z*.4)*3.; float k1=abs(n3(vec3(kp,uT*.7))-.5),k2=abs(n3(vec3(kp*1.7+5.,uT*.9))-.5); float kj=smoothstep(.10,.0,k1)*.6+smoothstep(.08,.0,k2)*.4;
      outgoingLight+=diffuseColor.rgb*uWarnaSinar*kj*.55*uAir*smoothstep(.75,.05,lW.y)*smoothstep(.45,.0,abs(nW.y))*step(0.,lW.y); }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `lukis-${jenis}-${timbul}-${noda}-${bergerak}`;
  CACHE.set(kunci, m);
  return m;
};

/** Waktu dan angin untuk semua daun dan rumput; diatur sekali per frame. */
export const ANGIN = { uT: { value: 0 }, /** 1 = dekat air: cahaya air memantul ke benda. */ uAir: { value: 1 }, uKuat: { value: 0.6 }, uSinar: { value: new THREE.Vector3(0, 1, 0) }, uWarnaSinar: { value: new THREE.Color(1, 1, 1) } };
const petaDaun = (gambar: (c: CanvasRenderingContext2D) => void, w = 256, h = 256) => kanvas(w, h, gambar);
const helai = (c: CanvasRenderingContext2D, x: number, y: number, a: number, p: number, l: number, w: string) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = w; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l, -p * 0.4, 0, -p); c.quadraticCurveTo(-l * 0.85, -p * 0.45, 0, 0); c.fill(); c.strokeStyle = "rgba(60,70,30,.45)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -p * 0.85); c.stroke(); c.restore(); };
let ranting: THREE.Texture | null = null, pelepah: THREE.Texture | null = null;
export const petaRanting = () => ranting ??= petaDaun((c) => { c.strokeStyle = "#7d6a45"; c.lineWidth = 6; c.beginPath(); c.moveTo(128, 256); c.quadraticCurveTo(120, 140, 140, 50); c.stroke(); const n = ["#e6efc4", "#c9dba0", "#f4f6d8", "#b4cb8c"]; for (let i = 0; i < 13; i++) { const t = i / 13, s = i % 2 ? 1 : -1; helai(c, 126 + Math.sin(t * 3) * 6, 236 - t * 180, s * (1.25 - t * 0.75) + Math.sin(i * 5) * 0.2, 92 - t * 22 + (i % 3) * 8, 30 + (i % 4) * 4, n[i % 4]); } helai(c, 138, 66, 0.1, 64, 26, "#f4f6d8"); });
export const petaPelepah = () => pelepah ??= petaDaun((c) => { c.strokeStyle = "#d8d29a"; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 64); c.lineTo(512, 64); c.stroke(); for (let i = 0; i < 46; i++) for (const s of [-1, 1]) { const x = 14 + i * 10.6, p = 62 * Math.sin(Math.min(1, (i + 5) / 40) * 2.9) ** 0.6; c.fillStyle = ["#eef2c8", "#d3dda0", "#c0cf8c"][(i * 7 + (s > 0 ? 1 : 0)) % 3]; c.beginPath(); c.moveTo(x, 64); c.lineTo(x + 26, 64 + s * p); c.lineTo(x + 8, 64); c.fill(); } }, 512, 128);

/** Daun: bidang berlubang (alphaTest), bergoyang searah angin, dan menyala hangat saat disinari dari belakang. */
export const daunan = (map: THREE.Texture | null, warna: string, goyang = 0.05, tajuk = false) => {
  const m = new THREE.MeshStandardMaterial({ map, color: warna, alphaTest: map ? 0.45 : 0, side: THREE.DoubleSide, roughness: 0.75 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, ANGIN);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nuniform float uT,uKuat; varying float lS; ${tajuk ? "attribute vec3 arahTajuk;" : ""}`)
      .replace("#include <project_vertex>", `
  vec4 mvPosition = vec4( transformed, 1. );
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition; lS = fract( sin( dot( instanceMatrix[3].xyz, vec3( 12.98, 78.2, 37.7 ) ) ) * 437.58 );
#else
  lS = .5;
#endif
  vec4 wW = modelMatrix * mvPosition; float ay = ${goyang.toFixed(3)} * ${tajuk ? "(.4+uv.y)" : "uv.y*uv.y"};
  wW.x += ay * uKuat * 1.5 * ( .9 + sin( uT * 1.7 + wW.x * .8 + wW.z * .5 ) + .35 * sin( uT * 5.1 + lS * 30. ) ); wW.y -= ay * uKuat * .3 * sin( uT * 1.7 + lS * 6. );
  mvPosition = viewMatrix * wW; gl_Position = projectionMatrix * mvPosition;`);
    if (tajuk) s.vertexShader = s.vertexShader.replace("#include <defaultnormal_vertex>", "#include <defaultnormal_vertex>\n  transformedNormal = normalMatrix * arahTajuk;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uSinar,uWarnaSinar; varying float lS;")
      .replace("#include <map_fragment>", "#include <map_fragment>\n diffuseColor.rgb *= mix( vec3( .70, .82, .78 ), vec3( 1.28, 1.12, .80 ), lS );")
      .replace("#include <opaque_fragment>", `{ vec3 vv=normalize(vViewPosition); vec3 ss=normalize((viewMatrix*vec4(uSinar,0.)).xyz); outgoingLight += diffuseColor.rgb*uWarnaSinar*vec3(1.1,1.0,.45)*(.10+.75*pow(max(dot(vv,-ss),0.),2.5)); }\n#include <opaque_fragment>`)
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n gl_FragColor.a = .5;");
    if (tajuk) s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0"));
  };
  m.customProgramCacheKey = () => `daunan-${tajuk}-${goyang}`;
  return m;
};
