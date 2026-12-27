// Lapisan akhir video kucing: teks bicara dan tulisan angka.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, shotDi } from "./kucingCerita";
import kata from "./kucingKata.json";
const WARNA = { narator: "#ffd84a", tuti: "#ffb067", bos: "#a9c4ff", koya: "#a8e0b0" };
export const KucingAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai, B = "#2f6fa8", M = "#d8402c", H = "#3d8a5a";
  return <AkhirStik nama="kucing" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "tama" && <Letup f={g} dari={s.t("n3", 2)} atas={270} uk={180} warna={M}>TAMA</Letup>}
    {s.id === "tutup" && <Letup f={g} dari={s.t("n4", 15)} atas={270} uk={160} warna={B} miring={0}>2006</Letup>}
    {s.id === "lantik" && <Letup f={g} dari={s.t("n7", 1)} atas={270} uk={120} warna={B} miring={0}>JANUARI 2007</Letup>}
    {s.id === "naik" && <Letup f={g} dari={s.t("n8", 11)} atas={260} uk={190} warna={H}>+17%</Letup>}
    {s.id === "hitung" && <Letup f={g} dari={s.t("n9", 9)} atas={260} uk={124} warna={H}>1,1 MILIAR YEN</Letup>}
    {s.id === "pamit" && <Letup f={g} dari={s.t("n12", 2)} atas={270} uk={92} warna={B} miring={0}>TERIMA KASIH, TAMA</Letup>}
  </AkhirStik>;
};
