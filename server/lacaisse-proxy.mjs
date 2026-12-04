// Passerelle entre le site et l'API La Caisse / La Livraison.
//
// Le navigateur appelle  /lacaisse/<endpoint>  (même domaine que le site).
// Ce module :
//   - en mode "mock" (par défaut) : répond avec des données de test, rien ne sort de la machine ;
//   - en mode "live" : relaie vers https://foodapiv2.lalivraison.ma/ en ajoutant la clé x-jwt-token
//     côté serveur (elle n'est jamais envoyée au navigateur) ;
//   - dans TOUS les modes : bloque payOrder et cancelOrder tant que LACAISSE_ALLOW_ORDERS n'est pas "1".
//     C'est le verrou qui garantit qu'aucune commande n'arrive sur la caisse pendant les tests.
//
// Utilisable comme middleware Connect/Express : (req, res, next) => void

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const UPSTREAM = "https://foodapiv2.lalivraison.ma/";
const ORDER_ENDPOINTS = new Set(["payOrder", "cancelOrder"]);
const ALLOWED_ENDPOINTS = new Set([
  "getConfig",
  "read_website_param",
  "read_website_commande2",
  "getCaisseAppli",
  "isDelivrable",
  "checkCodePromo",
  "checkFidelite",
  "getInfoAccount2",
  "sendWhatsAppOTP2",
  "auth/reset-password/request",
  "auth/reset-password",
  "SuiviCommande",
  "payOrder",
  "cancelOrder",
]);

const here = dirname(fileURLToPath(import.meta.url));

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  if (req.method !== "POST") return undefined;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/* ------------------------------------------------------------------ */
/* Mode test : simulation de l'API, aucune requête ne sort             */
/* ------------------------------------------------------------------ */

