// Suara cerita piring, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=piring).
import * as C from "./piringCerita";
import { jalurCerita } from "./stik3d/jalurSuara";

const { K, M, E } = C.W, tr = (p: [number, number, number]): "keramik" | "tanah" => (p[0] > 15 || p[2] < 3.1 ? "keramik" : "tanah");
export default jalurCerita({ nama: "piring", C, akustik: "luar", langkah: [["wida", "sandal", tr, 0.9], ["nining", "sandal", tr, 1], ["aji", "sandal", tr, 0.7]],
  letup: [[C.DULU + 2, "dulu"], [K("n2", 5), "bakwan"], [K("n3", 5) - 2, "skor-1", "koin"], [K("g1", 3) - 2, "tantang", "tolak"], [M["n4"] - 2, "skor-2", "koin"], [C.DUA, "skor-3", "koin"], [C.TIGA, "skor-4", "koin"], [M["w3"], "piringnya"], [K("n5", 5), "pita"], [K("w5", 2), "sapi", "tolak"], [K("n6", 9) - 2, "jual", "tolak"], [M["n9"] - 4, "kartu"], ...Array.from({ length: 7 }, (_, i) => [K("n9", 3) + i * 6, `kirim-${i}`] as [number, string]), [K("n9", 10), "balas", "koin"], [K("n10", 2) - 2, "tanya"], [K("a5", 3) - 2, "tiga", "koin"], [E("a5") + 66, "siapa"]],
  mesin: [["jangkrik", (f) => (C.waktu(f) === "malam" ? 0.35 : 0), -7], ["burung-sore", (f) => (C.waktu(f) !== "malam" && C.tempat(f) === "teras" ? 0.4 : 0), -6]] });
export { periksaJalur } from "../AudioSystem";
