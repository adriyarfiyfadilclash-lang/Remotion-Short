// Titik warna sepanjang hari (acuan: docs/PENCAHAYAAN.md poin 1). Di antaranya dihaluskan.
import { arahBulan } from "./MoonController";
import { arahMatahari, TERBENAM, TERBIT } from "./SunController";
import { terapkanCuaca } from "./WeatherLighting";
import { halus, jam24 } from "./WorldClock";
import type { Cuaca, Keadaan, Warna } from "./tipe";

const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as Warna;
// jam, zenit, tengah, ufuk, awan, warna matahari, kuat matahari, warna langit, warna pantulan tanah, kuat langit, eksposur
type Baris = [number, string, string, string, string, string, number, string, string, number, number];
const HARI: Baris[] = [
  [0, "#03060f", "#070d1e", "#131d36", "#131a2c", "#ff8040", 0, "#4a64a0", "#1a1c28", 0.4, 1.35],
  [4.4, "#040816", "#0b142c", "#223052", "#19223a", "#ff8040", 0, "#4a64a0", "#1d1f2c", 0.42, 1.35],
  [5.2, "#0f1f45", "#36497a", "#c98563", "#5a5a7c", "#ff8a4a", 0, "#7288bd", "#3a3540", 0.75, 1.3],
  [5.95, "#2f5590", "#8fa2ba", "#ffbd78", "#f0c0a0", "#ffb066", 1.3, "#c2bfca", "#7a6552", 1.0, 1.1],
  [7, "#3f77b2", "#8cb3cf", "#e6dcc6", "#fbf3e6", "#ffdaa2", 2.7, "#c8dbee", "#9a8262", 1.15, 1.0],
  [10, "#3069a8", "#7cabd0", "#c9dce2", "#ffffff", "#fff0d8", 3.4, "#c9dcf0", "#a48c6a", 1.25, 0.95],
  [12.5, "#2c65a6", "#78a8cf", "#c6dae2", "#ffffff", "#fff9ee", 3.7, "#cbdcf0", "#a89070", 1.25, 0.92],
  [15, "#356ba6", "#86acc8", "#d8dcd2", "#fffaf0", "#ffe9c4", 3.2, "#cbd8e6", "#a48a66", 1.15, 0.96],
  [16.6, "#3c69a0", "#a8b3b8", "#f2cf98", "#ffe6c2", "#ffc878", 2.9, "#d2cac0", "#9c7a56", 1.0, 1.02],
  [17.4, "#38558c", "#c0938a", "#ff9c50", "#ffb98a", "#ff9444", 2.6, "#c4a09c", "#80583f", 0.85, 1.08],
  [17.9, "#26376c", "#8a5e86", "#ff7c4a", "#d88088", "#ff6a35", 0.9, "#9384ac", "#553f46", 0.75, 1.15],
  [18.4, "#121c45", "#3c396c", "#a8586c", "#5c4a70", "#ff6a35", 0, "#626ea8", "#2c2836", 0.58, 1.25],
  [19.1, "#070c20", "#121c3c", "#27304f", "#1f2840", "#ff8040", 0, "#4a62a0", "#1c1e2a", 0.44, 1.35],
  [24, "#03060f", "#070d1e", "#131d36", "#131a2c", "#ff8040", 0, "#4a64a0", "#1a1c28", 0.4, 1.35],
];

export const keadaanCahaya = (jamAsli: number, cuaca: Cuaca = "cerah", detik = 0): Keadaan => {
  const jam = jam24(jamAsli);
  let i = 0;
  while (i < HARI.length - 2 && jam >= HARI[i + 1][0]) i++;
  const [a, b] = [HARI[i], HARI[i + 1]];
  const p = halus(a[0], b[0], jam);
  const w = (n: number) => { const x = h(a[n] as string), y = h(b[n] as string); return x.map((v, k) => v + (y[k] - v) * p) as Warna; };
  const n = (k: number) => (a[k] as number) + ((b[k] as number) - (a[k] as number)) * p;

  const matahari = arahMatahari(jam);
  const bulan = arahBulan(jam);
  // Satu lampu bayangan dipakai bergantian; keduanya nol saat berganti supaya bayangan tidak meloncat
  const siang = halus(TERBIT - 0.02, TERBIT + 0.5, jam) * (1 - halus(TERBENAM - 0.35, TERBENAM, jam));
  const malam = jam > 12 ? halus(18.3, 19.4, jam) : 1 - halus(4.4, 5.3, jam);
  const pakaiMatahari = jam > TERBIT - 0.05 && jam < TERBENAM + 0.05;
  const arah = pakaiMatahari ? matahari : bulan;

  return terapkanCuaca(
    {
      jam, matahari, bulan, lampuMaju: 0,
      zenit: w(1), tengah: w(2), ufuk: w(3), awan: w(4),
      utama: { arah: [arah[0], Math.max(0.045, arah[1]), arah[2]], warna: pakaiMatahari ? w(5) : h("#9fb9ff"), kuat: pakaiMatahari ? n(6) * siang : 0.55 * malam },
      langit: { warna: w(7), tanah: w(8), kuat: n(9) },
      // Udara subuh lebih berkabut daripada siang
      kabut: { warna: w(3).map((v, k) => v * 0.55 + w(2)[k] * 0.45) as Warna, dekat: 24 + 16 * halus(6, 9, jam) , jauh: 95 + 55 * halus(6, 9, jam) },
      bintang: jam > 12 ? halus(18.4, 19.6, jam) : 1 - halus(4.3, 5.3, jam),
      eksposur: n(10),
      tutupan: 0.3,
    },
    cuaca,
    detik,
  );
};