function createMock(log) {
  const fixture = JSON.parse(readFileSync(join(here, "fixture-menu.json"), "utf8")).menu;
  const accounts = new Map(); // telephone -> { full_name, email, password }
  const pending = new Map(); // otp token -> account
  const orders = new Map();
  // Compte de démo prêt à l'emploi
  accounts.set("212600000000", { full_name: "Client Test", email: "test@example.com", password: "solo1234" });

  const fakeJwt = (phone) => {
    const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
    return `${b64({ alg: "none", typ: "JWT" })}.${b64({ sub: phone, mock: true })}.mock`;
  };
  const phoneFromAuth = (auth) => {
    const token = String(auth || "").replace(/^Bearer\s+/i, "");
    try {
      return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).sub;
    } catch {
      return null;
    }
  };

  return async function mock(endpoint, query, body, headers) {
    switch (endpoint) {
      case "getConfig":
        return [200, { id_caisse: query.get("id_caisse"), mock: true }];
      case "read_website_param": {
        const { categories, proposition, ...params } = fixture;
        void categories;
        void proposition;
        return [200, params];
      }
      case "read_website_commande2":
        return [200, fixture];
      case "isDelivrable": {
        const lat = Number(query.get("latitude"));
        const lng = Number(query.get("longitude"));
        // Zone de test : ~6 km autour du restaurant
        const d = Math.hypot(lat - 33.588021, (lng + 7.628917) * Math.cos((33.588 * Math.PI) / 180)) * 111;
        if (!Number.isFinite(d) || d > 6) return [200, { livraison: false }];
        return [
          200,
          {
            livraison: true,
            id_caisse: query.get("id_caisse"),
            frais_livraison: 15,
            min_commande: 80,
            etat_gratuite: 1,
            min_commande_livraison_gratuite: 300,
          },
        ];
      }
      case "checkCodePromo":
        if ((query.get("code_promo") || "").toUpperCase() === "SOLO10")
          return [200, { result: true, code: "SOLO10", type: "pourcentage", reduction: 10, message: "-10 %" }];
        return [200, { result: false, message: "Code promo invalide" }];
      case "checkFidelite":
        return [200, { result: false }];
      case "getInfoAccount2": {
        if (body?.otp) {
          const acc = pending.get(body.token);
          if (!acc || body.otp !== "1234") return [200, { result: false, message: "Code incorrect (en test : 1234)" }];
          accounts.set(acc.telephone, acc);
          pending.delete(body.token);
          return [200, { result: true }];
        }
        if (body?.identifier) {
          const id = String(body.identifier);
          const entry = [...accounts.entries()].find(([tel, a]) => tel === id || a.email === id);
          if (!entry) return [200, { result: false, message: "Compte introuvable" }];
          if (entry[1].password !== body.password) return [200, { result: false, message: "Mot de passe incorrect" }];
          return [200, { result: true, access_token: fakeJwt(entry[0]), expires_in: 2592000, full_name: entry[1].full_name }];
        }
        const phone = phoneFromAuth(headers.authorization);
        const acc = phone && accounts.get(phone);
        if (!acc) return [401, { result: false, message: "Session expirée" }];
        return [200, { result: true, full_name: acc.full_name, email: acc.email, adresses: [], orders: [] }];
      }
      case "sendWhatsAppOTP2": {
        const telephone = query.get("telephone");
        if (accounts.has(telephone)) return [200, { status: false, message: "Ce numéro a déjà un compte" }];
        const token = `otp-${Date.now()}`;
        pending.set(token, {
          telephone,
          full_name: query.get("full_name"),
          email: query.get("email"),
          password: query.get("password"),
        });
        log(`[mock] code WhatsApp simulé pour ${telephone} : 1234`);
        return [200, { status: true, token }];
      }
      case "payOrder": {
        const id = String(Math.floor(100000 + Math.random() * 900000));
        orders.set(id, { payload: body, at: Date.now() });
        log(`[mock] commande simulée #${id} — ${body?.items?.length ?? 0} article(s), total ${body?.prix_total} — NON envoyée à la caisse`);
        log(JSON.stringify(body, null, 2));
        // Paiement carte : La Caisse renvoie une page de paiement. En test, on simule le retour sur le site.
        if (body?.moyen_paiement === "1") return [200, { url_paiement: `/?commande=${id}&paiement=test` }];
        return [200, { Id_commande: id, url_unique: body?.url_unique }];
      }
      case "SuiviCommande": {
        const o = orders.get(query.get("uuid"));
        if (!o) return [200, { result: false, message: "Commande introuvable" }];
        const s = Math.floor((Date.now() - o.at) / 20000);
        const steps = ["Reçue", "En préparation", "En livraison", "Livrée"];
        return [200, { result: true, etat: Math.min(s, 3), libelle: steps[Math.min(s, 3)] }];
      }
      case "cancelOrder":
        orders.delete(query.get("uuid"));
        return [200, { result: true }];
      default:
        return [200, { result: false, message: "Non simulé en mode test" }];
    }
  };
}

/* ------------------------------------------------------------------ */
/* Géocodage (recherche d'adresse) via OpenStreetMap Nominatim         */
/* ------------------------------------------------------------------ */

const MOCK_PLACES = [
  { label: "9 Rue Abou Faid El Mesri, Gauthier, Casablanca", lat: 33.588021, lng: -7.628917 },
  { label: "Boulevard d'Anfa, Racine, Casablanca", lat: 33.5899, lng: -7.6413 },
  { label: "Maarif, Casablanca", lat: 33.5822, lng: -7.6332 },
  { label: "Ain Diab, Casablanca (hors zone en test)", lat: 33.5911, lng: -7.7039 },
];

async function geocode(mode, query, res) {
  const q = (query.get("q") || "").trim();
  const reverse = query.get("lat") && query.get("lng");
  if (mode === "mock") {
    if (reverse) return send(res, 200, [{ label: "Position actuelle (test), Casablanca" }]);
    const n = q.toLowerCase();
    return send(res, 200, MOCK_PLACES.filter((p) => !n || p.label.toLowerCase().includes(n.split(" ")[0])).slice(0, 6));
  }
  const url = reverse
    ? `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(query.get("lat"))}&lon=${encodeURIComponent(query.get("lng"))}&accept-language=fr`
    : `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=ma&limit=6&accept-language=fr&q=${encodeURIComponent(q)}`;
  const r = await fetch(url, { headers: { "User-Agent": "solo-experience/1.0 (commande en ligne)" } });
  const data = await r.json();
  const list = Array.isArray(data) ? data : [data];
  send(
    res,
    200,
    list.filter((p) => p && p.lat).map((p) => ({ label: p.display_name, lat: Number(p.lat), lng: Number(p.lon) })),
  );
}

