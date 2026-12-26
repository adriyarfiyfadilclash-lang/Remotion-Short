import type { Aturan } from "./WorldEventBus";
/** Listrik padam mematikan semua benda di jaringan itu. Benda berbaterai (tanpa `jaringan`) tetap hidup. */
export const aturanListrik: Aturan = (k, d) =>
  k.jenis === "padam" && d.daftar.some((b) => b.jaringan === k.benda)
    ? d.daftar.filter((b) => b.jaringan === k.benda).map((b) => ({ f: k.f, jenis: "padam", benda: b.id }))
    : [];
