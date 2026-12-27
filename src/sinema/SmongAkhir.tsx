// Lapisan akhir video smong: teks bicara dan tulisan waktu/pesan. Nadanya tenang, tanpa hiasan ramai.
import React from "react";
import { useCurrentFrame } from "remotion";
import { AkhirStik, Letup } from "./AkhirStik";
import { dialog, shotDi } from "./smongCerita";
import kata from "./smongKata.json";
const WARNA = { narator: "#ffd84a", nenek: "#e3b6f0", ijal: "#ffb08a", rahman: "#9fdcea" };
export const SmongAkhir: React.FC = () => {
  const f = useCurrentFrame(), s = shotDi(f), g = f - s.mulai, B = "#2f6fa8", M = "#d8402c";
  return <AkhirStik nama="smong" dialog={dialog()} kata={kata} warna={WARNA}>
    {s.id === "pulau" && <Letup f={g} dari={s.t("n2", 1)} atas={270} uk={104} warna={B} miring={0}>PULAU SIMEULUE</Letup>}
    {s.id === "dulu" && <Letup f={g} dari={s.t("n3", 1)} atas={270} uk={170} warna={B} miring={0}>1907</Letup>}
    {s.id === "minggu" && <Letup f={g} dari={s.t("n6", 4)} atas={270} uk={104} warna={B} miring={0}>26 DESEMBER 2004</Letup>}
    {s.id === "cari" && <><Letup f={g} dari={s.t("n12", 6)} atas={250} uk={104} warna={M} miring={0}>GEMPA KUAT / LAMA?</Letup><Letup f={g} dari={s.t("n12", 10)} atas={375} uk={104} warna={B} miring={0}>KE TEMPAT TINGGI!</Letup></>}
  </AkhirStik>;
};
