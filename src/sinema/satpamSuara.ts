// Suara cerita satpam, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=satpam).
import { Kontak, langkahKaki, susunJalur, V3 } from "../AudioSystem";
import { cerita, dialog, KETUK, orang, PECAH, shotDi, totalCerita, W } from "./satpamCerita";

const C = cerita(), total = totalCerita() - 1, kamera = (f: number) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, { M, K, E } = W;
const kontak: Kontak[] = [], tambah = (f: number, k: Omit<Kontak, "f">) => kontak.push({ ...k, f: Math.max(0, Math.min(total, Math.round(f))) }), kaca: V3 = [0.4, 1.2, 0.78];
const telapak = (id: string, i: 0 | 1) => (f: number): V3 => { const k = orang(f).find((x) => x.id === id)?.kaki[i]; return k ? [k.p[0], k.menapak ? 0 : 0.06, k.p[2]] : [0, 0, 0]; };
for (const s of ["bima", "sinta", "bos"]) kontak.push(...langkahKaki({ benda: s, total, alas: "sandal", kaki: { kiri: telapak(s, 0), kanan: telapak(s, 1) }, tanah: () => ({ y: 0, bahan: "beton" }) }).map((k) => ({ ...k, massa: s === "bima" ? 1.6 : 1.1 })));
// Pentungan memecahkan kaca; butirannya jatuh ke aspal
PECAH.forEach((p, n) => { tambah(p, { benda: `kaca-${n}`, jenis: "pecah", pos: kaca, bahan: "kaca", massa: 3, kecepatan: 4, pecah: true }); for (let i = 0; i < 7; i++) tambah(p + 13 + i * 3 + (i % 3), { benda: `butir-${n}-${i}`, jenis: "jatuh", pos: [0.1 + i * 0.1, 0, 1.2], bahan: "kaca", sasaran: "beton", massa: 0.1, kecepatan: 2.2 }); });
// Ketukan anak dari dalam mobil: pelan dan teredam
KETUK.forEach((f, i) => tambah(f, { benda: "ketuk", jenis: `ketuk-${i % 2}`, pos: [-0.7, 1.2, 0.8], bahan: "kaca", sasaran: "kayu", massa: 1.1, kecepatan: 1.2 }));
const letup = (f: number, n: string) => tambah(f, { benda: n, jenis: "muncul", pos: kamera(Math.round(f)).ke, bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset: "pletup", durasi: 6 });
letup(M["n2"] + 4, "jam-1"); letup(M["n4"], "jam-2"); letup(M["n5"], "jam-3"); letup(M["n7"] + 4, "suhu"); letup(K("n7", 20), "kali"); letup(K("n8", 4), "teriak"); letup(K("n8", 16), "jauh");
tambah(E("a1") + 2, { benda: "lega", jenis: "mulut", pos: [3.9, 1.1, 2.4], bahan: "kain", massa: 1, kecepatan: 1, aset: "mulut:lega", durasi: 34 });
export default susunJalur({
  nama: "satpam", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera, kontak,
  mesin: [
    { benda: "angin", aset: "angin", pos: (f) => { const k = kamera(f).pos; return [k[0] + 5, 2.5, k[2]]; }, kuat: (f) => (shotDi(f).id === "sudut-anak" ? 0.08 : 0.35), lapis: "suasana", volumeDb: -4 },
    { benda: "burung", aset: "burung-sore", pos: () => [5, 3.6, 0.6], kuat: (f) => (f > M["n5"] - 5 && f < M["n6"] ? 0.05 : 0.4), lapis: "suasana", volumeDb: -5 },
    { benda: "jalan", aset: "mesin-diesel", pos: (f) => [-26 + ((f * 0.14) % 60), 0.6, 20], kuat: () => 0.3, halangan: () => 0.4, lapis: "suasana", volumeDb: -8 },
    { benda: "kabin", aset: "gelombang", pos: () => [-0.4, 1.2, 0], kuat: (f) => (shotDi(f).id === "suhu" ? 0.4 : 0), nada: () => 0.55, lapis: "foley", volumeDb: -4 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur } from "../AudioSystem";
