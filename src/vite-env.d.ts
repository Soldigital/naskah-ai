/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_PAYMENT_BANK?: string;
  readonly VITE_PAYMENT_ACCOUNT_NUMBER?: string;
  readonly VITE_PAYMENT_ACCOUNT_NAME?: string;
  readonly VITE_PAYMENT_QR_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
