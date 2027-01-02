// Lapisan akhir video macet: teks bicara dan letupan kata.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, shotDi } from "./macetCerita";
import kata from "./macetKata.json";
const WARNA = { narator: "#ffd84a", hadi: "#9fd0ff", eyang: "#a8e6c4", keke: "#ffa9c4", reno: "#ffbe86" };
export const MacetAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai;
  return <AkhirStik nama="macet" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "klakson" && g < 24 && <Letup f={g} dari={2} atas={250} uk={190} warna="#d9473c">TIIIN!</Letup>}
    {s.id === "sentak" && g < 62 && <Letup f={g} dari={38} atas={250} uk={170} warna="#c9862a">CIIIT!</Letup>}
  </AkhirStik>;
};
