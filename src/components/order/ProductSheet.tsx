import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { categories } from "../../data/menu";
import { localizeProduct, useLanguage } from "../../i18n/LanguageContext";
import { caisseProductsFor, DIP_IDS, prettyName, type CaisseProduct, type OptionGroup } from "../../lacaisse/catalog";
import { useOrder } from "../../lacaisse/OrderContext";
import type { CartLine, CartOption } from "../../lacaisse/order";
import { PrimaryButton, Sheet, Stepper } from "./Sheet";

type Picks = Record<string, Record<string, number>>; // groupe -> tpf -> quantité

function siteProduct(siteId: string) {
  for (const category of categories) {
    const product = category.products.find((p) => p.id === siteId);
    if (product) return { product, categoryId: category.id };
  }
  return null;
}

export function lineFor(
  p: CaisseProduct,
  picks: Picks,
  count: number,
  remark: string,
  display?: { siteId?: string; name?: string; image?: string },
): Omit<CartLine, "key"> {
  const options: CartOption[] = [];
  for (const g of p.groups) {
    for (const item of g.items) {
      const n = picks[g.id]?.[item.tpf] || 0;
      if (n > 0) options.push({ tpf: item.tpf, name: item.name, rawName: item.rawName, price: item.price, count: n });
    }
  }
  const extras = options.reduce((s, o) => s + o.price * o.count, 0);
  return {
    siteId: display?.siteId,
    idProduit: p.idProduit,
    idPrix: p.idPrix,
    name: display?.name || prettyName(p.rawName),
    rawName: p.rawName,
    image: display?.image,
    unitPrice: p.price + extras,
    originalPrice: p.price,
    count,
    remark: remark.trim(),
    options,
  };
}

