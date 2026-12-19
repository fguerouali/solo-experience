/// <reference types="vite/client" />

/** true tant que l'envoi réel de commandes à la caisse n'est pas activé (voir LACAISSE.md) */
declare const __LACAISSE_TEST__: boolean;

interface ImportMetaEnv {
  /** Clé x-jwt-token La Caisse incluse dans le site en production (voir .env.production) */
  readonly VITE_LACAISSE_JWT?: string;
  readonly VITE_COLLECT_URL?: string;
}
