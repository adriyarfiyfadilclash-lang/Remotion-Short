// Lapisan akhir video kaporit: teks bicara dan letupan kata.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, shotDi } from "./kaporitCerita";
import kata from "./kaporitKata.json";
const WARNA = { narator: "#ffd84a", bagas: "#ffae5c", sinta: "#ff8f84", yuni: "#d9b4f4", dito: "#8fe0ff" };
export const KaporitAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai;
  return <AkhirStik nama="kaporit" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "cebur" && <Letup f={g} dari={9} atas={300} uk={230} warna="#1f8fb8">BYUUR!</Letup>}
    {s.id === "rebut" && g < 40 && <Letup f={g} dari={18} atas={280} uk={170} warna="#e2443a">PRIIIT!</Letup>}
  </AkhirStik>;
};
