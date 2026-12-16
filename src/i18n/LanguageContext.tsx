import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { categories, type Category, type Product } from "../data/menu";
import { copy, languageOptions, productCopy, type Copy, type Lang } from "./translations";

const STORAGE_KEY = "solo-lang";

type LanguageValue = {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: Copy;
  setLang: (lang: Lang) => void;
};

const LanguageContext = createContext<LanguageValue | null>(null);

function readLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "fr" || saved === "en" || saved === "es" || saved === "it" || saved === "ar") return saved;
  } catch {
    /* private mode */
  }
  return "fr";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readLang);
  const dir = languageOptions.find((item) => item.id === lang)?.dir ?? "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
  }, [dir, lang]);

  const value = useMemo<LanguageValue>(
    () => ({
      lang,
      dir,
      t: copy[lang],
      setLang: setLangState,
    }),
    [dir, lang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used within LanguageProvider");
  return value;
}

export function localizeProduct(product: Product, lang: Lang): Product {
  const remote = lang === "fr" ? undefined : product.i18n?.[lang];
  if (remote && (remote.name || remote.description || remote.alt)) {
    return {
      ...product,
      name: remote.name || product.name,
      description: remote.description || product.description,
      alt: remote.alt || product.alt,
    };
  }
  if (lang === "fr") return product;
  const text = productCopy[lang][product.id];
  if (!text) return product;
  return {
    ...product,
    name: text.name ?? product.name,
    description: text.description ?? product.description,
    credit: text.credit ?? product.credit,
    alt: text.alt ?? product.alt,
  };
}

export function localizeCategory(category: Category, lang: Lang): Category {
  const labels = copy[lang];
  const translatedNote = category.id === "pizze" || category.id === "panuozzo" ? labels.notes[category.id] : undefined;
  return {
    ...category,
    label: lang === "fr" ? category.label : labels.categories[category.id],
    note: lang === "fr" ? category.note : translatedNote || category.note,
    products: category.products.map((product) => localizeProduct(product, lang)),
  };
}

export function localizedCategories(lang: Lang) {
  return categories.map((category) => localizeCategory(category, lang));
}
