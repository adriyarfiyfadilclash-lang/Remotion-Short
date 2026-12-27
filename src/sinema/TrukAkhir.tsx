// Lapisan akhir video truk: teks bicara dan tulisan penjelas.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { cerita, dialog, shotDi } from "./trukCerita";
import kata from "./trukKata.json";
const WARNA = { narator: "#ffd84a", jupri: "#ffa35c", karso: "#c9e27a", tito: "#7fd6ff" };
export const TrukAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai, t = (id: string) => cerita().find((x) => x.id === id)!.t;
  return <AkhirStik nama="truk" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "nyata" && <><Letup f={g} dari={t("nyata")("n14", 5)} atas={300} uk={136} warna="#d8402c">KANADA</Letup><Letup f={g} dari={t("nyata")("n14", 7)} atas={455} uk={136} warna="#2f6fa8" miring={2}>AMERIKA</Letup></>}
    {["jangan", "tekanan", "jembatan"].includes(s.id) && <Letup f={f} dari={cerita().find((x) => x.id === "jangan")!.mulai + t("jangan")("n15", 1)} atas={250} uk={104} warna="#d8402c">JANGAN DICOBA<br />SENDIRI!</Letup>}
  </AkhirStik>;
};
