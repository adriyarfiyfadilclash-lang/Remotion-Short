// Lapisan akhir video rel: teks bicara dan letupan kata di saat kejadian.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, shotDi } from "./relCerita";
import kata from "./relKata.json";
const WARNA = { narator: "#ffd84a", sumi: "#ff9db0", dadang: "#ffc27a", kiki: "#7fe0cf" };
export const RelAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai;
  return <AkhirStik nama="rel" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "brak" && <Letup f={g} dari={17} atas={300} uk={230} warna="#d8402c">BRAK!</Letup>}
    {s.id === "lapangan" && <Letup f={g} dari={s.t("n10", 10)} atas={250} uk={150} warna="#d8402c">500 METER</Letup>}
  </AkhirStik>;
};
