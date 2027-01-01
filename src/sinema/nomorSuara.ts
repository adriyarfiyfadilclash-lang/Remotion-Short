// Suara cerita nomor, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=nomor).
import * as C from "./nomorCerita";
import { jalurCerita } from "./stik3d/jalurSuara";

const { K, M, E } = C.W, tr = (p: [number, number, number]): "keramik" | "beton" => (p[0] > 15 ? "keramik" : "beton");
export default jalurCerita({ nama: "nomor", C, akustik: "luar", langkah: [["jali", "sepatu-formal", tr, 1], ["ujang", "sandal", tr, 0.8], ["tari", "sandal", tr, 0.7]],
  letup: [[C.MINGGU + 2, "baru"], [K("n2", 10), "jam-1"], [K("j2", 2), "marah", "tolak"], [K("n3", 5), "jam-2"], [K("j5", 2), "anak"], [M["n4"] - 2, "sim"], ...Array.from({ length: 6 }, (_, i) => [K("n4", 11) + i * 6, `sim-${i}`] as [number, string]), [K("n5", 1), "jam-3"], [K("n6", 2), "tanya"], [K("t6", 2), "nilai", "koin"], [K("j10", 2), "naik", "koin"], [E("j10") + 30, "ban"]],
  mesin: [["jangkrik", (f) => (C.waktu(f) !== "siang" ? (C.tempat(f) === "bengkel" ? 0.4 : 0.2) : 0), -6], ["burung-sore", (f) => (C.waktu(f) === "siang" && C.tempat(f) === "bengkel" ? 0.4 : 0), -6]] });
export { periksaJalur } from "../AudioSystem";
