import { useEffect, useState } from "react";
import { officeFetch, type DeskCategory, type DeskProduct } from "./api";

const LANGS = ["fr", "en", "es", "it", "ar"] as const;
type Lang = (typeof LANGS)[number];

const empty = { name: "", description: "", price: "", alt: "" };

export function MenuDesk() {
  const [categories, setCategories] = useState<DeskCategory[] | null>(null);
  const [categoryId, setCategoryId] = useState("pizze");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  async function reload() {
    const data = await officeFetch<{ categories: DeskCategory[] }>("/api/admin/menu");
    setCategories(data.categories);
  }

  useEffect(() => {
    reload().catch((caught) => setError(caught instanceof Error ? caught.message : "Erreur"));
  }, []);

  if (error) return <p className="text-red-300">{error}</p>;
  if (!categories) return <p className="text-white/50">Chargement de la carte…</p>;
  const category = categories.find((item) => item.id === categoryId) || categories[0];

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl leading-none font-semibold">Carte</h1>
          <p className="mt-3 max-w-xl text-[14px] text-white/55">Les plats visibles arrivent tout de suite sur le site. Le français est la carte servie.</p>
        </div>
        <button type="button" className="focus-ring rounded-full bg-ink px-4 py-2 text-[12px] tracking-[0.14em] text-solo uppercase" onClick={() => { setCreating(true); setEditing(null); }}>
          Ajouter un plat
        </button>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto">
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => { setCategoryId(item.id); setEditing(null); setCreating(false); }}
            className={`focus-ring shrink-0 rounded-full px-4 py-2 text-[13px] ${item.id === category.id ? "bg-white/10 text-white" : "text-white/50"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <Note category={category} onSaved={setCategories} />

      {creating ? (
        <ProductForm
          title="Nouveau plat"
          categoryId={category.id}
          initial={{ ...empty, price: "", visible: true, spicy: false, bestSeller: false, soldOut: false, credit: "", priceLabel: "", image: "" }}
          onClose={() => setCreating(false)}
          onSaved={(next) => { setCategories(next); setCreating(false); }}
        />
      ) : null}

      <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
        {category.products.map((product, index) => (
          <li key={product.id} className="py-4">
            <div className="flex items-center gap-4">
              <img src={product.image} alt="" className="h-14 w-14 rounded-full object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[16px]">
                  {product.name}
                  {product.visible === false ? <span className="ms-2 text-[11px] tracking-[0.14em] text-white/40 uppercase">masqué</span> : null}
                  {product.soldOut ? <span className="ms-2 text-[11px] tracking-[0.14em] text-white/40 uppercase">en rupture</span> : null}
                </p>
                <p className="text-[13px] text-white/45">{product.priceLabel || `${product.price} MAD`}</p>
              </div>
              <div className="flex gap-1">
                <button type="button" className="focus-ring h-9 w-9 rounded-full border border-white/15" aria-label="Monter" disabled={index === 0} onClick={() => move(category, index, -1)}>↑</button>
                <button type="button" className="focus-ring h-9 w-9 rounded-full border border-white/15" aria-label="Descendre" disabled={index === category.products.length - 1} onClick={() => move(category, index, 1)}>↓</button>
                <button type="button" className="focus-ring rounded-full border border-white/15 px-3 text-[12px] tracking-[0.12em] uppercase" onClick={() => { setEditing(product.id); setCreating(false); }}>
                  {editing === product.id ? "Fermer" : "Modifier"}
                </button>
              </div>
            </div>
            {editing === product.id ? (
              <ProductForm
                title={product.name}
                categoryId={category.id}
                productId={product.id}
                initial={product}
                onClose={() => setEditing(null)}
                onSaved={(next) => { setCategories(next); setEditing(null); }}
              />
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );

  async function move(category: DeskCategory, index: number, delta: number) {
    const ids = category.products.map((product) => product.id);
    const next = index + delta;
    [ids[index], ids[next]] = [ids[next], ids[index]];
    const data = await officeFetch<{ categories: DeskCategory[] }>("/api/admin/reorder", {
      method: "POST",
      body: JSON.stringify({ categoryId: category.id, ids }),
    });
    setCategories(data.categories);
  }
}

function Note({ category, onSaved }: { category: DeskCategory; onSaved: (categories: DeskCategory[]) => void }) {
  const [note, setNote] = useState(category.note || "");
  const [label, setLabel] = useState(category.label);
  useEffect(() => { setNote(category.note || ""); setLabel(category.label); }, [category]);

  return (
    <form
      className="mt-6 grid gap-3 rounded-3xl border border-white/10 p-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const data = await officeFetch<{ categories: DeskCategory[] }>(`/api/admin/categories/${category.id}`, {
          method: "PATCH",
          body: JSON.stringify({ label, note }),
        });
        onSaved(data.categories);
      }}
    >
      <div className="grid gap-3 md:grid-cols-[12rem_1fr_auto] md:items-start">
        <input value={label} onChange={(event) => setLabel(event.target.value)} aria-label="Nom de l'onglet" className="focus-ring rounded-2xl border border-white/15 bg-transparent px-3 py-2" />
        <textarea value={note} onChange={(event) => setNote(event.target.value)} aria-label="Note de l'onglet" placeholder="Note sous la carte" rows={2} className="focus-ring w-full resize-none rounded-2xl border border-white/15 bg-transparent px-3 py-2" />
        <button type="submit" className="focus-ring h-11 rounded-full border border-white/15 px-4 text-[12px] tracking-[0.12em] uppercase">Enregistrer</button>
      </div>
    </form>
  );
}

function ProductForm({
  title,
  categoryId,
  productId,
  initial,
  onClose,
  onSaved,
}: {
  title: string;
  categoryId: string;
  productId?: string;
  initial: Omit<Partial<DeskProduct>, "price"> & { name: string; description: string; price: number | string };
  onClose: () => void;
  onSaved: (categories: DeskCategory[]) => void;
}) {
  const [lang, setLang] = useState<Lang>("fr");
  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [price, setPrice] = useState(String(initial.price ?? ""));
  const [priceLabel, setPriceLabel] = useState(initial.priceLabel || "");
  const [alt, setAlt] = useState(initial.alt || "");
  const [credit, setCredit] = useState(initial.credit || "");
  const [visible, setVisible] = useState(initial.visible !== false);
  const [spicy, setSpicy] = useState(Boolean(initial.spicy));
  const [bestSeller, setBestSeller] = useState(Boolean(initial.bestSeller));
  const [soldOut, setSoldOut] = useState(Boolean(initial.soldOut));
  const [i18n, setI18n] = useState(initial.i18n || {});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const text = lang === "fr" ? { name, description, alt } : i18n[lang] || { name: "", description: "", alt: "" };

  function setText(patch: Partial<{ name: string; description: string; alt: string }>) {
    if (lang === "fr") {
      if (patch.name != null) setName(patch.name);
      if (patch.description != null) setDescription(patch.description);
      if (patch.alt != null) setAlt(patch.alt);
      return;
    }
    setI18n((current) => ({ ...current, [lang]: { name: text.name, description: text.description, alt: text.alt, ...patch } }));
  }

  async function save() {
    setPending(true);
    setError("");
    try {
      const body = { categoryId, name, description, price: Number(price), priceLabel, alt, credit, visible, spicy, bestSeller, soldOut, i18n };
      const path = productId ? `/api/admin/products/${productId}` : "/api/admin/products";
      const data = await officeFetch<{ categories: DeskCategory[] }>(path, { method: productId ? "PATCH" : "POST", body: JSON.stringify(body) });
      onSaved(data.categories);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erreur");
    } finally {
      setPending(false);
    }
  }

  async function upload(file: File) {
    if (!productId) {
      setError("Enregistre le plat avant d’ajouter la photo.");
      return;
    }
    const data = await file.arrayBuffer();
    const bytes = new Uint8Array(data);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    const result = await officeFetch<{ image: string }>(`/api/admin/products/${productId}/image`, {
      method: "POST",
      body: JSON.stringify({ type: file.type, data: btoa(binary) }),
    });
    const menu = await officeFetch<{ categories: DeskCategory[] }>("/api/admin/menu");
    onSaved(menu.categories);
    setError(result.image ? "" : "");
  }

  async function remove() {
    if (!productId || !confirm(`Supprimer ${name} ?`)) return;
    const data = await officeFetch<{ categories: DeskCategory[] }>(`/api/admin/products/${productId}`, { method: "DELETE" });
    onSaved(data.categories);
  }

  return (
    <div className="mt-4 rounded-3xl border border-white/10 p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl">{title}</h2>
        <button type="button" onClick={onClose} className="text-[12px] tracking-[0.12em] text-white/45 uppercase">Fermer</button>
      </div>
      <div className="mt-4 flex gap-2">
        {LANGS.map((id) => (
          <button key={id} type="button" onClick={() => setLang(id)} className={`focus-ring rounded-full px-3 py-1 text-[12px] uppercase ${lang === id ? "bg-ink text-solo" : "text-white/50"}`}>
            {id}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <Field label="Nom" value={text.name} onChange={(value) => setText({ name: value })} />
        <Field label={lang === "fr" ? "Prix MAD" : "Traduction du nom seulement"} value={lang === "fr" ? price : ""} readOnly={lang !== "fr"} onChange={setPrice} />
        <label className="md:col-span-2 block text-[11px] tracking-[0.14em] text-white/40 uppercase">
          Ingrédients
          <textarea value={text.description} onChange={(event) => setText({ description: event.target.value })} className="focus-ring mt-2 w-full rounded-2xl border border-white/15 bg-transparent px-3 py-2 text-[14px] normal-case tracking-normal text-ink" rows={3} />
        </label>
        <Field label="Texte de la photo" value={text.alt} onChange={(value) => setText({ alt: value })} />
        {lang === "fr" ? <Field label="Mention (chef, marque)" value={credit} onChange={setCredit} /> : null}
        {lang === "fr" ? <Field label="Prix affiché, si une fourchette" value={priceLabel} onChange={setPriceLabel} /> : null}
      </div>
      {lang === "fr" ? (
        <div className="mt-4 flex flex-wrap gap-4 text-[14px]">
          <Check label="Visible sur la carte" checked={visible} onChange={setVisible} />
          <Check label="Piquant" checked={spicy} onChange={setSpicy} />
          <Check label="Signature" checked={bestSeller} onChange={setBestSeller} />
          <Check label="En rupture" checked={soldOut} onChange={setSoldOut} />
        </div>
      ) : null}
      {productId ? (
        <label className="mt-4 inline-block text-[12px] tracking-[0.12em] text-white/55 uppercase">
          Remplacer la photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="mt-2 block text-[13px] normal-case tracking-normal"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) upload(file).catch((caught) => setError(caught instanceof Error ? caught.message : "Erreur"));
            }}
          />
        </label>
      ) : null}
      {error ? <p className="mt-3 text-[13px] text-red-300">{error}</p> : null}
      <div className="mt-4 flex gap-3">
        <button type="button" disabled={pending} onClick={save} className="focus-ring rounded-full bg-ink px-4 py-2 text-[12px] tracking-[0.14em] text-solo uppercase disabled:opacity-40">
          Enregistrer
        </button>
        {productId ? (
          <button type="button" onClick={remove} className="focus-ring rounded-full border border-white/15 px-4 py-2 text-[12px] tracking-[0.14em] uppercase">
            Supprimer
          </button>
        ) : null}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, readOnly }: { label: string; value: string; onChange: (value: string) => void; readOnly?: boolean }) {
  return (
    <label className="block text-[11px] tracking-[0.14em] text-white/40 uppercase">
      {label}
      <input value={value} readOnly={readOnly} onChange={(event) => onChange(event.target.value)} className="focus-ring mt-2 w-full rounded-2xl border border-white/15 bg-transparent px-3 py-2 text-[15px] normal-case tracking-normal text-ink read-only:opacity-40" />
    </label>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="inline-flex items-center gap-2">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}
