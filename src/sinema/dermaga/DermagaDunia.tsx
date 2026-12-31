// Dermaga kampung tepi sungai saat pagi berkabut. Semua bentuk dan corak dari kode; gerak dari nomor frame.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { useCahaya, warna as W } from "../../LightingSystem";
import { acak, Kabel, kanvas, V3 } from "../kampung/bahan";
import { EMBER, KeadaanDermaga, keadaanDermaga } from "./dermagaCerita";
import { ANGIN, daunan, DERAU, Jenis, lukisan, NODA, petaPelepah, petaRanting } from "./bahanLukis";

export const LANTAI = 0.62; // tinggi papan dermaga dari muka air
const n2 = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), h = (p: number, q: number) => acak(p * 57.3 + q * 131.7); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
export const fbm = (x: number, y: number) => n2(x, y) * 0.55 + n2(x * 2.1 + 5, y * 2.1) * 0.28 + n2(x * 4.3, y * 4.3 + 9) * 0.17;
/** Tinggi tanah: sungai mengalir dari depan-kiri ke belakang; tepi kanan dan seberang adalah daratan. */
const tepiKanan = (z: number) => 2.9 + 0.9 * Math.sin(z * 0.22 + 1) - Math.max(0, -z - 6) * 0.16 + (fbm(z * 0.6, 3) - 0.5) * 1.2;
const tepiKiri = (z: number) => -6.6 - 0.5 * Math.sin(z * 0.3) + Math.max(0, -z - 9) * 0.30 + (fbm(z * 0.5, 8) - 0.5) * 1.4;
export const tinggiTanah = (x: number, z: number) => { const d = Math.max(x - tepiKanan(z), tepiKiri(z) - x), t = Math.min(1, Math.max(-0.4, d / 1.7)); return -0.05 + (t > 0 ? 0.8 * t ** 0.8 : t * 1.4) + Math.max(0, d - 1) * 0.045 + (fbm(x * 0.9, z * 0.9) - 0.5) * 0.34 * Math.max(0.2, t) + (fbm(x * 4, z * 4) - 0.5) * 0.07; };

/** Banyak benda serupa sekaligus; letak dan ukurannya dari `isi`. */
export const Banyak: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; isi: { p: V3; r?: V3; s?: V3 | number }[]; bayang?: boolean; arah?: V3[] }> = ({ g, m, isi, bayang = true, arah }) => {
  const o = useMemo(() => { const geo = arah ? g.clone() : g; if (arah) geo.setAttribute("arahTajuk", new THREE.InstancedBufferAttribute(new Float32Array(arah.flat()), 3)); const k = new THREE.InstancedMesh(geo, m, isi.length), d = new THREE.Object3D(); isi.forEach((b, i) => { d.position.set(...b.p); d.rotation.set(...(b.r ?? [0, 0, 0])); if (typeof b.s === "number") d.scale.setScalar(b.s); else d.scale.set(...(b.s ?? [1, 1, 1])); d.updateMatrix(); k.setMatrixAt(i, d.matrix); }); k.castShadow = bayang; k.receiveShadow = true; k.frustumCulled = false; return k; }, [g, m, isi, arah, bayang]);
  return <primitive object={o} />;
};
const KUBUS = new Map<string, THREE.BufferGeometry>();
/** Balok bersudut tumpul; serat kayu mengikuti sumbu x setempat. */
export const Balok: React.FC<{ p: V3; uk: V3; r?: V3; jenis?: Jenis; warna: string; bergerak?: boolean }> = ({ p, uk, r, jenis = "kayu", warna, bergerak = false }) => { const k = uk.join(); if (!KUBUS.has(k)) KUBUS.set(k, new RoundedBoxGeometry(...uk, 2, Math.min(0.02, Math.min(...uk) * 0.3))); return <mesh position={p} rotation={r} geometry={KUBUS.get(k)} material={lukisan(jenis, warna, 1, false, bergerak)} castShadow receiveShadow />; };
export const Tiang: React.FC<{ a: V3; b: V3; r?: number; warna?: string }> = ({ a, b, r = 0.07, warna = "#7b6350" }) => { const { p, q, g } = useMemo(() => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), g0 = new THREE.CylinderGeometry(r * 0.88, r, d.length(), 12, 6).rotateZ(-Math.PI / 2), v = g0.getAttribute("position"); for (let i = 0; i < v.count; i++) { const f = 1 + (acak(Math.round(v.getX(i) * 9) + r * 77) - 0.5) * 0.14; v.setY(i, v.getY(i) * f); v.setZ(i, v.getZ(i) * f); } return { p: A.clone().lerp(B, 0.5), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize()), g: g0 }; }, [JSON.stringify([a, b, r])]); return <mesh position={p} quaternion={q} geometry={g} material={lukisan("kayu", warna)} castShadow receiveShadow />; };

const Tanah: React.FC = () => {
  const g = useMemo(() => { const g0 = new THREE.PlaneGeometry(64, 64, 230, 230).rotateX(-Math.PI / 2).translate(0, 0, -18), p = g0.getAttribute("position"); for (let i = 0; i < p.count; i++) p.setY(i, tinggiTanah(p.getX(i), p.getZ(i))); g0.computeVertexNormals(); return g0; }, []);
  const batu = useMemo(() => { const b = new THREE.IcosahedronGeometry(1, 3), p = b.getAttribute("position"), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const d = 0.78 + 0.5 * fbm(v.x * 1.7 + 4, v.y * 1.7 + v.z * 1.3 + 7); p.setXYZ(i, v.x * d, v.y * d * 0.75, v.z * d); } b.computeVertexNormals(); return b; }, []);
  const isi = useMemo(() => Array.from({ length: 190 }, (_, i) => { const z = 5 - acak(i) * 24, kn = acak(i + 500) > 0.4, x = (kn ? tepiKanan(z) : tepiKiri(z)) + (acak(i + 900) - 0.35) * 1.5 * (kn ? 1 : -1), s = 0.05 + 0.22 * acak(i + 77) ** 3; return { p: [x, tinggiTanah(x, z) + s * 0.15, z] as V3, r: [acak(i + 3) * 6, acak(i + 4) * 6, 0] as V3, s }; }), []);
  return <><mesh geometry={g} material={lukisan("tanah", "#a98a66", 1.4)} receiveShadow /><Banyak g={batu} m={lukisan("batu", "#9a948c")} isi={isi} /></>;
};

