import { useEffect, useState, type FormEvent } from "react";
import { MenuDesk } from "./MenuDesk";
import { StatsDesk } from "./StatsDesk";
import { officeFetch, type AuditEntry } from "./api";

type Session = { setup: boolean; authenticated: boolean };
type Pane = "carte" | "stats" | "journal";

export function Office() {
  const [session, setSession] = useState<Session | null>(null);
  const [offline, setOffline] = useState(false);
  const [pane, setPane] = useState<Pane>("carte");

  useEffect(() => {
    document.title = "Bureau — Solo Pizzeria Napoletana";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);

  useEffect(() => {
    officeFetch<Session>("/api/admin/session")
      .then(setSession)
      .catch((error: { offline?: boolean }) => {
        if (error.offline) setOffline(true);
        else setSession({ setup: false, authenticated: false });
      });
  }, []);

  return (
    <div className="h-dvh overflow-y-auto bg-solo text-ink">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 bg-solo/90 px-5 py-4 backdrop-blur-md md:px-10">
        <a href="#pizze" className="focus-ring font-display text-2xl leading-none font-semibold tracking-[-0.04em]">
          solo
        </a>
        <p className="text-[11px] tracking-[0.22em] text-white/45 uppercase">Bureau</p>
        {session?.authenticated ? (
          <button type="button" className="focus-ring text-[12px] tracking-[0.14em] text-white/55 uppercase" onClick={logout}>
            Fermer
          </button>
        ) : (
          <span className="w-14" />
        )}
      </header>

      {offline ? <Offline /> : null}
      {!offline && !session ? <p className="px-6 py-16 text-white/50">Ouverture du bureau…</p> : null}
      {!offline && session && !session.authenticated ? (
        <Gate setup={session.setup} onReady={() => setSession({ setup: false, authenticated: true })} />
      ) : null}
      {!offline && session?.authenticated ? (
        <main className="mx-auto max-w-6xl px-5 py-8 md:px-10">
          <nav className="flex gap-2">
            {(
              [
                ["carte", "Carte"],
                ["stats", "Statistiques"],
                ["journal", "Journal"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPane(id)}
                className={`focus-ring rounded-full px-4 py-2 text-[12px] tracking-[0.14em] uppercase ${
                  pane === id ? "bg-ink text-solo" : "border border-white/15 text-white/70"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
          <div className="mt-8">{pane === "carte" ? <MenuDesk /> : pane === "stats" ? <StatsDesk /> : <Journal />}</div>
        </main>
      ) : null}
    </div>
  );

  function logout() {
    officeFetch("/api/admin/logout", { method: "POST" }).finally(() => setSession({ setup: false, authenticated: false }));
  }
}

function Offline() {
  return (
    <section className="mx-auto max-w-lg px-6 py-20">
      <p className="text-[11px] tracking-[0.22em] text-white/40 uppercase">Serveur</p>
      <h1 className="font-display mt-3 text-4xl leading-none font-semibold">Le bureau n’est pas en ligne</h1>
      <p className="mt-4 text-[15px] leading-relaxed text-white/65">
        La carte publique s’affiche, mais l’hébergement actuel ne lance pas le serveur. Dans Render, le service de cette
        adresse doit être un site Web Node, avec la commande <span className="text-white/85">npm run serve</span>, Node 22,
        et un disque monté sur <span className="text-white/85">/data</span>. Le mot de passe se crée ici, à la première ouverture.
      </p>
    </section>
  );
}

function Gate({ setup, onReady }: { setup: boolean; onReady: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      await officeFetch(setup ? "/api/admin/setup" : "/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      onReady();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erreur");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-sm flex-col px-6 py-20">
      <p className="text-[11px] tracking-[0.22em] text-white/40 uppercase">{setup ? "Première ouverture" : "Accès"}</p>
      <h1 className="font-display mt-3 text-5xl leading-none font-semibold">{setup ? "Choisis un mot de passe" : "Bureau"}</h1>
      <p className="mt-4 text-[14px] leading-relaxed text-white/55">
        {setup
          ? "Il protège la carte et les statistiques. Huit caractères minimum. Il reste sur le serveur."
          : "Réservé à la maison. Les clients ne voient pas cette page."}
      </p>
      <label className="mt-8 text-[11px] tracking-[0.16em] text-white/45 uppercase" htmlFor="office-password">
        Mot de passe
      </label>
      <input
        id="office-password"
        type="password"
        autoComplete={setup ? "new-password" : "current-password"}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="focus-ring mt-2 rounded-2xl border border-white/15 bg-transparent px-4 py-3 text-[16px]"
      />
      {error ? <p className="mt-3 text-[13px] text-red-300">{error}</p> : null}
      <button
        type="submit"
        disabled={pending || password.length < 8}
        className="focus-ring mt-6 rounded-full bg-ink px-5 py-3 text-[12px] tracking-[0.16em] text-solo uppercase disabled:opacity-40"
      >
        {setup ? "Créer l’accès" : "Entrer"}
      </button>
    </form>
  );
}

function Journal() {
  const [entries, setEntries] = useState<AuditEntry[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    officeFetch<{ entries: AuditEntry[] }>("/api/admin/audit")
      .then((data) => setEntries(data.entries))
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Erreur"));
  }, []);

  if (error) return <p className="text-red-300">{error}</p>;
  if (!entries) return <p className="text-white/50">Chargement du journal…</p>;

  return (
    <section>
      <h1 className="font-display text-4xl leading-none font-semibold">Journal</h1>
      <p className="mt-3 max-w-xl text-[14px] text-white/55">Chaque changement de carte, et chaque ouverture du bureau.</p>
      <ol className="mt-8 divide-y divide-white/10 border-y border-white/10">
        {entries.map((entry) => (
          <li key={entry.id} className="flex flex-col gap-1 py-4 md:flex-row md:items-baseline md:justify-between">
            <p>{entry.summary}</p>
            <time className="text-[12px] tracking-[0.08em] text-white/40 uppercase">
              {new Date(entry.at).toLocaleString("fr-FR", { timeZone: "Africa/Casablanca", dateStyle: "medium", timeStyle: "short" })}
            </time>
          </li>
        ))}
      </ol>
    </section>
  );
}
