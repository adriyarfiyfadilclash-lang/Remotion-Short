// Gerak jalan tokoh 3D. Telapak yang menapak terkunci di satu titik dunia; tubuh lewat di atasnya (skill bagian 23: Foot Planting, IK).
// Semuanya fungsi murni frame. Satuan jarak: meter dunia; r = jari-jari kepala.
import type { Pose, Rupa } from "./Tokoh3D";
import type { V3 } from "./tinta";

export type Jalan = { /** Titik awal dan akhir di lantai [x, z]. */ dari: [number, number]; ke: [number, number]; /** Frame langkah pertama terangkat dan langkah terakhir menapak. */ mulai: number; selesai: number; langkah: number };
type Telapak = { /** Posisi asal telapak dalam ruang tokoh. */ p: V3; /** + = tumit terangkat, - = ujung kaki terangkat. */ tekuk: number; menapak: boolean; /** Titik tumpu di dunia; tidak boleh bergerak selama menapak. */ tumpu: V3 };
export type Gerak = { pos: [number, number]; arah: number; fase: number; jalan: number; kaki: [Telapak, Telapak]; pinggul: V3; condong: V3; ayun: number };

const PI = Math.PI, jepit = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), halus = (x: number) => { const t = jepit(x); return t * t * (3 - 2 * t); };
/** Bagian langkah saat telapak masih menapak sebelum dan sesudah tubuh lewat di atasnya (0,6 = jalan biasa: selalu ada satu telapak di lantai). */
const TAPAK = 0.6, LEPAS = 1 - TAPAK;
/** Kemajuan tubuh (dalam langkah) dari fase; berangkat dan berhenti tanpa sentakan. */
const maju = (q: number, N: number) => { const naik = (x: number) => (x <= -LEPAS ? 0 : x >= LEPAS ? x : (x + LEPAS) ** 2 / (4 * LEPAS)); return q < N / 2 ? naik(q) : N - naik(N - q); };

export const gerakJalan = (R: Rupa, J: Jalan, f: number): Gerak => {
  const { r } = R, dx = J.ke[0] - J.dari[0], dz = J.ke[1] - J.dari[1], jarak = Math.hypot(dx, dz), S = jarak / J.langkah, arah = Math.atan2(dx, dz), N = J.langkah;
  const q = jepit(-LEPAS + ((f - J.mulai) / (J.selesai - J.mulai)) * (N + 2 * LEPAS), -LEPAS, N + LEPAS), s = maju(q, N) * S;
  const jalan = halus((q + LEPAS) / 0.8) * halus((N + LEPAS - q) / 0.8), lebar = 0.42 * R.badan[0] * r;
  const kaki = [0, 1].map((i): Telapak => {
    // Telapak ini mendarat di langkah ke-k (k = i, i+2, ...); titik daratnya dijepit di awal dan akhir
    const k = i + 2 * Math.floor((q - i + TAPAK) / 2), t0 = q - k, titik = (n: number) => jepit(n, 0, N) * S;
    const sisi = (i ? 1 : -1) * lebar;
    if (t0 <= TAPAK || titik(k) === titik(k + 2)) {
      const diam = titik(k) === titik(k + 2) || (k <= 0 && q < 0), z = titik(k) - s, akhir = diam ? 0 : halus((t0 - 0.12) / (TAPAK - 0.12)), awal = k <= 0 || diam && q > N ? 0 : 1 - halus((t0 + TAPAK) / 0.26);
      const tekuk = 0.62 * akhir * (k >= N ? 0 : 1) - 0.34 * awal * (k > N ? 0 : 1);
      return { ...tumpuan(r, sisi, z, tekuk), menapak: true, tumpu: dunia(sisi, titik(k)) };
    }
    const u = (t0 - TAPAK) / (2 - 2 * TAPAK), a = titik(k), b = titik(k + 2), e = halus(u), tekuk = 0.62 * (1 - halus(u / 0.55)) * (k < 0 ? halus(u / 0.25) : 1) - 0.34 * halus((u - 0.45) / 0.55) * (k + 2 > N ? 0 : 1), d = tumpuan(r, sisi, a + (b - a) * e - s, tekuk);
    d.p[1] += Math.sin(PI * u) ** 1.2 * 0.26 * r;
    return { ...d, menapak: false, tumpu: dunia(sisi, b) };
  }) as [Telapak, Telapak];
  function dunia(x: number, z: number): V3 { return [J.dari[0] + Math.sin(arah) * z + Math.cos(arah) * x, 0, J.dari[1] + Math.cos(arah) * z - Math.sin(arah) * x]; }
  // Pinggul: paling tinggi saat satu kaki lurus di bawah tubuh, bergeser ke kaki yang menumpu
  const c = Math.cos(PI * q), pinggul: V3 = [-0.075 * r * c * jalan, (-0.10 + 0.055 * Math.cos(2 * PI * q)) * r * jalan, 0.02 * r * jalan];
  const p: [number, number] = [J.dari[0] + Math.sin(arah) * s, J.dari[1] + Math.cos(arah) * s];
  return { pos: p, arah, fase: q, jalan, kaki, pinggul, condong: [0.07 * jalan, 0.13 * Math.sin(PI * q) * jalan, 0.045 * c * jalan], ayun: Math.sin(PI * q) * jalan };
};
/** Telapak ditekuk di ujung kaki (tumit naik) atau di tumit (ujung naik), jadi titik sentuhnya tetap di lantai. */
const tumpuan = (r: number, x: number, z: number, a: number) => { const c = (a > 0 ? 0.42 : -0.24) * r; return { p: [x, c * Math.sin(a), z + c * (1 - Math.cos(a))] as V3, tekuk: a }; };

/** Memasang gerak jalan ke atas pose apa pun. */
export const poseJalan = (P: Pose, g: Gerak): Pose => { const c = P.condong ?? [0, 0, 0], k = P.kepala ?? [0, 0, 0]; return { ...P, kaki: [g.kaki[0].p, g.kaki[1].p], tekukKaki: [g.kaki[0].tekuk, g.kaki[1].tekuk], pinggul: g.pinggul, condong: [c[0] + g.condong[0], c[1] + g.condong[1], c[2] + g.condong[2]], kepala: [k[0] - g.condong[0] * 0.8, k[1] - g.condong[1] * 0.9, k[2] - g.condong[2] * 0.7] }; };
/** Sisa jangkauan tungkai: jarak pinggul-pergelangan dibagi panjang tungkai; lebih dari 1 berarti kaki terlepas. */
export const jangkauan = (R: Rupa, P: Pose) => { const { r } = R, h = P.pinggul ?? [0, 0, 0], c = P.condong ?? [0, 0, 0]; return (P.kaki ?? []).map((k, i) => { const a = P.tekukKaki?.[i] ?? 0, s = i ? 1 : -1, x = s * 0.4 * R.badan[0] * r, H = [x * Math.cos(c[1]) + h[0], (R.kaki + 0.1) * r + h[1] + x * Math.sin(c[2]), h[2] - x * Math.sin(c[1])], A = [k[0], k[1] + 0.17 * r * Math.cos(a), k[2] + 0.17 * r * Math.sin(a)]; return Math.hypot(H[0] - A[0], H[1] - A[1], H[2] - A[2]) / ((R.kaki + 0.12) * r); }); };