/** Air: pantulan benda sungguhan yang pecah oleh riak, lebih gelap di dalam, berbuih di tepi. */
const Air: React.FC<{ t: number; angin: number }> = ({ t, angin }) => {
  const k = useCahaya();
  const o = useMemo(() => {
    const g = new THREE.PlaneGeometry(64, 64, 128, 128), p = g.getAttribute("position"), dlm = new Float32Array(p.count); // bidang ini diputar ke lantai: y -> -z
    for (let i = 0; i < p.count; i++) dlm[i] = -tinggiTanah(p.getX(i), -p.getY(i) - 18);
    g.setAttribute("dalam", new THREE.BufferAttribute(dlm, 1));
    const r = new Reflector(g, { textureWidth: 540, textureHeight: 960, clipBias: 0.002, shader: { name: "air", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, uKuat: { value: 0.6 }, uSinar: { value: new THREE.Vector3() }, uWarna: { value: new THREE.Color() }, uKabut: { value: new THREE.Color() } },
      vertexShader: "attribute float dalam; uniform mat4 textureMatrix; varying vec4 vU; varying vec3 vW; varying float vD; void main(){ vU=textureMatrix*vec4(position,1.); vW=(modelMatrix*vec4(position,1.)).xyz; vD=dalam; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }",
      fragmentShader: `uniform sampler2D tDiffuse; uniform float uT,uKuat; uniform vec3 uSinar,uWarna,uKabut; varying vec4 vU; varying vec3 vW; varying float vD; ${DERAU}
float ri(vec2 p){ return n3(vec3(p*vec2(1.6,3.2)+-vec2(uT*.45,-uT*.1),uT*.35))*.6+n3(vec3(p*vec2(4.5,8.)-vec2(uT*.5,0.),uT*.6))*.28+n3(vec3(p*15.,uT))*.12; }
void main(){ vec2 p=vW.xz; float e=.03; vec2 d=vec2(ri(p+vec2(e,0.))-ri(p-vec2(e,0.)),ri(p+vec2(0.,e))-ri(p-vec2(0.,e)))/(2.*e);
 vec3 V=cameraPosition-vW; float j=length(V); V/=j; float lem=1./(1.+j*.09); vec3 N=normalize(vec3(-d.x*lem,(.55+.45*uKuat>0.)?10./(.55+.6*uKuat):10.,-d.y*lem));
 vec2 u=vU.xy/vU.w+N.xz*vec2(.55,.9); vec3 pt=vec3(0.); for(int i=-2;i<=2;i++) pt+=texture2D(tDiffuse,clamp(u+vec2(0.,float(i)*.004),.002,.998)).rgb; pt/=5.; pt=pow(max(pt,0.),vec3(1.25));
 float F=.10+.90*pow(1.-max(dot(N,V),0.),3.2); float dl=clamp(vD*1.5,0.,1.);
 vec3 bw=mix(vec3(.36,.36,.20),vec3(.045,.115,.105),smoothstep(0.,.75,dl))*(.75+.4*uWarna); vec3 c=mix(bw,pt,clamp(F*1.05,0.,.92));
 vec3 H=normalize(V+uSinar); c+=uWarna*pow(max(dot(N,H),0.),420.)*3.;
 float bu=smoothstep(.10,.0,abs(vD-.035-.03*sin(uT*1.4+f3(vec3(p*2.,0.))*9.)))*smoothstep(.40,.62,f3(vec3(p*7.,uT*.25))); c=mix(c,vec3(.86,.85,.78),bu*.75);
 c=mix(c,uKabut,smoothstep(10.,46.,j)*.75);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` } });
    r.rotation.x = -Math.PI / 2; r.position.set(0, 0, -18); return r;
  }, []);
  const u = (o.material as THREE.ShaderMaterial).uniforms; u.uT.value = t; u.uKuat.value = angin; u.uSinar.value.set(...k.utama.arah); (u.uWarna.value as THREE.Color).copy(W(k.utama.warna)); (u.uKabut.value as THREE.Color).copy(W(k.kabut.warna));
  return <primitive object={o} />;
};

