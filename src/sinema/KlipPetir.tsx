// Gambar video petir: taman atap, awan, dalam awan, muka gedung, dan ruang tangga.
import React from "react";
import { AtapDunia, DalamAwan, Hujan, Kemoceng, Keripik, Kipas, MukaGedung, Petir, Ponsel, RuangDalam, TanggaCahaya, Tongsis } from "./PetirDunia";
import { Isi, KlipStik } from "./KlipStik";
import { Benda, shotDi } from "./petirCerita";

const IsiPetir: Isi<Benda> = ({ s, b = {}, f, g, tangan }) => {
  if (b.awanDalam) return <DalamAwan f={f} {...b.awanDalam} />;
  if (b.gedung !== undefined) return <MukaGedung f={f} naik={b.gedung} />;
  const O = s.orang(g), ada = (n: string) => O.find((o) => o.siapa === n), k = s.kamera(g), vk = ada("vika") && tangan("vika", 1), j0 = ada("jojo") && tangan("jojo", 0), op = ada("opa"), o1 = op && tangan("opa", 1), r1 = ada("rio") && tangan("rio", 1);
  return <><AtapDunia c={{ ...b.c, ...(b.dalam ? { hujan: 0 } : {}) }} pintu={b.pintu ?? 0} tripod={b.gosong ? "gosong" : "berdiri"} ember={b.ember} pusat={[k.ke[0], 0, k.ke[2]]} />
    {b.dalam && <><RuangDalam /><Hujan f={f} lebat={b.c?.hujan ?? 0} pusat={[0, 0, -1]} /></>}
    {b.tongsis && vk && <Tongsis a={[vk[0], vk[1], vk[2] + 0.05]} p={b.tongsis} miring={b.miring} />}
    {b.keripik !== undefined && (b.keripikDi === "vika" ? vk && <Keripik pos={[vk[0], vk[1] + 0.05, vk[2] + 0.06]} g={g} melayang={0} /> : j0 && <Keripik pos={[j0[0] + 0.02, j0[1] + 0.05, j0[2] + 0.07]} g={g} melayang={b.keripik} />)}
    {b.kemoceng && r1 && <Kemoceng pos={[r1[0], r1[1], r1[2] + 0.05]} f={f} {...b.kemoceng} />}
    {b.kipas && op && o1 && (b.kipas === "kepala" ? <Kipas pos={[op.pos[0], op.pos[1] + 1.58, op.pos[2] + 0.06]} s={1.25} /> : b.kipas === "jatuh" ? <Kipas pos={[op.pos[0] + 0.5, 0.05, op.pos[2] + 0.35]} rot={1.3} /> : <Kipas pos={[o1[0], o1[1], o1[2] + 0.05]} rot={-0.3 + 0.15 * Math.sin(f / 6)} />)}
    {b.ponsel && j0 && <Ponsel pos={[j0[0] - 0.02, j0[1] + 0.1, j0[2] + 0.07]} pesan />}
    {b.tangga?.map((t, i) => <TanggaCahaya key={i} f={f} {...t} />)}
    {b.petir?.map((p, i) => <Petir key={i} {...p} />)}
  </>;
};
export const DuniaPetir: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiPetir} jam={(id) => (id === "terkirim" || id === "jelek" ? 16.9 : 15.6)} cuaca="mendung" />;
