import { Plus } from "lucide-react";
import type { Product } from "../../data/menu";
import { caisseProductsFor } from "../../lacaisse/catalog";
import { useOrder } from "../../lacaisse/OrderContext";
import { lineFor } from "./ProductSheet";

/** Bouton "Ajouter" affiché sous le prix dans le carrousel */
export function AddToCart({ product, categoryId }: { product: Product; categoryId: string }) {
  const { oc, menu, menuState, open, addLines, notify } = useOrder();
  const choices = caisseProductsFor(menu, product.id);

  if (menuState === "error") return <p className="text-[11px] tracking-[0.18em] text-white/35 uppercase">{oc.menuError}</p>;
  if (menuState === "ready" && choices.length === 0)
    return <p className="text-[11px] tracking-[0.18em] text-white/35 uppercase">{oc.onSiteOnly}</p>;

  const simple = choices.length === 1 && choices[0].groups.length === 0 && categoryId !== "pizze";

  return (
    <button
      type="button"
      disabled={menuState !== "ready"}
      onClick={() => {
        if (simple) {
          addLines([lineFor(choices[0], {}, 1, "", { siteId: product.id, name: product.name, image: product.image })]);
          notify(`${product.name} ✓`);
        } else open({ type: "product", siteId: product.id });
      }}
      className="focus-ring inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[12px] font-medium tracking-[0.16em] text-solo uppercase transition-opacity hover:opacity-90 disabled:opacity-30"
    >
      <Plus size={14} strokeWidth={2} />
      {menuState === "ready" ? oc.add : oc.loadingMenu}
    </button>
  );
}
