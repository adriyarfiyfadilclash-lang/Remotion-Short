// Lapisan akhir video monyet: teks bicara dan letupan kata.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { bunyi, dialog, shotDi } from "./monyetCerita";
import kata from "./monyetKata.json";
const WARNA = { narator: "#ffd84a", gilang: "#c9b4ff", nadia: "#ff9f92", wira: "#b9e08a" }, TAK = bunyi().tak[0];
export const MonyetAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f);
  return <AkhirStik nama="monyet" dialog={dialog()} kata={kata} warna={WARNA}>{s.id === "kacang" && f >= TAK && <Letup f={f - TAK} dari={0} atas={270} uk={170} warna="#a8703f">TAK!</Letup>}</AkhirStik>;
};
