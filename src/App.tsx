import { useCallback, useEffect, useState } from "react";
import gsap from "gsap";
import { Header } from "./components/Header";
import { Carousel } from "./components/Carousel";
import { Contact } from "./components/Contact";
import { navItems, type CategoryId } from "./data/menu";
import { localizeCategory, useLanguage } from "./i18n/LanguageContext";
import { useLiveMenu } from "./liveMenu";
import { usePrefersReducedMotion } from "./hooks/usePrefersReducedMotion";
import { useVisit } from "./useVisit";
import { Office } from "./office/Office";

function isOffice() {
  return window.location.pathname.startsWith("/admin") || window.location.hash === "#bureau";
}

function readCategory(): CategoryId {
  const id = window.location.hash.replace("#", "");
  const normalized = id === "panuozzi" ? "panuozzo" : id;
  if (navItems.some((item) => item.id === normalized)) return normalized as CategoryId;
  return "pizze";
}

export default function App() {
  const [office, setOffice] = useState(isOffice);

  useEffect(() => {
    const sync = () => setOffice(isOffice());
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  if (office) return <Office />;
  return <Carte />;
}

function Carte() {
  const [category, setCategory] = useState<CategoryId>(readCategory);
  const [productId, setProductId] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();
  const { lang, t } = useLanguage();
  const live = useLiveMenu();
  const source = category === "contact" ? undefined : live.find((item) => item.id === category);
  const menu = source ? localizeCategory(source, lang) : undefined;
  const onActive = useCallback((id: string) => setProductId(id), []);
  useVisit({ tab: category, product: category === "contact" ? null : productId }, lang);

  useEffect(() => {
    const next = `#${category}`;
    if (window.location.hash !== next) {
      history.replaceState(null, "", next);
    }
    const label = category === "contact" ? t.contact : t.categories[category];
    document.title = `${label} — Solo Pizzeria Napoletana`;
  }, [category, lang, t]);

  useEffect(() => {
    const onHash = () => {
      if (isOffice()) return;
      setCategory(readCategory());
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (reduced) return;
    gsap.fromTo(
      "#experience",
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.55, ease: "power2.out", overwrite: "auto" },
    );
  }, [category, reduced]);

  return (
    <div className="h-dvh overflow-hidden bg-solo text-ink">
      <a
        href="#experience"
        className="focus-ring sr-only z-50 bg-white px-4 py-2 text-black focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        {t.skip}
      </a>
      <Header category={category} onChange={setCategory} />
      <main id="experience" className="h-dvh pt-20 md:pt-24">
        {menu && menu.products.length > 0 ? (
          <Carousel key={`${menu.id}-${lang}`} category={menu} onActive={onActive} />
        ) : menu ? (
          <p className="px-8 pt-16 text-white/50">Cet onglet est vide pour le moment.</p>
        ) : (
          <Contact />
        )}
      </main>
    </div>
  );
}
