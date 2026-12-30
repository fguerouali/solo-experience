import { useEffect, useState } from "react";
import { duration, officeFetch, type Stats } from "./api";

const TABS: Record<string, string> = {
  pizze: "Pizze",
  panuozzo: "Panuozzo",
  antipasti: "Antipasti",
  dolci: "Dolci",
  bevande: "Bevande",
  epicerie: "Épicerie",
  contact: "Contact",
};

const DEVICES: Record<string, string> = { mobile: "Téléphone", tablet: "Tablette", desktop: "Ordinateur" };

export function StatsDesk() {
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let stop = false;
    setStats(null);
    setError("");
    const load = () => {
      officeFetch<Stats>(`/api/admin/stats?days=${days}`)
        .then((next) => {
          if (!stop) setStats(next);
        })
        .catch((caught) => {
          if (!stop) setError(caught instanceof Error ? caught.message : "Erreur");
        });
    };
    load();
    const timer = window.setInterval(load, 10000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [days]);

  if (error) return <p className="text-red-300">{error}</p>;
  if (!stats) return <p className="text-white/50">Calcul des visites…</p>;
  const maxTab = Math.max(1, ...stats.tabs.map((tab) => tab.seconds));
  const maxDay = Math.max(1, ...stats.byDay.map((day) => day.visits));
  const hourGroups = [
    { id: "semaine", label: "Semaine", note: "Lundi à jeudi", rows: stats.byHourSplit?.semaine || [] },
    { id: "vendredi", label: "Vendredi", note: "", rows: stats.byHourSplit?.vendredi || [] },
    { id: "samedi", label: "Samedi", note: "", rows: stats.byHourSplit?.samedi || [] },
    { id: "dimanche", label: "Dimanche", note: "", rows: stats.byHourSplit?.dimanche || [] },
  ];
  const maxHour = Math.max(1, ...hourGroups.flatMap((group) => group.rows.map((hour) => hour.visits)));

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl leading-none font-semibold">Statistiques</h1>
          <p className="mt-3 text-[14px] text-white/55">Visites de solo-pizzeria.onrender.com, à l’heure de Casablanca. Rien n’est envoyé à un tiers.</p>
        </div>
        <div className="flex gap-2">
          {[7, 30, 90].map((value) => (
            <button key={value} type="button" onClick={() => setDays(value)} className={`focus-ring rounded-full px-3 py-1.5 text-[12px] tracking-[0.12em] uppercase ${days === value ? "bg-ink text-solo" : "border border-white/15 text-white/60"}`}>
              {value} j
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Visites" value={String(stats.visits)} />
        <Metric label="Visiteurs" value={String(stats.visitors)} />
        <Metric label="Temps moyen" value={duration(stats.avgSeconds)} />
        <Metric label="Temps total" value={duration(stats.totalSeconds)} />
      </div>

      <h2 className="font-display mt-10 text-2xl">Temps par onglet</h2>
      <ul className="mt-4 space-y-3">
        {stats.tabs.map((tab) => (
          <li key={tab.id} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-3">
            <span className="text-[14px]">{TABS[tab.id] || tab.id}</span>
            <span className="h-2 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full bg-ink" style={{ width: `${Math.max(2, (tab.seconds / maxTab) * 100)}%` }} />
            </span>
            <span className="text-[13px] text-white/55 tabular-nums">{duration(tab.seconds)}</span>
          </li>
        ))}
      </ul>

      <h2 className="font-display mt-10 text-2xl">Plats les plus regardés</h2>
      {stats.products.length === 0 ? <p className="mt-3 text-white/45">Pas encore de plat consulté sur cette période.</p> : (
        <ol className="mt-4 divide-y divide-white/10 border-y border-white/10">
          {stats.products.map((product) => (
            <li key={product.id} className="flex items-baseline justify-between gap-4 py-3">
              <span>{product.name}</span>
              <span className="text-[13px] text-white/50">{product.views} vues · {duration(product.seconds)}</span>
            </li>
          ))}
        </ol>
      )}

      <h2 className="font-display mt-10 text-2xl">Visites par jour</h2>
      {stats.byDay.length === 0 ? <p className="mt-3 text-white/45">Aucune visite sur cette période.</p> : (
        <ul className="mt-4 flex items-end gap-1 overflow-x-auto pb-2">
          {stats.byDay.map((day) => (
            <li key={day.day} className="flex w-8 shrink-0 flex-col items-center gap-2">
              <span className="w-full rounded-full bg-ink" style={{ height: `${Math.max(4, (day.visits / maxDay) * 96)}px` }} title={`${day.day} : ${day.visits}`} />
              <span className="text-[10px] text-white/35">{day.day.slice(8)}</span>
            </li>
          ))}
        </ul>
      )}

      <h2 className="font-display mt-10 text-2xl">Heure d’arrivée</h2>
      <div className="mt-4 space-y-8">
        {hourGroups.map((group) => {
          const total = group.rows.reduce((sum, row) => sum + row.visits, 0);
          return (
            <div key={group.id}>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[15px]">{group.label}{group.note ? <span className="ml-2 text-[12px] text-white/40">{group.note}</span> : null}</h3>
                <span className="text-[13px] text-white/45 tabular-nums">{total} visite{total > 1 ? "s" : ""}</span>
              </div>
              <ul className="mt-3 grid grid-cols-12 gap-1">
                {Array.from({ length: 24 }, (_, hour) => {
                  const visits = group.rows.find((item) => item.hour === hour)?.visits || 0;
                  return (
                    <li key={hour} className="text-center" title={`${group.label} ${hour} h : ${visits}`}>
                      <span className="mx-auto block w-full rounded-full bg-ink" style={{ height: `${Math.max(visits ? 6 : 2, (visits / maxHour) * 48)}px`, opacity: visits ? 1 : 0.2 }} />
                      <span className="mt-1 block text-[10px] text-white/35">{hour}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-3">
        <Split title="Appareil" rows={stats.devices.map((row) => [DEVICES[row.device] || row.device, row.visits])} />
        <Split title="Langue" rows={stats.languages.map((row) => [row.lang.toUpperCase(), row.visits])} />
        <Split title="Origine" rows={stats.referrers.map((row) => [row.referrer, row.visits])} empty="Arrivées directes seulement." />
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 px-4 py-5">
      <p className="text-[11px] tracking-[0.16em] text-white/40 uppercase">{label}</p>
      <p className="font-display mt-2 text-4xl leading-none">{value}</p>
    </div>
  );
}

function Split({ title, rows, empty }: { title: string; rows: [string, number][]; empty?: string }) {
  return (
    <div>
      <h2 className="font-display text-2xl">{title}</h2>
      {rows.length === 0 ? <p className="mt-3 text-[14px] text-white/45">{empty || "—"}</p> : (
        <ul className="mt-3 space-y-2 text-[14px]">
          {rows.map(([label, visits]) => (
            <li key={label} className="flex justify-between gap-3">
              <span className="truncate">{label}</span>
              <span className="text-white/50 tabular-nums">{visits}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
