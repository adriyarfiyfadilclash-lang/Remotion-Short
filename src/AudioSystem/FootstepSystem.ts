// Langkah kaki lahir dari posisi kaki yang sebenarnya: berbunyi hanya saat telapak menyentuh tanah.
import type { Kontak } from "./CollisionAudio";
import type { V3 } from "./tipe";

const ALAS: Record<string, number> = { sandal: 0.25, "sepatu-olahraga": 0.35, "sepatu-formal": 0.5, boot: 0.9, telanjang: 0.2, "hak-tinggi": 0.4 };

export const langkahKaki = (o: { benda: string; total: number; kaki: Record<"kiri" | "kanan", (f: number) => V3>; tanah: (p: V3) => { y: number; bahan: string }; alas: string }): Kontak[] => {
  const hasil: Kontak[] = [];
  for (const sisi of ["kiri", "kanan"] as const)
    for (let f = 1; f <= o.total; f++) {
      const a = o.kaki[sisi](f - 1), b = o.kaki[sisi](f);
      const t = o.tanah(b);
      if (a[1] > t.y + 0.01 && b[1] <= t.y + 0.01)
        hasil.push({ benda: o.benda, jenis: `langkah-${sisi}`, f, pos: b, bahan: o.alas, sasaran: t.bahan, massa: ALAS[o.alas] ?? 0.3, kecepatan: Math.max(0.3, (a[1] - b[1]) * 30), aset: `langkah:${o.alas}+${t.bahan}`, durasi: 8 });
    }
  return hasil.sort((a, b) => a.f - b.f);
};