/* ------------------------------------------------------------------ */
/* Middleware                                                          */
/* ------------------------------------------------------------------ */

export function createLaCaisseMiddleware(options = {}) {
  const mode = options.mode === "live" ? "live" : "mock";
  const jwt = options.jwt || "";
  const allowOrders = options.allowOrders === true;
  const log = options.log || ((m) => console.log(m));
  const mock = createMock(log);

  log(
    `[lacaisse] mode ${mode.toUpperCase()} — envoi de commandes à la caisse : ${
      allowOrders && mode === "live" ? "AUTORISÉ" : "BLOQUÉ"
    }`,
  );
  if (mode === "live" && !jwt) log("[lacaisse] ⚠️ LACAISSE_JWT manquant : les appels live seront refusés par La Caisse.");

  return async function laCaisse(req, res, next) {
    const url = new URL(req.url || "/", "http://local");
    if (url.pathname.startsWith("/geo")) {
      try {
        return await geocode(mode, url.searchParams, res);
      } catch (e) {
        return send(res, 502, { message: `Géocodage indisponible : ${e.message}` });
      }
    }
    if (!url.pathname.startsWith("/lacaisse/")) return next();

    const endpoint = decodeURIComponent(url.pathname.slice("/lacaisse/".length));
    if (!ALLOWED_ENDPOINTS.has(endpoint)) return send(res, 404, { message: "Endpoint inconnu" });

    const body = await readBody(req);

    // Verrou : aucune commande réelle tant que ce n'est pas explicitement autorisé
    if (mode === "live" && ORDER_ENDPOINTS.has(endpoint) && !allowOrders) {
      log(`[lacaisse] ${endpoint} BLOQUÉ (LACAISSE_ALLOW_ORDERS≠1). Payload qui aurait été envoyé :`);
      if (body) log(JSON.stringify(body, null, 2));
      return send(res, 423, {
        message: "Envoi à la caisse désactivé en local (LACAISSE_ALLOW_ORDERS≠1). Rien n'a été envoyé.",
        blocked: true,
      });
    }

    if (mode === "mock") {
      const [status, data] = await mock(endpoint, url.searchParams, body, req.headers);
      return send(res, status, data);
    }

    // Mode live : relais vers La Caisse avec la clé ajoutée côté serveur
    const target = new URL(endpoint, UPSTREAM);
    url.searchParams.forEach((v, k) => target.searchParams.set(k, v));
    const headers = { "x-jwt-token": jwt };
    if (req.headers.authorization) headers.Authorization = req.headers.authorization;
    if (body) headers["Content-Type"] = "application/json";
    try {
      const r = await fetch(target, {
        method: body ? "POST" : "GET",
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(20000),
      });
      const buf = Buffer.from(await r.arrayBuffer());
      if (ORDER_ENDPOINTS.has(endpoint) || !r.ok) {
        // Journal de diagnostic : ce qui a été envoyé à La Caisse et ce qu'elle a répondu
        log(`[lacaisse] ${endpoint} → HTTP ${r.status}`);
        if (body) log(`[lacaisse] envoyé : ${JSON.stringify(body, null, 2)}`);
        log(`[lacaisse] réponse : ${buf.toString("utf8").slice(0, 2000)}`);
      }
      res.statusCode = r.status;
      res.setHeader("Content-Type", r.headers.get("content-type") || "application/json");
      res.setHeader("Cache-Control", "no-store");
      res.end(buf);
    } catch (e) {
      send(res, 502, { message: `La Caisse injoignable : ${e.message}` });
    }
  };
}
