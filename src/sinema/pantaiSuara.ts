// Suara video pantai, dibaca dari adegan yang sama dengan gambarnya. Ucapan tidak ikut di repo; pencampuran akhir di scripts/campur-sandal.py (CERITA=pantai).
import { Kontak, langkahKaki, periksaJalur, susunJalur, V3 } from "../AudioSystem";
import { cerita, dialog, shotDi, totalCerita } from "./pantaiCerita";
import { tinggiPasir } from "./pantaiTempat";
import { UKURAN } from "./TokohPantai";

const C = cerita(), total = totalCerita() - 1, kontak: Kontak[] = [], shot = (id: string) => C.find((s) => s.id === id)!;
for (const s of C) {
  const m = s.orang(0); if (!m.length || m[0].siapa === "perenang") continue;
  const k = s.kamera(s.n / 2).dari;
  m.forEach((o, i) => {
    const a = Math.atan2(k[0] - o.pos[0], k[2] - o.pos[2]), kaki = (j: 0 | 1) => (f: number): V3 => { const q = s.orang(f)[i], t = q.s.kaki[j], u = UKURAN[q.siapa]; return [q.pos[0] + Math.cos(a) * t[0] * u, q.pos[1] + t[1] * u, q.pos[2] - Math.sin(a) * t[0] * u]; };
    for (const x of langkahKaki({ benda: `${s.id}-${o.siapa}`, total: s.n - 1, alas: "sandal", kaki: { kiri: kaki(0), kanan: kaki(1) }, tanah: (p) => ({ y: tinggiPasir(p[0], p[2]), bahan: "tanah" }) })) kontak.push({ ...x, f: x.f + s.mulai, massa: o.siapa === "lala" ? 0.5 : 0.9 });
  });
}
// Tali diangkat, bebek menyentuh air, dan peluit penjaga
{ const s = shot("turun"); let g = 1; while (s.tali!(g) < 0.1) g++; kontak.push({ benda: "tali", jenis: "terangkat", f: s.mulai + g, pos: [1.5, 1, 1.3], bahan: "kain", sasaran: "kayu", massa: 1.2, kecepatan: 1.6 });
  while (s.bebek!(g)!.pos[2] > -0.44) g++; kontak.push({ benda: "bebek", jenis: "menyentuh-air", f: s.mulai + g, pos: s.bebek!(g)!.pos, bahan: "air", massa: 2, kecepatan: 2, aset: "tumpah:air" }); }
{ const s = shot("awas"); kontak.push({ benda: "peluit", jenis: "tiup", f: s.mulai + 2, pos: [1.9, 1.3, 0.8], bahan: "logam", massa: 4, kecepatan: 3, aset: "peluit", durasi: 26, lapis: "sfx-penting" }); }
for (const id of ["atlet", "apung", "samping"]) { const s = shot(id); let lalu = 0; for (let g = 2; g < s.n - 8; g++) { const y = s.orang(g)[0].s.tangan[0][1] - s.orang(g - 1)[0].s.tangan[0][1]; if (y > 0.012 && lalu <= 0.012) kontak.push({ benda: `renang-${id}`, jenis: `kayuh-${g}`, f: s.mulai + g, pos: s.orang(g)[0].pos, bahan: "air", massa: 1.4, kecepatan: 1.7, aset: "tumpah:air" }); lalu = y; } }
// Panah arus: desir air saat tiap panah mulai tumbuh
for (const id of ["atas", "samping"]) { const s = shot(id), sudah = new Set<string>(); for (let g = 1; g < s.n; g++) s.panah!(g).forEach((p) => { if (p.maju > 0.03 && p.maju < 0.9 && !sudah.has(p.warna)) { sudah.add(p.warna); kontak.push({ benda: `panah-${id}-${p.warna}`, jenis: "tumbuh", f: s.mulai + g, pos: [p.titik[0][0], 1, p.titik[0][1]], bahan: "air", massa: 5, kecepatan: 2, aset: "desir", durasi: 20, lapis: "sfx-penting" }); } }); }

export default susunJalur({
  nama: "pantai", total, akustik: "luar", penguatDb: 7, potong: C.map((s) => s.mulai), kamera: (f) => { const s = shotDi(f), k = s.kamera(f - s.mulai); return { pos: k.dari, ke: k.ke }; }, kontak,
  mesin: [
    { benda: "laut", aset: "ombak", pos: (f) => { const s = shotDi(f), k = s.kamera(0); return [k.dari[0] - 1.5, 0, Math.min(-3, k.dari[2] - 5)]; }, kuat: (f) => ({ tarik: 1.35, atlet: 1.35, apung: 1.3, awas: 0.55, sadar: 0.55, jawab: 0.6 })[shotDi(f).id] ?? 0.95, lapis: "suasana", volumeDb: 7 },
    { benda: "camar", aset: "camar", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0] + 3, 6, k.dari[2] - 8]; }, kuat: (f) => (["awas", "sadar", "jawab"].includes(shotDi(f).id) ? 0.15 : 0.8), lapis: "suasana", volumeDb: 1 },
    { benda: "udara", aset: "angin", pos: (f) => { const k = shotDi(f).kamera(0); return [k.dari[0], 3, k.dari[2] - 3]; }, kuat: (f) => (shotDi(f).id === "bendera" ? 1.5 : 0.5 + 0.2 * Math.sin(f / 31)), lapis: "suasana", volumeDb: -1 },
    { benda: "bendera", aset: "kibar", pos: () => [3.8, 2.1, 1.3], kuat: (f) => (shotDi(f).id === "bendera" ? 1 : ["buka", "papan", "pilih"].includes(shotDi(f).id) ? 0.25 : 0.05), lapis: "foley", volumeDb: 2 },
  ],
  dialog: dialog().map((d) => ({ f: d.f, durasi: d.n, berkas: "" })),
});
export { periksaJalur };
