// Pijakan kaki: telapak terkunci di tanah selama menapak dan hanya berpindah saat melangkah.
import { campur, jarak, kiri, Sisi, SISI, tambah, Ukuran, V3 } from "./Anatomi";
import type { Kaki } from "./Rangka";

export type Akar = { x: number; z: number; arah: number };
export const DATAR = () => 0;

export const langkah = (o: { u: Ukuran; total: number; akar: (f: number) => Akar; tanah?: (x: number, z: number) => number; ayun?: number }) => {
  const { u, total, akar, tanah = DATAR, ayun = 7 } = o;
  const rumah = (s: Sisi, f: number): V3 => {
    const a = akar(Math.min(total, f));
    const p = tambah([a.x, 0, a.z], kiri(a.arah), (s === "kiri" ? 1 : -1) * u.pinggul * 1.15);
    return [p[0], tanah(p[0], p[2]), p[2]];
  };
  type K = { p: V3; dari: V3; ke: V3; mulai: number };
  const isi: Record<Sisi, Kaki>[] = [];
  const k = Object.fromEntries(SISI.map((s) => { const p = rumah(s, 0); return [s, { p, dari: p, ke: p, mulai: -1 }]; })) as Record<Sisi, K>;
  let terakhir: Sisi = "kanan";
  for (let f = 0; f <= total; f++) {
    for (const s of SISI) {
      const a = k[s];
      if (a.mulai < 0) continue;
      const t = (f - a.mulai) / ayun;
      if (t >= 1) { a.p = a.ke; a.mulai = -1; continue; }
      const m = campur(a.dari, a.ke, t * t * (3 - 2 * t));
      // Telapak melewati tepi anak tangga atau trotoar, tidak menembusnya
      const jalur = Math.max(a.dari[1], a.ke[1]) - m[1];
      a.p = [m[0], Math.max(tanah(m[0], m[2]) + 0.012, m[1] + (0.05 + jalur) * Math.sin(Math.PI * t)), m[2]];
    }
    if (SISI.every((s) => k[s].mulai < 0)) {
      const salah = (s: Sisi) => jarak(k[s].p, rumah(s, f + ayun));
      const lain: Sisi = terakhir === "kiri" ? "kanan" : "kiri";
      const pilih: Sisi | null = salah(lain) > 0.03 ? lain : salah(terakhir) > 0.03 ? terakhir : null;
      if (pilih) { k[pilih] = { p: k[pilih].p, dari: k[pilih].p, ke: rumah(pilih, f + Math.round(ayun * 1.5)), mulai: f }; terakhir = pilih; }
    }
    isi.push({ kiri: { p: k.kiri.p, tapak: k.kiri.mulai < 0 || f === k.kiri.mulai }, kanan: { p: k.kanan.p, tapak: k.kanan.mulai < 0 || f === k.kanan.mulai } });
  }
  return (f: number) => isi[Math.max(0, Math.min(total, Math.floor(f)))];
};
