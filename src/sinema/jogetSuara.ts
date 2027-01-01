// Suara cerita joget, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=joget).
import * as C from "./jogetCerita";
import { jalurCerita } from "./stik3d/jalurSuara";

const { K, M, E } = C.W, lt = (p: [number, number, number]): "kayu" | "keramik" => (p[0] > 10 ? "kayu" : "keramik");
export default jalurCerita({ nama: "joget", C, akustik: "ruang-kosong", langkah: [["raka", "sepatu-formal", lt, 0.9], ["yon", "sepatu-formal", lt, 1.1]],
  letup: [[4, "laporan"], [K("r1", 2) - 2, "laporan-2"], [K("n2", 4), "sensor"], [K("n2", 5), "gerak"], [K("n2", 9), "diam", "tolak"], [K("n3", 7) - 1, "takut", "tolak"], [K("n4", 3), "grup", "notif"], [K("s2", 1), "jumat"], [K("s2", 7), "depan", "tolak"], [K("n5", 6), "video"], [K("r5", 0), "kiri"], [K("r5", 1), "kanan"], [K("r5", 2), "putar"], [K("n6", 3), "hp", "notif"], [K("n6", 4), "k1"], [K("n6", 4) + 14, "k2"], [K("n6", 4) + 28, "k3"], [M["r6"] - 8, "k4", "notif"], [C.AULA + 4, "hari"], [M["n9"] + 2, "bagan"], [K("n9", 5) - 2, "duduk"], [K("n9", 9), "kosong", "tolak"], [K("n9", 12) - 1, "tanya"]],
  benda: [[K("r5", 3), [C.KR, 0.8, 1.1], "kayu", "kayu"], [C.STOP, [C.AU + 0.7, 1.2, 0.1], "plastik", "plastik"], ...[0, 1, 2, 3].map((i) => [K("y4", 3) + i * 8, [1, 0.7, 1.4], "plastik", "plastik"] as [number, [number, number, number], "plastik", "plastik"])],
  mesin: [["dengung-listrik", (f) => (C.tempat(f) !== "kamar" && C.lampu(f) ? 0.25 : 0), -12], ["jangkrik", (f) => (!C.siang(f) && !C.lampu(f) ? 0.35 : 0), -8]] });
void E;
export { periksaJalur } from "../AudioSystem";
