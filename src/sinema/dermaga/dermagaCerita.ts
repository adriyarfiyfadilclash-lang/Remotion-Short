// Sebab-akibat di dermaga. Satu kejadian ditulis tangan (embusan angin); sisanya akibat, dan akibatnya menetap.
import { anginLuar, Aturan, Benda, jalankanRantai, Kejadian, kondisi, saat } from "../../WorldSystem";

export const EMBER = { x: -0.12, z: 1.12 };
const BENDA: Benda[] = [{ id: "udara", material: "udara" }, { id: "ember", material: "besi" }, { id: "papan", material: "kayu" }];
const rantai: Aturan = (k) => {
  const id = `${k.jenis}:${k.benda}`;
  if (id === "hembusan:udara") return [{ f: k.f + 12, jenis: "terguling", benda: "ember" }];
  if (id === "terguling:ember") return [{ f: k.f + 9, jenis: "basah", benda: "papan" }];
  return [];
};
const halus = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

/** Satu cerita dermaga: `hembus` = frame embusan angin, satu-satunya waktu yang ditulis tangan. */
export const buatDermaga = (hembus: number) => {
  const AWAL: Kejadian[] = [{ f: hembus, jenis: "hembusan", benda: "udara", kuat: 1 }], KEJADIAN = jalankanRantai(BENDA, AWAL, [rantai]);
/** Keadaan dermaga di frame f: fungsi murni frame, jadi sama walau dirender terpisah dan dari kamera mana pun. */
const keadaan = (f: number) => {
  const guling = saat(KEJADIAN, "terguling", "ember"), basah = saat(KEJADIAN, "basah", "papan"), jatuh = kondisi(KEJADIAN, "ember", f).terguling ? Math.min(1, (f - guling) / 9) : 0;
  return { miring: jatuh * jatuh * (Math.PI / 2), basah: halus(1 - Math.exp(-Math.max(0, f - basah) / 14)), t: f / 30, angin: angin(f) };
};
/** Satu sumber angin untuk daun, rumput, kain, jala, lentera, ikat kepala, asap, dan riak air. Bertiup ke +x. */
const angin = (f: number) => 0.55 + 0.2 * Math.sin(f * 0.043) + 0.12 * Math.sin(f * 0.111 + 1) + 0.9 * anginLuar(KEJADIAN, f);
  return { KEJADIAN, keadaan, angin };
};
export type KeadaanDermaga = ReturnType<ReturnType<typeof buatDermaga>["keadaan"]>;
export const { KEJADIAN, keadaan: keadaanDermaga } = buatDermaga(30);
