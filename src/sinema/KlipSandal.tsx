// Dunia 3D dan tokoh video sandal. Teks, suara, dan dorongan kamera halus ditambahkan di SandalAkhir.tsx.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SISI } from "../CharacterSystem";
import { GangDunia } from "./kampung/GangDunia";
import { BayanganSentuh } from "./kampung/bahan";
import { Karung, LantaiBasah, Sandal } from "./kampung/masjid";
import { Pelaku, shotDi } from "./sandalCerita";
import { JUMLAH_SANDAL, MASJID, PASANG, SANDAL_UJO, TEPI_TERAS } from "./sandalTempat";
import { PEMERAN } from "./sandalTokoh";
import { Mimik, TokohBersendi } from "./TokohBersendi";
import { useTungguDunia } from "./UjiGaya";
import type { Rupa } from "./tokoh";

const DATAR: Mimik = { ngotot: 0, engah: 0, senang: 0, kedip: false, merah: 0 };
const rupa = (p: Pelaku): Rupa => ({ ...PEMERAN[p.siapa].rupa, alas: "telanjang" });

const Orang: React.FC<{ p: Pelaku; f: number }> = ({ p, f }) => {
  const r = p.r(f), u = PEMERAN[p.siapa].u;
  return (
    <>
      {SISI.map((s) => { const [x, y, z] = r.telapak[s].p, t = p.tanah?.(x, z); const lantai = t ?? Math.max(0, y - 0.0); return y < -0.1 ? null : <BayanganSentuh key={s} pos={[x, (r.telapak[s].tapak ? y : t ?? lantai) + 0.026, z]} uk={[0.26, 0.42]} kuat={r.telapak[s].tapak ? 0.7 : 0.25} />; })}
      <TokohBersendi u={u} r={r} rupa={rupa(p)} mimik={{ ...DATAR, ...p.mimik?.(f) }} tangan={p.tangan?.(f)} />
    </>
  );
};

export const DuniaSandal: React.FC = () => {
  const mutlak = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const selesai = useTungguDunia();
  const s = shotDi(mutlak), f = mutlak - s.mulai, k = s.karung?.(f), b = s.basah ?? 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 50, near: 0.1, far: 300 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <GangDunia gaya="nyata" sudut={s.kamera(f)} jam={15.6} lapang masjid air={s.air(f)} sampah={s.sampah(f)} selesai={selesai} kabur={2} pendar={0.22}>
          {Array.from({ length: JUMLAH_SANDAL }, (_, i) => SISI.map((q) => { const l = s.sandal(i, q, f); return l && <Sandal key={`${i}${q}`} jenis={PASANG[i]} sisi={q} pos={l.pos} rot={l.rot} />; }))}
          {s.sandalUjo && SISI.map((q) => { const l = s.sandalUjo!(q, f); return l && <Sandal key={q} jenis={SANDAL_UJO} sisi={q} pos={l.pos} rot={l.rot} />; })}
          {b > 0 && <><LantaiBasah pos={[TEPI_TERAS + 0.3, MASJID.tinggiUndak + 0.004, MASJID.z]} uk={[0.62, 3.6]} benih={2} kuat={b} /><LantaiBasah pos={[TEPI_TERAS - 0.35, MASJID.tinggiTeras + 0.004, MASJID.z + 0.4]} uk={[0.7, 2.2]} benih={5} kuat={0.8 * b} /></>}
          {k && <Karung {...k} />}
          {s.orang.map((p) => <Orang key={`${s.id}${p.siapa}`} p={p} f={f} />)}
        </GangDunia>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
