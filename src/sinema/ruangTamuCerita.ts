// Sebab-akibat klip uji ruang tamu. Hanya dua kejadian ditulis tangan; sisanya hasil reaksi berantai.
import { acak, anginDalam, anginLuar, Aturan, aturanListrik, BAHAN, Benda, jalankanRantai, Kejadian, saat, simulasi } from "../WorldSystem";

export const TOTAL_RUANG = 375;
export const MEJA = { x: 0.05, z: -0.35, y: 0.74, setengahZ: 0.3 };
const R_VAS = 0.075;
const BUKA_MAKS = 1.75;

const BENDA: Benda[] = [
  { id: "udara", material: "udara" },
  { id: "pintu", material: "kayu", terkunci: false },
  { id: "lukisan", material: "kayu" },
  { id: "vas", material: "kaca" },
  { id: "jaringan-rumah", material: "listrik" },
  { id: "lampu", material: "kaca", jaringan: "jaringan-rumah" },
  { id: "tv", material: "plastik", jaringan: "jaringan-rumah" },
  { id: "kipas", material: "besi", jaringan: "jaringan-rumah" },
  { id: "jam", material: "plastik" }, // baterai: tidak ikut padam
  { id: "ujo", material: "orang" },
];
const AWAL: Kejadian[] = [
  { f: 62, jenis: "hembusan", benda: "udara", kuat: 1 },
  { f: 215, jenis: "padam", benda: "jaringan-rumah" },
];

export type Engsel = { a: number; v: number; bentur: number };
const simPintu = (hembus: Kejadian[], buka: number) =>
  simulasi<Engsel>(TOTAL_RUANG, { a: 0, v: 0, bentur: 0 }, (s, f, dt) => {
    if (f < buka) return s;
    const angin = anginLuar(hembus, f);
    // Dorongan angin mengecil ketika daun pintu sejajar arah angin
    const v = s.v + (angin * 15 * (0.25 + Math.max(0, Math.cos(s.a))) - s.v * 1.1 - 0.9 * Math.sin(s.a * 0.9)) * dt;
    const a = s.a + v * dt;
    if (a > BUKA_MAKS) return { a: BUKA_MAKS, v: -v * BAHAN.kayu.pantul, bentur: v };
    return { a: Math.max(0, a), v: a < 0 ? 0 : v, bentur: 0 };
  });

export type Vas = { y: number; z: number; miring: number; putar: number; vy: number; vz: number; bentur: number };
const simVas = (guling: number) =>
  simulasi<Vas>(TOTAL_RUANG, { y: MEJA.y, z: MEJA.z, miring: 0, putar: 0, vy: 0, vz: 0, bentur: 0 }, (s, f, dt) => {
    if (f < guling || s.bentur) return s;
    if (s.miring < Math.PI / 2) return { ...s, miring: Math.min(Math.PI / 2, s.miring + (0.9 + s.miring * 6) * dt), vz: 0.55 };
    const diMeja = s.z < MEJA.z + MEJA.setengahZ + 0.02;
    const vz = diMeja ? s.vz + 0.25 * dt : s.vz;
    const vy = diMeja ? 0 : s.vy - 9.8 * dt;
    const y = s.y + vy * dt;
    const n = { ...s, z: s.z + vz * dt, putar: s.putar + (vz / R_VAS) * dt, vz, vy, y };
    return y <= 0 ? { ...n, y: 0, bentur: -vy } : n;
  });

const rantai: Aturan = (k, d) => {
  const id = `${k.jenis}:${k.benda}`;
  if (id === "hembusan:udara" && !d.daftar.find((b) => b.id === "pintu")!.terkunci) return [{ f: k.f + 9, jenis: "terbuka", benda: "pintu" }];
  if (id === "terbuka:pintu") {
    const sim = simPintu(AWAL, k.f);
    for (let f = k.f; f < TOTAL_RUANG; f++) if (sim(f).bentur > 1) return [{ f, jenis: "benturan", benda: "pintu", kuat: sim(f).bentur }];
  }
  if (id === "benturan:pintu") return [
    { f: k.f + 1, jenis: "terguncang", benda: "lukisan", kuat: k.kuat },
    { f: k.f + 5, jenis: "rasa-kaget", benda: "ujo" },
    { f: k.f + 9, jenis: "terguling", benda: "vas" },
  ];
  if (id === "terguling:vas") {
    const sim = simVas(k.f);
    for (let f = k.f; f < TOTAL_RUANG; f++) if (sim(f).bentur) return [{ f, jenis: sim(f).bentur > BAHAN.kaca.pecahDi ? "pecah" : "benturan", benda: "vas", kuat: sim(f).bentur }];
  }
  if (id === "pecah:vas") return [{ f: k.f + 26, jenis: "rasa-melirik", benda: "ujo" }];
  if (id === "padam:jaringan-rumah") return [{ f: k.f + 7, jenis: "rasa-kaget", benda: "ujo" }, { f: k.f + 52, jenis: "rasa-kesal", benda: "ujo" }];
  return [];
};

