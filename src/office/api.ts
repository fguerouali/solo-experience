export type DeskText = { name: string; description: string; alt: string };
export type DeskProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  priceLabel?: string;
  image: string;
  alt: string;
  credit?: string;
  spicy?: boolean;
  bestSeller?: boolean;
  soldOut?: boolean;
  visible?: boolean;
  i18n?: Partial<Record<"en" | "es" | "it" | "ar", DeskText>>;
};
export type DeskCategory = {
  id: string;
  label: string;
  motion: string;
  note?: string;
  products: DeskProduct[];
};
export type Stats = {
  days: number;
  site?: string;
  timezone: string;
  visits: number;
  visitors: number;
  totalSeconds: number;
  avgSeconds: number;
  tabs: { id: string; seconds: number; views: number }[];
  products: { id: string; tab: string; name: string; seconds: number; views: number }[];
  byDay: { day: string; visits: number }[];
  byHour: { hour: number; visits: number }[];
  byHourSplit?: {
    semaine: { hour: number; visits: number }[];
    vendredi: { hour: number; visits: number }[];
    samedi: { hour: number; visits: number }[];
    dimanche: { hour: number; visits: number }[];
  };
  devices: { device: string; visits: number }[];
  languages: { lang: string; visits: number }[];
  referrers: { referrer: string; visits: number }[];
};
export type AuditEntry = { id: number; at: number; action: string; summary: string };

export class OfficeError extends Error {
  status: number;
  offline: boolean;
  constructor(message: string, status: number, offline = false) {
    super(message);
    this.status = status;
    this.offline = offline;
  }
}

export async function officeFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: {
      accept: "application/json",
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (res.status === 204) return undefined as T;
  const type = res.headers.get("content-type") || "";
  if (!type.includes("json")) throw new OfficeError("Le serveur du bureau ne répond pas.", res.status, true);
  const data = await res.json();
  if (!res.ok) throw new OfficeError(data.error || "Erreur", res.status);
  return data as T;
}

export function duration(seconds: number) {
  const safe = Math.max(0, Math.round(seconds));
  if (safe < 60) return `${safe} s`;
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  if (minutes < 60) return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours} h ${minutes % 60} min`;
}
