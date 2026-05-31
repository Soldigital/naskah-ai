import type { NaskahInput, OutputVariant } from './types';

export const SYSTEM_PROMPT =
  'Anda adalah penulis naskah profesional berbahasa Indonesia. Anda menulis naskah yang ' +
  'terstruktur, mengalir, sesuai konteks audiens, dan siap dibawakan. Gunakan format Markdown ' +
  '(heading, bold, list) bila relevan. Jangan menambahkan basa-basi meta seperti "Berikut naskahnya".';

function effectiveType(i: NaskahInput): string {
  return i.type === 'Other' && i.customType.trim() ? i.customType.trim() : i.type;
}
function effectiveStyle(i: NaskahInput): string {
  return i.style === 'Other' && i.customStyle.trim() ? i.customStyle.trim() : i.style;
}

function brief(i: NaskahInput): string {
  const lines = [
    `Jenis naskah: ${effectiveType(i)}`,
    `Judul: ${i.title}`,
    `Topik: ${i.topic}`,
    i.audience && `Target audiens: ${i.audience}`,
    i.duration && `Durasi/panjang: ${i.duration}`,
    `Gaya bahasa: ${effectiveStyle(i)}`,
    i.objective && `Tujuan: ${i.objective}`,
    i.cta && `Call to action (CTA): ${i.cta}`,
  ].filter(Boolean);
  return lines.join('\n');
}

const VARIANT_INSTRUCTION: Record<OutputVariant, string> = {
  lengkap:
    'Tulis NASKAH LENGKAP yang siap dibawakan, dengan pembukaan, isi yang terstruktur, dan penutup. ' +
    'Sertakan CTA bila ada. Panjang menyesuaikan durasi.',
  outline:
    'Buat OUTLINE/kerangka naskah dalam bentuk poin berjenjang (bagian utama dan sub-poin). Ringkas namun lengkap.',
  highlight:
    'Ambil 5–8 HIGHLIGHT POINT / kalimat kunci paling penting dari naskah ini dalam bentuk bullet list yang kuat dan mudah diingat.',
  ringkas:
    'Tulis VERSI RINGKAS naskah (sekitar 40% dari versi lengkap) yang tetap utuh pesannya dan enak dibawakan.',
  panjang:
    'Tulis VERSI PANJANG naskah yang lebih elaboratif: tambahkan contoh, cerita/analogi, dan penjelasan mendalam.',
};

export function buildPrompt(input: NaskahInput, variant: OutputVariant): string {
  return [
    'Buat konten berdasarkan brief berikut.',
    '',
    brief(input),
    '',
    `TUGAS: ${VARIANT_INSTRUCTION[variant]}`,
    '',
    'Tulis dalam Bahasa Indonesia. Keluarkan HANYA konten naskah dalam Markdown.',
  ].join('\n');
}