export const KEJADIAN = jalankanRantai(BENDA, AWAL, [aturanListrik, rantai]);
export const pintu = simPintu(KEJADIAN, saat(KEJADIAN, "terbuka", "pintu"));
export const vas = simVas(saat(KEJADIAN, "terguling", "vas"));
export const bukaan = (f: number) => Math.min(1, Math.sin(Math.min(Math.PI / 2, pintu(f).a)));
export const anginRuang = (f: number) => anginDalam(anginLuar(KEJADIAN, f), bukaan(f));

const F_PADAM = saat(KEJADIAN, "padam", "kipas");
/** Kipas tidak berhenti mendadak: melambat karena gesekan poros. */
export const kipas = simulasi(TOTAL_RUANG, { a: 0, v: 13 }, (s, f, dt) => {
  const v = f < F_PADAM ? 13 : Math.max(0, s.v - (s.v * 0.75 + 0.35) * dt);
  return { v, a: s.a + v * dt };
});
const F_GUNCANG = saat(KEJADIAN, "terguncang", "lukisan");
export const lukisan = (f: number) => { const t = (f - F_GUNCANG) / 30; return t < 0 ? 0 : 0.2 * Math.exp(-t * 0.95) * Math.sin(t * 7.5); };

export type Serpih = { p: [number, number, number]; r: number; v: [number, number, number]; w: number };
const F_PECAH = saat(KEJADIAN, "pecah", "vas");
const asal = vas(F_PECAH);
export const serpihan = simulasi<Serpih[]>(TOTAL_RUANG,
  Array.from({ length: 30 }, (_, i) => {
    const s = acak(i) * 6.283, k = 0.35 + acak(i + 50) * 1.5;
    return { p: [MEJA.x + (acak(i + 90) - 0.5) * 0.24, 0.03, asal.z], r: acak(i + 20) * 6, v: [Math.cos(s) * k, 0.7 + acak(i + 70) * 1.9, Math.sin(s) * k + 0.45], w: 6 + acak(i + 11) * 14 };
  }),
  (semua, f, dt) => f <= F_PECAH ? semua : semua.map((s) => {
    const vy = s.v[1] - 9.8 * dt;
    const y = s.p[1] + vy * dt;
    const lantai = y <= 0.012;
    const g = lantai ? Math.max(0, 1 - 7 * dt) : 1;
    return { p: [s.p[0] + s.v[0] * dt, lantai ? 0.012 : y, s.p[2] + s.v[2] * dt], r: s.r + s.w * dt, w: s.w * g * (lantai ? 0.8 : 1), v: [s.v[0] * g, lantai ? (vy < -1 ? -vy * 0.22 : 0) : vy, s.v[2] * g] };
  }));

export type Lembar = { p: [number, number, number]; r: [number, number, number]; v: [number, number, number] };
export const kertas = simulasi<Lembar[]>(TOTAL_RUANG,
  [0, 1, 2].map((i) => ({ p: [MEJA.x + 0.3 + i * 0.03, MEJA.y + 0.008 + i * 0.004, MEJA.z - 0.05 + i * 0.03], r: [0, 0.2 + i * 0.25, 0], v: [0, 0, 0] })),
  (semua, f, dt) => semua.map((s, i) => {
    const a = anginRuang(f);
    const diam = s.v[0] === 0 && s.v[2] === 0;
    if (diam && a < 0.55 + i * 0.07) return s;
    if (!diam && s.p[1] <= 0.012) return { ...s, v: [0, 0, 0.0001] };
    const t = f / 30;
    const t3 = [-0.75 * a + Math.sin(t * 3 + i * 2) * 0.5, -0.75 + a * (1.25 + 0.4 * Math.sin(t * 4 + i)), 1.15 * a] as const;
    const v = s.v.map((x, k) => x + (t3[k] - x) * 3.2 * dt) as [number, number, number];
    const p = s.p.map((x, k) => x + v[k] * dt) as [number, number, number];
    // Meja masih menahan kertas dari bawah
    const atasMeja = Math.abs(p[0] - MEJA.x) < 0.58 && Math.abs(p[2] - MEJA.z) < 0.32 && s.p[1] >= MEJA.y;
    p[1] = Math.max(atasMeja ? MEJA.y + 0.01 : 0.012, p[1]);
    const mendarat = p[1] <= 0.012;
    return { p, v, r: mendarat ? [0, s.r[1], 0] : [Math.sin(t * 5 + i) * 0.8 * Math.min(1, a + 0.3), s.r[1] + 1.6 * dt, Math.cos(t * 4.2 + i * 2) * 0.7 * Math.min(1, a + 0.3)] };
  }));
export { F_PADAM, F_PECAH };
