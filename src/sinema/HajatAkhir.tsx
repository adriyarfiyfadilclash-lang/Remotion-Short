// Lapisan akhir video hajatan: teks bicara, penghitung bakteri, dan tulisan penjelas.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { cerita, dialog, shotDi } from "./hajatCerita";
import kata from "./hajatKata.json";
const WARNA = { narator: "#ffd84a", ratna: "#ff9db4", broto: "#ffb45c", nisa: "#8fe3c4" };
/** Dari 4 menjadi 2^21 (tujuh jam, berlipat dua tiap 20 menit). */
const jumlah = (q: number) => Math.round(2 ** (2 + 19 * Math.min(1, q))).toLocaleString("id-ID");
export const HajatAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai, t = s.t;
  return <AkhirStik nama="hajat" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "putar" && <Letup f={g} dari={t("n4", 6)} atas={300} uk={150} warna="#2f5fa8">JAM 2 MALAM</Letup>}
    {s.id === "suka" && <Letup f={g} dari={10} atas={300} uk={170} warna="#d8402c">4–60 °C</Letup>}
    {s.id === "lipat" && (g < t("n7", 6) ? <Letup f={g} dari={3} atas={280} uk={210} warna="#3f8f3a" miring={0}>1</Letup> : g < t("n7", 17) ? <Letup f={g} dari={t("n7", 6)} atas={280} uk={210} warna="#3f8f3a" miring={0}>2</Letup> : <Letup f={g} dari={t("n7", 17)} atas={280} uk={210} warna="#3f8f3a" miring={0}>4</Letup>)}
    {s.id === "juta" && <Letup f={g + 20} dari={0} atas={280} uk={170} warna={g > 0.72 * s.n ? "#d8402c" : "#3f8f3a"} miring={0}>{jumlah(g / (0.72 * s.n))}</Letup>}
    {s.id === "racun" && <Letup f={g} dari={t("n8", 20)} atas={300} uk={150} warna="#7b3fb5">TAHAN PANAS!</Letup>}
    {s.id === "batas" && <Letup f={g} dari={t("n9", 6)} atas={300} uk={150} warna="#2f8f5a">MAKS 4 JAM</Letup>}
    {s.id === "sembilan" && <Letup f={g} dari={t("n9", 14)} atas={300} uk={190} warna="#d8402c">9 JAM!</Letup>}
  </AkhirStik>;
};