/** Dermaga membujur di x = 0; papannya selebar 2,3 m, tiap papan beda warna, miring, dan panjang. */
const Dermaga: React.FC = () => {
  NODA.uNoda.value = useMemo(() => {
    const w = 512, h = 2048, isi = new Uint8Array(w * h * 4), PX = (x: number) => ((x + 1.2) / 2.4) * w, PZ = (z: number) => ((4.7 - z) / 10) * h;
    const tulis = (x0: number, z0: number, rx: number, rz: number, F: (x: number, z: number) => void) => { for (let j = Math.max(0, Math.floor(PZ(z0 + rz))); j < Math.min(h, PZ(z0 - rz)); j++) for (let i = Math.max(0, Math.floor(PX(x0 - rx))); i < Math.min(w, PX(x0 + rx)); i++) { const x = (i / w) * 2.4 - 1.2, z = 4.7 - (j / h) * 10; o = (j * w + i) * 4; F(x, z); } };
    let o = 0; const isiMaks = (c: number, v: number) => { isi[o + c] = Math.max(isi[o + c], Math.round(255 * Math.max(0, Math.min(1, v)))); };
    // Genangan: mengalir dari mulut ember ke arah jatuhnya, tepinya tidak rata, merembes lebih jauh sepanjang serat papan
    tulis(EMBER.x + 0.62, EMBER.z, 1.1, 0.6, (x, z) => { const u = (x - EMBER.x - 0.62) / 0.60, v = (z - EMBER.z - 0.02) / 0.30; isiMaks(0, 1 - Math.hypot(u, v) * 0.95 + (fbm(x * 5, z * 15) - 0.5) * 0.55); });
    // Jejak: ch 2 = jejak basah Bang Rawi dari perahu; ch 1 = jejak tanah Lala dari ujung dermaga
    const tapak = (x0: number, z0: number, a: number, c: number, kuat: number, s: number) => tulis(x0, z0, 0.2, 0.2, (x, z) => { const dx = x - x0, dz = z - z0, m = dx * Math.cos(a) - dz * Math.sin(a), n = dx * Math.sin(a) + dz * Math.cos(a), lb = (0.048 + 0.014 * Math.max(-1, Math.min(1, n * 14))) * s, d = Math.hypot(m / lb, n / (0.125 * s)), lk = Math.abs(n + 0.035) < 0.014 ? 0.6 : 0; isiMaks(c, kuat * Math.min(1, Math.max(0, (1 - d) * 5)) * (1 - lk) * (0.55 + 0.75 * fbm(x * 26, z * 26))); });
    for (let i = 0; i < 5; i++) { const t = i / 4, a = 0.62, s = i % 2 ? 1 : -1; tapak(-1.06 + 0.5 * t + s * 0.07, -0.98 + 0.86 * t - s * 0.05, a, 2, 1 - t * 0.35, 1); }
    for (let i = 0; i < 17; i++) { const s = i % 2 ? 1 : -1; tapak(0.62 + s * 0.085, -4.7 + i * 0.29, 0.03, 1, 0.8 - i * 0.03, 0.85); }
    for (let i = 0; i < 26; i++) { const x0 = (acak(i + 11) - 0.5) * 2.1, z0 = 4 - acak(i + 41) * 9, R = 0.05 + 0.12 * acak(i + 71); tulis(x0, z0, R * 2, R, (x, z) => isiMaks(1, (1 - Math.hypot((x - x0) / 2, z - z0) / R) * 1.3 * fbm(x * 9 + i, z * 22))); }
    const t = new THREE.DataTexture(isi, w, h, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  }, []);
  const papan = useMemo(() => Array.from({ length: 58 }, (_, i) => ({ p: [(acak(i) - 0.5) * 0.09, LANTAI - 0.03 + (acak(i + 30) - 0.5) * 0.014, 4.6 - i * 0.172] as V3, r: [(acak(i + 60) - 0.5) * 0.03, (acak(i + 90) - 0.5) * 0.022, (acak(i + 120) - 0.5) * 0.012] as V3, s: [1 + (acak(i + 150) - 0.5) * 0.06, 1, 0.94 + acak(i + 180) * 0.06] as V3 })), []);
  const paku = useMemo(() => papan.flatMap((b) => [-0.98, 0.98].map((x) => ({ p: [x, LANTAI + 0.001, b.p[2]] as V3 }))), [papan]);
  const g = useMemo(() => new RoundedBoxGeometry(2.3, 0.06, 0.155, 2, 0.014), []), gp = useMemo(() => new THREE.CylinderGeometry(0.009, 0.009, 0.004, 8), []);
  return <><Banyak g={g} m={lukisan("kayu", "#a98a6c", 1.5, true)} isi={papan} /><Banyak g={gp} m={lukisan("polos", "#4a4240")} isi={paku} bayang={false} />
    {[-0.95, 0.95].map((x) => <Balok key={x} p={[x, LANTAI - 0.13, -0.3]} r={[0, Math.PI / 2, 0]} uk={[9.9, 0.15, 0.12]} warna="#7d6652" />)}
    {[3.4, 1.0, -1.7, -4.4].flatMap((z, i) => [-1.13, 1.13].map((x) => <Tiang key={`${x}${z}`} a={[x, -1.2, z]} b={[x + 0.02 * i, LANTAI + (i % 2 ? 0.5 : 0.86) + (x > 0 ? 0.04 : 0), z]} r={0.085} />))}
    {[-1.13, 1.13].map((x) => <React.Fragment key={x}><Kabel a={[x, LANTAI + 0.75, 1.0]} b={[x, LANTAI + 0.42, -1.7]} turun={0.2} r={0.022} warna="#c2a274" /><Kabel a={[x, LANTAI + 0.42, -1.7]} b={[x, LANTAI + 0.76, -4.4]} turun={0.18} r={0.022} warna="#c2a274" /></React.Fragment>)}
  </>;
};

const Perahu: React.FC<{ p: V3; r: V3; warna: string }> = ({ p, r, warna }) => {
  const b = useMemo(() => { const L = 3.7, F = (u: number, v: number, dalam: number): V3 => { const t = u * 2 - 1, lb = (0.52 - dalam) * (1 - Math.abs(t) ** 2.6) ** 0.7, na = 0.30 * Math.abs(t) ** 2.6, f = v * Math.PI; return [t * (L / 2 - dalam * 1.5), 0.42 + na - Math.sin(f) ** 0.7 * (0.5 - dalam * 0.8) * (1 - 0.35 * Math.abs(t) ** 4), -Math.cos(f) * lb]; }; const mk = (d: number, bk: boolean) => { const pos: number[] = [], ix: number[] = [], nu = 48, nv = 18; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...F(i / nu, j / nv, d)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i, l = k + nu + 1; if (bk) ix.push(k, l, k + 1, k + 1, l, l + 1); else ix.push(k, k + 1, l, k + 1, l + 1, l); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }; const bibir = [0, 1].map((v) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 30 }, (_, i) => new THREE.Vector3(...F(i / 29, v, 0.02)))), 60, 0.035, 8)); const m = [lukisan("kayu", warna, 1.2, false, true).clone(), lukisan("kayu", "#a5815c", 1.2, false, true).clone()]; m.forEach((x, i) => { x.side = THREE.DoubleSide; const s = lukisan("kayu", i ? "#a5815c" : warna, 1.2, false, true); x.onBeforeCompile = s.onBeforeCompile; x.customProgramCacheKey = s.customProgramCacheKey; }); return { luar: mk(0, false), dalam: mk(0.05, true), bibir, m }; }, [warna]);
  return <group position={p} rotation={r}><mesh geometry={b.luar} material={b.m[0]} castShadow receiveShadow /><mesh geometry={b.dalam} material={b.m[1]} receiveShadow />{b.bibir.map((g, i) => <mesh key={i} geometry={g} material={lukisan("kayu", "#e2c48c", 1, false, true)} castShadow />)}
    {[-0.85, 0, 0.85].map((x) => <Balok bergerak key={x} p={[x, 0.36, 0]} r={[0, Math.PI / 2, 0]} uk={[0.94, 0.045, 0.24]} warna="#b89468" />)}
    <Balok bergerak p={[0.35, 0.44, 0.05]} r={[0.02, 0.16, 0.03]} uk={[2.2, 0.035, 0.045]} warna="#cfa873" /></group>;
};

