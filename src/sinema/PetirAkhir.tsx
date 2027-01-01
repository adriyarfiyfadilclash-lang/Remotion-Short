// Lapisan akhir video petir: teks bicara, letupan kata, dan kilat putih.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, shotDi } from "./petirCerita";
import kata from "./petirKata.json";
const WARNA = { narator: "#ffd84a", vika: "#ff8cc4", jojo: "#7fe0d4", opa: "#f3ead0", rio: "#ffae5c" };
export const PetirAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai, putih = s.benda(g)?.putih ?? 0;
  return <><AbsoluteFill style={{ background: "#fff", opacity: putih }} /><AkhirStik nama="petir" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "dorong" && <Letup f={g} dari={4} atas={270} uk={150} warna="#2f8a7c">DORONG!</Letup>}
    {s.id === "tarik" && g < 30 && <Letup f={g} dari={2} atas={270} uk={150} warna="#c9862a">…TARIK</Letup>}
    {s.id === "petir" && <Letup f={g} dari={14} atas={420} uk={230} warna="#5a4fd0">DUAR!</Letup>}
  </AkhirStik></>;
};
