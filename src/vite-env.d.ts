/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_ENABLE_REAL_DATA_COLLECTION: string;
  readonly VITE_SUPPORT_EMAIL: string;
  readonly VITE_EMERGENCY_HELPLINE: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
