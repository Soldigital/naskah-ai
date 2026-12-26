/**
 * Manual payment details, shown to buyers. The bank account is set in Netlify →
 * Environment variables. The QRIS code is an image in public/; when it changes, replace
 * both files and `qrName` together.
 */
const env = import.meta.env;

export const PAYMENT = {
  bank: (env.VITE_PAYMENT_BANK || '').trim(),
  accountNumber: (env.VITE_PAYMENT_ACCOUNT_NUMBER || '').trim(),
  accountName: (env.VITE_PAYMENT_ACCOUNT_NAME || '').trim(),
  /** The code alone, large enough to scan on screen. */
  qrUrl: '/qris-kode.png',
  /** The full QRIS sheet, for buyers who save it and upload it to their payment app. */
  qrFile: '/qris.png',
  /** Merchant name registered in the QRIS code. */
  qrName: 'Siwindo Digital Hub',
};

/** Only show the account when all three parts are present: a partial one risks a wrong transfer. */
export const hasBank = !!(PAYMENT.bank && PAYMENT.accountNumber && PAYMENT.accountName);
