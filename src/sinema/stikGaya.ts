// Gerak bersama video lebah dan wajan: berlari terus sepanjang adegan, duduk, dan melambai.
import { campur, halus, jalan, Orang, Ubah } from "./stikAlat";
import { RUPA, Siapa, Titik } from "./TokohKampung";
import type { V3 } from "../AudioSystem";
export type Kam = [V3, V3, V3, V3, number];
export const seiring = (g: number, n: number) => campur(g / n, halus(0, n, g), 0.6);
export const PINGGANG: [Titik, Titik] = [[-0.27, 0.77], [0.27, 0.77]];
export const DEKAP: [Titik, Titik] = [[-0.14, 0.94], [0.14, 0.9]];
/** Tangan naik dari samping badan ke titik (x, y), mulai frame `f`. */
export const angkat = (g: number, f: number, x: number, y: number, goyang = 0.02): Titik => { const q = halus(f, f + 8, g); return [campur(Math.sign(x) * 0.3, x, q), campur(0.68, y + goyang * Math.sin((g - f) / 4.2) * q, q)]; };
export const buatGaya = (orang: (siapa: Siapa, g: number, x: number, z: number, o: Ubah, benih?: number, y?: number) => Orang) => ({
  /** Berlari tanpa ancang-ancang: a dan b = letak di awal dan akhir adegan. */
  lari: (siapa: Siapa, g: number, n: number, a: Titik, b: Titik, k: Kam, o: Ubah = {}, geser = 0): Orang => {
    const fx = k[2][0] - k[0][0], fz = k[2][2] - k[0][2], h = Math.hypot(fx, fz), d: Titik = [b[0] - a[0], b[1] - a[1]], L = (q: number): Titik => [a[0] + d[0] * q, a[1] + d[1] * q], m = 1.2, u = RUPA[siapa].u;
    const j = jalan(g, -n * m, n * (1 + m), L(-m), L(1 + m), u, 0.62 * u, [-fz / h, fx / h], 1), p = g * 0.62 + geser, s = Math.sin(p);
    return orang(siapa, g, j.x, j.z, { kaki: j.kaki, naik: j.naik + 0.05 * Math.abs(Math.cos(p)), miring: 0.05 * s, tangan: [[-0.36, 0.94 + 0.15 * s], [0.36, 0.94 - 0.15 * s]], angin: 0.14, keringat: 0.8, ...o });
  },
  /** Duduk: `tinggi` = tinggi alas duduk, `lantai` = tinggi pijakan kaki. */
  duduk: (siapa: Siapa, g: number, x: number, z: number, tinggi: number, lantai: number, o: Ubah = {}): Orang => { const u = RUPA[siapa].u, y = tinggi - 0.5 * u, k = (lantai + 0.03 - y) / u; return orang(siapa, g, x, z, { kaki: [[-0.12, k], [0.13, k]], ...o }, 0, y); },
});
