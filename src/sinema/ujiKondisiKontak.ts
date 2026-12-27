// Contoh kondisi tubuh. Dibaca `npm run cek`; gambar tokoh bersendinya belum dibuat.
import {
  AdeganKontak, BendaDunia, berdiri, berlari, BIASA, hidupkan, jalanKondisi, JenisBenda, Kepribadian, kondisiTokoh, OpsiHidup, Pemicu, Rangka, Refleks, refleksKondisi, Sisi, tambah, ukuran, V3,
} from "../CharacterSystem";
import dasarKontak from "./ujiKontak";

const u = ukuran(1.7), UJO: Kepribadian = { ...BIASA, nama: "Mang Ujo", ekspresif: 1.1 };
const DARTO: Kepribadian = { nama: "Darto", tanganUtama: "kiri", pulih: 0.8, ekspresif: 0.85, kebiasaanGugup: "remas-tangan" };

type Isi = { nama: string; total: number; pemicu: Pemicu[]; refleks?: Refleks[]; tokoh?: Kepribadian; otomatis?: boolean; tenang?: (f: number) => boolean; awal?: Parameters<typeof kondisiTokoh>[0]["awal"]; dialog?: OpsiHidup["dialog"] } & Partial<Pick<AdeganKontak, "kontak" | "benda">> & {
  jalan?: { dari: number; sampai: number; laju?: number; berhenti?: [number, number][] }; dasar?: (f: number) => Rangka; barang?: Partial<Record<Sisi, JenisBenda>>;
};
const adegan = (i: Isi): AdeganKontak => {
  const tokoh = i.tokoh ?? UJO, kondisi = kondisiTokoh({ total: i.total, pemicu: i.pemicu, awal: i.awal, tokoh });
  const refleks = i.otomatis === false ? i.refleks ?? [] : refleksKondisi(kondisi, { tokoh, tambahan: i.refleks, tenang: i.tenang });
  const dasar = i.jalan ? jalanKondisi({ u, total: i.total, ...i.jalan, kondisi, refleks }) : i.dasar ?? berdiri(u), bawa = Object.keys(i.barang ?? {}) as Sisi[];
  const kontak: AdeganKontak["kontak"] = (f) => ({ ...i.kontak?.(f), ...(bawa.length && { tangan: Object.fromEntries(bawa.map((s) => [s, [`tas-${s}`, "gagang"]])) }) });
  const hidup = hidupkan({ u, total: i.total, dasar, kondisi, refleks, tokoh, kontak, bawa: () => bawa, dialog: i.dialog });
  return {
    nama: i.nama, tokoh: tokoh.nama, u, total: i.total, rangka: hidup.rangka, hidup, tahap: () => "menjalankan", kontak,
    benda: (f) => [...(i.benda?.(f) ?? []), ...bawa.map((s): BendaDunia => ({ id: `tas-${s}`, jenis: i.barang![s]!, pos: hidup.rangka(f).tangan[s], arah: 0 }))],
  };
};
const tas: JenisBenda = { jenis: "tas", aksi: ["membawa"], massa: 6, tanganWajib: 1, hadap: 0, kotak: [{ id: "isi", pusat: [0, -0.17, 0], setengah: [0.03, 0.09, 0.12] }], jangkar: { gagang: [0, 0, 0] as V3 } };
const p = (sebab: string, dari: number, sampai: number, akibat: Pemicu["akibat"], lokasi?: Pemicu["lokasi"]): Pemicu => ({ sebab, dari, sampai, akibat, lokasi });

const lari = berlari({ u, asal: [0, 0, 0], arah: 0, dari: 8, sampai: 150 });
const sesudahLari = adegan({ nama: "terengah setelah berlari", total: 300, dasar: lari, tenang: (f) => f > 170, pemicu: [p("berlari jauh", 8, 170, { lelah: 0.95, napas: 1 })] });
sesudahLari.kontak = (f) => (f < 156 ? { dinamis: true, melayang: !lari(f).telapak.kiri.tapak && !lari(f).telapak.kanan.tapak } : {});
const kursi = dasarKontak[0];

