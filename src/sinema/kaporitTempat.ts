// Denah kolam renang (video kaporit). Penonton dari +Z; lantai y = 0, air sedikit di bawahnya.
import type { V3 } from "../AudioSystem";
export const AIR = -0.1, TEPI = 1.2, KURSI: V3 = [2.9, 0, 2.0], PANCUR: V3 = [-4.2, 0, 2.0], MEJA: V3 = [6.6, 0, 3.0], LATIH = 14;
/** Tinggi pijakan: di kolam orang dewasa berdiri dengan air setinggi dada. */
export const pijak = (x: number, z: number) => (z < TEPI - 0.05 && x < 8 ? -0.78 : 0);