/** Kain jemuran: tergantung di sisi atas, terdorong searah angin (+x), beriak ke ujung bawah. */
export const Kain: React.FC<{ p: V3; warna: string; t: number; angin: number }> = ({ p, warna, t, angin }) => {
  const g = useMemo(() => { const g0 = new THREE.PlaneGeometry(0.38, 0.52, 10, 12).translate(0, -0.26, 0), q = g0.getAttribute("position"); for (let i = 0; i < q.count; i++) { const x = q.getX(i), v = -q.getY(i) / 0.52; q.setXYZ(i, x + 0.2 * angin * v * v, q.getY(i) + 0.05 * angin * v * v, angin * v * (0.10 + 0.07 * Math.sin(v * 6 - t * 6 + x * 5))); } g0.computeVertexNormals(); return g0; }, [t, angin]);
  return <mesh position={p} geometry={g} castShadow receiveShadow><meshStandardMaterial color={warna} side={THREE.DoubleSide} roughness={0.95} /></mesh>;
};
/** Poster tempel di dinding papan: lapisan tipis dengan tepi sobek dan warna pudar. */
const Poster: React.FC<{ p: V3 }> = ({ p }) => { const peta = useMemo(() => kanvas(256, 340, (c) => { c.beginPath(); c.moveTo(8, 10); for (let i = 1; i < 12; i++) c.lineTo(8 + i * 20, 8 + acak(i) * 7); c.lineTo(248, 250); c.lineTo(206, 300); c.lineTo(214, 330); for (let i = 1; i < 10; i++) c.lineTo(214 - i * 21, 326 + acak(i + 20) * 8); c.closePath(); c.fillStyle = "#ead9b2"; c.fill(); c.save(); c.clip(); c.fillStyle = "#c4553a"; c.fillRect(0, 0, 256, 92); c.fillStyle = "#4b7f88"; c.beginPath(); c.moveTo(40, 230); c.quadraticCurveTo(128, 300, 216, 230); c.lineTo(196, 224); c.quadraticCurveTo(128, 246, 60, 224); c.fill(); c.fillStyle = "#f4ead0"; c.font = "bold 44px Lilita, sans-serif"; c.textAlign = "center"; c.fillText("LOMBA", 128, 48); c.fillText("DAYUNG", 128, 88); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(110,80,50,${0.05 + 0.12 * acak(i + 60)})`; c.beginPath(); c.arc(acak(i) * 256, acak(i + 9) * 340, 6 + 24 * acak(i + 33), 0, 7); c.fill(); } c.restore(); }), []); return <mesh position={p} rotation={[0, 0, 0.05]} receiveShadow><planeGeometry args={[0.44, 0.58]} /><meshStandardMaterial map={peta} alphaTest={0.5} roughness={0.95} polygonOffset polygonOffsetFactor={-2} /></mesh>; };
/** Ember seng: berdiri, lalu terguling searah angin dan tetap terguling. */
const Ember: React.FC<{ miring: number }> = ({ miring }) => { const g = useMemo(() => new THREE.LatheGeometry([[0, 0.012], [0.125, 0.012], [0.13, 0], [0.142, 0.1], [0.146, 0.104], [0.15, 0.17], [0.154, 0.174], [0.166, 0.29], [0.176, 0.296], [0.17, 0.302], [0.156, 0.29], [0.12, 0.02], [0, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 40), []); return <group position={[EMBER.x + 0.13, LANTAI + 0.006, EMBER.z]} rotation={[0, 0, -miring * 0.92]}><group position={[-0.13, 0, 0]}><mesh geometry={g} material={lukisan("seng", "#8fa3a8", 1, false, true)} castShadow receiveShadow />{miring < 0.3 && <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.158, 32]} /><meshStandardMaterial color="#35565a" roughness={0.06} /></mesh>}<mesh position={[0, 0.29, 0]} rotation={[1.15, 0, 0]} material={lukisan("polos", "#54606a", 1, false, true)} castShadow><torusGeometry args={[0.172, 0.007, 8, 40, Math.PI]} /></mesh></group></group>; };
/** Asap dapur: naik, melebar, dan terbawa angin yang sama. */
export const Asap: React.FC<{ p: V3; t: number; angin: number }> = ({ p, t, angin }) => { const peta = useMemo(() => kanvas(128, 128, (c) => { for (let i = 0; i < 14; i++) { const x = 64 + (acak(i) - 0.5) * 50, y = 64 + (acak(i + 5) - 0.5) * 50, g = c.createRadialGradient(x, y, 2, x, y, 32); g.addColorStop(0, "rgba(255,255,255,.22)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); } }), []); return <>{Array.from({ length: 20 }, (_, i) => { const u = (i / 20 + t * 0.09) % 1; return <sprite key={i} position={[p[0] + 2.6 * angin * u ** 1.4 + 0.15 * Math.sin(i * 3 + t), p[1] + 3.1 * u, p[2]]} scale={0.5 + 2.2 * u}><spriteMaterial map={peta} color="#efe6df" transparent opacity={0.55 * Math.min(1, u * 8) * (1 - u) ** 1.2} rotation={i * 2.1 + t * 0.2} depthWrite={false} /></sprite>; })}</>; };
/** Daun kering terbang searah angin. */
const DaunTerbang: React.FC<{ t: number; angin: number }> = ({ t, angin }) => { const g = useMemo(() => new THREE.CircleGeometry(0.055, 8).scale(0.5, 1, 1), []); return <>{Array.from({ length: 13 }, (_, i) => { const u = (acak(i + 3) + t * 0.13) % 1; return <mesh key={i} geometry={g} position={[-4 + 8.5 * u, 1.3 + 2.7 * acak(i + 13) + 0.25 * Math.sin(t * 3 + i) - 0.5 * u, -0.9 - 4.5 * acak(i + 23)]} rotation={[t * 3 + i, i * 2 + t * 2, 0.8 * angin]} castShadow><meshStandardMaterial color={["#b98a3a", "#8f9a45", "#a8673a"][i % 3]} side={THREE.DoubleSide} roughness={0.9} /></mesh>; })}</>; };

/** Rumah panggung: dinding papan, atap ijuk berlapis, jendela menyala, tangga, serambi. */
const RumahPanggung: React.FC<{ p: V3; r: number; dinding: string; atap: string; s?: number; nyala?: number; t: number; angin: number }> = ({ p, r, dinding, atap, s = 1, nyala = 1, t, angin }) => {
  const papan = useMemo(() => Array.from({ length: 23 }, (_, i) => i), []);
  const lembar = useMemo(() => [-1, 1].flatMap((d) => Array.from({ length: 9 * 13 }, (_, i) => { const b = Math.floor(i / 13), k = i % 13, t = b / 9; return { p: [-2.52 + k * 0.42 + (acak(i + d * 9) - 0.5) * 0.08, 3.98 - t * 1.52 + 0.03 * acak(i + 7), d * (0.12 + t * 2.0)] as V3, r: [d * (0.62 + 0.05 * acak(i)), (acak(i + 50) - 0.5) * 0.05, (acak(i + 5) - 0.5) * 0.06] as V3, s: [1, 1, 0.9 + 0.3 * acak(i + 80)] as V3 }; })), []);
  const g = useMemo(() => new RoundedBoxGeometry(0.46, 0.06, 0.42, 1, 0.02), []);
  return <group position={p} rotation={[0, r, 0]} scale={s}>
    {[-2, 0, 2].flatMap((x) => [-1.3, 1.3, 2.3].map((z) => <Tiang key={`${x}${z}`} a={[x, -1.6, z]} b={[x, z > 2 ? 2.5 : 1.1, z]} r={0.09} />))}
    <Balok p={[0, 1.08, 0.45]} uk={[4.7, 0.12, 4.0]} warna="#8d725a" />
    {papan.map((i) => { const y = 1.24 + (i % 12) * 0.145, dpn = i < 12; return dpn ? <React.Fragment key={i}>{[[-1.55, 1.3], [0.32, 0.72], [1.9, 0.6]].map(([x, l]) => <Balok key={x} p={[x, y, 1.3]} uk={[l + (x === 0.32 && (i % 12 < 4 || i % 12 > 9) ? 0 : 0), 0.15, 0.05]} r={[0.05, 0, 0]} warna={dinding} />)}{(i % 12 < 4 || i % 12 > 9) && <Balok p={[1.15, y, 1.3]} uk={[1.0, 0.15, 0.05]} r={[0.05, 0, 0]} warna={dinding} />}</React.Fragment> : <React.Fragment key={i}>{[-2.2, 2.2].map((x) => <Balok key={x} p={[x, 1.24 + (i - 12) * 0.16, 0]} r={[0, Math.PI / 2, 0]} uk={[2.6, 0.165, 0.05]} warna={dinding} />)}</React.Fragment>; })}
    <Balok p={[0, 2.1, -1.3]} uk={[4.4, 1.9, 0.06]} warna={dinding} />
    <mesh position={[1.15, 2.2, 1.24]}><planeGeometry args={[0.9, 0.85]} /><meshBasicMaterial color={new THREE.Color("#ffb757").multiplyScalar(0.35 + 0.9 * nyala)} /></mesh>
    {[0.68, 1.15, 1.62].map((x) => <Balok key={x} p={[x, 2.2, 1.33]} uk={[0.06, 0.95, 0.07]} warna="#6d5442" />)}{[1.76, 2.2, 2.64].map((y) => <Balok key={y} p={[1.15, y, 1.34]} uk={[1.06, 0.06, 0.08]} warna="#6d5442" />)}
    <mesh position={[-0.46, 2.05, 1.18]}><planeGeometry args={[0.92, 1.8]} /><meshBasicMaterial color="#2b1c1c" /></mesh>
    <Balok p={[-0.46, 2.98, 1.34]} uk={[1.1, 0.09, 0.09]} warna="#6d5442" />
    {[-1, 1].map((d) => <mesh key={d} position={[d * 2.26, 3.15, 0]} rotation={[0, d * Math.PI / 2, 0]} material={lukisan("kayu", dinding)}><shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-1.45, -0.2), new THREE.Vector2(1.45, -0.2), new THREE.Vector2(0, 0.86)])]} /></mesh>)}
    <Banyak g={g} m={lukisan("ijuk", atap, 1.6)} isi={lembar} /><Tiang a={[-2.7, 4.06, 0]} b={[2.7, 4.06, 0]} r={0.1} warna="#6d5442" />
    {[-2.2, -1.4, 0.9, 1.55, 2.2].map((x) => <Tiang key={x} a={[x, 1.1, 2.36]} b={[x, 1.72, 2.36]} r={0.035} />)}<Tiang a={[-2.2, 1.74, 2.36]} b={[-1.3, 1.74, 2.36]} r={0.04} /><Tiang a={[0.8, 1.74, 2.36]} b={[2.25, 1.74, 2.36]} r={0.04} />
    {[0, 1, 2, 3, 4].map((i) => <Balok key={i} p={[-0.35, 0.95 - i * 0.24, 2.6 + i * 0.2]} uk={[0.95, 0.05, 0.2]} warna="#9a7d62" />)}
    <Poster p={[1.93, 2.32, 1.345]} />
    {["#c65f4e", "#e9dcc0", "#4f86a0"].map((w, i) => <Kain key={w} p={[1.0 + i * 0.46, 1.75, 2.42]} warna={w} t={t + i * 0.7} angin={angin} />)}
  </group>;
};

export const Pohon: React.FC<{ p: V3; t: number; lebar: number; benih: number; warna: string; daun?: number; condong?: number }> = ({ p, t, lebar, benih, warna, daun = 1500, condong = 0 }) => {
  const b = useMemo(() => {
    const R = (n: number) => acak(n + benih * 61.7), pucuk: V3[] = [], dahan: { a: V3; b: V3; r: number }[] = [], tengah: V3 = [condong * 0.5, t * 0.5, 0];
    dahan.push({ a: [0, -0.3, 0], b: [condong * 0.18, t * 0.26, 0.05], r: 0.058 * t ** 0.8 }, { a: [condong * 0.18, t * 0.25, 0.05], b: tengah, r: 0.045 * t ** 0.8 });
    for (let i = 0; i < 8; i++) { const a = i * 2.4 + R(i), l = lebar * (0.45 + 0.6 * R(i + 9)), u: V3 = [condong + Math.cos(a) * l, t * (0.6 + 0.36 * R(i + 20)), Math.sin(a) * l * 0.85]; dahan.push({ a: tengah, b: tengah.map((q, j) => q + (u[j] - q) * 0.78) as V3, r: 0.017 * t ** 0.8 }); pucuk.push(u); }
    pucuk.push([condong, t * 0.98, 0]);
    const isi: { p: V3; r: V3; s: number }[] = [], arah: V3[] = [], v = new THREE.Vector3();
    for (let i = 0; i < daun; i++) { const c = pucuk[i % pucuk.length], f = R(i + 100) * 6.283, z = R(i + 2100) * 2 - 1, q = Math.sqrt(1 - z * z), rr = lebar * (0.37 + 0.18 * R((i % pucuk.length) + 44)) * (0.72 + 0.34 * R(i + 4100)); v.set(Math.cos(f) * q, z * 0.72, Math.sin(f) * q); isi.push({ p: [c[0] + v.x * rr, c[1] + v.y * rr, c[2] + v.z * rr], r: [(R(i + 6000) - 0.5) * 2.2, R(i + 7000) * 6.28, (R(i + 8000) - 0.5) * 2.4], s: 0.42 + 0.3 * R(i + 9000) }); v.y += 0.25; arah.push(v.normalize().toArray() as V3); }
    return { dahan, isi, arah, g: new THREE.PlaneGeometry(1, 1).translate(0, 0.35, 0), m: daunan(petaRanting(), warna, 0.07, true) };
  }, [benih]);
  return <group position={p}>{b.dahan.map((d, i) => <Tiang key={i} {...d} warna="#7a6654" />)}<Banyak {...b} /></group>;
};
export const Palem: React.FC<{ p: V3; t: number; benih: number; condong?: number }> = ({ p, t, benih, condong = 0.6 }) => {
  const b = useMemo(() => { const g = new THREE.PlaneGeometry(2.5, 0.72, 16, 2).translate(1.25, 0, 0), q = g.getAttribute("position"), uv = g.getAttribute("uv"); for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); q.setXYZ(i, x * (1 - 0.05 * x), 0.5 * x - 0.36 * x * x - Math.abs(y) * 0.42, y); uv.setXY(i, x / 2.5, uv.getY(i)); } g.computeVertexNormals(); return { g, m: daunan(petaPelepah(), "#7f9b4a", 0.12), isi: Array.from({ length: 19 }, (_, i) => ({ p: [condong, t, 0] as V3, r: [0, i * 2.4 + acak(i + benih), (acak(i + benih * 5) - 0.6) * 1.0] as V3, s: 0.85 + 0.35 * acak(i + 7) })) }; }, []);
  return <group position={p}><Tiang a={[0, -0.3, 0]} b={[condong * 0.35, t * 0.5, 0]} r={0.13} warna="#8d7c69" /><Tiang a={[condong * 0.35, t * 0.48, 0]} b={[condong, t, 0]} r={0.11} warna="#8d7c69" /><Banyak {...b} />{[0, 1, 2, 3].map((i) => <mesh key={i} position={[condong + Math.cos(i * 1.6) * 0.17, t - 0.14, Math.sin(i * 1.6) * 0.17]} material={lukisan("polos", "#8a7a3a")} castShadow><sphereGeometry args={[0.13, 14, 12]} /></mesh>)}</group>;
};
const Rumputan: React.FC = () => {
  const b = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.035, 1, 1, 6).translate(0, 0.5, 0), q = g.getAttribute("position"); for (let i = 0; i < q.count; i++) { const y = q.getY(i); q.setX(i, q.getX(i) * (1 - y * 0.92)); q.setZ(i, 0.32 * y * y); } g.computeVertexNormals();
    const helai: { p: V3; r: V3; s: V3 }[] = [], tinggi: typeof helai = [];
    for (let i = 0; i < 9500; i++) { const kn = i % 5 > 1, z = 5.5 - acak(i) * 22, d = 0.35 + acak(i + 20000) ** 1.6 * 5.5, x = kn ? tepiKanan(z) + d : tepiKiri(z) - d; if (fbm(x * 0.8, z * 0.8) < 0.42) continue; const s = 0.14 + 0.24 * acak(i + 50000); helai.push({ p: [x, tinggiTanah(x, z) - 0.02, z], r: [0, acak(i + 70000) * 6.28, 0], s: [1, s, s] }); }
    for (let c = 0; c < 26; c++) { const kn = c % 2 === 0, z0 = 4.6 - acak(c + 300) * 17; for (let i = 0; i < 34; i++) { const z = z0 + (acak(c * 50 + i) - 0.5) * 0.9, x = (kn ? tepiKanan(z) - 0.15 : tepiKiri(z) + 0.15) + (acak(c * 70 + i + 9) - 0.5) * 0.7, s = 0.7 + 0.75 * acak(c * 90 + i); tinggi.push({ p: [x, Math.min(0, tinggiTanah(x, z)) - 0.05, z], r: [0, acak(c * 33 + i) * 6.28, 0], s: [1.15, s, s] }); } }
    return { g, helai, tinggi, m: daunan(null, "#7f9a45", 0.07), m2: daunan(null, "#8f9f52", 0.13) };
  }, []);
  return <><Banyak g={b.g} m={b.m} isi={b.helai} bayang={false} /><Banyak g={b.g} m={b.m2} isi={b.tinggi} /></>;
};
export const Bukit: React.FC = () => { const k = useCahaya(); return <>{[[-42, 7.5, "#6f8f86", 0.25, 1], [-60, 12, "#86a0a6", 0.45, 7], [-84, 19, "#9bafbd", 0.6, 13]].map(([z, t, w, kb, s]) => <Lereng key={s as number} z={z as number} t={t as number} s={s as number} warna={new THREE.Color(w as string).lerp(W(k.kabut.warna), kb as number)} />)}</>; };
const Lereng: React.FC<{ z: number; t: number; s: number; warna: THREE.Color }> = ({ z, t, s, warna }) => { const g = useMemo(() => { const g0 = new THREE.PlaneGeometry(170, 1, 220, 10), p = g0.getAttribute("position"); for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = p.getY(i) + 0.5; p.setXYZ(i, x, -1 + v * t * (0.4 + 1.1 * fbm(x * 0.045 + s, s) + 0.10 * n2(x * 0.9, s)), v * -7); } g0.computeVertexNormals(); return g0; }, []); return <mesh position={[0, 0, z]} geometry={g}><meshBasicMaterial color={warna} fog={false} /></mesh>; };

/** Kabut tipis di muka air dan berkas matahari yang menembusnya, searah sumber cahaya. */
const Udara: React.FC<{ t: number }> = ({ t }) => {
  const k = useCahaya();
  const b = useMemo(() => {
    const V = "varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }";
    const m = (f: string, tambah: boolean) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: tambah ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uT: { value: 0 }, uW: { value: new THREE.Color() }, uS: { value: 0 } }, vertexShader: V, fragmentShader: `uniform float uT,uS; uniform vec3 uW; varying vec2 vU; varying vec3 vW; ${DERAU}\nvoid main(){ ${f} }` });
    return { kabut: m("float a=f3(vec3(vW.x*.22-uT*.05,vW.y*.9,vW.z*.2+uT*.02)); a=smoothstep(.34,.72,a)*smoothstep(0.,.25,vU.y)*smoothstep(1.,.35,vU.y)*smoothstep(0.,.2,vU.x)*smoothstep(1.,.8,vU.x); gl_FragColor=vec4(uW,a*.17);", false), sinar: m("float x=vU.x; float g=smoothstep(.40,.75,n3(vec3(x*9.+uS,uT*.06,uS))); float a=g*smoothstep(0.,.18,x)*smoothstep(1.,.82,x)*smoothstep(0.,.3,vU.y)*smoothstep(1.,.55,vU.y)*(.6+.6*f3(vec3(vW.xy*.7,uT*.1))); gl_FragColor=vec4(uW*a*.075,1.);", true) };
  }, []);
  for (const m of Object.values(b)) m.uniforms.uT.value = t;
  (b.kabut.uniforms.uW.value as THREE.Color).setRGB(k.kabut.warna[0] * 0.95, k.kabut.warna[1] * 0.93, k.kabut.warna[2] * 0.95); (b.sinar.uniforms.uW.value as THREE.Color).setRGB(...k.utama.warna);
  const a = k.utama.arah, sudut = Math.atan2(a[1], a[0]);
  return <>{[-7, -10, -14, -19].map((z, i) => <mesh key={z} position={[-1, 0.75 + i * 0.25, z]} material={b.kabut}><planeGeometry args={[34, 2.6 + i * 0.7]} /></mesh>)}
    {[-5.5, -8, -11.5].map((z, i) => <mesh key={z} position={[-1.5 + i * 1.2, 3.1, z]} rotation={[0, 0, sudut - Math.PI / 2 - 0.35]} material={b.sinar}><planeGeometry args={[9, 13]} /></mesh>)}</>;
};

const Lentera: React.FC<{ p: V3; t: number; angin: number }> = ({ p, t, angin }) => { const n = 0.9 + 0.1 * Math.sin(t * 9) * Math.sin(t * 5.3); return <group position={p} rotation={[0, 0, 0.14 * angin + Math.sin(t * 3.1) * 0.05]}>
  <Kabel a={[0, 0, 0]} b={[0, 0.16, 0]} turun={0} r={0.008} /><mesh position={[0, -0.02, 0]} material={lukisan("seng", "#5b6b70", 1, false, true)} castShadow><coneGeometry args={[0.12, 0.09, 20]} /></mesh><mesh position={[0, -0.16, 0]}><cylinderGeometry args={[0.07, 0.085, 0.2, 18]} /><meshBasicMaterial color={new THREE.Color("#ffa53c").multiplyScalar(1.25 * n)} /></mesh><mesh position={[0, -0.29, 0]} material={lukisan("seng", "#5b6b70", 1, false, true)} castShadow><cylinderGeometry args={[0.095, 0.1, 0.06, 20]} /></mesh>
  {[0, 1, 2, 3].map((i) => <Tiang key={i} a={[Math.cos(i * 1.57 + 0.4) * 0.092, -0.27, Math.sin(i * 1.57 + 0.4) * 0.092]} b={[Math.cos(i * 1.57 + 0.4) * 0.086, -0.05, Math.sin(i * 1.57 + 0.4) * 0.086]} r={0.006} warna="#4a4a4c" />)}<pointLight position={[0, -0.16, 0.1]} color="#ffb45a" intensity={1.6 * n} distance={3} /></group>; };
export const Gentong: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => { const g = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.17, 0], [0.25, 0.12], [0.29, 0.28], [0.25, 0.45], [0.17, 0.53], [0.21, 0.58], [0.18, 0.59], [0.14, 0.53], [0.1, 0.4]].map(([x, y]) => new THREE.Vector2(x, y)), 34), []); return <mesh position={p} scale={s} geometry={g} material={lukisan("batu", "#b8714e")} castShadow receiveShadow />; };
/** Jala dijemur di antara dua tiang; lubangnya benar-benar tembus. */
const Jala: React.FC<{ p: V3; r: number; t: number; angin: number }> = ({ p, r, t, angin }) => { const b = useMemo(() => ({ peta: (() => { const k = kanvas(256, 256, (c) => { c.strokeStyle = "#e6e0cc"; c.lineWidth = 9; for (let i = -8; i < 17; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 256, 256); c.stroke(); c.beginPath(); c.moveTo(i * 32, 256); c.lineTo(i * 32 + 256, 0); c.stroke(); } }); k.wrapS = k.wrapT = THREE.RepeatWrapping; k.repeat.set(3, 1.8); return k; })(), g: new THREE.PlaneGeometry(2.4, 1.3, 30, 14) }), []); const g = useMemo(() => { const q = b.g.clone(), a = q.getAttribute("position"); for (let i = 0; i < a.count; i++) { const x = a.getX(i), v = 0.5 - a.getY(i) / 1.3; a.setY(i, a.getY(i) - 0.16 * (1 - (x / 1.2) ** 2) * (0.6 + v * 0.4)); a.setZ(i, v * angin * (0.22 + 0.07 * Math.sin(x * 5 - t * 4) + 0.05 * Math.sin(t * 2.1 + x * 2))); } q.computeVertexNormals(); return q; }, [t, angin]); return <group position={p} rotation={[0, r, 0]}><Tiang a={[-1.25, -0.6, 0]} b={[-1.22, 1.75, 0]} r={0.045} /><Tiang a={[1.25, -0.6, 0]} b={[1.28, 1.7, 0]} r={0.045} /><Tiang a={[-1.3, 1.62, 0]} b={[1.36, 1.6, 0]} r={0.03} /><mesh geometry={g} position={[0, 0.98, 0]} castShadow><meshStandardMaterial map={b.peta} color="#7fa3a0" alphaTest={0.4} side={THREE.DoubleSide} roughness={0.9} /></mesh></group>; };
const Burung: React.FC<{ t: number }> = ({ t }) => <>{Array.from({ length: 7 }, (_, i) => { const k = Math.sin(t * 7 + i * 1.7) * 0.5, x = -9 + i * 1.1 + t * 0.8 + acak(i) * 2, y = 9.2 + acak(i + 4) * 2.2, z = -30 - acak(i + 8) * 5; return <group key={i} position={[x, y, z]}>{[-1, 1].map((s) => <mesh key={s} rotation={[0.2, 0, s * (0.3 + k * 0.6)]} position={[s * 0.12, 0.04, 0]} scale={[1.3, 0.22, 1]}><circleGeometry args={[0.24, 3, s > 0 ? 0 : Math.PI]} /><meshBasicMaterial color="#4d5468" side={THREE.DoubleSide} /></mesh>)}</group>; })}</>;
/** Debu berkilau dan daun yang melayang; letaknya fungsi murni waktu. */
const Butiran: React.FC<{ t: number }> = ({ t }) => { const isi = useMemo(() => Array.from({ length: 70 }, (_, i) => i), []); return <>{isi.map((i) => { const u = (acak(i) + t * 0.012 * (1 + acak(i + 3))) % 1, p: V3 = [-3.2 + u * 6.8, 0.8 + acak(i + 11) * 2.6 + 0.1 * Math.sin(t + i), -0.8 - acak(i + 22) * 5]; return <mesh key={i} position={p} scale={0.003 + 0.004 * acak(i + 33)}><sphereGeometry args={[1, 6, 5]} /><meshBasicMaterial color="#fff0c4" transparent opacity={0.6} depthWrite={false} /></mesh>; })}</>; };

export const DermagaDunia: React.FC<{ f: number; keadaan?: KeadaanDermaga }> = ({ f, keadaan }) => {
  const { t, angin, miring, basah } = keadaan ?? keadaanDermaga(f);
  NODA.uBasah.value = basah; ANGIN.uKuat.value = angin; ANGIN.uAir.value = 1;
  const k = useCahaya();
  ANGIN.uT.value = t; ANGIN.uSinar.value.set(...k.utama.arah); ANGIN.uWarnaSinar.value.copy(W(k.utama.warna)).multiplyScalar(0.25 + 0.2 * k.utama.kuat);
  const goyang = Math.sin(t * 1.1) * 0.02;
  return <>
    <Tanah /><Air t={t} angin={angin} /><Ember miring={miring} /><Asap p={[5.6, 4.1, -11]} t={t} angin={angin} /><DaunTerbang t={t} angin={angin} /><Dermaga /><Rumputan /><Bukit />
    <Perahu p={[-2.35, -0.1 + goyang, -1.5]} r={[Math.sin(t * 0.9) * 0.03, 1.42, Math.sin(t * 0.7) * 0.02]} warna="#3f7f8c" />
    <Perahu p={[-3.9, -0.1 - goyang, -6.4]} r={[0, 0.7, 0]} warna="#b5563f" />
    <Kabel a={[-1.12, LANTAI + 0.35, -1.7]} b={[-2.15, 0.62, -3.15]} turun={0.18} r={0.018} warna="#d9bf8c" />
    <RumahPanggung p={[4.4, 0.35, -10.2]} r={-0.5} dinding="#b58d68" atap="#75614f" t={t} angin={angin} />
    <RumahPanggung p={[-7.6, 0.3, -15.5]} r={0.62} dinding="#8fa39a" atap="#7a5f50" s={0.95} nyala={0.7} t={t} angin={angin} />
    <RumahPanggung p={[2.0, 0.2, -23]} r={-0.1} dinding="#a88a78" atap="#6e6258" s={0.9} nyala={0.8} t={t} angin={angin} />
    <Pohon p={[5.0, 0.8, -4.6]} t={5.6} lebar={2.3} benih={3} warna="#8ba84e" daun={2100} condong={-0.7} />
    <Pohon p={[-9.2, 0.8, -9.4]} t={6.4} lebar={2.7} benih={8} warna="#7c9c50" daun={3300} condong={0.6} />
    <Pohon p={[8.8, 0.9, -15]} t={7.4} lebar={3} benih={12} warna="#849f55" daun={1500} />
    <Pohon p={[-4.4, 0.7, -24]} t={7} lebar={3.1} benih={17} warna="#86a05c" daun={2000} />
    <Palem p={[7.6, 0.8, -8.4]} t={6.6} benih={2} condong={-1.1} /><Palem p={[-10.6, 0.8, -14]} t={7.4} benih={5} condong={1.2} /><Palem p={[-1.0, 0.7, -27]} t={7.6} benih={9} condong={0.8} />
    <Jala p={[3.55, 0.9, -1.2]} r={-0.95} t={t} angin={angin} />
    <Tiang a={[1.15, 0.2, -1.72]} b={[1.17, LANTAI + 1.95, -1.72]} r={0.06} /><Tiang a={[1.2, LANTAI + 1.82, -1.72]} b={[0.72, LANTAI + 1.9, -1.72]} r={0.035} /><Lentera p={[0.76, LANTAI + 1.7, -1.72]} t={t} angin={angin} />
    <Gentong p={[-0.82, LANTAI, -2.6]} s={0.95} /><Gentong p={[-0.42, LANTAI, -3.1]} s={0.72} />
    <Balok p={[0.75, LANTAI + 0.17, -4.05]} r={[0, 0.25, 0]} uk={[0.62, 0.34, 0.46]} warna="#b08b5e" /><Balok p={[0.77, LANTAI + 0.46, -4.08]} r={[0, -0.12, 0]} uk={[0.5, 0.24, 0.38]} warna="#94755a" />
    <Udara t={t} /><Burung t={t} /><Butiran t={t} />
  </>;
};
