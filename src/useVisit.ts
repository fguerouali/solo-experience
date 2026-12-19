import { useEffect, useRef } from "react";

const VISITOR_KEY = "solo-visitor";
const VISIT_KEY = "solo-visit";
const OFFICE_COLLECT = import.meta.env.VITE_COLLECT_URL || "https://solo-bureau.onrender.com/api/collect";

function id() {
  return crypto.randomUUID().replace(/-/g, "");
}

function visitor() {
  try {
    const saved = localStorage.getItem(VISITOR_KEY);
    if (saved && /^[a-z0-9]{16,40}$/i.test(saved)) return saved;
    const next = id();
    localStorage.setItem(VISITOR_KEY, next);
    return next;
  } catch {
    return id();
  }
}

function visit() {
  try {
    const saved = sessionStorage.getItem(VISIT_KEY);
    if (saved && /^[a-z0-9]{16,40}$/i.test(saved)) return saved;
    const next = id();
    sessionStorage.setItem(VISIT_KEY, next);
    return next;
  } catch {
    return id();
  }
}

function device() {
  const width = window.innerWidth;
  if (width < 700) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

function referrer() {
  try {
    if (!document.referrer) return "";
    return new URL(document.referrer).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function accepted(res: Response) {
  const type = res.headers.get("content-type") || "";
  return res.ok && (res.status === 204 || type.includes("json"));
}

async function post(url: string, body: string) {
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: true,
  });
}

type Target = { tab: string; product: string | null };

/** Mesure le temps passé sur l'onglet et le plat affichés. Ne part pas vers un tiers. */
export function useVisit(target: Target, lang: string) {
  const current = useRef(target);
  current.current = target;
  const langRef = useRef(lang);
  langRef.current = lang;

  useEffect(() => {
    const who = visitor();
    const stay = visit();
    let seq = 0;
    let mark = Date.now();
    let paused = document.visibilityState === "hidden";
    let tab = target.tab;
    let product = target.product || "";
    let stopped = false;
    let endpoint = "/api/collect";

    const send = async (view: boolean) => {
      const seconds = paused ? 0 : Math.min(120, Math.max(0, Math.round((Date.now() - mark) / 1000)));
      const next = seq + 1;
      const body = JSON.stringify({
        visitor: who,
        visit: stay,
        tab,
        product,
        seconds,
        seq: next,
        view,
        lang: langRef.current,
        device: device(),
        referrer: referrer(),
      });
      try {
        let res = await post(endpoint, body);
        // Le site public est statique : /api/collect n'y enregistre rien. Le bureau, lui, garde les visites.
        if (!accepted(res) && endpoint !== OFFICE_COLLECT) {
          endpoint = OFFICE_COLLECT;
          res = await post(endpoint, body);
        }
        if (accepted(res)) {
          seq = next;
          mark = Date.now();
          return;
        }
        stopped = true;
      } catch {
        /* on réessaie au prochain battement */
      }
    };

    void send(true);
    const timer = window.setInterval(() => {
      if (stopped || paused) return;
      void send(false);
    }, 15000);

    const onHide = () => {
      if (!paused) void send(false);
      paused = true;
    };
    const onShow = () => {
      paused = false;
      mark = Date.now();
    };
    const onVisibility = () => (document.visibilityState === "hidden" ? onHide() : onShow());
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onHide);

    const watch = window.setInterval(() => {
      const nextTab = current.current.tab;
      const nextProduct = current.current.product || "";
      if (nextTab === tab && nextProduct === product) return;
      void send(false).then(() => {
        tab = nextTab;
        product = nextProduct;
        mark = Date.now();
        void send(true);
      });
    }, 400);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(watch);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onHide);
      void send(false);
    };
    // La session dure le temps de la carte. L'onglet actif est lu dans la ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
