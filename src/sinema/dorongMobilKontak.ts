import type { AdeganKontak } from "../CharacterSystem";
import { benda, FRAME_PEGANG, rangka, TOTAL_DORONG, u } from "./dorongMobil";

const adegan: AdeganKontak = {
  nama: "mendorong mobil", tokoh: "Mang Ujo", u, total: TOTAL_DORONG, rangka, benda: (f) => [benda(f)],
  tahap: (f) => (f < FRAME_PEGANG ? "mendekat" : "menjalankan"),
  kontak: (f) => (f >= FRAME_PEGANG ? { operator: "mobil", tangan: { kiri: ["mobil", "tangan-kiri"], kanan: ["mobil", "tangan-kanan"] } } : {}),
};
export { periksaKontak, ringkas } from "../CharacterSystem";
export default [adegan];
