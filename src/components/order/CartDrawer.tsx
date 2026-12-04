import { useEffect, useState } from "react";
import { Banknote, CreditCard, LocateFixed, MapPin, Search, ShoppingBag } from "lucide-react";
import { api, ApiError, geo, type Place } from "../../lacaisse/api";
import { useOrder } from "../../lacaisse/OrderContext";
import { AuthForm } from "./AuthForm";
import { Field, PrimaryButton, Sheet, Stepper } from "./Sheet";

type Step = "cart" | "auth" | "address" | "pay" | "done" | "blocked";

function Totals() {
  const { oc, totals: t, money, checkout } = useOrder();
  const row = (label: string, value: string, strong = false) => (
    <div className={`flex justify-between ${strong ? "pt-2 text-[16px] text-white" : "text-[13px] text-white/60"}`}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
  return (
    <div className="space-y-1.5">
      {row(oc.subtotal, money(t.items))}
      {checkout.mode === "livraison" && checkout.zone ? row(oc.deliveryFee, t.fee > 0 ? money(t.fee) : oc.freeDelivery) : null}
      {t.promo > 0 ? row(oc.discount, `−${money(t.promo)}`) : null}
      {row(oc.total, money(checkout.zone || checkout.mode !== "livraison" ? t.total : t.items), true)}
    </div>
  );
}

function CartLines() {
  const { oc, lines, setCount, money } = useOrder();
  if (lines.length === 0)
    return (
      <div className="grid place-items-center py-16 text-center text-white/45">
        <ShoppingBag size={28} strokeWidth={1} />
        <p className="mt-4 text-sm">{oc.emptyCart}</p>
      </div>
    );
  return (
    <ul className="divide-y divide-white/10">
      {lines.map((l) => (
        <li key={l.key} className="flex gap-4 py-4">
          {l.image ? <img src={l.image} alt="" className="h-14 w-14 shrink-0 rounded-full object-cover" /> : null}
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-3">
              <p className="text-[15px] text-white">{l.name}</p>
              <p className="shrink-0 text-[14px] text-white/70 tabular-nums">{money(l.unitPrice * l.count)}</p>
            </div>
            {l.options.length > 0 ? (
              <p className="mt-1 text-[12px] leading-relaxed text-white/45">
                {l.options.map((o) => o.name + (o.price ? ` (+${o.price})` : "")).join(" · ")}
              </p>
            ) : null}
            {l.remark ? <p className="mt-1 text-[12px] text-white/45 italic">« {l.remark} »</p> : null}
            <div className="mt-2">
              <Stepper value={l.count} onChange={(v) => setCount(l.key, v)} less={oc.less} more={oc.more} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function AddressStep({ onNext }: { onNext: () => void }) {
  const { oc, checkout, setCheckout, money, menu } = useOrder();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const address = checkout.address;
  const zone = checkout.zone;
  const deliverable = Boolean(zone && (zone.livraison === true || zone.livraison === 1 || String(zone.livraison) === "1"));

  const pick = async (lat: number, lng: number, label: string) => {
    setBusy(oc.checking);
    setError("");
    setResults([]);
    try {
      const finalLabel = label || (await geo.reverse(lat, lng));
      setCheckout({
        address: { label: finalLabel, quartier: address?.quartier || "", details: address?.details || "", lat, lng },
        zone: null,
      });
      const z = await api.isDeliverable(lat, lng);
      setCheckout({ zone: z });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : oc.error);
    } finally {
      setBusy("");
    }
  };

  const locate = () => {
    if (!navigator.geolocation) return setError(oc.error);
    setBusy(oc.checking);
    navigator.geolocation.getCurrentPosition(
      (pos) => pick(pos.coords.latitude, pos.coords.longitude, ""),
      () => {
        setBusy("");
        setError(oc.error);
      },
      { enableHighAccuracy: true, timeout: 9000 },
    );
  };

  const search = async () => {
    if (query.trim().length < 3) return;
    setBusy(oc.checking);
    setResults(await geo.search(query.trim()).catch(() => []));
    setBusy("");
  };

  const feeLabel = zone ? (Number(zone.frais_livraison) > 0 ? money(Number(zone.frais_livraison)) : oc.freeDelivery) : "";

  return (
    <div className="space-y-5">
      <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-white">{oc.addressTitle}</h2>
      {!menu?.takeaway ? <p className="text-[11px] tracking-[0.18em] text-white/40 uppercase">{oc.deliveryOnly}</p> : null}

      <button
        type="button"
        onClick={locate}
        className="focus-ring flex w-full items-center justify-center gap-2 rounded-full border border-white/20 py-3 text-[13px] tracking-[0.08em] text-white hover:border-white/55"
      >
        <LocateFixed size={16} strokeWidth={1.25} />
        {oc.useLocation}
      </button>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
      >
        <input
          aria-label={oc.searchAddress}
          placeholder={oc.searchAddress}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="focus-ring w-full rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-[14px] text-white placeholder:text-white/30 focus:border-white/50 focus:outline-none"
        />
        <button
          type="submit"
          aria-label={oc.search}
          className="focus-ring grid w-12 shrink-0 place-items-center rounded-xl border border-white/15 text-white hover:border-white/55"
        >
          <Search size={16} strokeWidth={1.25} />
        </button>
      </form>

      {results.length > 0 ? (
        <ul className="divide-y divide-white/10 rounded-xl border border-white/10">
          {results.map((r) => (
            <li key={`${r.lat},${r.lng}`}>
              <button
                type="button"
                onClick={() => r.lat !== undefined && r.lng !== undefined && pick(r.lat, r.lng, r.label)}
                className="focus-ring flex w-full items-start gap-3 px-4 py-3 text-start text-[13px] text-ink hover:bg-white/[0.04]"
              >
                <MapPin size={15} strokeWidth={1.25} className="mt-0.5 shrink-0 text-white/45" />
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {busy ? <p className="text-[13px] text-white/55">{busy}</p> : null}

      {address ? (
        <div className="space-y-4 rounded-xl border border-white/10 p-4">
          <p className="flex items-start gap-3 text-[14px] text-white">
            <MapPin size={16} strokeWidth={1.25} className="mt-0.5 shrink-0" />
            {address.label}
          </p>
          {zone ? (
            <p role="status" className={`text-[13px] ${deliverable ? "text-emerald-300" : "text-red-300"}`}>
              {deliverable ? oc.deliverable(feeLabel) : oc.outOfZone}
            </p>
          ) : null}
          {deliverable ? (
            <>
              <Field
                label={oc.quartier}
                value={address.quartier}
                onChange={(e) => setCheckout({ address: { ...address, quartier: e.target.value } })}
              />
              <Field
                label={oc.details}
                value={address.details}
                onChange={(e) => setCheckout({ address: { ...address, details: e.target.value } })}
              />
            </>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-[13px] text-red-300">
          {error}
        </p>
      ) : null}

      <PrimaryButton disabled={!deliverable || !address} onClick={onNext}>
        {oc.paymentTitle} →
      </PrimaryButton>
    </div>
  );
}

function PayStep({ onPlaced }: { onPlaced: (r: { id: string } | { blocked: string }) => void }) {
  const { oc, menu, checkout, setCheckout, totals: t, money, place, profile } = useOrder();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [promoMsg, setPromoMsg] = useState("");

  const applyPromo = async () => {
    if (!code.trim() || !profile) return;
    try {
      const r = await api.promo(profile.phone, code.trim());
      if (r.result === false || !Number(r.reduction)) {
        setPromoMsg(r.message || oc.error);
        setCheckout({ promo: null });
      } else {
        setCheckout({ promo: { code: code.trim(), type: r.type || "", reduction: Number(r.reduction), message: r.message } });
        setPromoMsg(r.message || "✓");
      }
    } catch (e) {
      setPromoMsg(e instanceof ApiError ? e.message : oc.error);
    }
  };

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await place();
      if (r.blocked) onPlaced({ blocked: r.message });
      else onPlaced({ id: r.id });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : oc.error);
      setBusy(false);
    }
  };

  const methods = [
    menu?.cash !== false ? { id: "cash" as const, label: oc.cash, Icon: Banknote } : null,
    menu?.card ? { id: "card" as const, label: oc.card, Icon: CreditCard } : null,
  ].filter((m): m is NonNullable<typeof m> => Boolean(m));

  return (
    <div className="space-y-6">
      <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-white">{oc.paymentTitle}</h2>

      <div role="radiogroup" aria-label={oc.paymentTitle} className="space-y-2">
        {methods.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={checkout.payment === id}
            onClick={() => setCheckout({ payment: id })}
            className={`focus-ring flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-start text-[14px] ${
              checkout.payment === id ? "border-white text-white" : "border-white/15 text-ink/80 hover:border-white/40"
            }`}
          >
            <Icon size={18} strokeWidth={1.25} />
            {label}
          </button>
        ))}
      </div>

      <div>
        <div className="flex gap-2">
          <input
            aria-label={oc.promoCode}
            placeholder={oc.promoCode}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="focus-ring w-full rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-[14px] text-white uppercase placeholder:text-white/30 placeholder:normal-case focus:border-white/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={applyPromo}
            className="focus-ring shrink-0 rounded-xl border border-white/15 px-4 text-[12px] tracking-[0.12em] text-white uppercase hover:border-white/55"
          >
            {oc.apply}
          </button>
        </div>
        {promoMsg ? <p className="mt-2 text-[12px] text-white/55">{promoMsg}</p> : null}
      </div>

      <label className="block">
        <span className="text-[11px] tracking-[0.18em] text-white/45 uppercase">Note</span>
        <textarea
          value={checkout.note}
          maxLength={300}
          rows={2}
          placeholder={oc.notePlaceholder}
          onChange={(e) => setCheckout({ note: e.target.value })}
          className="focus-ring mt-2 w-full resize-none rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-[14px] text-white placeholder:text-white/30 focus:border-white/50 focus:outline-none"
        />
      </label>

      <Totals />
      {t.missing > 0 ? <p className="text-[13px] text-amber-200">{oc.minimum(money(t.minimum))}</p> : null}
      {error ? (
        <p role="alert" className="text-[13px] text-red-300">
          {error}
        </p>
      ) : null}
      <PrimaryButton disabled={busy || t.missing > 0} onClick={submit}>
        {busy ? oc.placing : oc.placeOrder(money(t.total))}
      </PrimaryButton>
    </div>
  );
}

function Done({ id, onNew }: { id: string; onNew: () => void }) {
  const { oc } = useOrder();
  const [status, setStatus] = useState("");
  const [cancel, setCancel] = useState("");
  useEffect(() => {
    let alive = true;
    const poll = () =>
      api
        .track(id)
        .then((r) => alive && setStatus(r.libelle || r.message || ""))
        .catch(() => {});
    poll();
    const timer = window.setInterval(poll, 15000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [id]);
  return (
    <div className="py-6 text-center">
      <p className="text-[11px] tracking-[0.28em] text-white/45 uppercase">{oc.orderNumber(id)}</p>
      <h2 className="font-display mt-4 text-4xl font-semibold tracking-[-0.03em] text-white">{oc.orderPlaced}</h2>
      {status ? (
        <p role="status" className="mt-6 text-[14px] text-white/70">
          {oc.status} : <span className="text-white">{status}</span>
        </p>
      ) : null}
      <div className="mt-10">
        <PrimaryButton onClick={onNew}>{oc.newOrder}</PrimaryButton>
      </div>
      {import.meta.env.DEV ? (
        <button
          type="button"
          disabled={cancel === "busy" || cancel === "ok"}
          onClick={async () => {
            setCancel("busy");
            try {
              const r = await api.cancel(id);
              setCancel(r.result === false ? r.message || "Échec de l'annulation" : "ok");
            } catch (e) {
              setCancel(e instanceof Error ? e.message : "Échec de l'annulation");
            }
          }}
          className="focus-ring mt-5 text-[12px] tracking-[0.12em] text-red-300/80 uppercase underline-offset-4 hover:underline disabled:opacity-40"
        >
          {cancel === "ok" ? "Commande annulée" : "Annuler cette commande (dev uniquement)"}
        </button>
      ) : null}
      {cancel && cancel !== "busy" && cancel !== "ok" ? <p className="mt-2 text-[12px] text-red-300">{cancel}</p> : null}
    </div>
  );
}

export function CartDrawer() {
  const { oc, panel, open, close, lines, profile, logout, checkout, test, menuState } = useOrder();
  const [step, setStep] = useState<Step>("cart");
  const [placedId, setPlacedId] = useState("");
  const [blocked, setBlocked] = useState("");

  // Retour depuis la page de paiement carte : /?commande=123
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("commande");
    if (id) {
      setPlacedId(id);
      setStep("done");
      open({ type: "cart" });
      history.replaceState(null, "", window.location.pathname + window.location.hash);
    }
  }, [open]);

  if (panel.type !== "cart") return null;

  const next = () => {
    if (!profile) setStep("auth");
    else if (checkout.mode === "livraison") setStep("address");
    else setStep("pay");
  };

  const back: Partial<Record<Step, Step>> = { auth: "cart", address: "cart", pay: checkout.mode === "livraison" ? "address" : "cart" };
  const onClose = () => {
    close();
    if (step === "done" || step === "blocked") setStep("cart");
  };

  return (
    <Sheet
      label={oc.cart}
      closeLabel={oc.close}
      onClose={onClose}
      footer={
        step === "cart" && lines.length > 0 ? (
          <div className="space-y-4">
            <Totals />
            <PrimaryButton disabled={menuState !== "ready"} onClick={next}>
              {oc.checkout}
            </PrimaryButton>
          </div>
        ) : undefined
      }
    >
      {test ? (
        <p className="mb-4 rounded-lg border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-[12px] text-amber-100">{oc.testMode}</p>
      ) : null}

      {back[step] ? (
        <button
          type="button"
          onClick={() => setStep(back[step]!)}
          className="focus-ring mb-5 text-[12px] tracking-[0.14em] text-white/55 uppercase hover:text-white"
        >
          ← {oc.back}
        </button>
      ) : null}

      {profile && (step === "cart" || step === "pay" || step === "address") ? (
        <p className="mb-4 flex items-center justify-between text-[12px] text-white/50">
          <span>{oc.hello(profile.name || `+${profile.phone}`)}</span>
          <button type="button" onClick={logout} className="focus-ring underline-offset-4 hover:text-white hover:underline">
            {oc.logout}
          </button>
        </p>
      ) : null}

      {step === "cart" ? <CartLines /> : null}
      {step === "auth" ? <AuthForm onDone={() => setStep(checkout.mode === "livraison" ? "address" : "pay")} /> : null}
      {step === "address" ? <AddressStep onNext={() => setStep("pay")} /> : null}
      {step === "pay" ? (
        <PayStep
          onPlaced={(r) => {
            if ("id" in r) {
              setPlacedId(r.id);
              setStep("done");
            } else {
              setBlocked(r.blocked);
              setStep("blocked");
            }
          }}
        />
      ) : null}
      {step === "done" ? <Done id={placedId} onNew={onClose} /> : null}
      {step === "blocked" ? (
        <div className="py-6">
          <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-white">Test OK</h2>
          <p className="mt-4 text-[14px] leading-relaxed text-white/70">{blocked}</p>
          <p className="mt-2 text-[13px] text-white/45">Le contenu exact de la commande est affiché dans le terminal (npm run dev).</p>
          <div className="mt-8">
            <PrimaryButton onClick={() => setStep("pay")}>{oc.back}</PrimaryButton>
          </div>
        </div>
      ) : null}
    </Sheet>
  );
}
