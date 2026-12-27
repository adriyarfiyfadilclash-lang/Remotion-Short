// Selokan: air naik bila yang masuk lebih banyak daripada yang bisa lolos dari sumbatan. Bidang z=0 jalan ada di y = 0.
import { simulasi } from "./SimulationCache";

export type Air = { /** Permukaan air (meter; 0 = bibir selokan). */ y: number; /** Laju air (m/dtk). */ v: number; /** Jarak tempuh air, untuk menggeser corak dan benda hanyut. */ jarak: number };
export const DASAR_SELOKAN = -0.32;
const LEBAR = 0.3, PANJANG = 24, LEBAR_LUAP = 4.4;

/** `masuk` dalam m3/dtk, `sumbat` 0 (lancar) sampai 1 (tertutup). `cepat` memadatkan menit menjadi detik cerita. */
export const selokan = (o: { total: number; masuk: (f: number) => number; sumbat: (f: number) => number; awal?: number; cepat?: number }) => {
  const { cepat = 20 } = o;
  return simulasi<Air>(o.total, { y: o.awal ?? -0.2, v: 0.3, jarak: 0 }, (x, f, dt) => {
    let y = x.y, keluar = 0;
    for (let i = 0; i < 20; i++) {
      const dalam = Math.max(0, y - DASAR_SELOKAN);
      keluar = (1 - 0.97 * o.sumbat(f)) * 1.7 * LEBAR * dalam ** 1.5 + (y > 0.09 ? 9 * (y - 0.09) ** 1.5 : 0); // lewat batas ini air lari ke halaman
      const luas = PANJANG * (LEBAR + (LEBAR_LUAP - LEBAR) * Math.max(0, Math.min(1, y / 0.03)));
      y = Math.max(DASAR_SELOKAN + 0.02, y + ((o.masuk(f) - keluar) / luas) * dt * (cepat / 20));
    }
    const v = keluar / (LEBAR * Math.max(0.05, Math.min(0.32, y - DASAR_SELOKAN)));
    return { y, v, jarak: x.jarak + v * dt };
  });
};
