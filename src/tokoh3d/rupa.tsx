// Dua pemeran contoh (30 Des 2026): Bang Rawi, tukang perahu, dan Lala. Pakaian digambar lewat kode.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Tinta, Pose, Rupa } from "./Tokoh3D";
import { bahanTinta, batang, kulit, V3 } from "./tinta";

const tinta = "#17110f";
export const RAWI: Rupa = {
  r: 0.31, kepala: [1.02, 0.96, 0.24], badan: [0.92, 2.25, 0.1], kaki: 1.45, lengan: 2.35, alas: "#8a5a34", alis: 0.15, mata: [0.105, 0.15], rambut: "#2a1d19", ikat: "#b5432c", kumis: "#2a1d19",
  bawah: { warna: "#4d6b50", tinggi: 0.36, mekar: 0.06 },
  baju: (c, w, h) => { // kaus belang, rompi terbuka di depan
    c.fillStyle = "#f3e7cf"; c.fillRect(0, 0, w, h); c.fillStyle = "#2f4a63"; for (let i = 0; i < 9; i++) c.fillRect(0, i * h * 0.115 + 20, w, h * 0.05);
    const rompi = new Path2D(); for (const s of [-1, 1]) { const x = (d: number) => w / 2 + s * d * w; rompi.moveTo(x(0.05), 0); rompi.quadraticCurveTo(x(0.055), h * 0.3, x(0.115), h * 0.42); rompi.lineTo(x(0.125), h); rompi.lineTo(x(0.5), h); rompi.lineTo(x(0.5), 0); rompi.closePath(); }
    c.fillStyle = "#c98a3a"; c.fill(rompi); c.strokeStyle = tinta; c.lineWidth = 11; c.stroke(rompi);
    c.fillStyle = "#c98a3a"; c.fillRect(0, 0, 10, h); c.fillRect(w - 10, 0, 10, h);
    c.lineWidth = 6; for (const s of [-1, 1]) { const x = w / 2 + s * w * 0.2 - 50; c.fillStyle = "#b5772c"; c.fillRect(x, h * 0.52, 100, 70); c.strokeRect(x, h * 0.52, 100, 70); }
  },
};
export const LALA: Rupa = {
  r: 0.275, kepala: [1.0, 1.0, 0.02], badan: [0.8, 2.0, 0.18], kaki: 1.15, lengan: 2.15, alas: "#e8c56a", alis: 0.08, mata: [0.12, 0.185], hijab: "#d8685c", pipi: true,
  bawah: { warna: "#2f7f86", tinggi: 0.62, mekar: 0.3 },
  baju: (c, w, h) => { c.fillStyle = "#2f7f86"; c.fillRect(0, 0, w, h); },
};
export const POSE_RAWI: Pose = { kepala: [0.02, 0.32, -0.05], mata: [0.7, -0.1], mulut: 0.75, senyum: 0.8, alis: 0.5, tangan: [[-0.52, 0.98, 0.2], [0.62, 0.92, 0.3]], genggam: [[0, 1, 0], null], siku: [[-0.9, -0.5, 0.1], [0.7, -0.7, -0.2]], condong: [0.02, 0.1, -0.03] };
export const POSE_LALA: Pose = { kepala: [-0.12, -0.38, 0.08], mata: [-0.7, 0.35], mulut: 0, senyum: 0.9, alis: 0.7, tangan: [[-0.17, 0.68, 0.47], [0.17, 0.68, 0.47]], genggam: [[1, 0, 0], [1, 0, 0]], siku: [[-1, -0.2, 0], [1, -0.2, 0]] };
/** Melihat ember yang baru terguling. */
export const KAGET_RAWI: Pose = { ...POSE_RAWI, kepala: [0.14, 0.36, -0.04], mata: [0.55, -0.3], mulut: 1.15, senyum: -0.7, alis: 0.55, tangan: [[-0.52, 0.98, 0.2], [0.47, 0.72, 0.44]] };
export const KAGET_LALA: Pose = { ...POSE_LALA, kepala: [0.12, -0.42, 0.1], mata: [-0.75, -0.6], senyum: 0.45, alis: 0.9 };

