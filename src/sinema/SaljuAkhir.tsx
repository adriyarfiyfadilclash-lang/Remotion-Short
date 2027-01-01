// Lapisan akhir video salju: teks bicara dan letupan kata.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, shotDi } from "./saljuCerita";
import kata from "./saljuKata.json";
const WARNA = { narator: "#ffd84a", raka: "#a6e05a", cici: "#d9a8ff", oma: "#ffa27a", anton: "#8fc8f5" };
export const SaljuAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai;
  return <AkhirStik nama="salju" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "taruhan" && <Letup f={g} dari={2} atas={230} uk={92} warna="#2c7fb0">5 MENIT LALU</Letup>}
    {s.id === "lebihkuat" && g > s.n - 36 && <Letup f={g} dari={s.n - 34} atas={260} uk={190} warna="#2c7fb0">NYESS!</Letup>}
    {s.id === "sarungkayu" && g > 20 && <Letup f={g} dari={21} atas={280} uk={140} warna="#8a5a2c">PLUK</Letup>}
    {s.id === "jatuh" && g < 40 && <Letup f={g} dari={13} atas={280} uk={210} warna="#2c7fb0">BUFF!</Letup>}
  </AkhirStik>;
};
