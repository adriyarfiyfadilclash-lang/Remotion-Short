// Suara cerita kepala ayam, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=kepala).
import * as C from "./kepalaCerita";
import { jalurCerita } from "./stik3d/jalurSuara";

const { K, M, E } = C.W, tr = (p: [number, number, number]): "keramik" | "beton" => (p[0] > 10 ? "beton" : "keramik");
export default jalurCerita({ nama: "kepala", C, akustik: "ruang-tamu", langkah: [["bayu", "sepatu-formal", tr, 1], ["yati", "sandal", tr, 1]],
  letup: [[K("n1", 1), "bulan"], [K("n1", 9) - 2, "gratis", "koin"], [C.KINI + 2, "tahun"], [K("n3", 2), "gaji", "koin"], [K("b2", 4), "sepuluh"], [M["b4"], "kado", "koin"], [K("n4", 3) - 2, "satu"], [K("n4", 5) - 2, "dua"], [K("y2", 3), "paha"], [M["n5"] - 2, "kartu"], ...[0, 1, 2].map((i) => [K("n5", 4) + i * 6, `orang-${i}`] as [number, string]), [K("n6", 2), "kenyang"], [K("n7", 5) - 2, "potong"], [C.BELAH + 62, "bagi", "koin"]],
  mesin: [["jangkrik", (f) => (C.tempat(f) === "rumah" && C.waktu(f) !== "siang" ? 0.22 : 0), -6], ["burung-sore", (f) => (C.tempat(f) === "warung" ? 0.4 : 0), -6]] });
export { periksaJalur } from "../AudioSystem";
