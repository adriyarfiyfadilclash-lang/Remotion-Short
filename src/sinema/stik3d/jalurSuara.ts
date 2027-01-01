// Penyusun suara bersama cerita panggung: langkah dari telapak, letupan kartu, benturan benda, dan suasana.
import { Akustik, Kontak, langkahKaki, susunJalur, V3 } from "../../AudioSystem";
import type { Adegan, Orang3 } from "../../tokoh3d/panggung";

type Bahan = Kontak["bahan"];
type Modul = { cerita: () => Adegan[]; totalCerita: () => number; orang: (f: number) => Orang3[]; shotDi: (f: number) => Adegan; dialog: () => { f: number; n: number }[] };
export const jalurCerita = (o: { nama: string; C: Modul; akustik: Akustik; langkah: [string, "sandal" | "sepatu-formal", (p: V3) => "keramik" | "tanah" | "beton" | "kayu", number][]; letup: [number, string, string?][]; benda?: [number, V3, Bahan, Bahan][]; mesin?: [string, (f: number) => number, number][] }) => {
  const C = o.C.cerita(), total = o.C.totalCerita() - 1, kamera = (f: number) => { const s = o.C.shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak: Kontak[] = [], jep = (f: number) => Math.max(0, Math.min(total, Math.round(f)));
  const ada = Array.from({ length: total + 1 }, (_, f) => new Map(o.C.orang(f).map((q) => [q.id, q])));
  const telapak = (id: string, i: 0 | 1) => (f: number): V3 => { const q = ada[jep(f)].get(id), k = q?.kaki[i]; return k && q ? [k.p[0], k.menapak ? 0 : 0.06, k.p[2]] : [0, 0, 0]; };
  for (const [id, alas, bahan, massa] of o.langkah) kontak.push(...langkahKaki({ benda: id, total, alas, kaki: { kiri: telapak(id, 0), kanan: telapak(id, 1) }, tanah: (p) => ({ y: 0, bahan: bahan(p) }) }).filter((k) => [-2, -1, 0, 1, 2].every((d) => ada[jep(k.f + d)].has(id)) && !C.some((s) => Math.abs(s.mulai - k.f) < 3)).map((k) => ({ ...k, massa })));
  for (const [f, n, aset = "pletup"] of o.letup) kontak.push({ f: jep(f), benda: n, jenis: "muncul", pos: kamera(jep(f)).ke, bahan: "kertas", massa: 1.6, kecepatan: 1.6, aset, durasi: aset === "pletup" ? 6 : 22 });
  (o.benda ?? []).forEach(([f, pos, bahan, sasaran], i) => kontak.push({ f: jep(f), benda: `benda-${i}`, jenis: "taruh", pos, bahan, sasaran, massa: 1.2, kecepatan: 1.5 }));
  return susunJalur({ nama: o.nama, total, akustik: o.akustik, penguatDb: 7, potong: C.map((s) => s.mulai), kamera, kontak, mesin: (o.mesin ?? []).map(([aset, kuat, volumeDb]) => ({ benda: aset, aset, pos: (f: number): V3 => { const k = kamera(f).pos; return [k[0] + 4, 2, k[2] - 3]; }, kuat, lapis: "suasana" as const, volumeDb })), dialog: o.C.dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })) });
};
