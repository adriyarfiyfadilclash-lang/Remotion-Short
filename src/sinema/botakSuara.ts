// Suara cerita kelas botak, dibaca dari gerak yang sama dengan gambarnya. Pencampuran akhir di scripts/campur-sandal.py (CERITA=botak).
import * as C from "./botakCerita";
import { jalurCerita } from "./stik3d/jalurSuara";

const { K, M, E } = C.W, tr = (p: [number, number, number]): "keramik" | "beton" => (p[0] > 10 ? "beton" : "keramik");
export default jalurCerita({ nama: "botak", C, akustik: "ruang-tamu", langkah: [["kepsek", "sepatu-formal", tr, 1], ["salma", "sepatu-formal", tr, 0.5], ["ucup", "sepatu-formal", tr, 0.7]],
  letup: [[K("n1", 6) - 2, "botak"], [K("g1", 1), "siapa", "tolak"], [K("k1", 7), "larang", "tolak"], [K("u2", 2), "miring"], [C.LENGKAP + 3, "jumat"], [C.TERAS + 4, "hari"], [C.KOSONG + 8, "bulan"], [M["n4"] - 2, "kartu"], ...Array.from({ length: 6 }, (_, i) => [K("n4", 12) + Math.round((i * (K("n4", 17) - K("n4", 12))) / 6), `b-${i}`] as [number, string]), [K("n5", 4), "cukuran"], [C.SENIN + 3, "jam"], [K("n7", 3) - 2, "murid", "koin"], [K("n7", 11), "tanya"], [C.TAWA + 66, "silau", "koin"]],
  mesin: [["burung-sore", (f) => (C.tempat(f) !== "kelas" ? 0.4 : C.jumat(f) ? 0.2 : 0), -6]] });
export { periksaJalur } from "../AudioSystem";
void E;
