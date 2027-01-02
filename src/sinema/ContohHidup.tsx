// Klip uji bagian 26.11: tokoh kena cuaca, dunia bereaksi, kehidupan di latar, kamera bercerita, dan kain berkibar. Dunianya dermaga (ContohDermaga.tsx).
import React from "react";
import type { V3 } from "../AudioSystem";
import { DermagaDunia } from "./ContohDermaga";
import { Isi, KlipStik } from "./KlipStik";
import { Dedaunan } from "./latarKaya";
import { buatAlat, halus } from "./stikAlat";
import { buatGaya, Kam } from "./stikGaya";
import { Jejak, Kawanan, Merpati, OrangLewat } from "./stikHidup";
import { sentuhan } from "./stikJejak";

const { orang, susun } = buatAlat({ baris: [] }, {}, {});
const { lari } = buatGaya(orang);
const K0: Kam = [[0.1, 1.35, 6.9], [0.55, 1.3, 6.5], [0.15, 1.15, -0.2], [0.6, 1.1, -0.2], 43], SAMBAR = 26, VIKA: V3 = [-0.62, 0, -1.9], RIO: V3 = [0.62, 0, 1.9];
const { shotDi, cerita, totalCerita } = susun<Record<string, never>>([
  { id: "h0", min: 78, kamera: K0, lensa: { genggam: 0.5 }, orang: (g, n) => [lari("vika", g, n, [-2.3, 0.3], [3.1, 0.75], K0, { basah: 1, kibar: -0.9, mulut: 0.5, alisMiring: 0.9, senyum: -0.6, kepala: [0.6, 0] }), orang("rio", g, 1.75, -1.5, { senyum: 1, buka: 0.6, alis: 0.6, kepala: [-0.5 + 0.9 * halus(20, 60, g), 0], tangan: [[-0.3, 0.68], [0.36, 1.08]] })], benda: () => ({}) },
  { id: "h1", min: 86, kamera: [[0.1, 1.55, 5.4], [0.02, 1.52, 5.2], [0.08, 1.5, 0], [-0.1, 1.45, 0], 40], lensa: { pindah: [[0, [RIO[0], 1.5, RIO[2]]], [40, [VIKA[0], 1.4, VIKA[2]], 16]], dorong: [44, 84, 0.3], kabur: 40 }, orang: (g) => [
    orang("rio", g, RIO[0], RIO[2], { senyum: 1, buka: 0.5, alis: 0.7, kepala: [0.35, 0.15], mata: [0.3, 0.4], tangan: [[-0.3, 0.68], [0.36, 1.08]] }),
    orang("vika", g, VIKA[0], VIKA[2], { basah: 1, kibar: -0.25, alisMiring: -0.9, senyum: -1, buka: 0.55, kepala: [0.35, 0], mata: [0.7, 0], tangan: [[-0.27, 0.78], [0.27, 0.78]] })], benda: () => ({}) },
  { id: "h2", min: 80, kamera: [[1.9, 2.0, 6.9], [1.9, 2.0, 6.7], [-0.5, 1.55, -0.6], [-0.5, 1.55, -0.6], 43], lensa: { kaget: [SAMBAR] }, orang: (g) => { const q = halus(SAMBAR, SAMBAR + 4, g); return [
    orang("rio", g, 0.35, 0.1, { senyum: 1 - 2 * q, buka: 0.6 + 0.65 * q, alis: 0.4 + 0.6 * q, mulut: q, kaget: q * (1 - halus(50, 70, g)), kibar: -0.7, kepala: [-0.2, 0.1], naik: 0.05 * Math.max(0, Math.sin((g - SAMBAR) / 2.4)) * q * (1 - halus(SAMBAR + 6, SAMBAR + 9, g)), tangan: [[-0.3 - 0.08 * q, 0.68 + 0.5 * q], [0.36, 1.08]], jari: [q > 0.5 ? "buka" : "genggam", "genggam"] }),
    orang("vika", g, -0.85, -0.2, { basah: 1, kibar: -0.9, alisMiring: q ? 0.9 : -0.8, senyum: -0.9, buka: 0.6 + 0.65 * q, mulut: 0.8 * q, kaget: q * (1 - halus(50, 70, g)), kepala: [0.4 - 0.5 * q, 0.1 * q], tangan: [[-0.3 + 0.04 * q, 0.78 + 0.55 * q], [0.27 + 0.05 * q, 0.78 + 0.55 * q]], jari: q > 0.5 ? ["buka", "buka"] : ["genggam", "genggam"] })]; }, benda: () => ({}) },
]);
export const totalHidup = totalCerita; export const ceritaHidup = cerita; export const SAMBAR_HIDUP = SAMBAR;
const kilat = (id: string, g: number) => id === "h2" && g >= SAMBAR ? Math.max(0, Math.exp(-(g - SAMBAR) / 7) * (0.72 + 0.28 * Math.cos((g - SAMBAR) * 1.9))) : 0;
const HIJAU = ["#4f8f3c", "#6bab47", "#3f7a38", "#86bd52"];
const IsiHidup: Isi<Record<string, never>> = ({ s, f, g, tangan }) => { const kam = s.kamera(g).dari, senggol = sentuhan(s, g), deras = s.id === "h2"; return <>
  <DermagaDunia f={f} deras={deras} K={kilat(s.id, g)} kam={kam} t={tangan("rio", 1)} barang={false} /><Jejak s={s} g={g} jenis="basah" umur={2.5} kecuali={["rio"]} />
  {([[-0.75, -0.32, 21], [0.35, -0.2, 44]] as const).map(([x, z, b]) => s.id === "h0" && <group key={b}><mesh position={[x, 0.16, z]} castShadow receiveShadow><cylinderGeometry args={[0.25, 0.18, 0.32, 24]} /><meshStandardMaterial color="#b5603c" roughness={0.6} /></mesh><Dedaunan n={420} p={[x, 0.62, z]} l={[0.42, 0.42, 0.34]} s={0.16} benih={b} palet={HIJAU} f={f} angin={0.05} senggol={senggol} r={0.95} /></group>)}
  {s.id === "h0" && <Merpati p={[1.5, 0, 0.9]} n={6} l={[1.1, 0.8]} g={g} kabur={30} benih={3} />}
  {s.id !== "h2" && <OrangLewat orang={orang} siapa="pen2" g={f + 60} f0={0} lama={420} a={[0.9, -9.5]} b={[-0.4, -3.6]} kamera={kam} gaya={{ basah: 0.6, tangan: [[-0.22, 1.5], [0.22, 1.5]], jari: ["buka", "buka"] }} />}{s.id === "h2" && <OrangLewat orang={orang} siapa="pen1" g={g} f0={0} lama={110} a={[1.9, -4.6]} b={[-0.9, -7.6]} kamera={kam} gaya={{ basah: 0.8, kibar: -0.6 }} />}
  <Kawanan p={[-16, 9, -34]} f={f} /></>; };
const LAMPU = () => [{ pos: [-0.85, 3.3, -3.2] as V3, warna: "#ffc274", kuat: 1.5 }, { pos: [2.6, 1.7, -0.8] as V3, warna: "#ffa552", kuat: 1.3 }];
export const ContohHidup: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiHidup} jam={() => 18.35} cuaca="mendung" cahaya={{ hadap: 0.5, sinar: 0.7, pendar: 0.55, lembut: true, gradasi: true, luas: 16, petaBayang: 3072, kilat, lampu: LAMPU }} />;
