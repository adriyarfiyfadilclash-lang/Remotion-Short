// Pemeriksaan tubuh setiap tokoh di setiap frame video sandal.
import type { AdeganKontak } from "../CharacterSystem";
import { cerita } from "./sandalCerita";
import { pijakan } from "./sandalTempat";
import { PEMERAN } from "./sandalTokoh";

const adegan: AdeganKontak[] = cerita().flatMap((s) => s.orang.map((p) => ({
  nama: `sandal/${s.id}/${p.siapa}`, tokoh: PEMERAN[p.siapa].nama, u: PEMERAN[p.siapa].u, total: s.n - 1, rangka: p.r, benda: () => [], tahap: () => "menjalankan" as const,
  tanah: p.tanah ?? pijakan, kontak: () => ({ dinamis: p.dinamis }),
})));
export { periksaKontak, ringkas } from "../CharacterSystem";
export default adegan;
