// Client navigateur de l'API La Caisse.
// - En local (npm run dev) : les appels passent par /lacaisse/* -> passerelle Vite (mode test, verrou, journal).
// - En production (site statique Render) : appel direct à La Caisse, comme leur propre site de commande.
//   La clé x-jwt-token est alors incluse dans le site (VITE_LACAISSE_JWT, voir .env.production).

export const ID_CAISSE = "4418";

const DIRECT = import.meta.env.PROD;
const UPSTREAM = "https://foodapiv2.lalivraison.ma/";
const PUBLIC_KEY = import.meta.env.VITE_LACAISSE_JWT || "";

const TOKEN_KEY = "solo-customer-token";
const EXPIRES_KEY = "solo-customer-expires";
const PROFILE_KEY = "solo-customer-profile";

export type Profile = { name: string; phone: string; email?: string };

export const session = {
  token(): string {
    try {
      const token = localStorage.getItem(TOKEN_KEY) || "";
      const expires = Number(localStorage.getItem(EXPIRES_KEY) || 0);
      if (token && expires && Date.now() > expires) {
        session.clear();
        return "";
      }
      return token;
    } catch {
      return "";
    }
  },
  save(token: string, expiresIn: unknown, profile: Profile) {
    const seconds = Number(expiresIn) > 0 ? Number(expiresIn) : 30 * 24 * 3600;
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(EXPIRES_KEY, String(Date.now() + seconds * 1000));
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      /* navigation privée */
    }
  },
  profile(): Profile | null {
    try {
      return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
    } catch {
      return null;
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(EXPIRES_KEY);
      localStorage.removeItem(PROFILE_KEY);
    } catch {
      /* ignore */
    }
  },
};

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

type CallOptions = {
  params?: Record<string, string | number | undefined | null>;
  body?: unknown;
  bearer?: boolean;
};

// Appelée quand la session du client expire (401/403 avec jeton)
let onExpired: () => void = () => {};
export function setOnExpired(fn: () => void) {
  onExpired = fn;
}

