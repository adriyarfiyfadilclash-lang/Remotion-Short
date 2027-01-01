// Lapisan akhir video pesawat: teks bicara (mengecil saat telinga tersumbat) dan letupan kata.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, shotDi } from "./pesawatCerita";
import kata from "./pesawatKata.json";
const WARNA = { narator: "#ffd84a", vero: "#ffb36a", danu: "#8fd0ff", mira: "#a8ecc0", yoga: "#c9b8ff" };
export const PesawatAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai;
  return <AkhirStik nama="pesawat" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "botol" && g < 46 && <Letup f={g} dari={8} atas={250} uk={180} warna="#2c7fb0">KREK!</Letup>}
    {s.id === "renggang" && <Letup f={g} dari={2} atas={230} uk={92} warna="#2c7fb0">30 MENIT LALU</Letup>}
    {s.id === "plop" && <Letup f={g} dari={13} atas={280} uk={230} warna="#3f9a5c">PLOP!</Letup>}
    {s.id === "mendarat" && <Letup f={g} dari={20} atas={260} uk={170} warna="#5a5a66">CIIIT!</Letup>}
  </AkhirStik>;
};
