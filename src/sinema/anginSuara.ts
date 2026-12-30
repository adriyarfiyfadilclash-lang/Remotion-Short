// Suara klip angin, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=angin).
import { Kontak, langkahKaki, susunJalur, V3 } from "../AudioSystem";
import { cerita, dialog, gerak, keadaan, LANTAI, shotDi, tokoh, totalCerita } from "./anginCerita";
import { EMBER } from "./dermaga/dermagaCerita";
const C = cerita(), total = totalCerita() - 1, kamera = (f: number) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; };
const pertama = (uji: (f: number) => boolean) => { let f = 0; while (f < total && !uji(f)) f++; return f; };
const telapak = (s: "rawi" | "lala", i: 0 | 1) => (f: number): V3 => { const g = gerak(s, f), t = g.kaki[i], a = g.arah; return [g.pos[0] + Math.sin(a) * t.p[2] + Math.cos(a) * t.p[0], LANTAI + (t.menapak ? 0 : 0.06), g.pos[1] + Math.cos(a) * t.p[2] - Math.sin(a) * t.p[0]]; };
const kontak: Kontak[] = (["lala", "rawi"] as const).flatMap((s) => langkahKaki({ benda: s, total, alas: "sandal", kaki: { kiri: telapak(s, 0), kanan: telapak(s, 1) }, tanah: () => ({ y: LANTAI, bahan: "kayu" }) }).map((k) => ({ ...k, massa: s === "lala" ? 0.9 : 1.6 })));
const ember: V3 = [EMBER.x + 0.2, LANTAI, EMBER.z], jatuh = pertama((f) => keadaan(f).miring > 1.56), tumpah = pertama((f) => keadaan(f).basah > 0.02);
kontak.push({ benda: "ember", f: jatuh, pos: ember, bahan: "besi", sasaran: "kayu", massa: 1.6, kecepatan: 2.6 }, { benda: "gagang", jenis: "denting", f: jatuh + 5, pos: ember, bahan: "besi", sasaran: "besi", massa: 0.25, kecepatan: 1.1, lanjutan: true }, { benda: "air-ember", jenis: "tumpah", f: tumpah, pos: ember, bahan: "air", sasaran: "kayu", massa: 3, kecepatan: 1.8 });
// Dayung diketukkan ke lantai saat selesai melangkah
const dy = (f: number) => tokoh("rawi", f).bawaan[1];
for (let f = 1; f <= total; f++) if (dy(f - 1) > 0.004 && dy(f) <= 0.004) kontak.push({ benda: "dayung", f, pos: [-0.95, LANTAI, 0.6], bahan: "kayu", sasaran: "kayu", massa: 0.8, kecepatan: 1 });
const hembus = (f: number) => Math.max(0, keadaan(f).angin - 0.72);
export default susunJalur({
  nama: "angin", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera, kontak,
  mesin: [
    { benda: "udara", aset: "angin", pos: (f) => { const k = kamera(f).pos; return [k[0] - 1.5, k[1], k[2] - 1.5]; }, kuat: (f) => 0.22 + 1.5 * hembus(f), nada: (f) => 1 + 0.25 * hembus(f), lapis: "suasana", volumeDb: 5 },
    { benda: "jemuran", aset: "kibar", pos: () => [2.4, 2, 1], kuat: (f) => 1.1 * hembus(f), lapis: "foley", volumeDb: -2 },
    { benda: "sungai", aset: "air-selokan", pos: () => [-2.2, 0, 0], kuat: (f) => 0.3 + 0.2 * hembus(f), lapis: "suasana", volumeDb: -3 },
    { benda: "genangan", aset: "air-selokan", pos: () => ember, kuat: (f) => Math.max(0, keadaan(f).basah - keadaan(f - 4).basah) * 2.2, lapis: "foley", volumeDb: 3 },
    { benda: "burung", aset: "burung-sore", pos: () => [-3, 4, -6], kuat: (f) => 0.55 * (1 - Math.min(1, hembus(f) * 2)), lapis: "suasana", volumeDb: -2 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