async function call<T = Record<string, unknown>>(path: string, { params = {}, body, bearer }: CallOptions = {}): Promise<T> {
  const url = DIRECT ? new URL(path, UPSTREAM) : new URL(`/lacaisse/${path}`, window.location.origin);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  });
  const headers: Record<string, string> = {};
  if (DIRECT) headers["x-jwt-token"] = PUBLIC_KEY;
  const token = bearer ? session.token() : "";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(url, {
    method: body !== undefined ? "POST" : "GET",
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  const text = await res.text();
  let data: unknown = text;
  try {
    data = JSON.parse(text);
  } catch {
    /* texte brut */
  }
  if (token && (res.status === 401 || res.status === 403)) onExpired();
  if (!res.ok) {
    const d = data as { message?: string; error?: string } | undefined;
    throw new ApiError(d?.message || d?.error || `Erreur ${res.status}`, res.status, data);
  }
  return data as T;
}

/* ---------- Types de réponses (champs utilisés uniquement) ---------- */

export type RawComponent = { id_tpf: string; id_produit: string; id_prix: string; designation: string; label?: string; prix: number | string };
export type RawGroup = { id_titre: string; titre: string; requis: number | string; nb_choix: number | string; composants: RawComponent[] };
export type RawProduct = {
  id_produit: string;
  id_prix: string;
  designation: string;
  prix: number | string;
  prixpromo?: number | string;
  formule?: RawGroup[];
  declinaisons?: { id: string; label: string; prix: number | string; prixpromo?: number | string; produit_id: string }[];
};
export type RawMenu = {
  livraison?: boolean | number;
  emporter?: boolean | number;
  cb?: number | string;
  espece?: number | string;
  indicatif?: string;
  isOTP?: number | string;
  heure_ouverture?: string;
  heure_fermeture?: string;
  categories?: { cat_id: string; cat_name: string; produits?: RawProduct[] }[];
};
export type Zone = {
  livraison?: boolean | number;
  frais_livraison?: number | string;
  min_commande?: number | string;
  etat_gratuite?: number | string;
  min_commande_livraison_gratuite?: number | string;
  id_caisse?: string | number;
};
export type LoginResponse = { result?: boolean; access_token?: string; expires_in?: number; full_name?: string; message?: string };
export type OrderResponse = { Id_commande?: string | number; url_unique?: string; url_paiement?: string; message?: string };
export type Place = { label: string; lat?: number; lng?: number };

/* ---------- Endpoints ---------- */

export const api = {
  menu: () => call<RawMenu>("read_website_commande2", { params: { id_caisse: ID_CAISSE } }),
  isDeliverable: (latitude: number, longitude: number) =>
    call<Zone>("isDelivrable", { params: { latitude, longitude, id_caisse: ID_CAISSE } }),
  promo: (telephone: string, code_promo: string) =>
    call<{ result?: boolean; code?: string; type?: string; reduction?: number | string; message?: string }>("checkCodePromo", {
      params: { id_caisse: ID_CAISSE, telephone, code_promo },
    }),
  login: (identifier: string, password: string) =>
    call<LoginResponse>("getInfoAccount2", { body: { id_caisse: ID_CAISSE, identifier, password } }),
  account: () => call<{ result?: boolean; full_name?: string; email?: string }>("getInfoAccount2", { bearer: true }),
  // ⚠️ L'API La Caisse attend ces champs dans l'URL (GET), mot de passe compris. Ça passe par HTTPS
  // jusqu'à ton serveur puis jusqu'à La Caisse, mais c'est une faiblesse de leur API à leur signaler.
  register: (p: { telephone: string; full_name: string; email: string; password: string; delivery_method: string }) =>
    call<{ status?: boolean; token?: string; message?: string }>("sendWhatsAppOTP2", { params: { ...p, id_caisse: ID_CAISSE } }),
  verifyOtp: (otp: string, token: string) => call<{ result?: boolean; message?: string }>("getInfoAccount2", { body: { otp, token } }),
  order: (payload: unknown) => call<OrderResponse>("payOrder", { body: payload, bearer: true }),
  cancel: (uuid: string) =>
    call<{ result?: boolean; message?: string }>("cancelOrder", { params: { id_caisse: ID_CAISSE, uuid } }),
  track: (uuid: string) =>
    call<{ result?: boolean; etat?: number; libelle?: string; message?: string }>("SuiviCommande", { params: { id_caisse: ID_CAISSE, uuid } }),
};

type NominatimPlace = { display_name?: string; lat?: string; lon?: string };
const NOMINATIM = "https://nominatim.openstreetmap.org/";

// Recherche d'adresse : OpenStreetMap Nominatim (direct en production, via la passerelle en local)
export const geo = {
  async search(q: string): Promise<Place[]> {
    if (!DIRECT) {
      const r = await fetch(`/geo/search?q=${encodeURIComponent(q)}`);
      return r.ok ? r.json() : [];
    }
    const r = await fetch(`${NOMINATIM}search?format=jsonv2&countrycodes=ma&limit=6&accept-language=fr&q=${encodeURIComponent(q)}`);
    const list: NominatimPlace[] = r.ok ? await r.json() : [];
    return list
      .filter((p) => p.lat && p.lon)
      .map((p) => ({ label: p.display_name || "", lat: Number(p.lat), lng: Number(p.lon) }));
  },
  async reverse(lat: number, lng: number): Promise<string> {
    if (!DIRECT) {
      const r = await fetch(`/geo/reverse?lat=${lat}&lng=${lng}`);
      const list: Place[] = r.ok ? await r.json() : [];
      return list[0]?.label || "";
    }
    const r = await fetch(`${NOMINATIM}reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=fr`);
    const p: NominatimPlace = r.ok ? await r.json() : {};
    return p.display_name || "";
  },
};

/** "06 12 34 56 78" -> "212612345678" (format attendu par La Caisse) */
export function normalizePhone(input: string, indicatif = "212"): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith(indicatif)) return digits;
  return indicatif + digits.replace(/^0+/, "");
}

export function phoneFromToken(token: string): string {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return String(JSON.parse(atob(part)).sub || "");
  } catch {
    return "";
  }
}
