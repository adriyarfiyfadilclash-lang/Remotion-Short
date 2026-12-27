// Benda lukis untuk dunia stickman: tekstur digambar sendiri (bukan foto), dipakai video truk dan hajatan.
import React, { useMemo } from "react";
import * as THREE from "three";
import { BayanganSentuh, V3, acak, kanvas } from "./kampung/bahan";
import { Papan, useKayu } from "./PantaiDunia";

/** Bidang berbintik halus: semen, tanah, aspal, cat tembok. `ulang` = lebar satu petak dalam meter. */
export const useLukis = (dasar: string, noda: string[], benih = 1, opsi: { bintik?: number; besar?: number; ulang?: [number, number]; kasar?: number; garis?: (c: CanvasRenderingContext2D) => void } = {}) => useMemo(() => {
  const t = kanvas(512, 512, (c) => {
    c.fillStyle = dasar; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < (opsi.besar ?? 26); i++) { const x = acak(i * 3 + benih) * 512, y = acak(i * 7 + benih) * 512, r = 40 + acak(i * 11 + benih) * 90, w = noda[i % noda.length]; for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { const g = c.createRadialGradient(x + dx, y + dy, 2, x + dx, y + dy, r); g.addColorStop(0, w); g.addColorStop(1, w + "00"); c.globalAlpha = 0.32; c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } }
    for (let i = 0; i < (opsi.bintik ?? 1500); i++) { c.globalAlpha = 0.1 + acak(i * 5 + benih) * 0.25; c.fillStyle = noda[(i * 3) % noda.length]; const r = 0.6 + acak(i * 13 + benih) ** 3 * 4; c.beginPath(); c.ellipse(acak(i * 17 + benih) * 512, acak(i * 19 + benih) * 512, r * 1.4, r, acak(i) * 3, 0, 7); c.fill(); }
    c.globalAlpha = 1; opsi.garis?.(c);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...(opsi.ulang ?? [1, 1]));
  return new THREE.MeshStandardMaterial({ map: t, roughness: opsi.kasar ?? 0.92 });
}, [dasar, benih]);

