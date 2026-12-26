/**
 * Manual payment details. Set in Netlify → Environment variables, never hardcoded,
 * so the account can change without touching the code. These values are shown to buyers.
 */
const env = import.meta.env;

export const PAYMENT = {
  bank: (env.VITE_PAYMENT_BANK || '').trim(),
  accountNumber: (env.VITE_PAYMENT_ACCOUNT_NUMBER || '').trim(),
  accountName: (env.VITE_PAYMENT_ACCOUNT_NAME || '').trim(),
  /** Image path or https URL, e.g. /qris.png (file in public/). */
  qrUrl: (env.VITE_PAYMENT_QR_URL || '').trim(),
};

/** Only show the account when all three parts are present: a partial one risks a wrong transfer. */
export const hasBank = !!(PAYMENT.bank && PAYMENT.accountNumber && PAYMENT.accountName);
export const hasQr = !!PAYMENT.qrUrl;
