// Suara cerita denda, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=denda).
import { Kontak, langkahKaki, susunJalur, V3 } from "../AudioSystem";
import { cerita, COPOT, dialog, GEBRAK, MALAM, menit, minggu, orang, PASANG, shotDi, totalCerita, W } from "./dendaCerita";

const C = cerita(), total = totalCerita() - 1, kamera = (f: number) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, { M, K } = W;
const kontak: Kontak[] = [], tambah = (f: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: Math.max(0, Math.min(total, Math.round(f))) }), meja: V3 = [0.3, 0.62, -1.2];
const telapak = (id: string, i: 0 | 1) => (f: number): V3 => { const k = orang(f).find((x) => x.id === id)?.kaki[i]; return k ? [k.p[0], k.menapak ? 0 : 0.06, k.p[2]] : [0, 0, 0]; };
for (const s of ["joko", "ayu", "x2", "x5"]) kontak.push(...langkahKaki({ benda: s, total, alas: "sandal", kaki: { kiri: telapak(s, 0), kanan: telapak(s, 1) }, tanah: () => ({ y: 0, bahan: "keramik" }) }).map((k) => ({ ...k, massa: 1.1 })));
tambah(GEBRAK, { benda: "meja", jenis: "gebrak", pos: meja, bahan: "kayu", sasaran: "kayu", massa: 6, kecepatan: 3.4 }); tambah(GEBRAK + 3, { benda: "gelas", jenis: "guncang", pos: [-0.6, 0.65, -1.15], bahan: "kaca", sasaran: "kayu", massa: 0.3, kecepatan: 1.4 });
tambah(PASANG + 5, { benda: "kotak", jenis: "taruh", pos: meja, bahan: "plastik", sasaran: "kayu", massa: 2.4, kecepatan: 1.8 });
tambah(COPOT, { benda: "poster", jenis: "sobek", pos: [-1.7, 1.6, -3], bahan: "kertas", massa: 2.6, kecepatan: 1.8, aset: "sobek", durasi: 30 }); tambah(COPOT + 24, { benda: "poster-2", jenis: "jatuh", pos: [-1.7, 0, -2.6], bahan: "kertas", sasaran: "keramik", massa: 0.5, kecepatan: 1.5 });
for (const [f, n] of [[K("j2", 5) + 6, "a"], [K("a2", 2) + 4, "b"], [M["n14"] + 26, "c"]] as [number, string][]) tambah(f, { benda: `uang-${n}`, jenis: "masuk", pos: meja, bahan: "kertas", sasaran: "plastik", massa: 0.9, kecepatan: 1.6 });
// Jam dinding: terdengar saat balai sepi, merapat saat jarumnya dipercepat
for (let f = 8, i = 0; f < total; f++) { const cepat = Math.abs(menit(f + 1) - menit(f)) > 0.05, sepi = shotDi(f).id === "kosong" || shotDi(f).id === "sepi" || shotDi(f).id === "lagi" || shotDi(f).id === "penuh-uang"; if (sepi && f % (cepat ? 7 : 15) === 0) tambah(f, { benda: "jam", jenis: i++ % 2 ? "tik" : "tok", pos: [1, 1.72, -3], bahan: "plastik", massa: 1.2, kecepatan: 1.2, aset: "detik-jam", durasi: 4 }); }
const letup = (f: number, n: string, aset = "pletup") => tambah(f, { benda: n, jenis: "muncul", pos: kamera(Math.round(f)).ke, bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset, durasi: aset === "pletup" ? 6 : 22 });
letup(4, "jam-0"); MALAM.slice(1).forEach((m, i) => letup(m + 3, `minggu-${i}`)); letup(K("r3", 9), "denda"); for (let i = 0; i < 10; i++) letup(K("n7", 8) + i * 4, `rumah-${i}`); for (let i = 0; i < 6; i++) letup(M["n8"] + i * 4, `koin-${i}`, i % 3 ? "pletup" : "koin"); letup(K("n8", 5) - 2, "grafik"); letup(K("n8", 9), "banyak", "tolak"); letup(M["n9"] - 2, "salah"); letup(K("n9", 9), "beli", "koin"); letup(K("n11", 5) - 2, "grafik-2"); letup(K("n11", 12), "tetap", "tolak"); letup(K("n12", 5), "tugas"); letup(K("n12", 9), "kunci"); letup(K("n12", 13), "goreng");
for (let i = 0; i < 5; i++) tambah(A(i), { benda: `gemerincing-${i}`, jenis: "goyang", pos: [0, 1, 6.4], bahan: "besi", sasaran: "besi", massa: 0.15, kecepatan: 1.1 }); function A(i: number) { return M["a3"] + i * 13; }
const isi = (f: number) => (minggu(f) === 0 && f >= M["n2"] && f < M["n4"] ? 0.35 : minggu(f) === 1 && f >= M["a2"] - 5 ? 0.45 : minggu(f) === 4 && f >= M["n13"] - 5 ? (f > M["j6"] ? 1 : 0.7) : 0);
export default susunJalur({
  nama: "denda", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera, kontak,
  mesin: [
    { benda: "warga", aset: "gumam", pos: () => [0.3, 1, 1.4], kuat: isi, lapis: "suasana", volumeDb: -1 },
    { benda: "malam", aset: "jangkrik", pos: (f) => { const k = kamera(f).pos; return [k[0] - 4, 0.5, k[2] + 2]; }, kuat: (f) => (isi(f) > 0.4 ? 0.2 : 0.5), lapis: "suasana", volumeDb: -3 },
    { benda: "lampu", aset: "dengung-listrik", pos: () => [0, 2.7, 0], kuat: (f) => (isi(f) ? 0 : 0.08), lapis: "suasana", volumeDb: -12 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
