// Gambar video wajan. Semua gerak dari wajanCerita.ts.
import React from "react";
import type { V3 } from "../AudioSystem";
import { Asap } from "./KabelDunia";
import { Isi, KlipStik } from "./KlipStik";
import { Ember } from "./SmongDunia";
import { RUPA } from "./TokohKampung";
import { Benda, shotDi } from "./wajanCerita";
import { Apar, Curah, DalamMinyak, Gayung, Gorengan, Kobar, Tetes, Tutup, Udara, WajanDunia, Wus } from "./WajanDunia";
import { WAJAN } from "./wajanTempat";

const IsiWajan: Isi<Benda> = ({ s, b, f, g, tangan }) => {
  if (!b) return null;
  if (b.dalam) return <DalamMinyak d={b.dalam} f={f} />;
  const ada = s.orang(g), P = (n: string) => ada.find((o) => o.siapa === n), sarip = P("sarip"), tengah = (n: "dodo" | "menik" | "sarip"): V3 => { const l = tangan(n, 0), r = tangan(n, 1); return [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2, l[2] + 0.16]; };
  const kepala: V3 | null = sarip ? [sarip.pos[0] + sarip.s.condong * 1.5, sarip.pos[1] + (1.66 + sarip.s.naik) * RUPA.sarip.u, sarip.pos[2] + 0.06] : null, api = b.api ?? 0, tt = b.tutup;
  return <>
    <WajanDunia kompor={b.kompor ?? true} stok={b.stok ?? 0.9} hangus={b.hangus ?? 0} miring={b.miring} />
    {api > 0.02 && <Kobar pos={[WAJAN[0], WAJAN[1] - 0.05, WAJAN[2] + 0.1]} f={f} k={api} c={b.condong ?? 0} l={b.lebar ?? 0.68} />}
    {api > 0.3 && <Asap pos={[WAJAN[0], WAJAN[1] + api * 1.05, WAJAN[2] - 0.2]} f={f} kuat={0.5} />}{!!b.asap && <Asap pos={[WAJAN[0] + 0.3, WAJAN[1] + 0.1, WAJAN[2]]} f={f} kuat={b.asap * 0.5} />}
    {b.wus?.map(([t, q], i) => <Wus key={i} pos={[WAJAN[0], WAJAN[1], WAJAN[2] + 0.15]} t={t} b={q} />)}
    {b.udara !== undefined && <Udara f={f} kuat={b.udara} putus={b.putus} />}{b.putus !== undefined && <Tutup pos={[WAJAN[0], WAJAN[1] + 0.02 + 1.1 * (1 - b.putus), WAJAN[2] + 0.02]} s={1.02} />}
    {b.gayung && P("menik") && (() => { const p = tangan("menik", 1); return <Gayung pos={[p[0], p[1] + 0.02, p[2] + 0.1]} tuang={b.gayung.tuang} isi={b.gayung.isi} />; })()}
    {b.curah !== undefined && P("menik") && (() => { const p = tangan("menik", 1); return <Curah a={[p[0] + 0.2, p[1] + 0.02, p[2] + 0.06]} b={[WAJAN[0], WAJAN[1], WAJAN[2] + 0.1]} q={b.curah} />; })()}
    {b.deret !== undefined && P("menik") && (() => { const p = tangan("menik", 1); return Array.from({ length: 54 }, (_, i) => { const k = Math.min(1, Math.max(0, b.deret! * 2.6 - i / 34)), x = p[0] + 0.16 + (i % 6) * 0.085 + (Math.floor(i / 6) % 2) * 0.04, y = p[1] + 0.02 - Math.floor(i / 6) * 0.085 - 0.03 * Math.sin(f / 9 + i); return k <= 0 || y < WAJAN[1] + 0.06 ? null : <Tetes key={i} pos={[x, y, 0.42]} s={0.027 * k} muka={1} lihat={[0, -0.8]} />; }); })()}
    {b.ember && (() => { const p: V3 = b.ember.taruh ?? (() => { const q = tengah("sarip"); return [q[0], q[1] - 0.24, q[2]] as V3; })(); return <group position={p} rotation={[0, 0, -b.ember.miring]} scale={1.25}><Ember pos={[0, 0, 0]} />{b.ember.isi && <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0.03 * Math.sin(f / 4), 0]}><circleGeometry args={[0.165, 26]} /><meshStandardMaterial color="#a4def2" roughness={0.08} /></mesh>}{[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.08 * Math.cos(i * 1.7), 0.27, 0.08 * Math.sin(i * 1.7)]} rotation={[i, i * 2, 0.3]}><boxGeometry args={[0.07, 0.07, 0.07]} /><meshPhysicalMaterial color="#e6f8ff" transparent opacity={0.85} roughness={0.05} /></mesh>)}</group>; })()}
    {b.tetes && <Tetes pos={b.tetes.pos} s={b.tetes.s} muka={b.tetes.muka} lihat={b.tetes.lihat} />}
    {tt?.di === "dodo" && P("dodo") && (() => { const p = tengah("dodo"); return <group position={[p[0], p[1] + 0.02, p[2]]}><Tutup pos={[0, 0.02, 0]} rot={[Math.PI, 0, 0]} s={0.8} />{!!tt.isi && <Gorengan pos={[0, -0.03, 0]} n={tt.isi} r={0.24} benih={3} />}</group>; })()}
    {tt?.di === "wajan" && tt.geser !== 99 && <Tutup pos={[WAJAN[0] + (tt.geser ?? 0), WAJAN[1] + 0.02 + 0.06 * Math.min(1, Math.abs(tt.geser ?? 0) * 3), WAJAN[2] + 0.02 + 0.25 * Math.min(1, Math.abs(tt.geser ?? 0))]} rot={[0, 0, -0.35 * Math.min(1, Math.abs(tt.geser ?? 0) * 1.4)]} s={1.02} />}
    {tt?.di === "sarip" && kepala && <Tutup pos={[kepala[0] + 0.42 * (tt.geser ?? 0), kepala[1] + 0.04 + 0.45 * (tt.geser ?? 0), kepala[2] + 0.1]} rot={[0, 0, -0.5 * (tt.geser ?? 0)]} s={0.9} />}
    {!!b.topi && kepala && <><Kobar pos={[kepala[0], kepala[1] + 0.06, kepala[2] + 0.02]} f={f} k={0.16 + 0.3 * b.topi} l={0.13 + 0.12 * b.topi} cahaya={false} /><Asap pos={[kepala[0], kepala[1] + 0.3, kepala[2] - 0.1]} f={f} kuat={0.22} /></>}
    {!!b.tenda && b.tenda > 0.02 && <Kobar pos={[2.5, 2.62, 1.05]} f={f} k={0.2 + 0.7 * b.tenda} l={0.5 + 0.4 * b.tenda} c={0.1} />}
    {b.semprot !== undefined && P("petugas") && (() => { const p = tangan("petugas", 0); return <Apar pos={[p[0], p[1] - 0.24, p[2] + 0.1]} semprot={b.semprot} ke={[2.5, 2.75, 1.05]} f={f} />; })()}
  </>;
};
export const DuniaWajan: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiWajan} jam={() => 16.8} />;
