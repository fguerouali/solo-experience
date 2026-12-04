// Panier -> commande au format attendu par payOrder (identique au site de commande La Caisse).

import { ID_CAISSE, type Zone } from "./api";

export type CartOption = { tpf: string; name: string; rawName: string; price: number; count: number };
export type CartLine = {
  key: string;
  siteId?: string;
  idProduit: string;
  idPrix: string;
  name: string; // affichage
  rawName: string; // désignation caisse, envoyée telle quelle
  image?: string;
  unitPrice: number; // prix produit + options
  originalPrice: number;
  count: number;
  remark: string;
  options: CartOption[];
};

export type Promo = { code: string; type: string; reduction: number; message?: string };
export type Address = {
  label: string; // adresse complète (rue, ville…)
  quartier: string;
  details: string; // étage, porte, code…
  lat: number;
  lng: number;
};
export type Customer = { name: string; phone: string };
export type Checkout = {
  mode: "livraison" | "emporter";
  payment: "cash" | "card";
  address: Address | null;
  zone: Zone | null;
  promo: Promo | null;
  note: string;
};

const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export function lineKey(l: Pick<CartLine, "idPrix" | "options" | "remark">) {
  const opts = [...l.options]
    .sort((a, b) => a.tpf.localeCompare(b.tpf))
    .map((o) => `${o.tpf}x${o.count}`)
    .join("+");
  return `${l.idPrix}|${opts}|${l.remark.trim().toLowerCase()}`;
}

export function totals(items: CartLine[], c: Pick<Checkout, "mode" | "zone" | "promo">) {
  const itemsTotal = items.reduce((s, l) => s + l.unitPrice * l.count, 0);
  const raw = items.reduce((s, l) => s + l.originalPrice * l.count, 0);
  const isDelivery = c.mode === "livraison";
  const zone = c.zone;
  const freeFrom = zone && num(zone.etat_gratuite) === 1 ? num(zone.min_commande_livraison_gratuite) : null;
  const free = Boolean(isDelivery && zone && freeFrom !== null && raw > freeFrom);
  const fee = isDelivery && zone && !free ? num(zone.frais_livraison) : 0;
  const base = itemsTotal + fee;
  let promo = 0;
  if (isDelivery && c.promo && c.promo.reduction > 0) {
    promo = c.promo.type === "pourcentage" ? itemsTotal * (c.promo.reduction / 100) : c.promo.reduction;
  }
  promo = Math.round(promo * 100) / 100;
  const total = isDelivery ? Math.max(0, base - promo) : itemsTotal;
  const minimum = isDelivery && zone ? num(zone.min_commande) : 0;
  return { items: itemsTotal, raw, fee, free, freeFrom, base, promo, total, minimum, missing: Math.max(0, minimum - raw) };
}

export function buildOrder(items: CartLine[], c: Checkout, customer: Customer) {
  // Reproduit champ par champ buildOrder() du site de commande La Caisse :
  // l'API refuse la commande ("donnée de commande non valide") si un champ manque.
  const t = totals(items, c);
  const isDelivery = c.mode === "livraison";
  const a = c.address;
  const storeId = String(c.zone?.id_caisse || ID_CAISSE);
  return {
    nom: customer.name,
    prenom: "",
    telephone: customer.phone,
    email: "",
    quartier: isDelivery ? a?.quartier || "" : "",
    adresse: isDelivery && a ? [a.label, a.details.trim()].filter(Boolean).join(" — ") : "",
    additionnel_adresse: "",
    latitude: isDelivery && a ? a.lat : 0,
    longitude: isDelivery && a ? a.lng : 0,
    frais_livraison: isDelivery ? t.fee : 0,
    prix_total: t.total,
    ...(isDelivery ? { prix_initial: t.base } : {}),
    note: c.note || "",
    point: "FoodApp",
    service: isDelivery ? "delivery" : "takeaway",
    restaurant_id: storeId,
    url_unique: storeId,
    order_type: "immediate",
    creneau: "",
    preOrderDate: "",
    moyen_paiement: c.payment === "card" ? "1" : "0",
    status: 0,
    promoCode: isDelivery && c.promo && c.promo.reduction > 0 ? c.promo.code : null,
    items: items.map((l) => ({
      id_produit: l.idProduit,
      id_prix: l.idPrix,
      remark: l.remark,
      designation: l.rawName,
      price: l.unitPrice,
      count: l.count,
      composants: l.options.map((o) => ({ id: o.tpf, name: o.rawName, price: o.price, quantity: o.count })),
    })),
  };
}
