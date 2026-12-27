// Lapisan akhir video kabel: teks bicara dan tulisan penjelas.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, shotDi } from "./kabelCerita";
import kata from "./kabelKata.json";
const WARNA = { narator: "#ffd84a", togar: "#b6e06a", endah: "#ffa98a", sari: "#8fd0ff", slamet: "#f3cf7a" };
export const KabelAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai, M = "#d8402c", B = "#2f6fa8";
  return <AkhirStik nama="kabel" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "satu" && <Letup f={g} dari={s.t("n5", 12)} atas={270} uk={150} warna={M}>JANGAN!</Letup>}
    {s.id === "sepuluh" && <Letup f={g} dari={s.t("n6", 11)} atas={300} uk={150} warna={M}>10 METER</Letup>}
    {s.id === "telepon" && <Letup f={g} dari={s.t("n6", 15)} atas={270} uk={170} warna={B} miring={2}>PLN 123</Letup>}
    {s.id === "cara" && <><Letup f={g} dari={s.t("n8", 3)} atas={230} uk={96} warna={B} miring={0}>1. KAKI RAPAT</Letup><Letup f={g} dari={s.t("n8", 5)} atas={345} uk={96} warna={B} miring={0}>2. LIPAT TANGAN</Letup><Letup f={g} dari={s.t("n8", 9)} atas={460} uk={96} warna={M} miring={0}>3. LOMPAT!</Letup></>}
    {s.id === "riak" && <><Letup f={g} dari={s.t("n9", 11)} atas={260} uk={110} warna={M}>DEKAT = KUAT</Letup><Letup f={g} dari={s.t("n9", 14)} atas={385} uk={110} warna={B} miring={2}>JAUH = LEMAH</Letup></>}
    {s.id === "lebar" && <Letup f={g} dari={s.t("n10", 7)} atas={270} uk={112} warna={M}>TEGANGANNYA<br />BEDA!</Letup>}
  </AkhirStik>;
};
