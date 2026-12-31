// Suara cerita kos, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=kos).
import { Kontak, langkahKaki, susunJalur, V3 } from "../AudioSystem";
import { cerita, dialog, JENDELA as J, orang, PECAH, PINTU, pintuBuka, PUKUL, shotDi, tempat, totalCerita, W } from "./kosCerita";

const C = cerita(), total = totalCerita() - 1, kamera = (f: number) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, { M, K, E } = W, dalam = (f: number) => tempat(f) === "dalam";
const kontak: Kontak[] = [], tambah = (f: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: Math.max(0, Math.min(total, Math.round(f))) }), jen: V3 = [J.x, J.y, 0];
const telapak = (id: string, i: 0 | 1) => (f: number): V3 => { const k = dalam(f) ? undefined : orang(f).find((x) => x.id === id)?.kaki[i]; return k ? [k.p[0], k.menapak ? 0 : 0.06, k.p[2]] : [0, 0, 0]; };
for (const s of ["mirna", "rina", "rizki"]) kontak.push(...langkahKaki({ benda: s, total, alas: "sandal", kaki: { kiri: telapak(s, 0), kanan: telapak(s, 1) }, tanah: () => ({ y: 0, bahan: "beton" }) }).map((k) => ({ ...k, massa: s === "mirna" ? 1.7 : 1 })));
// Ulekan menghantam kaca; pukulan terakhir memecahkannya
for (const p of PUKUL) if (p !== PECAH) tambah(p, { benda: "ulekan", jenis: "hantam", pos: jen, bahan: "kaca", sasaran: "beton", massa: 3, kecepatan: 2.6 });
tambah(PECAH, { benda: "kaca-jendela", jenis: "pecah", pos: jen, bahan: "kaca", massa: 3, kecepatan: 4, pecah: true });
for (let i = 0; i < 7; i++) tambah(PECAH + 13 + i * 3 + (i % 3), { benda: `keping-${i}`, jenis: "jatuh", pos: [J.x + (i - 3) * 0.12, 0, i % 2 ? 0.3 : -0.5], bahan: "kaca", sasaran: "keramik", massa: 0.12, kecepatan: 2.4 });
// Ketukan pintu: puncak ayunan tangan
for (let f = M["m1"] - 7; f < E("m1") + 6; f++) { const v = (x: number) => Math.sin((x - M["m1"]) / 2.4); if (v(f) > v(f - 1) && v(f) >= v(f + 1) && v(f) > 0.8) tambah(f, { benda: "pintu", jenis: "gedor", pos: [PINTU - 0.3, 1.3, 0.05], bahan: "kayu", sasaran: "kayu", massa: 3.4, kecepatan: 1.7 }); }
for (let f = 1; f < total; f++) if (pintuBuka(f - 1) === 0 && pintuBuka(f) > 0) tambah(f, { benda: "kunci", jenis: "klik", pos: [PINTU + 0.4, 0.95, 0], bahan: "besi", sasaran: "besi", massa: 0.5, kecepatan: 1.4 });
for (let i = 0; i < 4; i++) tambah(K("n2", 7) - 34 + i * 9, { benda: `pena-${i}`, jenis: "tulis", pos: [-2.4, 1.1, 1.4], bahan: "kertas", massa: 0.5, kecepatan: 1.3 });
const letup = (f: number, n: string) => tambah(f, { benda: n, jenis: "muncul", pos: kamera(Math.round(f)).ke, bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset: "pletup", durasi: 6 });
for (let i = 0; i < 4; i++) letup(M["n1"] + 14 + i * 13, `komentar-${i}`); letup(M["n2"], "versi-a"); letup(M["n3"], "versi-b"); letup(K("n7", 5), "bau"); [7, 8, 10].forEach((q) => letup(K("n8", q), `langkah-${q}`));
for (let g = 0; g < 2; g++) tambah(g ? M["r2"] - 3 : 2, { benda: `rekam-${g}`, jenis: "tekan", pos: [1.7, 1.4, 5], bahan: "plastik", massa: 0.4, kecepatan: 1.3 });
tambah(M["d1"] - 30, { benda: "lega", jenis: "mulut", pos: [-0.4, 0.8, 3], bahan: "kain", massa: 1, kecepatan: 1, aset: "mulut:lega", durasi: 40 });
const air = (f: number) => (dalam(f) ? 0.35 : f < M["n8"] - 4 && f >= M["m1"] - 5 ? (["simak", "intip", "celah"].includes(shotDi(f).id) ? 0.75 : pintuBuka(f) > 0.5 ? 0.6 : 0.35) : 0);
export default susunJalur({
  nama: "kos", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera, kontak,
  mesin: [
    { benda: "pancuran", aset: "air-selokan", pos: () => [0.5, 1, -2.6], kuat: air, nada: () => 1.35, halangan: (f) => (dalam(f) || f > PECAH ? 0 : 0.55), lapis: "foley", volumeDb: 2 },
    { benda: "api", aset: "api", pos: () => [1, 1.6, -2.8], kuat: (f) => (dalam(f) ? 0.55 : 0), lapis: "foley", volumeDb: -2 },
    { benda: "gas", aset: "gelombang", pos: () => [0.6, 1.4, -2], kuat: (f) => (f > M["n7"] - 4 && dalam(f) ? 0.22 : 0), nada: () => 0.6, lapis: "foley", volumeDb: -4 },
    { benda: "engsel", aset: "engsel", pos: () => [PINTU, 1, 0], kuat: (f) => Math.min(1, Math.abs(pintuBuka(f + 1) - pintuBuka(f - 1)) * 6), lapis: "foley", volumeDb: 0 },
    { benda: "malam", aset: "jangkrik", pos: (f) => { const k = kamera(f).pos; return [k[0] - 4, 0.5, k[2] + 2]; }, kuat: (f) => (dalam(f) ? 0.12 : 0.5), lapis: "suasana", volumeDb: -3 },
    { benda: "penghuni", aset: "gumam", pos: () => [2.6, 1.4, 2.6], kuat: (f) => (f < M["n2"] - 4 ? 0.7 : f > PECAH && f < M["n6"] - 4 ? 0.8 : 0.08), lapis: "suasana", volumeDb: -1 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
