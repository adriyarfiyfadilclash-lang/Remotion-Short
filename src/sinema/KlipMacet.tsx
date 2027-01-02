// Gambar video macet: jip di jalan tol, jembatan istirahat, gelombang rem dari udara, dan rumah si pembuat macet.
import React from "react";
import type { V3 } from "../AudioSystem";
import { Balok } from "./ContohLatar";
import { Isi, KlipStik } from "./KlipStik";
import { Armada, Bantal, Drone, Jembatan, Jip, Konde, Layar, RumahPelaku, Tol } from "./MacetDunia";
import { Benda, shotDi } from "./macetCerita";
import { Kawanan, Merpati } from "./stikHidup";
import { RUPA } from "./TokohKampung";

const IsiMacet: Isi<Benda> = ({ s, b = { dunia: "tol", mobil: [] }, f, g, tangan }) => {
  if (b.dunia === "rumah") return <><RumahPelaku f={f} /><group position={[2.4, 0, 1.2]}><Armada mobil={[{ x: 0, z: 0, rem: 0, jenis: 0, warna: "#d9473c", laju: 0 }]} /></group></>;
  const O = s.orang(g), L = b.layar && O.find((o) => o.siapa === b.layar!.siapa), a = L && tangan(L.siapa, 0), c = L && tangan(L.siapa, 1), tol = b.dunia === "tol", hd = b.lap && tangan("hadi", 1);
  const lay: V3 | undefined = a && c && [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.05, a[2] + 0.14];
  return <><Tol f={f} y={tol ? 0 : -6.6} geser={b.geser} rel={tol} /><Armada mobil={b.mobil} sein={b.sein} y={tol ? 0 : -6.6} />{!tol && <Jembatan f={f} jus={b.jus} />}<Kawanan p={tol ? [-14, 13, -50] : [-9, 6, -30]} f={f % 900} n={6} laju={[0.03, 0.002, 0]} />
    {b.jip && <Jip p={[5.1, 0, 0]} putar={-(b.geser ?? 0) / 0.42} {...b.jip} />}{b.kondeTerbang && <Konde p={b.kondeTerbang.p} rot={[b.kondeTerbang.putar, 0, 0.3]} s={1.25} />}
    {b.bantal && <Bantal p={[1.7, 0, b.bantal.z]} pj={b.bantal.pj} tekan={b.bantal.tekan} f={f} />}{b.burung && <Merpati p={[1.3, 0, 1]} n={3} l={[1.7, 2.6]} g={g} benih={5} />}
    {lay && <Layar p={lay} rot={[-0.12, 0, 0]} gulung={b.layar!.gulung} dekat={b.layar!.dekat} s={L!.siapa === "keke" ? 0.78 : 0.86 * RUPA.reno.u} />}{b.drone && <Drone p={b.drone} f={f} />}{b.peti && <Balok p={[-1.28, 0.2, -0.5]} u={[0.62, 0.42, 0.42]} s={0.03} w="#b07a48" />}
    {hd && <mesh position={[hd[0] - 0.05, hd[1] + 0.02, hd[2] + 0.05]} rotation={[0, 0, 0.2]} scale={[0.13, 0.1, 0.03]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color="#f4f0e6" roughness={0.9} /></mesh>}
  </>;
};
export const DuniaMacet: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiMacet} jam={(id) => (id === "pilih" ? 17.35 : id === "toilet" || id === "prinsip" ? 16.9 : id === "sudahmandi" ? 17 : 16.1)} cahaya={{ hadap: 0.45, sinar: 0.25, pendar: 0.42, lembut: true, gradasi: true, luas: 24, petaBayang: 3072 }} />;
