// Suara cerita sendok, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=sendok).
import { jalurCerita } from "./stik3d/jalurSuara";
import * as C from "./sendokCerita";

const { K, M, E } = C.W, { KN, KR, LR } = C;
export default jalurCerita({ nama: "sendok", C, akustik: "ruang-tamu", langkah: [["caca", "sepatu-formal", (p) => (p[0] > KN - 8 ? "tanah" : "keramik"), 0.7], ["bunda", "sandal", (p) => (p[0] > KN - 8 ? "tanah" : "keramik"), 1]],
  letup: [[M["n1"] - 2, "sebelas", "tolak"], [K("n1", 3) - 2, "detektif"], [M["c2"], "tersangka"], [K("c4", 0) - 12, "kaca"], [K("n3", 9) - 1, "kamar", "tolak"], [K("n4", 7) - 4, "ketemu", "koin"], [K("k3", 4), "amplop"], [M["n5"] - 2, "kasus"], [K("n5", 1), "tutup", "tolak"], [K("n6", 7), "kilau", "koin"], [K("c8", 0), "satu"], [K("c8", 3), "dua"], [M["n7"], "dulu"], [K("n7", 4), "ultah"], [K("n7", 9) - 2, "lupa", "tolak"], [K("c10", 3), "saya"], [M["n8"] + 4, "riset"], ...Array.from({ length: 9 }, (_, i) => [K("n8", 4) + i * 7, `hilang-${i}`] as [number, string]), [K("n8", 13), "tanya"], [E("c12") + 20, "garpu", "koin"]],
  benda: [[K("n1", 0), [-1.2, 0.34, 0.86], "kayu", "kayu"], [K("k3", 9), [KR - 0.6, 0.9, 1.6], "kertas", "kertas"], [C.DULU + 8, [KN, 0.2, 2], "besi", "tanah"], [C.DULU + 40, [KN, 0.2, 2], "besi", "tanah"]],
  mesin: [["jangkrik", (f) => (C.waktu(f) === "malam" ? 0.3 : 0), -8], ["burung-sore", (f) => (C.tempat(f) === "kebun" && !C.dulu(f) ? 0.5 : 0), -5]] });
void LR;
export { periksaJalur } from "../AudioSystem";
