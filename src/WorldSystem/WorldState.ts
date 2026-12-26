// Kondisi permanen: benda menyimpan keadaan terakhirnya sampai ada kejadian yang mengubahnya.
import type { Kejadian } from "./WorldEventBus";

export type KondisiBenda = { terbuka?: boolean; padam?: boolean; terguling?: boolean; pecah?: boolean; rasa?: string; sejak?: Record<string, number> };

/** Kondisi baru, atau null bila kejadian itu tidak mungkin pada kondisi sekarang. */
export const terapkan = (b: KondisiBenda, k: Kejadian): KondisiBenda | null => {
  const s = { ...b, sejak: { ...b.sejak, [k.jenis]: k.f } };
  switch (k.jenis) {
    case "terbuka": return b.terbuka || b.pecah ? null : { ...s, terbuka: true };
    case "tertutup": return !b.terbuka || b.pecah ? null : { ...s, terbuka: false };
    case "padam": return b.padam ? null : { ...s, padam: true };
    case "menyala": return b.padam && !b.pecah ? { ...s, padam: false } : null;
    case "terguling": return b.terguling || b.pecah ? null : { ...s, terguling: true };
    case "pecah": return b.pecah ? null : { ...s, pecah: true };
    case "rasa-kaget": case "rasa-melirik": case "rasa-kesal": case "rasa-datar": return { ...s, rasa: k.jenis.slice(5) };
    default: return s;
  }
};

/** Kondisi satu benda pada frame tertentu. Tidak bergantung pada shot atau kamera. */
export const kondisi = (kejadian: Kejadian[], id: string, frame: number) =>
  kejadian.reduce<KondisiBenda>((b, k) => (k.benda === id && k.f <= frame ? terapkan(b, k) ?? b : b), {});
export const saat = (kejadian: Kejadian[], jenis: string, benda: string) => kejadian.find((k) => k.jenis === jenis && k.benda === benda)?.f ?? Infinity;
