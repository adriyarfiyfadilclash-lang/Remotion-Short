// Lapisan akhir video wajan: teks bicara dan letupan kata di saat api menyambar.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, shotDi } from "./wajanCerita";
import kata from "./wajanKata.json";
const WARNA = { narator: "#ffd84a", menik: "#ff9a7a", dodo: "#8fdc8a", sarip: "#8fc8f5", rara: "#ffb0d8" };
export const WajanAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai;
  return <AkhirStik nama="wajan" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "wus" && <Letup f={g} dari={4} atas={260} uk={210} warna="#d8402c">WUSSS!</Letup>}
    {s.id === "loncat" && <Letup f={g} dari={3} atas={260} uk={210} warna="#d8402c">WUSSS!</Letup>}
    {s.id === "meledak" && <Letup f={g} dari={7} atas={300} uk={230} warna="#2c7fb0">DHUAR!</Letup>}
    {s.id === "ditutup" && <Letup f={g} dari={12} atas={300} uk={170} warna="#5a5a66">KLANG!</Letup>}
  </AkhirStik>;
};
