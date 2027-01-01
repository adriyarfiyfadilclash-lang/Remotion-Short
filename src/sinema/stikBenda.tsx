// Benda bersama video rel, lebah, dan wajan: panah yang rebah di tanah, debu, sandal. Semua benda 3D di dalam dunia, bukan kartu di atas gambar.
import React, { useMemo } from "react";
import * as THREE from "three";
import { V3, acak } from "./kampung/bahan";

export type PanahT = { titik: [number, number][]; maju: number; warna: string; lebar?: number; y?: number };
/** Panah yang tumbuh di permukaan tanah mengikuti lengkungan; loreng terangnya berjalan ke ujung. */
export const PanahTanah: React.FC<{ p: PanahT; f: number }> = ({ p, f }) => {
  const { titik, maju, warna, lebar = 0.4, y = 0.05 } = p, g = (() => {
    if (maju < 0.04) return null;
    const c = new THREE.CatmullRomCurve3(titik.map(([x, z]) => new THREE.Vector3(x, 0, z))), N = 40, v: number[] = [], w: number[] = [], w0 = new THREE.Color(warna), L = c.getLength(), kepala = Math.min(0.5, (lebar * 2.2) / (L * maju));
    const tepi = (q: number, l: number) => { const a = c.getPointAt(q * maju), t = c.getTangentAt(q * maju); return [a.x - t.z * l, a.z + t.x * l, a.x + t.z * l, a.z - t.x * l]; };
    const segi = (q0: number, q1: number, l0: number, l1: number, k: number) => { const a = tepi(q0, l0), b = tepi(q1, l1); for (const [x, z] of [[a[0], a[1]], [b[0], b[1]], [a[2], a[3]], [a[2], a[3]], [b[0], b[1]], [b[2], b[3]]]) { v.push(x, 0, z); w.push(w0.r * k, w0.g * k, w0.b * k); } };
    for (let i = 0; i < N; i++) { const q0 = (i / N) * (1 - kepala), s = (q0 * maju * L - f * 0.07) / 1.3; segi(q0, ((i + 1) / N) * (1 - kepala), lebar * 0.42, lebar * 0.42, s - Math.floor(s) < 0.5 ? 1 : 0.8); }
    segi(1 - kepala, 1, lebar, 0.001, 1);
    const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); o.setAttribute("color", new THREE.Float32BufferAttribute(w, 3)); return o;
  })();
  if (!g) return null;
  return <><mesh geometry={g} position={[0.07, y, 0.09]} renderOrder={6}><meshBasicMaterial color="#1c1512" transparent opacity={0.45} depthWrite={false} side={THREE.DoubleSide} /></mesh><mesh geometry={g} position={[0, y + 0.03, 0]} renderOrder={7}><meshBasicMaterial vertexColors transparent opacity={0.95} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh></>;
};
/** Debu yang mengembang dari satu hentakan; `t` = detik sejak kejadian. */
export const Debu: React.FC<{ pos: V3; t: number; s?: number; warna?: string; n?: number }> = ({ pos, t, s = 1, warna = "#cdb98f", n = 16 }) => t < 0 || t > 1.5 ? null : <>{Array.from({ length: n }, (_, i) => { const a = acak(i * 3) * 6.28, q = 1 - Math.exp(-t * 3.2), j = (0.5 + acak(i * 7)) * q * s; return <mesh key={i} position={[pos[0] + Math.cos(a) * j, pos[1] + (0.1 + acak(i * 5) * 0.8 * q) * s, pos[2] + Math.sin(a) * j]} scale={(0.1 + 0.26 * q) * s}><sphereGeometry args={[1, 12, 9]} /><meshStandardMaterial color={warna} transparent opacity={0.5 * (1 - t / 1.5)} depthWrite={false} roughness={1} /></mesh>; })}</>;
export const Sandal: React.FC<{ pos: V3; arah?: number; warna?: string }> = ({ pos, arah = 0, warna = "#c8453c" }) => <group position={pos} rotation={[0, arah, 0]}><mesh position={[0, 0.02, 0]} scale={[1.6, 1, 0.75]} castShadow><cylinderGeometry args={[0.085, 0.085, 0.035, 20]} /><meshStandardMaterial color={warna} roughness={0.7} /></mesh><mesh position={[0.03, 0.04, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.05, 0.011, 6, 14, Math.PI]} /><meshStandardMaterial color="#fff3d8" /></mesh></group>;
export const bahan = (warna: string, kasar = 0.6, logam = 0) => new THREE.MeshStandardMaterial({ color: warna, roughness: kasar, metalness: logam });
export const useBahanWarna = (warna: string, kasar = 0.6, logam = 0) => useMemo(() => bahan(warna, kasar, logam), [warna, kasar, logam]);
