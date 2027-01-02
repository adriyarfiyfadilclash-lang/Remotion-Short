// Bunyi langkah bersama video stickman: dibaca dari telapak kaki yang benar-benar terangkat lalu menapak.
import { Kontak, langkahKaki, V3 } from "../AudioSystem";
import { arahKe, Jadi } from "./stikAlat";
import { RUPA } from "./TokohKampung";
export const langkahTokoh = <E,>(C: Jadi<E>[], tanah: (s: Jadi<E>) => string): Kontak[] => C.flatMap((s) => {
  const k = s.kamera(s.n / 2).dari;
  return s.orang(0).flatMap((o, i) => {
    if (o.pos[1] > 0.05 && !o.alas) return [];
    // Jumlah tokoh bisa berubah di tengah adegan (ada yang keluar gambar); yang tidak ada dianggap diam
    const di = (f: number) => { const L = s.orang(f); return L[i]?.siapa === o.siapa ? L[i] : L.find((x) => x.siapa === o.siapa) ?? o; };
    const a = arahKe(k, di(s.n / 2).pos), u = RUPA[o.siapa].u, kaki = (j: 0 | 1) => (f: number): V3 => { const q = di(f), t = q.s.kaki[j]; return [q.pos[0] + Math.cos(a) * t[0] * u, q.pos[1] + t[1] * u - (q.alas?.[j] ?? 0), q.pos[2] - Math.sin(a) * t[0] * u]; };
    return langkahKaki({ benda: `${s.id}-${o.siapa}-${i}`, total: s.n - 1, alas: "sandal", kaki: { kiri: kaki(0), kanan: kaki(1) }, tanah: () => ({ y: 0, bahan: tanah(s) }) }).map((x) => ({ ...x, f: x.f + s.mulai, massa: u < 0.7 ? 0.5 : 0.9 }));
  });
});
