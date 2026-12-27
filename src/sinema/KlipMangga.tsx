// Klip uji 5 detik: menunggu mangga jatuh. Gerak dan waktunya dari mangga.ts.
import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { SuaraAdegan } from "../AudioSystem/SuaraAdegan";
import { acak, BayanganSentuh, kanvas, V3 } from "./kampung/bahan";
import { GangDunia } from "./kampung/GangDunia";
import { ARAH, GAGANG, kameraMangga, keBidang, keDunia, keranjang, LEPASAN, mangga, sikap, TINGGI_GAGANG } from "./mangga";
import { Stickman } from "./Stickman";
import { useTungguDunia } from "./UjiGaya";

const bentukMangga = (() => {
  const g = new THREE.SphereGeometry(0.085, 28, 20), p = g.attributes.position, w = new Float32Array(p.count * 3), a = new THREE.Color("#7f9a2e"), b = new THREE.Color("#e5a325"), c = new THREE.Color("#c8532c"), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 0.085, x = p.getX(i) / 0.085;
    q.copy(b).lerp(a, THREE.MathUtils.smoothstep(y, -0.2, 0.9)).lerp(c, 0.55 * THREE.MathUtils.smoothstep(x - y * 0.4, 0.2, 1.1));
    w.set([q.r, q.g, q.b], i * 3);
    p.setXYZ(i, p.getX(i) * (1 + 0.1 * y) + 0.014 * y * y, p.getY(i) * 1.22, p.getZ(i) * 0.92);
  }
  g.setAttribute("color", new THREE.BufferAttribute(w, 3)); g.computeVertexNormals(); return g;
})();
const Mangga1: React.FC<{ p: V3; putar: number }> = ({ p, putar }) => (
  <group position={keDunia(p)} rotation={[0, ARAH, 0]}><group rotation={[0.2, 0, putar]}>
    <mesh geometry={bentukMangga} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.48} userData={{ bergerak: true }} /></mesh>
    <mesh position={[0.014, 0.115, 0]} rotation={[0, 0, -0.2]} castShadow><cylinderGeometry args={[0.005, 0.007, 0.04, 6]} /><meshStandardMaterial color="#5a4326" /></mesh>
  </group></group>
);

const Keranjang: React.FC<{ p: V3; miring: number }> = ({ p, miring }) => {
  const anyam = useMemo(() => { const t = kanvas(512, 128, (c) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 8; j++) { const v = 0.8 + acak(i * 9 + j) * 0.25, n = (i + j) % 2; c.fillStyle = `rgb(${196 * v},${148 * v},${84 * v})`; c.fillRect(i * 16, j * 16, 16, 16); const g = n ? c.createLinearGradient(i * 16, 0, i * 16 + 16, 0) : c.createLinearGradient(0, j * 16, 0, j * 16 + 16); g.addColorStop(0, "rgba(60,32,10,.7)"); g.addColorStop(0.35, "rgba(255,230,170,.12)"); g.addColorStop(1, "rgba(60,32,10,.7)"); c.fillStyle = g; c.fillRect(i * 16, j * 16, 16, 16); } }); t.wrapS = THREE.RepeatWrapping; return t; }, []);
  return (
    <group position={keDunia(p)} rotation={[0, ARAH, 0]}><group rotation={[0, 0, miring]}>
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.15, 0.2, 36, 1, true]} /><meshStandardMaterial map={anyam} side={THREE.DoubleSide} roughness={0.85} userData={{ bergerak: true }} /></mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow><circleGeometry args={[0.157, 30]} /><meshStandardMaterial color="#8d6535" side={THREE.DoubleSide} userData={{ bergerak: true }} /></mesh>
      {[[0.2, 0.2], [0.004, 0.152]].map(([y, r]) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><torusGeometry args={[r, 0.013, 8, 40]} /><meshStandardMaterial color="#a97a43" roughness={0.8} userData={{ bergerak: true }} /></mesh>)}
      {[-1, 1].map((d) => <mesh key={d} position={[d * 0.2, TINGGI_GAGANG, 0]} castShadow><torusGeometry args={[0.036, 0.009, 8, 20]} /><meshStandardMaterial color="#8d6535" roughness={0.8} userData={{ bergerak: true }} /></mesh>)}
    </group></group>
  );
};

/** Daun ikut rontok saat mangga lepas: melayang berayun, bukan jatuh lurus. */
const Rontok: React.FC<{ f: number }> = ({ f }) => <>{LEPASAN.flatMap((l, k) => Array.from({ length: 4 }, (_, i) => {
  const n = k * 10 + i, t = (f - l.f - i * 2) / 30, y = 3.6 - (0.95 + acak(n) * 0.5) * t; if (t < 0 || y < 0.02) return null;
  const p: V3 = [l.x + (acak(n + 1) - 0.5) * 0.7 + 0.16 * Math.sin(t * 5 + n), y, l.z - 0.15 + (acak(n + 2) - 0.5) * 0.5];
  return <mesh key={n} position={keDunia(p)} rotation={[t * 3 + n, n, Math.cos(t * 5 + n) * 0.8]} scale={[0.028, 0.075, 1]} castShadow><circleGeometry args={[1, 10]} /><meshStandardMaterial color={["#6f8a35", "#a8923a", "#557030"][i % 3]} side={THREE.DoubleSide} roughness={0.8} userData={{ daun: "helai" }} /></mesh>;
}))}</>;

export const KlipMangga: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), selesai = useTungguDunia();
  const s = sikap(f), k = keranjang(f), m = mangga(f);
  const tangan = [-1, 1].map((d) => { const c = Math.cos(k.miring), q = Math.sin(k.miring), x = d * GAGANG; return keBidang(f, [k.p[0] + x * c - TINGGI_GAGANG * q, k.p[1] + x * q + TINGGI_GAGANG * c, k.p[2]]); }) as [[number, number], [number, number]];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.1, far: 300 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <GangDunia gaya="stilisasi" sudut={kameraMangga(f)} jam={15.6} lapang masjid selesai={selesai} kabur={5} pendar={0.22}>
          {[-0.19, 0.19].map((x) => <BayanganSentuh key={x} pos={keDunia([x, 0.016, 0.02])} uk={[0.34, 0.34]} kuat={0.75} />)}
          <Stickman pos={keDunia([0, 0, 0])} arah={ARAH} s={s} tangan={tangan} />
          <Keranjang {...k} />
          {m.map((q, i) => <Mangga1 key={i} {...q} />)}
          <Rontok f={f} />
        </GangDunia>
      </ThreeCanvas>
      <SuaraAdegan nama="mangga" />
    </AbsoluteFill>
  );
};
