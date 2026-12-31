// Suara cerita antrean, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=antrean).
import { Kontak, langkahKaki, susunJalur, V3 } from "../AudioSystem";
import { B2, B3, cerita, dialog, JALUR, KALENG, lampu, orang, PIRAMIDA, shotDi, TABRAK, tersusun, totalCerita, troli, W } from "./antreanCerita";

const C = cerita(), total = totalCerita() - 1, kamera = (f: number) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, { M, K, E } = W;
const kontak: Kontak[] = [], tambah = (f: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: Math.max(0, Math.min(total, Math.round(f))) });
const telapak = (id: string, i: 0 | 1) => (f: number): V3 => { const k = orang(f).find((x) => x.id === id)?.kaki[i]; return k ? [k.p[0], k.menapak ? 0 : 0.06, k.p[2]] : [0, 0, 0]; };
for (const s of ["toni"]) kontak.push(...langkahKaki({ benda: s, total, alas: "sandal", kaki: { kiri: telapak(s, 0), kanan: telapak(s, 1) }, tanah: () => ({ y: 0, bahan: "keramik" }) }).map((k) => ({ ...k, massa: 1.2 })));
tambah(TABRAK, { benda: "kaleng", jenis: "roboh", pos: PIRAMIDA, bahan: "besi", sasaran: "keramik", massa: 5, kecepatan: 3, aset: "kaleng:roboh", durasi: 62 });
for (let i = 0, f = B2; f < B3; f++) if (tersusun(f) > i) { i = tersusun(f); if (i <= KALENG.length) tambah(f, { benda: `susun-${i}`, jenis: "taruh", pos: KALENG[i - 1] ?? PIRAMIDA, bahan: "besi", sasaran: "besi", massa: 0.4, kecepatan: 1.3 }); }
// Mesin kasir berbunyi hanya di jalur yang jalan
JALUR.forEach((x, l) => { for (let f = 12 + l * 9, i = 0; f < total; f += 27 + ((i++ * 7 + l * 5) % 17)) if (lampu(l, f) === "jalan") tambah(f, { benda: `pindai-${l}-${i}`, jenis: "bip", pos: [x + 0.6, 0.8, -1.4], bahan: "plastik", massa: 0.7, kecepatan: 0.8, aset: "bip", durasi: 5 }); });
for (let i = 0; i < 9; i++) tambah(K("n4", 7) + i * 7 + (i % 3) * 2, { benda: `koin-${i}`, jenis: "taruh", pos: [-1.4, 0.7, -1.3], bahan: "besi", sasaran: "kayu", massa: 1, kecepatan: 1.4, aset: "koin", durasi: 12 });
tambah(K("k4", 1), { benda: "sabun", jenis: "bip", pos: [0.6, 0.8, -1.4], bahan: "plastik", massa: 1.6, kecepatan: 1.4, aset: "bip", durasi: 5 });
const letup = (f: number, n: string, aset = "pletup") => tambah(f, { benda: n, jenis: "muncul", pos: kamera(Math.round(f)).ke, bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset, durasi: aset === "pletup" ? 6 : 22 });
[M["c2"], M["c3"], M["c4"], K("c4", 1), M["c5"], M["c6"], M["c7"], M["c8"]].forEach((f, i) => letup(f, `hitung-${i}`)); letup(M["n6"] - 2, "kartu"); letup(E("n6") - 24, "peluang", "notif"); letup(M["n10"] - 2, "harvard"); letup(M["n10"] + (E("n10") - M["n10"]) * 0.35, "satu"); letup(M["n10"] + (E("n10") - M["n10"]) * 0.65, "dua", "tolak"); letup(M["k3"] - 4, "tutup", "tolak");
const laju = (f: number) => { const a = troli(f).p, b = troli(Math.max(0, f - 2)).p, d = Math.hypot(a[0] - b[0], a[2] - b[2]); return d > 0.6 ? 0 : Math.min(1, d * 7); };
export default susunJalur({
  nama: "antrean", total, akustik: "lorong", penguatDb: 7, potong: C.map((s) => s.mulai), kamera, kontak,
  mesin: [
    { benda: "pengunjung", aset: "gumam", pos: () => [0, 1, 0.5], kuat: () => 0.32, lapis: "suasana", volumeDb: -3 },
    { benda: "troli", aset: "ban-gulir", pos: (f) => troli(f).p, kuat: laju, lapis: "detail", volumeDb: -2 },
    { benda: "pendingin", aset: "dengung-listrik", pos: () => [4.4, 1, 1.35], kuat: () => 0.1, lapis: "suasana", volumeDb: -10 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