const Atap: React.FC<{ l: number; d: number; t: number; warna: string; benih: number }> = ({ l, d, t, warna, benih }) => {
  const m = useLukis(warna, ["#5a2a1c", "#d08a62", "#7d3d28"], benih, { besar: 10, bintik: 300, ulang: [l / 2.4, 1.4], garis: (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { c.strokeStyle = "rgba(50,20,12,.55)"; c.lineWidth = 5; c.beginPath(); c.arc(x * 64 + (y % 2) * 32, y * 64, 32, 0, Math.PI); c.stroke(); c.strokeStyle = "rgba(255,220,180,.25)"; c.lineWidth = 3; c.beginPath(); c.arc(x * 64 + (y % 2) * 32, y * 64 - 5, 27, 0.4, 1.6); c.stroke(); } } });
  const s = Math.atan2(t, d / 2), pj = Math.hypot(t, d / 2) + 0.5;
  return <>{[-1, 1].map((q) => <mesh key={q} position={[0, t / 2 - 0.12, (q * d) / 4 + q * 0.12]} rotation={[q * s, 0, 0]} material={m} castShadow receiveShadow><boxGeometry args={[l + 0.9, 0.1, pj]} /></mesh>)}</>;
};
/** Rumah kampung: teras, jendela, pintu, atap genteng lukis. Muka menghadap +z. */
export const RumahLukis: React.FC<{ pos: V3; arah?: number; l?: number; cat: string; atap?: string; benih: number }> = ({ pos, arah = 0, l = 6, cat, atap = "#a9583c", benih }) => {
  const tembok = useLukis(cat, ["#fff4dc", "#8f7f68", "#c9b797"], benih, { ulang: [2, 1.2], bintik: 500 }), semen = useLukis("#a79f92", ["#7c756a", "#cfc7b8"], benih + 3, { ulang: [2, 0.5] }), kayu = useKayu("#7d5535", "#3a2212", benih), kaca = useMemo(() => new THREE.MeshStandardMaterial({ color: "#41545c", roughness: 0.18, metalness: 0.1 }), []);
  return <group position={pos} rotation={[0, arah, 0]}>
    <mesh position={[0, 1.6, -2.3]} material={tembok} castShadow receiveShadow><boxGeometry args={[l, 3.2, 4.6]} /></mesh>
    <mesh position={[0, 0.17, 0.4]} material={semen} castShadow receiveShadow><boxGeometry args={[l + 0.2, 0.34, 1.9]} /></mesh>
    <mesh position={[0, 0.45, 0.012]} material={semen} receiveShadow><boxGeometry args={[l + 0.02, 0.5, 0.05]} /></mesh>
    <group position={[0, 3.2, -1.6]}><Atap l={l} d={6.6} t={1.75} warna={atap} benih={benih} /></group>
    {[-1, 1].map((q) => <mesh key={q} position={[q * (l / 2), 3.2, -1.6]} rotation={[0, (q * Math.PI) / 2, 0]} material={tembok}><shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-2.9, 0), new THREE.Vector2(2.9, 0), new THREE.Vector2(0, 1.5)])]} /></mesh>)}
    {[-l / 2 + 0.2, l / 2 - 0.2].map((x) => <Papan key={x} pos={[x, 1.8, 1.15]} uk={[0.14, 2.9, 0.14]} m={kayu} />)}<Papan pos={[0, 3.14, 1.15]} uk={[l, 0.16, 0.14]} m={kayu} />
    <Papan pos={[0, 1.4, 0.03]} uk={[1, 2.15, 0.07]} m={kayu} /><Papan pos={[0, 2.52, 0.05]} uk={[1.2, 0.09, 0.12]} m={kayu} />
    {[-l * 0.31, l * 0.31].map((x) => <group key={x} position={[x, 1.75, 0.03]}><mesh material={kaca}><boxGeometry args={[1.2, 1.15, 0.05]} /></mesh>{[-0.62, 0, 0.62].map((q) => <Papan key={q} pos={[q, 0, 0.03]} uk={[0.08, 1.3, 0.08]} m={kayu} />)}{[-0.62, 0.62].map((q) => <Papan key={q} pos={[0, q, 0.03]} uk={[1.36, 0.08, 0.08]} m={kayu} />)}</group>)}
  </group>;
};
/** Semak dan tajuk pohon dari gumpalan daun, dua warna. */
export const Pohon: React.FC<{ pos: V3; s?: number; benih: number; batang?: boolean }> = ({ pos, s = 1, benih, batang = true }) => {
  const kayu = useKayu("#7a5a3c", "#3b2715", benih), daun = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85 }), 2600), o = new THREE.Object3D(), w = new THREE.Color();
    for (let i = 0; i < 2600; i++) { const g = i % 9, gx = (acak(g * 3 + benih) - 0.5) * 2, gy = (acak(g * 5 + benih) - 0.3) * 1.1, gz = (acak(g * 7 + benih) - 0.5) * 1.7, a = acak(i * 11 + benih) * 6.283, b = Math.acos(2 * acak(i * 13 + benih) - 1), r = 0.78 + acak(i * 17) * 0.24; o.position.set(gx + Math.sin(b) * Math.cos(a) * r, gy + Math.cos(b) * r * 0.8, gz + Math.sin(b) * Math.sin(a) * r); o.rotation.set(acak(i * 19) * 3, a, acak(i * 23) * 3); o.scale.setScalar(0.75 + acak(i * 29) * 0.7); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, w.set(["#5f7d3c", "#7c9648", "#4d6a35", "#94a553"][Math.floor(acak(i * 31) * 4)]).multiplyScalar(0.75 + 0.3 * Math.cos(b))); }
    m.castShadow = m.receiveShadow = true; return m; }, [benih]);
  return <group position={pos} scale={s}>{batang && <mesh position={[0, 1.1, 0]} rotation={[0, 0, 0.05]} material={kayu} castShadow><cylinderGeometry args={[0.13, 0.22, 2.4, 9]} /></mesh>}<primitive object={daun} position={[0, batang ? 2.9 : 0.5, 0]} /></group>;
};
/** Rumput rumpun di tepi jalan. */
export const RumputTepi: React.FC<{ titik: V3[] }> = ({ titik }) => {
  const m = useMemo(() => { const g = new THREE.ConeGeometry(0.018, 0.3, 3); g.translate(0, 0.15, 0); const n = titik.length * 14, q = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.9 }), n), o = new THREE.Object3D(), w = new THREE.Color(); titik.forEach(([x, y, z], i) => { for (let j = 0; j < 14; j++) { const k = i * 14 + j, a = acak(k * 3) * 6.28; o.position.set(x + Math.cos(a) * 0.16 * acak(k), y, z + Math.sin(a) * 0.16 * acak(k * 5)); o.rotation.set(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5); o.scale.setScalar(0.5 + acak(k * 7)); o.updateMatrix(); q.setMatrixAt(k, o.matrix); q.setColorAt(k, w.set(["#7f9447", "#68803d", "#a0a457"][k % 3])); } }); q.castShadow = q.receiveShadow = true; return q; }, [titik]);
  return <primitive object={m} />;
};
export const Bayang: React.FC<{ x: number; z: number; l: number; d: number; k?: number; y?: number }> = ({ x, z, l, d, k = 0.6, y = 0.015 }) => <BayanganSentuh pos={[x, y, z]} uk={[l, d]} kuat={k} />;