function GroupPicker({
  group,
  picks,
  onChange,
}: {
  group: OptionGroup;
  picks: Record<string, number>;
  onChange: (next: Record<string, number>) => void;
}) {
  const { oc, money } = useOrder();
  const chosen = Object.values(picks).reduce((s, n) => s + n, 0);
  const single = group.max === 1;
  return (
    <fieldset className="mt-7">
      <legend className="flex w-full items-baseline justify-between gap-3">
        <span className="font-display text-lg text-white">{group.title}</span>
        <span className="shrink-0 text-[11px] tracking-[0.14em] text-white/45 uppercase">
          {group.min > 0 ? oc.required : oc.optional}
          {group.max > 1 ? ` · ${oc.upTo(String(group.max))}` : ""}
        </span>
      </legend>
      <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
        {group.items.map((item) => {
          const on = (picks[item.tpf] || 0) > 0;
          const blocked = !single && !on && chosen >= group.max;
          return (
            <li key={item.tpf}>
              <button
                type="button"
                role={single ? "radio" : "checkbox"}
                aria-checked={on}
                disabled={blocked}
                onClick={() => {
                  if (single) onChange(on && group.min === 0 ? {} : { [item.tpf]: 1 });
                  else onChange({ ...picks, [item.tpf]: on ? 0 : 1 });
                }}
                className="focus-ring flex w-full items-center gap-3 py-3 text-start disabled:opacity-30"
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center border ${single ? "rounded-full" : "rounded-md"} ${
                    on ? "border-white bg-white text-solo" : "border-white/30"
                  }`}
                >
                  {on ? <Check size={13} strokeWidth={2.5} /> : null}
                </span>
                <span className="flex-1 text-[14px] text-ink">{item.name}</span>
                {item.price > 0 ? <span className="text-[13px] text-white/55 tabular-nums">+{money(item.price)}</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

export function ProductSheet({ siteId }: { siteId: string }) {
  const { lang } = useLanguage();
  const { oc, menu, addLines, close, money, notify } = useOrder();
  const found = siteProduct(siteId);
  const choices = useMemo(() => caisseProductsFor(menu, siteId), [menu, siteId]);
  const [choice, setChoice] = useState(0);
  const [picks, setPicks] = useState<Picks>({});
  const [count, setCount] = useState(1);
  const [remark, setRemark] = useState("");
  const [dips, setDips] = useState<Record<string, number>>({});

  if (!found || choices.length === 0) return null;
  const product = localizeProduct(found.product, lang);
  const caisse = choices[Math.min(choice, choices.length - 1)];
  const dipProducts = found.categoryId === "pizze" ? DIP_IDS.map((id) => menu?.byId.get(id)).filter((p): p is CaisseProduct => Boolean(p)) : [];

  const missing = caisse.groups.some((g) => {
    const n = Object.values(picks[g.id] || {}).reduce((s, v) => s + v, 0);
    return n < g.min;
  });
  const main = lineFor(caisse, picks, count, remark, {
    siteId,
    name: choices.length > 1 ? prettyName(caisse.rawName) : product.name,
    image: product.image,
  });
  const dipLines = dipProducts
    .filter((d) => (dips[d.idProduit] || 0) > 0)
    .map((d) => lineFor(d, {}, dips[d.idProduit], "", { name: prettyName(d.rawName) }));
  const total = main.unitPrice * count + dipLines.reduce((s, l) => s + l.unitPrice * l.count, 0);

  return (
    <Sheet
      label={product.name}
      closeLabel={oc.close}
      onClose={close}
      footer={
        <div className="flex items-center gap-4">
          <Stepper value={count} min={1} onChange={setCount} less={oc.less} more={oc.more} />
          <PrimaryButton
            disabled={missing}
            onClick={() => {
              addLines([main, ...dipLines]);
              notify(`${main.name} ✓`);
              close();
            }}
          >
            {oc.addFor(money(total))}
          </PrimaryButton>
        </div>
      }
    >
      <div className="flex items-center gap-4">
        <img src={product.image} alt="" className="h-20 w-20 shrink-0 rounded-full object-cover" />
        <div>
          <h2 className="font-display text-3xl leading-none font-semibold tracking-[-0.03em] text-white">{product.name}</h2>
          <p className="mt-2 text-sm text-white/55">{money(caisse.price)}</p>
        </div>
      </div>
      {product.description ? <p className="mt-4 text-[13px] leading-relaxed text-white/55">{product.description}</p> : null}

      {choices.length > 1 ? (
        <fieldset className="mt-7">
          <legend className="font-display text-lg text-white">{oc.chooseDrink}</legend>
          <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
            {choices.map((c, i) => (
              <li key={c.idProduit}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={i === choice}
                  onClick={() => {
                    setChoice(i);
                    setPicks({});
                  }}
                  className="focus-ring flex w-full items-center gap-3 py-3 text-start"
                >
                  <span
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                      i === choice ? "border-white bg-white text-solo" : "border-white/30"
                    }`}
                  >
                    {i === choice ? <Check size={13} strokeWidth={2.5} /> : null}
                  </span>
                  <span className="flex-1 text-[14px]">{prettyName(c.rawName)}</span>
                  <span className="text-[13px] text-white/55 tabular-nums">{money(c.price)}</span>
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
      ) : null}

      {caisse.groups.map((g) => (
        <GroupPicker key={g.id} group={g} picks={picks[g.id] || {}} onChange={(next) => setPicks({ ...picks, [g.id]: next })} />
      ))}

      {dipProducts.length > 0 ? (
        <section className="mt-7">
          <h3 className="font-display text-lg text-white">{oc.dips}</h3>
          <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
            {dipProducts.map((d) => (
              <li key={d.idProduit} className="flex items-center gap-3 py-2.5">
                <span className="flex-1 text-[14px]">{prettyName(d.rawName)}</span>
                <span className="text-[13px] text-white/55 tabular-nums">{money(d.price)}</span>
                <Stepper
                  value={dips[d.idProduit] || 0}
                  onChange={(v) => setDips({ ...dips, [d.idProduit]: v })}
                  less={oc.less}
                  more={oc.more}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <label className="mt-7 block">
        <span className="text-[11px] tracking-[0.18em] text-white/45 uppercase">{oc.comment}</span>
        <textarea
          value={remark}
          maxLength={120}
          rows={2}
          onChange={(e) => setRemark(e.target.value)}
          className="focus-ring mt-2 w-full resize-none rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-[14px] text-white focus:border-white/50 focus:outline-none"
        />
      </label>
    </Sheet>
  );
}
