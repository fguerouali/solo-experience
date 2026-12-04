import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, ApiError, normalizePhone, phoneFromToken, session, setOnExpired, type Profile } from "./api";
import { normalizeMenu, type CaisseMenu } from "./catalog";
import { buildOrder, lineKey, totals, type CartLine, type Checkout } from "./order";
import { orderCopy, type OrderCopy } from "./copy";
import { useLanguage } from "../i18n/LanguageContext";

const CART_KEY = "solo-cart";

export type Panel = { type: "none" } | { type: "product"; siteId: string } | { type: "cart" };
export type Placed = { id: string; blocked?: false } | { id: null; blocked: true; message: string };

type OrderValue = {
  oc: OrderCopy;
  test: boolean;
  menu: CaisseMenu | null;
  menuState: "loading" | "ready" | "error";
  lines: CartLine[];
  count: number;
  addLines: (lines: Omit<CartLine, "key">[]) => void;
  setCount: (key: string, count: number) => void;
  clearCart: () => void;
  panel: Panel;
  open: (panel: Panel) => void;
  close: () => void;
  profile: Profile | null;
  login: (identifier: string, password: string) => Promise<{ ok: true } | { ok: false; notFound: boolean; message: string }>;
  logout: () => void;
  checkout: Checkout;
  setCheckout: (patch: Partial<Checkout>) => void;
  totals: ReturnType<typeof totals>;
  place: () => Promise<Placed>;
  money: (v: number) => string;
  flash: string;
  notify: (message: string) => void;
};

const OrderContext = createContext<OrderValue | null>(null);

function readCart(): CartLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const { lang } = useLanguage();
  const oc = orderCopy[lang];
  const [menu, setMenu] = useState<CaisseMenu | null>(null);
  const [menuState, setMenuState] = useState<"loading" | "ready" | "error">("loading");
  const [lines, setLines] = useState<CartLine[]>(readCart);
  const [panel, setPanel] = useState<Panel>({ type: "none" });
  const [profile, setProfile] = useState<Profile | null>(() => (session.token() ? session.profile() : null));
  const [flash, setFlash] = useState("");
  const [checkout, setCheckoutState] = useState<Checkout>({
    mode: "livraison",
    payment: "cash",
    address: null,
    zone: null,
    promo: null,
    note: "",
  });

  useEffect(() => {
    let alive = true;
    api
      .menu()
      .then((raw) => {
        if (!alive) return;
        const m = normalizeMenu(raw);
        setMenu(m);
        // Retire du panier ce qui n'existe plus dans le menu de la caisse
        // (ex. articles ajoutés en mode test avec des options fictives, ou prix modifiés)
        setLines((current) =>
          current.filter((l) => {
            const p = m.byId.get(l.idProduit);
            if (!p || p.idPrix !== l.idPrix) return false;
            const tpfs = new Set(p.groups.flatMap((g) => g.items.map((i) => i.tpf)));
            return l.options.every((o) => tpfs.has(o.tpf)) && l.originalPrice === p.price;
          }),
        );
        setMenuState("ready");
        setCheckoutState((c) => ({
          ...c,
          mode: m.delivery ? "livraison" : "emporter",
          payment: m.cash ? "cash" : "card",
        }));
      })
      .catch(() => alive && setMenuState("error"));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines]);

  useEffect(() => {
    setOnExpired(() => {
      session.clear();
      setProfile(null);
    });
  }, []);

  const notify = useCallback((message: string) => {
    setFlash(message);
    window.setTimeout(() => setFlash((m) => (m === message ? "" : m)), 2200);
  }, []);

  const addLines = useCallback((incoming: Omit<CartLine, "key">[]) => {
    setLines((current) => {
      const next = [...current];
      for (const line of incoming) {
        const key = lineKey(line);
        const found = next.find((l) => l.key === key);
        if (found) found.count += line.count;
        else next.push({ ...line, key });
      }
      return next.map((l) => ({ ...l }));
    });
  }, []);

  const setCount = useCallback((key: string, count: number) => {
    setLines((current) =>
      count <= 0 ? current.filter((l) => l.key !== key) : current.map((l) => (l.key === key ? { ...l, count } : l)),
    );
  }, []);

  const login = useCallback(
    async (identifier: string, password: string) => {
      try {
        const res = await api.login(identifier, password);
        if (res.result === true && res.access_token) {
          const phone = phoneFromToken(res.access_token) || (identifier.includes("@") ? "" : identifier);
          const p: Profile = { name: res.full_name || "", phone: normalizePhone(phone, menu?.indicatif) };
          session.save(res.access_token, res.expires_in, p);
          setProfile(p);
          return { ok: true as const };
        }
        const message = res.message || oc.error;
        return { ok: false as const, notFound: /introuvable/i.test(message), message };
      } catch (e) {
        const message = e instanceof ApiError ? e.message : oc.error;
        return { ok: false as const, notFound: /introuvable/i.test(message), message };
      }
    },
    [menu?.indicatif, oc.error],
  );

  const logout = useCallback(() => {
    session.clear();
    setProfile(null);
  }, []);

  const setCheckout = useCallback((patch: Partial<Checkout>) => setCheckoutState((c) => ({ ...c, ...patch })), []);

  const t = useMemo(() => totals(lines, checkout), [lines, checkout]);

  const place = useCallback(async (): Promise<Placed> => {
    if (!profile) throw new Error("not logged in");
    const payload = buildOrder(lines, checkout, profile);
    try {
      const r = await api.order(payload);
      if (r.Id_commande) {
        setLines([]);
        setCheckoutState((c) => ({ ...c, promo: null, note: "" }));
        return { id: String(r.Id_commande) };
      }
      if (r.url_paiement) {
        window.location.href = r.url_paiement;
        return new Promise(() => {});
      }
      throw new ApiError(r.message || oc.error, 200, r);
    } catch (e) {
      if (e instanceof ApiError && e.status === 423) return { id: null, blocked: true, message: e.message };
      throw e;
    }
  }, [checkout, lines, oc.error, profile]);

  const money = useCallback(
    (v: number) => `${Number.isInteger(v) ? v : v.toFixed(2)} ${lang === "ar" ? "درهم" : "MAD"}`,
    [lang],
  );

  const value = useMemo<OrderValue>(
    () => ({
      oc,
      test: __LACAISSE_TEST__,
      menu,
      menuState,
      lines,
      count: lines.reduce((s, l) => s + l.count, 0),
      addLines,
      setCount,
      clearCart: () => setLines([]),
      panel,
      open: setPanel,
      close: () => setPanel({ type: "none" }),
      profile,
      login,
      logout,
      checkout,
      setCheckout,
      totals: t,
      place,
      money,
      flash,
      notify,
    }),
    [addLines, checkout, flash, lines, login, logout, menu, menuState, money, notify, oc, panel, place, profile, setCheckout, setCount, t],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const value = useContext(OrderContext);
  if (!value) throw new Error("useOrder must be used within OrderProvider");
  return value;
}
