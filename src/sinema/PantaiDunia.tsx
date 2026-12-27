// Pantai selatan: laut di arah -z (selatan), darat di +z, timur di -x. Celah tenang (arus balik) di x = 0, diapit ombak pecah.
import React, { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { petaDerau } from "../LightingSystem/GayaNyata";
import { useCahaya, warna as keWarna } from "../LightingSystem";
import { acak, kanvas, V3 } from "./kampung/bahan";
import { Kelapa } from "./kampung/tanaman";
import { ANGIN, tinggiPasir } from "./pantaiTempat";

const GLSL_PASIR = `
float barS(float z){ return z>0.?.055*min(z,14.):z>-14.?max(.1*z,-.95):-.95-.12*(-14.-z); }
float alurS(float z){ return z>0.?.055*min(z,14.):z>-20.?max(.3*z,-2.3):-2.3-.12*(-20.-z); }
float pasir(vec2 p){ return mix(alurS(p.y),barS(p.y),smoothstep(1.0,2.7,abs(p.x+.5*sin(p.y*.35)))); }`;
const GLSL_OMBAK = `
uniform float t;
float sisi(vec2 p){ return smoothstep(1.3,3.,abs(p.x+.5*sin(p.y*.35))); }
float fasa(vec2 p){ return (p.y-t*2.4+.9*sin(p.x*.13+1.)+.45*sin(p.x*.37+t*.13))/7.5; }
float tinggi(vec2 p){ float s=mix(.1,1.,sisi(p)); float b=smoothstep(-34.,-12.,p.y)*smoothstep(-.2,-7.,p.y);
  float c=pow(.5+.5*cos(6.2832*fasa(p)),mix(1.5,4.,b)); float besar=mix(.22,.85,b)*smoothstep(.3,-3.,p.y);
  return besar*s*(c-.2)+.035*sin(p.x*1.1+t*1.7+p.y*.6)*smoothstep(1.,-4.,p.y)+(.045*sin(t*1.15+p.x*.16)+.03*sin(t*.7+p.x*.41))*smoothstep(-5.,0.,p.y); }`;

export const Laut: React.FC<{ tembus?: number }> = ({ tembus = 0 }) => {
  const f = useCurrentFrame(), k = useCahaya();
  const g = useMemo(() => {
    // Petak rapat di dekat pantai, renggang ke cakrawala
    const xs: number[] = [], zs: number[] = [];
    for (let i = 0; i <= 150; i++) { const q = i / 75 - 1; xs.push(Math.sign(q) * (26 * Math.abs(q) + 114 * Math.abs(q) ** 5)); }
    for (let i = 0; i <= 230; i++) { const q = i / 230; zs.push(5 - 46 * q - 104 * q ** 7); }
    const p = new Float32Array(xs.length * zs.length * 3), n: number[] = [];
    zs.forEach((z, j) => xs.forEach((x, i) => { p.set([x, 0, z], (j * xs.length + i) * 3); if (i && j) { const a = j * xs.length + i, b = a - 1, c = a - xs.length, d = c - 1; n.push(a, b, c, b, d, c); } }));
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.BufferAttribute(p, 3)); q.setIndex(n); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -60), 200); return q;
  }, []);
  const m = useMemo(() => {
    const v = () => ({ value: new THREE.Vector3() });
    return new THREE.ShaderMaterial({
      transparent: true, toneMapped: false, uniforms: { t: { value: 0 }, derau: { value: petaDerau() }, ufuk: v(), tengah: v(), zenit: v(), mthr: v(), wm: v(), tembus: { value: 0 } },
      vertexShader: `varying vec3 w; varying vec3 n; varying float dalam; ${GLSL_PASIR}${GLSL_OMBAK}
void main(){ vec2 p=position.xz; float h=tinggi(p); float e=.12; n=normalize(vec3(h-tinggi(p+vec2(e,0.)),e,h-tinggi(p+vec2(0.,e)))); w=vec3(p.x,h,p.y); dalam=h-pasir(p); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `varying vec3 w; varying vec3 n; varying float dalam; uniform sampler2D derau; uniform vec3 ufuk,tengah,zenit,mthr,wm; uniform float tembus; ${GLSL_OMBAK}
void main(){
  if(dalam<0.) discard;
  vec2 p=w.xz; float s=sisi(p); vec3 v=normalize(cameraPosition-w); float jauh=length(cameraPosition-w);
  vec2 r1=texture2D(derau,p*.045+vec2(0.,-t*.018)).gb-.5, r2=texture2D(derau,p*.13+vec2(t*.02,-t*.03)).gb-.5;
  // Permukaan arus balik berkerut halus, berlawanan arah dengan ombak
  vec2 r3=texture2D(derau,p*vec2(.3,.16)+vec2(0.,t*.09)).gb-.5;
  vec2 r=(r1*.9+r2*.7+r3*(1.-s)*.6*smoothstep(-26.,-10.,p.y))*mix(1.,.25,smoothstep(15.,70.,jauh));
  vec3 N=normalize(n+vec3(r.x,0.,r.y)*.55);
  float d=clamp(dalam,0.,4.);
  vec3 c=mix(vec3(.55,.67,.60),vec3(.20,.50,.53),smoothstep(0.,.75,d)); c=mix(c,vec3(.055,.25,.36),smoothstep(.55,2.1,d));
  c*=.86+.3*texture2D(derau,p*.02+7.).r;
  float muka=max(0.,dot(N,normalize(mthr)));
  c*=.72+.42*muka;
  // Cahaya menembus punggung ombak
  c+=vec3(.10,.22,.17)*smoothstep(.25,.75,w.y)*s;
  float fr=pow(1.-max(dot(N,v),0.),4.); vec3 R=reflect(-v,N); vec3 lg=mix(ufuk,tengah,smoothstep(0.,.3,R.y)); lg=mix(lg,zenit,smoothstep(.25,.9,R.y));
  c=mix(c,lg,clamp(.05+fr*.55,0.,.42));
  float kl=pow(max(dot(R,normalize(mthr)),0.),90.); c+=wm*kl*.55;
  // Buih: tajam di depan puncak, merenggang jadi renda di belakangnya
  float ph=fract(fasa(p)+.5)-.5; float pecah=s*smoothstep(-15.5,-11.,p.y);
  float b1=texture2D(derau,p*.17+vec2(0.,-t*.05)).a, b2=texture2D(derau,p*.5+vec2(.3,-t*.03)).a, b3=texture2D(derau,p*.06).r;
  float maju=smoothstep(.055,.02,ph)*step(ph,.06); float ekor=ph<.03?exp((ph-.03)*mix(16.,7.,b3)):0.;
  float bu=pecah*maju*smoothstep(1.02-ekor*.95,1.12-ekor*.85,b1*.62+b2*.5+.13);
  float renda=pecah*smoothstep(.055,.0,abs(b1-.5))*smoothstep(-11.,-3.,p.y)*.55*smoothstep(.2,.6,b3);
  // Bibir air di pasir
  float tepi=smoothstep(.05,.012,dalam+(b2-.5)*.03)*.85;
  // Buih yang terbawa ke laut di sepanjang celah
  float hanyut=(1.-s)*smoothstep(.66,.75,texture2D(derau,p*vec2(.33,.1)+vec2(0.,t*.11)).a)*smoothstep(-22.,-8.,p.y)*smoothstep(0.,-2.,p.y)*.4;
  float bh=clamp(max(max(bu,renda),max(tepi,hanyut)),0.,1.);
  c=mix(c,vec3(.97,.97,.94)*(.8+.2*muka),bh);
  c=mix(c,ufuk,smoothstep(60.,150.,jauh)*.6);
  float a=mix(clamp(.22+dalam*1.9,0.,.96),clamp(.12+dalam*.16,0.,.5),tembus); gl_FragColor=vec4(c,max(a,bh*.95));
}` });
  }, []);
  const u = m.uniforms; u.t.value = f / 30; u.tembus.value = tembus;
  u.ufuk.value.set(...k.ufuk); u.tengah.value.set(...k.tengah); u.zenit.value.set(...k.zenit); u.mthr.value.set(...k.utama.arah); u.wm.value.set(...k.utama.warna);
  return <mesh geometry={g} material={m} renderOrder={5} frustumCulled={false} />;
};

/** Pasir: butir, gelombang angin, jejak kaki, dan bagian basah yang lebih gelap dan mengilap. */
const Pasir: React.FC = () => {
  const f = useCurrentFrame();
  const { g, m, u } = useMemo(() => {
    const q = new THREE.PlaneGeometry(150, 80, 150, 160); q.rotateX(-Math.PI / 2); q.translate(0, 0, -8);
    const p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, tinggiPasir(p.getX(i), p.getZ(i)));
    q.computeVertexNormals();
    const un = { derau: { value: petaDerau() }, tP: { value: 0 } };
    const b = new THREE.MeshStandardMaterial({ color: "#d9c094", roughness: 0.96 });
    b.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, un);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 wP;").replace("#include <project_vertex>", "#include <project_vertex>\nwP=(modelMatrix*vec4(transformed,1.)).xyz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 wP; uniform sampler2D derau; uniform float tP; float basah; float jejak(vec2 p,out vec2 mr){ vec2 g=p/vec2(.62,.55); vec2 i=floor(g); float a=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5); vec2 q=(fract(g)-.5-(vec2(a,fract(a*7.3))-.5)*.5)*vec2(.62,.55); float c=cos(a*6.),s=sin(a*6.); q=mat2(c,s,-s,c)*q; float d=length(q/vec2(.055,.125)); mr=q; return a>.42?smoothstep(1.15,.75,d):0.; }`)
        .replace("#include <map_fragment>", `
  vec4 a1=texture2D(derau,wP.xz*.07), a2=texture2D(derau,wP.xz*.9), a3=texture2D(derau,wP.xz*3.1); vec2 mr;
  basah=smoothstep(.17,.07,wP.y+(a1.r-.5)*.05); float jj=jejak(wP.xz,mr)*(1.-basah)*smoothstep(1.4,2.6,wP.z)*smoothstep(.35,.6,a1.r);
  diffuseColor.rgb*=.80+.26*a1.r+.10*a2.a+.12*(a3.a-.5);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,.97,.86),a1.a);
  diffuseColor.rgb*=1.-.2*jj; diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.52,.50),basah);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.30,.33),smoothstep(-.5,-2.2,wP.y)*.8);`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.22,basah);")
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  { vec2 r=(a2.gb-.5)*.35+(a3.gb-.5)*.3; float rp=cos((wP.z*1.1+wP.x*.35+a1.r*7.)*9.)*.10*smoothstep(4.,8.,wP.z); r=(r+vec2(rp*.3,rp))*(1.-basah*.85)+mr*jj*2.2; normal=normalize(normal+(viewMatrix*vec4(r.x,0.,r.y,0.)).xyz); }`);
    };
    return { g: q, m: b, u: un };
  }, []);
  u.tP.value = f / 30;
  return <mesh geometry={g} material={m} receiveShadow />;
};

/** Tekstur lukisan tangan: serat kayu dan anyaman kain, bukan foto. */
const serat = (dasar: string, gelap: string, benih: number) => kanvas(256, 256, (c) => {
  c.fillStyle = dasar; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { const y = acak(i + benih) * 256; c.strokeStyle = gelap; c.globalAlpha = 0.08 + acak(i * 3 + benih) * 0.3; c.lineWidth = 0.6 + acak(i * 7) * 2.6; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= 256; x += 32) c.lineTo(x, y + Math.sin(x * 0.03 + i) * 0.7); c.stroke(); }
  for (let i = 0; i < 5; i++) { c.globalAlpha = 0.35; c.beginPath(); c.ellipse(acak(i * 5 + benih) * 256, acak(i * 9 + benih) * 256, 9, 4, 0, 0, 7); c.stroke(); }
});
export const useKayu = (dasar = "#a98359", gelap = "#4b3018", benih = 1) => useMemo(() => { const t = serat(dasar, gelap, benih); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); }, [dasar, gelap, benih]);
export const Papan: React.FC<{ pos: V3; uk: V3; m: THREE.Material; rot?: V3 }> = ({ pos, uk, m, rot }) => <mesh position={pos} rotation={rot} material={m} castShadow receiveShadow><boxGeometry args={uk} /></mesh>;

export const tulisan = (w: number, h: number, latar: string, isi: (c: CanvasRenderingContext2D) => void) => kanvas(w, h, (c) => { c.fillStyle = latar; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.globalAlpha = 0.06; c.fillStyle = i % 2 ? "#fff" : "#000"; c.fillRect(acak(i) * w, acak(i * 3) * h, 60 * acak(i * 5) + 4, 2); } c.globalAlpha = 1; c.textAlign = "center"; c.textBaseline = "middle"; isi(c); });
export const HURUF = "900 %px Lilita, 'Arial Black', sans-serif";
const Rambu: React.FC<{ pos: V3; arah?: number; uk: [number, number]; map: THREE.Texture; tiang?: number }> = ({ pos, arah = 0, uk, map, tiang = 1.2 }) => {
  const kayu = useKayu();
  return <group position={pos} rotation={[0, arah, 0]}>
    <Papan pos={[0, tiang / 2 - 0.15, -0.04]} uk={[0.07, tiang + 0.3, 0.06]} m={kayu} />
    <mesh position={[0, tiang, 0.02]} rotation={[0, 0, 0.03]} castShadow receiveShadow><boxGeometry args={[uk[0], uk[1], 0.035]} /><meshStandardMaterial map={map} roughness={0.7} /></mesh>
  </group>;
};

/** Bendera kain: gelombang merambat dari tiang, ujungnya paling liar. Angin bertiup dari laut ke darat. */
export const Bendera: React.FC<{ pos: V3; uk?: [number, number]; warna?: string; tinggi?: number }> = ({ pos, uk = [0.85, 0.55], warna = "#c23a2c", tinggi = 2.4 }) => {
  const t = useCurrentFrame() / 30, kayu = useKayu("#e6dfcf", "#8a8171", 4);
  const g = new THREE.PlaneGeometry(uk[0], uk[1], 18, 6), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + uk[0] / 2, y = p.getY(i), a = x / uk[0]; p.setXYZ(i, x * 0.94, y - 0.13 * a * a + 0.025 * Math.sin(x * 7 - t * 9 + 1), 0.13 * a * Math.sin(x * 6.5 - t * 10 + y * 2.2) + 0.05 * a * Math.sin(t * 4.1 + x * 3)); }
  g.computeVertexNormals();
  return <group position={pos}>
    <mesh position={[0, tinggi / 2 - 0.2, 0]} material={kayu} castShadow><cylinderGeometry args={[0.025, 0.032, tinggi + 0.4, 10]} /></mesh>
    <group position={[0, tinggi - uk[1] / 2 - 0.03, 0]} rotation={[0, ANGIN, 0]}><mesh geometry={g} castShadow><meshStandardMaterial color={warna} side={THREE.DoubleSide} roughness={0.75} /></mesh></group>
  </group>;
};

const Payung: React.FC<{ pos: V3; a: string; b: string; benih: number }> = ({ pos, a, b, benih }) => {
  const t = useCurrentFrame() / 30, kayu = useKayu("#c9a877", "#6b4a26", 3);
  const g = useMemo(() => { const w: number[] = [], p: number[] = [], n = 48, A = new THREE.Color(a), B = new THREE.Color(b);
    const ti = (i: number, r: number): V3 => { const s = (i / n) * 6.2832, lk = Math.abs(((i / 6) % 1) - 0.5) * 2; return [Math.cos(s) * r * (0.94 + 0.06 * lk), 0.55 * (1 - (r / 1.35) ** 2) - 0.07 * (1 - lk) * (r / 1.35), Math.sin(s) * r * (0.94 + 0.06 * lk)]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const r0 = (j / 5) * 1.35, r1 = ((j + 1) / 5) * 1.35, q = [ti(i, r0), ti(i + 1, r1), ti(i, r1), ti(i, r0), ti(i + 1, r0), ti(i + 1, r1)]; q.forEach((v) => p.push(...v)); const c = Math.floor(i / 6) % 2 ? A : B; for (let k = 0; k < 6; k++) w.push(c.r, c.g, c.b); }
    for (let i = 0; i < n; i++) { const c = Math.floor(i / 6) % 2 ? A : B, x = ti(i, 1.35), y = ti(i + 1, 1.35), z: V3 = [x[0], x[1] - 0.13 - 0.03 * (i % 2), x[2]], z2: V3 = [y[0], y[1] - 0.13 - 0.03 * ((i + 1) % 2), y[2]]; [x, y, z, y, z2, z].forEach((v) => p.push(...v)); for (let k = 0; k < 6; k++) w.push(c.r, c.g, c.b); }
    const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); o.setAttribute("color", new THREE.Float32BufferAttribute(w, 3)); o.computeVertexNormals(); return o; }, [a, b]);
  return <group position={pos} rotation={[0.1 + 0.012 * Math.sin(t * 2.1 + benih), benih, 0.05 + 0.015 * Math.sin(t * 1.7 + benih * 2)]}>
    <mesh position={[0, 1, 0]} material={kayu} castShadow><cylinderGeometry args={[0.028, 0.03, 2.4, 10]} /></mesh>
    <mesh position={[0, 1.72, 0]} geometry={g} castShadow receiveShadow><meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.85} /></mesh>
  </group>;
};
const Kursi: React.FC<{ pos: V3; arah: number; kain: string }> = ({ pos, arah, kain }) => {
  const kayu = useKayu("#b08a5c", "#553616", 6);
  return <group position={pos} rotation={[0, arah, 0]}>
    {[-0.3, 0.3].map((x) => <React.Fragment key={x}><Papan pos={[x, 0.3, 0]} uk={[0.05, 0.05, 1.3]} m={kayu} /><Papan pos={[x, 0.13, 0.5]} uk={[0.05, 0.32, 0.05]} m={kayu} /><Papan pos={[x, 0.13, -0.45]} uk={[0.05, 0.32, 0.05]} m={kayu} /><Papan pos={[x, 0.52, -0.72]} rot={[-0.75, 0, 0]} uk={[0.05, 0.75, 0.05]} m={kayu} /></React.Fragment>)}
    <mesh position={[0, 0.34, 0.05]} castShadow receiveShadow><boxGeometry args={[0.56, 0.025, 1.15]} /><meshStandardMaterial color={kain} roughness={0.9} /></mesh>
    <mesh position={[0, 0.56, -0.72]} rotation={[-0.75, 0, 0]} castShadow receiveShadow><boxGeometry args={[0.56, 0.7, 0.025]} /><meshStandardMaterial color={kain} roughness={0.9} /></mesh>
  </group>;
};

/** Pos jaga panggung dari kayu. */
const PosJaga: React.FC<{ pos: V3 }> = ({ pos }) => {
  const k1 = useKayu("#b7905f", "#54361a", 2), putih = useKayu("#e2dbc9", "#9b9180", 8), atap = useKayu("#a4503a", "#5a2318", 9);
  const papan = useMemo(() => tulisan(512, 150, "#c23a2c", (c) => { c.fillStyle = "#fff6e4"; c.font = HURUF.replace("%", "92"); c.fillText("POS JAGA", 256, 80); }), []);
  return <group position={pos} rotation={[0, -0.35, 0]}>
    {[-0.95, 0.95].flatMap((x) => [-0.8, 0.8].map((z) => <Papan key={`${x}${z}`} pos={[x, 1.45, z]} uk={[0.13, 3.6, 0.13]} m={k1} />))}
    <Papan pos={[0, 1.5, 0]} uk={[2.3, 0.1, 2]} m={k1} />
    {Array.from({ length: 7 }, (_, i) => <Papan key={i} pos={[-0.95 + i * 0.317, 1.95, 0.85]} uk={[0.26, 0.8, 0.04]} m={putih} />)}
    {[-1, 1].map((s) => <Papan key={s} pos={[s * 1.02, 1.95, 0]} uk={[0.04, 0.8, 1.7]} m={putih} />)}
    <mesh position={[0, 3.45, 0]} rotation={[0, Math.PI / 4, 0]} material={atap} castShadow receiveShadow><coneGeometry args={[1.95, 0.75, 4]} /></mesh>
    <mesh position={[0, 1.98, 0.89]} castShadow><boxGeometry args={[1.3, 0.38, 0.03]} /><meshStandardMaterial map={papan} roughness={0.7} /></mesh>
    {[-0.3, 0.3].map((x) => <Papan key={x} pos={[x, 0.7, 1.35]} rot={[-0.5, 0, 0]} uk={[0.06, 1.9, 0.06]} m={k1} />)}
    {[0, 1, 2, 3].map((i) => <Papan key={i} pos={[0, 0.2 + i * 0.36, 1.62 - i * 0.195]} uk={[0.6, 0.05, 0.09]} m={k1} />)}
    <mesh position={[-1.1, 1.15, 0.5]} rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[0.3, 0.085, 12, 30]} /><meshStandardMaterial color="#e2643a" roughness={0.5} /></mesh>
    <Bendera pos={[1.1, 2.2, 0.8]} tinggi={2.5} uk={[0.8, 0.5]} warna="#d9a93a" />
  </group>;
};

export const Bebek: React.FC<{ pos: V3; rot?: V3 }> = ({ pos, rot = [0, 0, 0] }) => {
  const kuning = <meshPhysicalMaterial color="#e9b93a" roughness={0.32} clearcoat={0.5} clearcoatRoughness={0.3} />;
  return <group position={pos} rotation={rot}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><torusGeometry args={[0.26, 0.105, 18, 40]} />{kuning}</mesh>
    <mesh position={[0, 0.16, 0.27]} rotation={[0.2, 0, 0]} castShadow><capsuleGeometry args={[0.07, 0.12, 6, 14]} />{kuning}</mesh>
    <mesh position={[0, 0.33, 0.3]} scale={[1, 0.95, 1.05]} castShadow><sphereGeometry args={[0.125, 24, 18]} />{kuning}</mesh>
    <mesh position={[0, 0.305, 0.44]} scale={[1.25, 0.5, 1]} castShadow><sphereGeometry args={[0.055, 16, 12]} /><meshStandardMaterial color="#d9692c" roughness={0.45} /></mesh>
    {[-1, 1].map((s) => <group key={s}><mesh position={[s * 0.07, 0.365, 0.395]}><sphereGeometry args={[0.027, 12, 10]} /><meshStandardMaterial color="#1b1512" roughness={0.2} /></mesh><mesh position={[s * 0.075, 0.375, 0.418]}><sphereGeometry args={[0.008, 8, 6]} /><meshBasicMaterial color="#fff" /></mesh></group>)}
    <mesh position={[0, 0.1, -0.33]} rotation={[-0.7, 0, 0]} castShadow><coneGeometry args={[0.075, 0.18, 14]} />{kuning}</mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.26, 0.1065, 6, 40, 0.5]} /><meshStandardMaterial color="#f3e4b4" roughness={0.4} /></mesh>
  </group>;
};

/** Perahu nelayan bercadik. */
const Jukung: React.FC<{ pos: V3; arah: number; warna: string; benih: number; children?: React.ReactNode }> = ({ pos, arah, warna, benih, children }) => {
  const t = useCurrentFrame() / 30, kayu = useKayu("#caa36e", "#5b3a18", 5);
  const g = useMemo(() => { const p: number[] = []; const n = 16, q = (i: number, s: number): V3[] => { const u = (i / n) * 2 - 1, l = 0.42 * Math.sqrt(Math.max(0, 1 - u * u * u * u)), y = 0.35 + 0.45 * u ** 4; return [[s * l, y, u * 2.4], [s * l * 0.35, -0.12 + 0.35 * u ** 4, u * 2.2]]; };
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const [a, b] = q(i, s), [c, d] = q(i + 1, s); p.push(...a, ...b, ...c, ...b, ...d, ...c); }
    for (let i = 0; i < n; i++) { const a = q(i, -1)[0], b = q(i, 1)[0], c = q(i + 1, -1)[0], d = q(i + 1, 1)[0]; p.push(a[0], a[1] - 0.12, a[2], b[0], b[1] - 0.12, b[2], c[0], c[1] - 0.12, c[2], b[0], b[1] - 0.12, b[2], d[0], d[1] - 0.12, d[2], c[0], c[1] - 0.12, c[2]); }
    const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); o.computeVertexNormals(); return o; }, []);
  return <group position={[pos[0], pos[1] + 0.08 * Math.sin(t * 1.1 + benih), pos[2]]} rotation={[0.04 * Math.sin(t * 0.9 + benih), arah, 0.05 * Math.sin(t * 1.3 + benih * 2)]}>
    <mesh geometry={g} castShadow><meshStandardMaterial color={warna} side={THREE.DoubleSide} roughness={0.7} /></mesh>
    {[-1, 1].map((s) => <Papan key={s} pos={[0, 0.5, s]} uk={[3, 0.05, 0.06]} m={kayu} />)}
    {[-1.45, 1.45].map((x) => <mesh key={x} position={[x, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} material={kayu} castShadow><cylinderGeometry args={[0.06, 0.06, 3.4, 10]} /></mesh>)}
    <mesh position={[0, 1.4, 0.3]} material={kayu}><cylinderGeometry args={[0.03, 0.04, 2.2, 8]} /></mesh>
    <mesh position={[0, 1.75, -0.35]}><planeGeometry args={[0.02, 0.4]} /><meshStandardMaterial color="#c23a2c" side={THREE.DoubleSide} /></mesh>
    {children}
  </group>;
};

/** Tanjung berbatu di kejauhan: bentuk tak beraturan dengan semak di atasnya. */
const Tanjung: React.FC<{ pos: V3; uk: V3; benih: number }> = ({ pos, uk, benih }) => {
  const g = useMemo(() => { const q = new THREE.IcosahedronGeometry(1, 14), p = q.attributes.position, w = new Float32Array(p.count * 3), v = new THREE.Vector3(), A = new THREE.Color("#8d8271"), B = new THREE.Color("#5f7350"), C = new THREE.Color("#b3a78e"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 7 + benih) * Math.sin(v.z * 6 + benih * 2) * 0.12 + Math.sin(v.x * 17 + v.y * 9) * Math.sin(v.z * 19 + benih) * 0.05; const y = Math.max(-0.2, v.y) + n * 1.4; c.copy(A).lerp(C, 0.5 + 0.5 * Math.sin(v.y * 26 + n * 30)).lerp(B, THREE.MathUtils.smoothstep(y + n * 2, 0.42, 0.62)); w.set([c.r, c.g, c.b], i * 3); p.setXYZ(i, v.x * (1 + n) * uk[0], y * uk[1], v.z * (1 + n) * uk[2]); }
    q.setAttribute("color", new THREE.BufferAttribute(w, 3)); q.computeVertexNormals(); return q; }, [benih]);
  return <mesh geometry={g} position={pos}><meshStandardMaterial vertexColors roughness={0.95} /></mesh>;
};

const Camar: React.FC<{ benih: number }> = ({ benih }) => {
  const t = useCurrentFrame() / 30, a = t * 0.16 + benih * 2.1, r = 9 + benih * 4, k = Math.sin(t * 6 + benih * 3) * (0.35 + 0.35 * Math.sin(t * 0.7 + benih));
  return <group position={[Math.cos(a) * r - 3, 7 + benih * 1.3 + 0.5 * Math.sin(t * 0.6 + benih), -22 + Math.sin(a) * r * 0.6]} rotation={[0, -a, 0]} scale={0.8}>
    <mesh scale={[0.1, 0.09, 0.32]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#f1eee6" /></mesh>
    {[-1, 1].map((s) => <group key={s} rotation={[0, 0, s * (0.15 + k)]}><mesh position={[s * 0.36, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.4, 0.12, 1]}><circleGeometry args={[1, 12]} /><meshStandardMaterial color="#d9d8d4" side={THREE.DoubleSide} /></mesh></group>)}
  </group>;
};

/** Tali pembatas: melengkung karena berat, berayun kena angin. */
const Tali: React.FC<{ angkat: number }> = ({ angkat }) => {
  const t = useCurrentFrame() / 30, kayu = useKayu("#e2dbc9", "#8f8573", 7);
  const ruas = [[-3.4, 0.2], [0.2, 3.6]].map(([a, b], n) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const q = i / 8, s = 4 * q * (1 - q); return new THREE.Vector3(a + (b - a) * q, 0.83 - 0.2 * s + (n ? angkat * Math.exp(-(((q - 0.4) / 0.22) ** 2)) : 0), 1.3 + 0.03 * s * Math.sin(t * 2.3 + n)); })), 24, 0.017, 6));
  return <>{[-3.4, 0.2, 3.6].map((x) => <Papan key={x} pos={[x, 0.42, 1.3]} uk={[0.08, 1.05, 0.08]} m={kayu} />)}{ruas.map((g, i) => <mesh key={i} geometry={g} castShadow><meshStandardMaterial color="#c8482f" roughness={0.8} /></mesh>)}</>;
};

export const PantaiDunia: React.FC<{ tembus?: number; talinya?: number; di?: boolean; perahu?: React.ReactNode }> = ({ tembus = 0, talinya = 0, perahu }) => {
  const k = useCahaya(); const y = (x: number, z: number) => tinggiPasir(x, z);
  useThree((s) => s.gl);
  const larang = useMemo(() => tulisan(512, 400, "#f1e8d4", (c) => { c.strokeStyle = "#c23a2c"; c.lineWidth = 26; c.strokeRect(13, 13, 486, 374); c.fillStyle = "#c23a2c"; c.font = HURUF.replace("%", "88"); c.fillText("DILARANG", 256, 145); c.fillText("BERENANG", 256, 255); }), []);
  const sewa = useMemo(() => tulisan(512, 330, "#e9d9a8", (c) => { c.fillStyle = "#30536b"; c.font = HURUF.replace("%", "92"); c.fillText("SEWA", 256, 80); c.fillText("PAYUNG", 256, 175); c.fillStyle = "#b34a2c"; c.font = HURUF.replace("%", "62"); c.fillText("20.000", 256, 268); }), []);
  const semak = useMemo(() => Array.from({ length: 70 }, (_, i): V3 => [(acak(i * 3) - 0.5) * 90, 13.5 + acak(i * 7) * 8, 0.6 + acak(i * 5) * 0.9]), []);
  const benda = useMemo(() => Array.from({ length: 90 }, (_, i): V3 => [(acak(i * 13) - 0.5) * 34, 0.4 + acak(i * 17) ** 1.6 * 11, acak(i * 19)]), []);
  return <>
    <Pasir /><Laut tembus={tembus} />
    <Tanjung pos={[-62, -1, -62]} uk={[26, 13, 17]} benih={2} /><Tanjung pos={[70, -1, -70]} uk={[30, 9, 15]} benih={5} /><Tanjung pos={[-31, -0.8, -58]} uk={[5, 4.5, 4]} benih={9} />
    <Tali angkat={talinya} />
    <Rambu pos={[-1.75, y(0, 1.35), 1.42]} uk={[0.92, 0.72]} map={larang} tiang={1.12} />
    <Bendera pos={[3.6, y(0, 1.3) + 0.1, 1.3]} />
    <PosJaga pos={[9.2, y(0, 6), 5.6]} />
    <Rambu pos={[-5.2, y(0, 6.2), 6.4]} arah={0.35} uk={[1.0, 0.65]} map={sewa} tiang={1.25} />
    {([[-6.9, 6.2, "#d8573c", "#efe3c6"], [-10, 7.4, "#3f7f8c", "#efe3c6"], [-13.4, 6.4, "#d9a53b", "#efe3c6"], [-8.4, 10, "#7a8f4e", "#efe3c6"], [14.5, 8.8, "#3f7f8c", "#efe3c6"]] as [number, number, string, string][]).map(([x, z, a, b], i) => <group key={i}><Payung pos={[x, y(x, z), z]} a={a} b={b} benih={i * 1.3} /><Kursi pos={[x - 0.55, y(x, z) + 0.02, z + 0.1]} arah={Math.PI + 0.1} kain={a} /><Kursi pos={[x + 0.6, y(x, z) + 0.02, z + 0.2]} arah={Math.PI - 0.12} kain={b} /></group>)}
    {([[-16, 13, 7.5, 1], [-11.5, 15.5, 9, 2], [-5, 14.5, 8, 3], [2.5, 16, 9.5, 4], [7, 13.6, 7.4, 5], [13, 15.5, 8.6, 6], [19, 14, 8, 7]] as number[][]).map(([x, z, t, b]) => <Kelapa key={b} pos={[x, y(x, z), z]} tinggi={t} benih={b} />)}
    {semak.map(([x, z, s], i) => <mesh key={i} position={[x, y(x, z) + s * 0.25, z]} rotation={[0, i, 0]} scale={[s * 1.3, s * 0.75, s]} castShadow><icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color={["#66794a", "#7b8a52", "#566b45"][i % 3]} roughness={0.95} flatShading /></mesh>)}
    {/* Kerang, batu, dan ganggang di garis pasang */}
    {benda.map(([x, z, a], i) => Math.abs(x) < 3 && z < 5 && a > 0.4 ? null : <mesh key={i} position={[x, y(x, z) + 0.008, z]} rotation={[0, a * 6, 0]} scale={i % 3 ? [0.03 + a * 0.04, 0.02 + a * 0.015, 0.025 + a * 0.03] : [0.16 + a * 0.15, 0.012, 0.035]} castShadow receiveShadow><sphereGeometry args={[1, 9, 6]} /><meshStandardMaterial color={i % 3 ? ["#efe6d6", "#b9a892", "#d9b9a0"][i % 4 % 3] : "#5d5f3a"} roughness={0.8} /></mesh>)}
    {/* Istana pasir dan ember */}
    <group position={[5.1, y(5, 3.4), 3.6]}>{[[0, 0, 0.3, 0.32], [-0.24, 0.12, 0.13, 0.42], [0.25, 0.1, 0.12, 0.38], [0.02, -0.02, 0.16, 0.56]].map(([x, z, r, t], i) => <mesh key={i} position={[x, t / 2 - 0.02, z]} castShadow receiveShadow><cylinderGeometry args={[r * 0.72, r, t, 14]} /><meshStandardMaterial color="#b99c6c" roughness={1} /></mesh>)}<mesh position={[0.62, 0.12, 0.18]} rotation={[0, 0, 0.1]} castShadow><cylinderGeometry args={[0.15, 0.11, 0.25, 18]} /><meshStandardMaterial color="#c4503a" roughness={0.45} /></mesh></group>
    <Jukung pos={[-15, 0.1, -44]} arah={0.9} warna="#4f8290" benih={1} />
    <Jukung pos={[9, 0.1, -40]} arah={-1.1} warna="#b8543c" benih={4}>{perahu}</Jukung>
    {[0, 1, 2, 3].map((b) => <Camar key={b} benih={b} />)}
    <fog attach="fog" args={["#fff", 45, 190]} color={keWarna(k.ufuk)} />
  </>;
};
