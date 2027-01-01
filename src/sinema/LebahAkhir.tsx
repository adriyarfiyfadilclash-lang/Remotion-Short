// Lapisan akhir video lebah: teks bicara dan letupan kata di saat kejadian.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, shotDi } from "./lebahCerita";
import kata from "./lebahKata.json";
const WARNA = { narator: "#ffd84a", wawan: "#ffb06a", tarsih: "#c9a8f0", darmo: "#b9dc84", tini: "#8fd4f5" };
export const LebahAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai;
  return <AkhirStik nama="lebah" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "sengat" && <Letup f={g} dari={24} atas={330} uk={190} warna="#d8402c">CUS!</Letup>}
    {s.id === "kolam" && <Letup f={g} dari={s.t("w5", 4) + 14} atas={330} uk={190} warna="#2c86a8">BYUR!</Letup>}
    {s.id === "tutup" && <Letup f={g} dari={15} atas={300} uk={190} warna="#d8402c">BLAM!</Letup>}
  </AkhirStik>;
};
