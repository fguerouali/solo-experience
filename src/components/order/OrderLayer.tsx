import { ShoppingBag } from "lucide-react";
import { useOrder } from "../../lacaisse/OrderContext";
import { CartDrawer } from "./CartDrawer";
import { ProductSheet } from "./ProductSheet";

/** Bouton panier flottant + panneaux de commande + notification "ajouté" */
export function OrderLayer() {
  const { oc, count, totals, money, panel, open, flash } = useOrder();
  return (
    <>
      {count > 0 && panel.type === "none" ? (
        <button
          type="button"
          onClick={() => open({ type: "cart" })}
          aria-label={`${oc.openCart} (${count})`}
          className="focus-ring fixed end-4 bottom-4 z-40 flex items-center gap-3 rounded-full bg-ink py-3 ps-4 pe-5 text-solo shadow-2xl transition-transform hover:scale-[1.02] md:end-8 md:bottom-8"
        >
          <span className="relative">
            <ShoppingBag size={18} strokeWidth={1.5} />
            <span className="absolute -top-2 -end-2 grid h-4 min-w-4 place-items-center rounded-full bg-solo px-1 text-[10px] text-ink tabular-nums">
              {count}
            </span>
          </span>
          <span className="text-[13px] font-medium tracking-[0.06em] tabular-nums">{money(totals.items)}</span>
        </button>
      ) : null}

      {flash ? (
        <p
          role="status"
          className="sheet-fade fixed start-1/2 bottom-24 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-solo/95 px-4 py-2 text-[13px] text-white shadow-xl rtl:translate-x-1/2"
        >
          {flash}
        </p>
      ) : null}

      {panel.type === "product" ? <ProductSheet key={panel.siteId} siteId={panel.siteId} /> : null}
      <CartDrawer />
    </>
  );
}