export { periksaAksi, periksaKondisi, periksaKontak, ringkas } from "../CharacterSystem";
export default [
  sesudahLari,
  // Adegan berikutnya melanjutkan kondisi adegan sebelumnya
  adegan({ nama: "masih lelah setelah kamera berpindah", total: 200, awal: sesudahLari.hidup!.kondisi.akhir, pemicu: [] }),
  adegan({ nama: "lelah, kepanasan, dan haus", total: 420, jalan: { dari: 5, sampai: 400, berhenti: [[230, 300]] }, pemicu: [p("berjalan jauh di siang terik", 0, 420, { lelah: 0.6, panas: 0.85, haus: 0.8 })] }),
  adegan({ nama: "membawa tas, lelah, lalu batuk", total: 240, jalan: { dari: 5, sampai: 230 }, barang: { kiri: tas }, pemicu: [p("membawa tas berat", 0, 240, { lelah: 0.6 })], refleks: [{ jenis: "batuk/debu", f: 110, sebab: "debu jalan" }] }),
  adegan({ nama: "kedua tangan penuh lalu batuk", total: 200, jalan: { dari: 5, sampai: 190 }, barang: { kiri: tas, kanan: tas }, otomatis: false, pemicu: [p("dua tas berat", 0, 200, { lelah: 0.5 })], refleks: [{ jenis: "batuk/kering", f: 90, sebab: "tenggorokan kering" }] }),
  adegan({ nama: "batuk saat berbicara", total: 220, pemicu: [], dialog: [{ f: 20, durasi: 120 }], refleks: [{ jenis: "batuk/berulang", f: 60, sebab: "menghirup asap sate" }, { jenis: "berdeham", f: 160, sebab: "sisa batuk" }] }),
  adegan({ nama: "bersin karena merica", total: 220, pemicu: [], refleks: [{ jenis: "bersin/keras", f: 20, sebab: "merica tertiup" }, { jenis: "mengusap-hidung", f: 100, sebab: "sisa bersin" }, { jenis: "bersin/tertahan", f: 150, sebab: "hidung masih gatal" }] }),
  adegan({ nama: "mengantuk sambil duduk", total: 700, tokoh: DARTO, dasar: (f) => kursi.rangka(Math.min(210, f)), benda: () => kursi.benda(210), kontak: (f) => kursi.kontak(Math.min(210, f)), tenang: (f) => f > 215, pemicu: [p("begadang semalaman", 180, 700, { kantuk: 0.95 })] }),
  adegan({ nama: "sakit kaki tetapi terburu-buru", total: 260, jalan: { dari: 10, sampai: 250, laju: 0.8 }, pemicu: [p("menginjak kerikil tajam", 0, 260, { nyeri: 0.8, cemas: 0.5 }, "kaki-kanan")] }),
  adegan({ nama: "sakit perut sambil berjalan", total: 260, jalan: { dari: 5, sampai: 250, berhenti: [[120, 160]] }, pemicu: [p("salah makan", 10, 260, { nyeri: 0.8 }, "perut")] }),
  adegan({ nama: "sakit kepala", total: 200, pemicu: [p("terlalu lama di depan layar", 10, 160, { nyeri: 0.8 }, "kepala")] }),
  adegan({ nama: "tangan terjepit", total: 200, pemicu: [p("jari terjepit laci", 20, 90, { nyeri: 0.95 }, "tangan-kanan")], refleks: [{ jenis: "kaget/sentuhan", f: 20, sebab: "jari terjepit laci" }] }),
  adegan({ nama: "kedinginan", total: 260, pemicu: [p("angin malam di pegunungan", 10, 200, { dingin: 0.95 })] }),
  adegan({ nama: "mual", total: 220, pemicu: [p("bau got", 15, 150, { mual: 0.95 })] }),
  adegan({ nama: "pusing kehilangan keseimbangan", total: 240, pemicu: [p("berputar-putar", 10, 170, { pusing: 0.95 })] }),
  adegan({ nama: "lapar mencium sate", total: 240, tokoh: DARTO, pemicu: [p("belum makan sejak pagi", 0, 240, { lapar: 0.95 })], refleks: [{ jenis: "mengendus", f: 60, sebab: "aroma sate lewat" }] }),
  adegan({ nama: "gatal digigit nyamuk", total: 200, pemicu: [p("gigitan nyamuk", 30, 110, { gatal: 0.95 })], refleks: [{ jenis: "menggaruk-lengan", f: 50, sebab: "gigitan nyamuk" }, { jenis: "menghela-napas", f: 125, sebab: "gatalnya hilang" }] }),
  adegan({ nama: "menangis lalu tertawa", total: 420, pemicu: [p("sandal kesayangan hanyut", 10, 190, { tangis: 0.95, sedih: 0.9 }), p("sandalnya ternyata dipakai sendiri", 250, 340, { tawa: 0.95, senang: 0.9 })] }),
  adegan({ nama: "gugup dengan kebiasaan sendiri", total: 260, tokoh: DARTO, pemicu: [p("ditagih utang", 10, 220, { cemas: 0.95 })] }),
  adegan({ nama: "gugup mengusap tengkuk", total: 260, pemicu: [p("ditagih utang", 10, 220, { cemas: 0.95 })] }),
  adegan({ nama: "kaget suara keras", total: 180, pemicu: [p("ban meletus", 40, 60, { takut: 0.95, napas: 0.7 })], refleks: [{ jenis: "kaget/suara", f: 40, sebab: "ban meletus" }, { jenis: "menutup-telinga", f: 90, sebab: "takut meletus lagi" }] }),
  adegan({ nama: "menghindari benda", total: 140, pemicu: [p("bola melayang ke wajah", 40, 60, { takut: 0.8 })], refleks: [{ jenis: "kaget/benda", f: 40, sebab: "bola melayang ke wajah" }] }),
  adegan({ nama: "marah", total: 160, pemicu: [p("sandal ditukar", 10, 120, { marah: 0.95 })] }),
];
