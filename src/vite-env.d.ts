/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ALLOWED_IP: string;
  // more env variables...
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
