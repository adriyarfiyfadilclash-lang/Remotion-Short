// Gambar video rel. Semua gerak dari relCerita.ts.
import React from "react";
import type { V3 } from "../AudioSystem";
import { Percik, Asap } from "./KabelDunia";
import { Isi, KlipStik } from "./KlipStik";
import { Bendera } from "./PantaiDunia";
import { Benda, shotDi } from "./relCerita";
import { Durian, Durians, Kereta, Kulit, letakDurian, letakPikap, N_LEMPAR, Pikap, RelDunia, TIANG } from "./RelDunia";
import { Debu, PanahTanah, Sandal } from "./stikBenda";

const MERAH: [number, number][][] = [[[1.9, 1.6], [2.6, 4.5], [3.6, 9.2]], [[0.6, 1.8], [0.9, 5], [1.6, 10.2]], [[-0.7, 1.8], [-1.2, 5], [-1.0, 10.4]], [[2.3, 1.2], [4.4, 3.8], [6.6, 7.2]], [[-1.9, 1.4], [-3.4, 4.4], [-3.9, 9]], [[2.4, 0.9], [5.6, 2.9], [8.8, 5.2]], [[-2.2, 1.0], [-5.0, 3.0], [-6.8, 6.4]]];
const IsiRel: Isi<Benda> = ({ b, f, tangan }) => {
  if (!b) return null;
  const s = b.sejak !== undefined && b.sejak >= 0 ? b.sejak : undefined, jauh = s !== undefined ? letakPikap(s) : undefined, debu = b.debu;
  return <group position={[0, 0, b.geser ?? 0]}>
    <RelDunia lapangan={b.lapangan} kerikil={b.kerikil} hangat={b.hangat} pusatGunung={-(b.geser ?? 0)} />
    {jauh ? <Pikap pos={jauh.pos} rot={jauh.rot} muatan={0} ringsek={1} bayang={s! > 1.5} /> : <Pikap pos={[b.pikap ?? 0, 0.22 * Math.max(0, 1 - Math.abs(b.pikap ?? 0) / 2.4), 0]} guncang={b.guncang} muatan={b.peluk ? 61 : 62} />}
    {b.kereta !== undefined && <Kereta z={b.kereta} putar={b.putar ?? b.kereta * 2} />}
    {!!b.rem && b.kereta !== undefined && [-1.35, -3.05].map((q, i) => <Percik key={q} pos={[0.66, 0.36, b.kereta! + q - 0.1]} f={f + i * 4} kuat={1.7} />)}
    {!!b.mogok && b.mogok > 0.05 && <Asap pos={[(b.pikap ?? 0) - 1.7, 1.0, 0.1]} f={f} kuat={0.8 * b.mogok} />}
    {!!b.getar && [0, 1, 2, 3].map((i) => { const q = ((f / 26 + i / 4) % 1), z = -3 + 7 * q; return <mesh key={i} position={[0.62, 0.3, z]}><torusGeometry args={[0.16 + 0.34 * q, 0.022, 8, 30, Math.PI]} /><meshBasicMaterial color="#ffe9a0" transparent opacity={0.85 * Math.sin(q * Math.PI)} depthWrite={false} toneMapped={false} /></mesh>; })}
    {b.gelinding && <Durian pos={b.gelinding.p} rot={[b.gelinding.r, 0.4, 0]} i={2} />}
    {b.peluk && (() => { const l = tangan("dadang", 0), r = tangan("dadang", 1); return <Durian pos={[(l[0] + r[0]) / 2, (l[1] + r[1]) / 2 + 0.05, l[2] + 0.14]} rot={[0.2, f / 40, 0.1]} s={1.35} />; })()}
    {b.sandal !== undefined && <Sandal pos={[2.5 - 1.5 * (1 - Math.exp(-b.sandal * 3)), 0.03 + 0.22 * Math.max(0, Math.sin(Math.min(1, b.sandal * 3) * Math.PI)), 1.15]} arah={b.sandal < 0.33 ? b.sandal * 12 : 0.3} />}
    {!!b.panah && MERAH.map((t, i) => <PanahTanah key={i} f={f} p={{ titik: t, maju: Math.min(1, Math.max(0, b.panah! * 2.4 - i * 0.2)), warna: "#ee3f2a", lebar: 0.42, y: 0.1 }} />)}
    {!!b.hijau && <PanahTanah f={f} p={{ titik: [[2.6, 0.8], [5, -2.0], [8.6, -6.4]], maju: Math.min(1, b.hijau), warna: "#4fd05a", lebar: 0.75, y: 0.08 }} />}
    {s !== undefined && <Durians isi={Array.from({ length: N_LEMPAR }, (_, i) => letakDurian(i, s))} />}
    {debu && <Debu pos={debu[0]} t={debu[1]} s={b.sejak !== undefined ? 3 : 0.8} n={b.sejak !== undefined ? 34 : 10} />}
    {b.kulit && <><Kulit pos={b.kulit} rot={[0.5, 0.2, 0]} /><Kulit pos={[b.kulit[0] - 0.95, 0.17, b.kulit[2] + 0.25]} rot={[0.3, 1, 0.3]} /></>}
    {b.pecel && (() => { const l = tangan("sumi", 0), r = tangan("sumi", 1), p: V3 = [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2 + 0.05, l[2] + 0.12]; return <group position={p}><mesh castShadow><cylinderGeometry args={[0.2, 0.13, 0.035, 26]} /><meshStandardMaterial color="#fffaf0" roughness={0.35} /></mesh><mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.17, 0.17, 0.02, 22]} /><meshStandardMaterial color="#5f8f3c" /></mesh>{[0, 1, 2, 3, 4, 5, 6].map((i) => <mesh key={i} position={[Math.cos(i * 2.4) * 0.09, 0.06, Math.sin(i * 2.4) * 0.09]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color={["#f3e6c0", "#7fae4c", "#b0652c"][i % 3]} /></mesh>)}<mesh position={[0, 0.085, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.09, 14, 8]} /><meshStandardMaterial color="#a8602c" roughness={0.4} /></mesh></group>; })()}
    {b.bendera && (() => { const p = tangan("petugas", 0); return <Bendera pos={[p[0], p[1] - 0.25, p[2] + 0.04]} tinggi={0.95} uk={[0.8, 0.5]} />; })()}
    {(s !== undefined && s > 3) && (b.jatuh === undefined || b.jatuh < 0 ? <Durian pos={[TIANG[0] + 0.05, 4.03, TIANG[2]]} rot={[0, 0, 0.16 * Math.sin(f / 3.4)]} i={1} s={1.25} /> : (() => { const t = b.jatuh!, y = Math.max(0.2, 4.03 - 6 * t * t), d = y <= 0.2 ? t - 0.8 : -1; return <><Durian pos={[TIANG[0] + 0.05 + 0.22 * Math.min(1, t * 2), y, TIANG[2] + 0.55 * Math.min(1, t * 1.25)]} rot={[t * 2, 0, 0.8 * Math.min(1, t)]} i={1} s={1.25} /><Debu pos={[TIANG[0] + 0.27, 0.05, TIANG[2] + 0.6]} t={d} s={1.1} /></>; })())}
  </group>;
};
export const DuniaRel: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiRel} jam={() => 16} />;
