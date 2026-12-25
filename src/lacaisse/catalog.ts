// Fait le lien entre la carte du site (src/data/menu.ts) et le menu de la caisse.
// Les produits/prix/options viennent TOUJOURS du menu de la caisse (chargé en direct) :
// si tu changes un prix à la caisse, le site suit automatiquement.

import type { RawMenu, RawProduct } from "./api";

export type Option = { tpf: string; name: string; rawName: string; price: number };
export type OptionGroup = { id: string; title: string; min: number; max: number; items: Option[] };
export type CaisseProduct = {
  idProduit: string;
  idPrix: string;
  rawName: string;
  price: number;
  base: number;
  groups: OptionGroup[];
};
export type CaisseMenu = {
  delivery: boolean;
  takeaway: boolean;
  card: boolean;
  cash: boolean;
  indicatif: string;
  whatsappOtp: boolean;
  opens?: string;
  closes?: string;
  byId: Map<string, CaisseProduct>;
  byCategory: Map<string, CaisseProduct[]>;
};

/**
 * Produit du site -> id_produit de la caisse (relevés sur la caisse 4418 le 03/12/2026).
 * Un tableau = le client choisit parmi plusieurs produits de la caisse (ex. boissons).
 * null = pas vendu en ligne à la caisse (affiché "Sur place").
 */
export const SITE_TO_CAISSE: Record<string, string | string[] | null> = {
  margherita: "3",
  puttanesca: "4",
  "al-tonno": "5",
  melanzane: null,
  diavola: "6",
  regina: "7",
  capricciosa: "8",
  solo: "9",
  "cinque-formaggi": "10",
  pistacchio: "11",
  truffly: "12",
  bresaola: "13",
  "dolce-parma": "38",
  "pan-tonno": "42",
  "pan-bresaola": "51",
  tricolore: "58",
  piccolini: "1",
  lombardia: "2",
  tiramisu: "14",
  "dolce-chocolat": "15",
  gelato: null,
  "gelato-vaniglia": null,
  affogato: null,
  boissons: ["21", "22", "25", "23", "24"],
};

/** Dips proposés avec les pizzas (catégorie "Dips" de la caisse) */
export const DIP_IDS = ["35", "36", "37"];

const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const yes = (v: unknown) => v === true || v === 1 || v === "1" || v === "true";

/** "Pizza  Puttanesca  " -> "Pizza Puttanesca" ; "DOLCE PARMA servi avec…" -> "Dolce Parma servi avec…" */
export function prettyName(raw: string): string {
  const s = raw.replace(/\s+/g, " ").trim();
  return s === s.toUpperCase() ? s.toLowerCase().replace(/(^|\s)\p{L}/gu, (m) => m.toUpperCase()) : s;
}

function toProduct(p: RawProduct): CaisseProduct {
  const base = num(p.prix);
  const promo = num(p.prixpromo);
  return {
    idProduit: String(p.id_produit),
    idPrix: String(p.id_prix),
    rawName: (p.designation || "").trim(),
    base,
    price: promo > 0 ? promo : base,
    groups: (p.formule || [])
      .filter((g) => num(g.nb_choix) > 0)
      .map((g) => ({
        id: String(g.id_titre),
        title: (g.titre || "").replace(/[.\s]+$/, ""),
        min: num(g.requis),
        max: num(g.nb_choix),
        items: (g.composants || []).map((c) => ({
          tpf: String(c.id_tpf),
          name: prettyName([c.designation, c.label].filter(Boolean).join(" ")),
          rawName: (c.designation || "").trim(),
          price: num(c.prix),
        })),
      })),
  };
}

export function normalizeMenu(raw: RawMenu): CaisseMenu {
  const byId = new Map<string, CaisseProduct>();
  const byCategory = new Map<string, CaisseProduct[]>();
  for (const c of raw.categories || []) {
    const list = (c.produits || []).map(toProduct);
    byCategory.set(String(c.cat_id), list);
    list.forEach((p) => byId.set(p.idProduit, p));
  }
  return {
    delivery: raw.livraison === undefined ? true : yes(raw.livraison),
    takeaway: yes(raw.emporter),
    card: yes(raw.cb),
    cash: raw.espece === undefined ? true : yes(raw.espece),
    indicatif: String(raw.indicatif || "212").replace(/\D/g, "") || "212",
    whatsappOtp: raw.isOTP === undefined ? true : yes(raw.isOTP),
    opens: raw.heure_ouverture,
    closes: raw.heure_fermeture,
    byId,
    byCategory,
  };
}

/** Produits de la caisse correspondant à un produit du site ([] = pas commandable en ligne) */
export function caisseProductsFor(menu: CaisseMenu | null, siteId: string): CaisseProduct[] {
  if (!menu) return [];
  const ref = SITE_TO_CAISSE[siteId];
  if (!ref) return [];
  const ids = Array.isArray(ref) ? ref : [ref];
  return ids.map((id) => menu.byId.get(id)).filter((p): p is CaisseProduct => Boolean(p));
}
