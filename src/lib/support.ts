/** Admin WhatsApp number in international format, no '+' (for wa.me links). */
export const ADMIN_WA = (import.meta.env.VITE_ADMIN_WHATSAPP as string) || '6285792456460';

/** Build a wa.me chat link to the admin with a prefilled message. */
export function waLink(message: string): string {
  return `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;
}