export const Dayung: React.FC<{ pos: V3 }> = ({ pos }) => {
  const b = useMemo(() => ({ g: batang([[0, 0.55, 0], [0, 2.02, 0]], 0.022, 10), daun: kulit((u, v) => { const f = 2 * Math.PI * u, w = 0.1 * Math.sin(Math.min(1, v * 1.15 + 0.12) * Math.PI) ** 0.45 + 0.012; return [Math.cos(f) * w, 0.02 + v * 0.62, Math.sin(f) * 0.02]; }, 26, 18, true), pegang: batang([[-0.08, 2.02, 0], [0.08, 2.02, 0]], 0.026, 10), m: bahanTinta({ warna: "#b98550", kilau: "ruas" }), m2: bahanTinta({ warna: "#c4553a" }) }), []);
  return <group position={pos}><Tinta g={b.g} bahan={b.m} tebal={0.014} /><Tinta g={b.daun} bahan={b.m2} tebal={0.016} /><Tinta g={b.pegang} bahan={b.m} tebal={0.014} /></group>;
};
/** Keranjang anyaman berisi sayur, digantung di kedua tangan. */
export const Keranjang: React.FC<{ pos: V3 }> = ({ pos }) => {
  const b = useMemo(() => {
    const k = document.createElement("canvas"); k.width = 512; k.height = 128; const c = k.getContext("2d")!; c.fillStyle = "#c99a55"; c.fillRect(0, 0, 512, 128); for (let i = 0; i < 32; i++) for (let j = 0; j < 6; j++) { c.fillStyle = (i + j) % 2 ? "#dcb270" : "#a87738"; c.fillRect(i * 16 + 1, j * 21 + 2, 14, 17); }
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace;
    const daun = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, m = 0.05 + (i % 3) * 0.03; return { g: kulit((u, v) => { const w = 0.045 * Math.sin(v * Math.PI) ** 0.7; return [Math.cos(a) * m * (1 + v) + (u - 0.5) * 2 * w * Math.sin(a), 0.1 + v * (0.13 + (i % 4) * 0.025), Math.sin(a) * m * (1 + v) - (u - 0.5) * 2 * w * Math.cos(a) + 0.01 * Math.cos(u * 6)]; }, 6, 10), w: ["#6f9a45", "#88ad4f", "#4f7f42"][i % 3] }; });
    return { bak: kulit((u, v) => { const f = 2 * Math.PI * u, w = v < 0.1 ? v * 1.1 : 0.11 + 0.06 * Math.sin((v * Math.PI) / 2); return [Math.cos(f) * w * 1.15, v * 0.17 - 0.03, Math.sin(f) * w * 0.85]; }, 40, 10, true), bibir: new THREE.TorusGeometry(0.17, 0.016, 8, 40).rotateX(Math.PI / 2).scale(1.15, 1, 0.85).translate(0, 0.14, 0), gagang: [-1, 1].map((s) => batang([[-0.17, 0.14, s * 0.02], [-0.16, 0.335, s * 0.03], [0.16, 0.335, s * 0.03], [0.17, 0.14, s * 0.02]], 0.013, 8)), m: bahanTinta({ map: t }), m2: bahanTinta({ warna: "#a87738" }), daun: daun.map((d) => ({ g: d.g, m: bahanTinta({ warna: d.w }) })) };
  }, []);
  return <group position={pos}><Tinta g={b.bak} bahan={b.m} tebal={0.017} /><Tinta g={b.bibir} bahan={b.m2} tebal={0.012} />{b.gagang.map((g, i) => <Tinta key={i} g={g} bahan={b.m2} tebal={0.01} />)}{b.daun.map((d, i) => <Tinta key={i} g={d.g} bahan={d.m} tebal={0.007} />)}</group>;
};
