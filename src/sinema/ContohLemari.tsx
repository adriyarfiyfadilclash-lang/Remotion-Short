// Gambar contoh lemari baju 26.13 di dunia 3D: dua belas tokoh baru berdiri bersama, lalu tiga orang berjalan.
import React from "react";
import { Isian } from "./KlipGerak";
import { KlipStik } from "./KlipStik";
import { buatAlat, Ubah } from "./stikAlat";
import { buatGerak } from "./stikGerak";
import type { Kam } from "./stikGaya";
import type { Siapa } from "./TokohKampung";
const { orang, susun } = buatAlat({ baris: [] }, {}, {});
const PINGGANG: Ubah["tangan"] = [[-0.3, 0.78], [0.3, 0.78]];
const baris = (D: [Siapa, Ubah][]) => (g: number) => D.map(([s, o], i) => orang(s, g, -2 + i * 0.8, 0.12 * (i % 2), o));
const PRIA = baris([["bima", { senyum: 0.3, tangan: PINGGANG }], ["hadi", { senyum: 0.7 }], ["reno", { senyum: 0.9, tangan: [[-0.3, 0.66], [0.5, 1.2]], jari: ["genggam", "buka"] }], ["koko", { senyum: 0.9 }], ["gilang", { buka: 0.6, senyum: 0.1, kepala: [-0.3, 0] }], ["dito", { senyum: 1, mulut: 0.7 }]]);
const WANITA = baris([["ratih", { senyum: 0.5, alis: 0.4, kepala: [0.2, 0] }], ["eyang", { senyum: 0.7 }], ["zahra", { senyum: 0.8, kepala: [0.2, 0.1] }], ["nadia", { senyum: 0.9, tangan: PINGGANG }], ["laras", { senyum: 1, tangan: [[-0.3, 0.66], [0.5, 1.15]], jari: ["genggam", "buka"] }], ["keke", { senyum: 0.8, kepala: [-0.3, 0.1] }]]);
const K0: Kam = [[0, 1.05, 11.2], [0, 1.05, 11.1], [0, 1.25, 0], [0, 1.25, 0], 42], K1: Kam = [[0, 1, 6.9], [0, 1, 6.7], [0, 1.1, 0], [0, 1.1, 0], 42];
const jalan = (siapa: Siapa, a: number, b: number, z: number, lari = false, f = -12) => buatGerak(orang, { siapa, n: 60, awal: [a, z], kamera: K1, aksi: [{ jenis: lari ? "lari" : "jalan", f, lama: 78, ke: [b, z] }], sikap: [[-30, { senyum: 0.7 }]] });
const J = [jalan("nadia", -1.9, 1.2, 0.5), jalan("bima", 2.3, -0.4, -0.6), jalan("dito", -3.1, 1.3, 1.0, true)];
const { shotDi, totalCerita } = susun<Record<string, never>>([{ id: "m0", min: 30, kamera: K0, orang: PRIA, benda: () => ({}) }, { id: "m2", min: 30, kamera: K0, orang: WANITA, benda: () => ({}) }, { id: "m1", min: 60, kamera: K1, orang: (g) => J.map((q) => q.orang(g)), benda: () => ({}) }]);
export const totalLemari = totalCerita;
export const ContohLemari: React.FC = () => <KlipStik shotDi={shotDi} Isi={Isian} jam={() => 15.8} kabur={0} cahaya={{ hadap: 0.5, sinar: 0.6, pendar: 0.4, lembut: true, luas: 12, petaBayang: 2048 }} />;
