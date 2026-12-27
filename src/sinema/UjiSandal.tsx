// Gambar uji tokoh dan tempat "Sandal Satu Masjid Hilang Saat Salat". Satu frame = satu gambar; belum ada gerak cerita.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { berjalan, SISI, V3 } from "../CharacterSystem";
import { selokan } from "../WorldSystem";
import { GangDunia, Sudut } from "./kampung/GangDunia";
import { BayanganSentuh } from "./kampung/bahan";
import { Karung, LantaiBasah, Sandal } from "./kampung/masjid";
import { JUMLAH_SANDAL, KARUNG_KOSONG, letakAman, letakMasjid, LetakSandal, MASJID, PASANG, pijakan, SELOKAN, SisiSandal, TEPI_TERAS } from "./sandalTempat";
import { NamaPemeran, PEMERAN } from "./sandalTokoh";
import { Mimik, Tangan, TokohBersendi } from "./TokohBersendi";
import { useTungguDunia } from "./UjiGaya";

const DATAR: Mimik = { ngotot: 0, engah: 0, senang: 0, kedip: false, merah: 0 };
/** Selokan lancar, tersumbat sampai meluap, lalu sumbatan lepas pada frame 400. */
const AIR = selokan({ total: 900, masuk: (f) => (f < 60 ? 0.05 : 0.13), sumbat: (f) => (f < 60 ? 0 : f < 400 ? 0.95 : 0) });

type Orang = { siapa: NamaPemeran; pos: V3; arah: number; mimik?: Partial<Mimik>; tangan?: Tangan };
type Adegan = { nama: string; sudut: Sudut; air: number; sampah: number; sandal?: "masjid" | "aman"; basah?: boolean; karung?: { pos: V3; isi: number; rot?: V3 }[]; orang: Orang[] };
const santai: Tangan = { kiri: "santai", kanan: "santai" };
const baris = (nama: NamaPemeran[], mimik: Partial<Mimik>[]): Orang[] => nama.map((siapa, i) => ({ siapa, pos: [(i - 1) * 0.86, 0, -7 - (i === 1 ? 0.25 : 0)], arah: i === 2 ? -0.85 : 0.85, mimik: mimik[i], tangan: santai }));

export const ADEGAN_UJI: Adegan[] = [
  { nama: "masjid, sandal di undakan", sudut: { dari: [1.7, 1.75, 5.2], ke: [-3.6, 2.2, -0.9], fov: 66 }, air: 0, sampah: 0, sandal: "masjid", orang: [] },
  { nama: "sandal hilang, lantai basah", sudut: { dari: [0.9, 1.5, 2.6], ke: [-3.0, 0.75, -0.8], fov: 56 }, air: 899, sampah: 0, basah: true, orang: [{ siapa: "rt", pos: [-2.75, pijakan(-2.75, 0.05), 0.05], arah: 1.3, mimik: { bingung: 1 }, tangan: santai }, { siapa: "andi", pos: [-2.8, pijakan(-2.8, -1.15), -1.15], arah: 1.2, mimik: { kaget: 1 }, tangan: santai }] },
  { nama: "Mang Ujo di selokan meluap", sudut: { dari: [0.6, 1.5, -15.6], ke: [-1.9, 0.45, -18.9], fov: 52 }, air: 390, sampah: 1, sandal: "aman", orang: [{ siapa: "ujo", pos: [SELOKAN.x, -0.32, -18.7], arah: 2.4, mimik: { ngotot: 0.9, merah: 0.7 }, tangan: { kiri: "genggam", kanan: "genggam" } }] },
  { nama: "sandal selamat berjajar", sudut: { dari: [0.0, 1.7, -21.6], ke: [-3.0, 0.25, -17.7], fov: 56 }, air: 899, sampah: 0, sandal: "aman", orang: [] },
  { nama: "karung kosong di pos ronda", sudut: { dari: [-0.2, 1.35, -14.4], ke: [1.9, 0.9, -17.1], fov: 52 }, air: 390, sampah: 1, karung: [{ pos: KARUNG_KOSONG, isi: 0 }], orang: [] },
  { nama: "tokoh utama", sudut: { dari: [0, 1.15, -2.2], ke: [0, 0.85, -7], fov: 54 }, air: 0, sampah: 0, orang: baris(["ujo", "rt", "dimas"], [{ senang: 1 }, { marah: 1, bicara: 0.7 }, { kaget: 1 }]) },
  { nama: "jemaah", sudut: { dari: [0, 1.15, -2.2], ke: [0, 0.85, -7], fov: 54 }, air: 0, sampah: 0, orang: baris(["haji", "andi", "wawan"], [{ bingung: 1 }, { marah: 1 }, { malu: 1 }]) },
];

const Berdiri: React.FC<Orang> = ({ siapa, pos, arah, mimik, tangan }) => {
  const p = PEMERAN[siapa], r = berjalan({ u: p.u, total: 2, tanah: () => pos[1], akar: () => ({ x: pos[0], z: pos[2], arah }) })(0);
  return (
    <>
      {pos[1] >= 0 && SISI.map((s) => <BayanganSentuh key={s} pos={[r.telapak[s].p[0], pos[1] + 0.026, r.telapak[s].p[2]]} uk={[0.26, 0.42]} kuat={0.7} />)}
      <TokohBersendi u={p.u} r={r} rupa={p.rupa} mimik={{ ...DATAR, ...mimik }} tangan={tangan} />
    </>
  );
};
const SemuaSandal: React.FC<{ letak: (i: number, s: SisiSandal) => LetakSandal }> = ({ letak }) => <>{Array.from({ length: JUMLAH_SANDAL }, (_, i) => SISI.map((s) => <Sandal key={`${i}${s}`} jenis={PASANG[i]} sisi={s} {...letak(i, s)} />))}</>;

export const UjiSandal: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const selesai = useTungguDunia();
  const a = ADEGAN_UJI[Math.min(f, ADEGAN_UJI.length - 1)];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 50, near: 0.1, far: 300 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <GangDunia sudut={a.sudut} jam={15.6} lapang masjid air={AIR(a.air)} sampah={a.sampah} selesai={selesai} kabur={2} pendar={0.22}>
          {a.sandal && <SemuaSandal letak={a.sandal === "masjid" ? letakMasjid : letakAman} />}
          {a.basah && <><LantaiBasah pos={[TEPI_TERAS + 0.3, MASJID.tinggiUndak + 0.004, MASJID.z]} uk={[0.62, 3.6]} benih={2} /><LantaiBasah pos={[TEPI_TERAS - 0.35, MASJID.tinggiTeras + 0.004, MASJID.z + 0.4]} uk={[0.7, 2.2]} benih={5} kuat={0.8} /></>}
          {a.karung?.map((k, i) => <Karung key={i} {...k} />)}
          {a.orang.map((o) => <Berdiri key={o.siapa} {...o} />)}
        </GangDunia>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
