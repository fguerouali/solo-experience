import { useEffect, useRef, useState } from "react";
import { navItems, type CategoryId } from "../data/menu";
import { useLanguage } from "../i18n/LanguageContext";
import { useLiveMenu } from "../liveMenu";
import { languageOptions } from "../i18n/translations";

type HeaderProps = {
  category: CategoryId;
  onChange: (id: CategoryId) => void;
};

export function Header({ category, onChange }: HeaderProps) {
  const { lang, t, setLang } = useLanguage();
  const live = useLiveMenu();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const current = languageOptions.find((item) => item.id === lang) ?? languageOptions[0];

  useEffect(() => {
    const link = document.getElementById(`nav-${category}`);
    const nav = link?.closest("nav");
    if (!link || !nav) return;
    const delta = link.offsetLeft - nav.clientWidth / 2 + link.clientWidth / 2;
    nav.scrollTo({ left: delta, behavior: "smooth" });
  }, [category, lang]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const labels: Record<CategoryId, string> = {
    ...t.categories,
    contact: t.contact,
  };
  if (lang === "fr") {
    for (const item of live) labels[item.id] = item.label;
  }
  const fresh = new Set<string>(
    live.filter((category) => category.products.some((product) => product.isNew)).map((category) => category.id),
  );

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-20 bg-solo/80 backdrop-blur-md md:h-24">
      <a
        href="#pizze"
        aria-label="Solo Pizzeria Napoletana"
        className="focus-ring absolute top-1/2 start-4 z-10 block aspect-[647/401] w-[5.7rem] -translate-y-1/2 overflow-hidden md:start-8 md:w-[6.6rem]"
        onClick={(event) => {
          event.preventDefault();
          onChange("pizze");
        }}
      >
        <img
          src="/logo_blanc.png"
          alt=""
          className="pointer-events-none absolute h-auto w-[158.27%] max-w-none -top-[71.57%] -left-[28.9%] invert"
        />
      </a>
      <nav
        aria-label={t.navLabel}
        className="no-scrollbar flex h-full items-center overflow-x-auto ps-[7.5rem] pe-16 md:ps-44 md:pe-24 lg:justify-center lg:px-28"
      >
        <ul className="flex min-w-max items-center gap-5 md:gap-7">
          {navItems.map((item) => {
            const active = item.id === category;
            return (
              <li key={item.id}>
                <a
                  id={`nav-${item.id}`}
                  href={`#${item.id}`}
                  aria-current={active ? "page" : undefined}
                  className={`focus-ring relative inline-flex py-2 text-[13px] tracking-[0.08em] transition-opacity duration-300 ${
                    active ? "text-white opacity-100" : "text-ink opacity-50 hover:opacity-100"
                  }`}
                  onClick={(event) => {
                    event.preventDefault();
                    onChange(item.id);
                  }}
                >
                  {labels[item.id]}
                  {fresh.has(item.id) ? (
                    <span className="ms-1.5 self-start pt-0.5 text-[9px] leading-none tracking-[0.14em] text-white/70">
                      {t.navNew}
                    </span>
                  ) : null}
                  <span
                    className={`absolute -bottom-0.5 start-0 h-px bg-white transition-all duration-500 ${
                      active ? "w-full" : "w-0"
                    }`}
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      <div ref={menuRef} className="absolute top-1/2 end-3 z-20 -translate-y-1/2 md:end-6">
        <button
          type="button"
          className="focus-ring rounded-full border border-white/20 px-3 py-1.5 text-[12px] tracking-[0.14em] text-white"
          aria-label={t.langLabel}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {current.code}
        </button>
        {open ? (
          <ul
            role="listbox"
            aria-label={t.langLabel}
            className="absolute end-0 top-[calc(100%+0.6rem)] min-w-36 border border-white/15 bg-solo py-1 shadow-2xl"
          >
            {languageOptions.map((option) => {
              const selected = option.id === lang;
              return (
                <li key={option.id} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`focus-ring flex w-full items-center justify-between gap-4 px-3 py-2 text-start text-[13px] ${
                      selected ? "text-white" : "text-ink/70 hover:text-white"
                    }`}
                    onClick={() => {
                      setLang(option.id);
                      setOpen(false);
                    }}
                  >
                    <span>{option.name}</span>
                    <span className="text-[11px] tracking-[0.12em] text-white/45">{option.code}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </header>
  );
}
