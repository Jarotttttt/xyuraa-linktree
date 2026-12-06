/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** ID form Formspree (https://formspree.io/f/<ID>). Kosong = form memakai mailto. */
  readonly VITE_FORMSPREE_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
