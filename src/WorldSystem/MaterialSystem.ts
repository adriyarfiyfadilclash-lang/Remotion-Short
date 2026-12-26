// Sifat bahan: menentukan pantulan, gesekan, kapan pecah (kecepatan benturan m/dtk), dan bunyinya.
export type Bahan = { pantul: number; gesek: number; pecahDi: number; bunyi: string };
export const BAHAN: Record<string, Bahan> = {
  kayu: { pantul: 0.22, gesek: 0.5, pecahDi: 14, bunyi: "banting-kayu" },
  kaca: { pantul: 0.1, gesek: 0.25, pecahDi: 2.2, bunyi: "kaca-pecah" },
  kertas: { pantul: 0, gesek: 0.9, pecahDi: Infinity, bunyi: "kertas" },
  kain: { pantul: 0, gesek: 0.9, pecahDi: Infinity, bunyi: "kertas" },
  besi: { pantul: 0.15, gesek: 0.4, pecahDi: Infinity, bunyi: "hit" },
  plastik: { pantul: 0.4, gesek: 0.35, pecahDi: 9, bunyi: "tick" },
};
