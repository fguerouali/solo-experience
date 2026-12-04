import { useEffect, useState } from "react";
import gsap from "gsap";
import { Header } from "./components/Header";
import { Carousel } from "./components/Carousel";
import { Contact } from "./components/Contact";
import { OrderLayer } from "./components/order/OrderLayer";
import { findCategory, navItems, type CategoryId } from "./data/menu";
import { localizeCategory, useLanguage } from "./i18n/LanguageContext";
import { usePrefersReducedMotion } from "./hooks/usePrefersReducedMotion";

function readCategory(): CategoryId {
  const id = window.location.hash.replace("#", "");
  const normalized = id === "panuozzi" ? "panuozzo" : id;
  if (navItems.some((item) => item.id === normalized)) return normalized as CategoryId;
  return "pizze";
}

export default function App() {
  const [category, setCategory] = useState<CategoryId>(readCategory);
  const reduced = usePrefersReducedMotion();
  const { lang, t } = useLanguage();
  const source = category === "contact" ? undefined : findCategory(category);
  const menu = source ? localizeCategory(source, lang) : undefined;

  useEffect(() => {
    const next = `#${category}`;
    if (window.location.hash !== next) {
      history.replaceState(null, "", next);
    }
    const label = category === "contact" ? t.contact : t.categories[category];
    document.title = `${label} — Solo Pizzeria Napoletana`;
  }, [category, lang, t]);

  useEffect(() => {
    const onHash = () => setCategory(readCategory());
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
        {menu ? <Carousel key={`${menu.id}-${lang}`} category={menu} /> : <Contact />}
      </main>
      <OrderLayer />
    </div>
  );
}
