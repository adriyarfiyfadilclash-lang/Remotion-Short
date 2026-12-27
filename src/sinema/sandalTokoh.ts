// Pemeran "Sandal Satu Masjid Hilang Saat Salat". Rupa, ukuran, dan watak tiap tokoh tidak berubah sepanjang cerita.
import { ukuran, Ukuran } from "../CharacterSystem";
import type { Emosi } from "../CharacterSystem";
import type { Rupa } from "./tokoh";

export type Pemeran = { nama: string; u: Ukuran; rupa: Rupa; /** Emosi berjalan saat mencari sandal. */ jalan: Emosi; watak: string };

export const PEMERAN = {
  ujo: { nama: "Mang Ujo", u: ukuran(1.7), jalan: "lelah", watak: "pendiam, cekatan, tidak suka merepotkan orang",
    rupa: { kulit: "#c98f5e", baju: "#2b9c8f", celana: "#5a4a3c", rambut: "#8f8a88", topi: "caping", kumis: true, warnaAlas: "#8b7a63" } },
  rt: { nama: "Pak RT", u: ukuran(1.66), jalan: "marah", watak: "merasa bertanggung jawab, cepat menyimpulkan, tetapi berani mengaku salah",
    rupa: { kulit: "#b97f52", baju: "#f1ead8", celana: "#7a2f38", rambut: "#2b2627", topi: "peci", warnaTopi: "#26222a", kumis: true, warnaKumis: "#2b2627", kacamata: true, sarung: "#7a2f38", garisSarung: "#d9b45a", lenganPanjang: true, alas: "telanjang", perut: 0.05 } },
  dimas: { nama: "Dimas", u: ukuran(1.22), jalan: "senang", watak: "jeli dan polos, langsung bicara apa yang ia lihat",
    rupa: { kulit: "#d19a68", baju: "#f2b93f", celana: "#35558c", rambut: "#231d20", topi: "peci", warnaTopi: "#f3efe4", alas: "telanjang", lenganPanjang: true } },
  haji: { nama: "Pak Haji", u: ukuran(1.6), jalan: "bingung", watak: "tenang, paling akhir menuduh",
    rupa: { kulit: "#c08a5f", baju: "#8fb79a", celana: "#3f5f52", rambut: "#e6e2dc", topi: "peci", warnaTopi: "#f6f3ea", jenggot: "#efebe4", kumis: true, warnaKumis: "#efebe4", sarung: "#3f5f52", garisSarung: "#c7d6b8", lenganPanjang: true, alas: "telanjang" } },
  andi: { nama: "Bang Andi", u: ukuran(1.78), jalan: "marah", watak: "gampang terpancing, suara paling keras",
    rupa: { kulit: "#a86f47", baju: "#5d86c4", celana: "#2f3440", rambut: "#1f1a1c", alas: "telanjang" } },
  wawan: { nama: "Mas Wawan", u: ukuran(1.7), jalan: "gugup", watak: "ikut arus, lalu paling malu",
    rupa: { kulit: "#c68d62", baju: "#c9684c", celana: "#4b4340", rambut: "#352a26", alas: "telanjang", kacamata: true, jenggot: "#352a26" } },
} satisfies Record<string, Pemeran>;
export type NamaPemeran = keyof typeof PEMERAN;
/** Yang salat dan kehilangan sandal; tampil di layar mewakili seluruh jemaah. */
export const JEMAAH: NamaPemeran[] = ["rt", "haji", "andi", "wawan", "dimas"];
