// Letak palang, pagar, dan gundukan di gerbang kereta gantung; dipakai cerita, gambar, dan suara.
import type { V3 } from "../AudioSystem";
/** Sumbu putar palang besi; lengannya memanjang ke kiri layar. */
export const SUMBU: V3 = [2.25, 0.99, 0.32], LENGAN = 4.5, PAGAR: V3 = [-3.6, 1.06, 0.25];
/** Titik di palang sejauh `d` dari sumbu saat palang terangkat `a` radian. */
export const diPalang = (d: number, a: number): V3 => [SUMBU[0] - Math.cos(a) * d, SUMBU[1] + Math.sin(a) * d, SUMBU[2]];
export const GUNDUK: V3 = [-0.75, 0, -0.95];
