/**
 * Meta Pixel do KmReal (o ID é público: aparece no HTML de qualquer página com pixel).
 * NEXT_PUBLIC_META_PIXEL_ID na Vercel substitui o padrão; "off" desliga.
 */
const raw = process.env.NEXT_PUBLIC_META_PIXEL_ID || "1112797074926040";
export const PIXEL_ID = /^\d+$/.test(raw) ? raw : "";
