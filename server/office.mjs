import { createReadStream } from "node:fs";
import { writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import {
  checkPassword,
  createSession,
  destroySession,
  hasPassword,
  isCategory,
  menuPayload,
  openDatabase,
  readSession,
  record,
  setPassword,
  slugify,
  tabs,
  uploadsDir,
} from "./db.mjs";

const COOKIE = "solo_office";
const LANGS = ["en", "es", "it", "ar"];
const DEVICES = new Set(["mobile", "desktop", "tablet"]);
const hits = new Map();

let database;

function db() {
  if (!database) database = openDatabase();
  return database;
}

export function officeMiddleware() {
  return (req, res, next) => {
    handle(req, res)
      .then((done) => {
        if (!done) next();
      })
      .catch((error) => {
        if (res.headersSent) return;
        const status = error.status || 500;
        if (status >= 500) console.error(error);
        send(res, status, { error: status === 500 ? "Erreur interne" : error.message || "Erreur" });
      });
  };
}

export async function handle(req, res) {
  const url = new URL(req.url || "/", "http://local");
  const path = url.pathname;
  if (path.startsWith("/uploads/")) return serveUpload(res, path);
  if (!path.startsWith("/api/")) return false;

  if (path === "/api/menu" && req.method === "GET") {
    send(res, 200, menuPayload(db(), { includeHidden: false }));
    return true;
  }
  if (path === "/api/collect" && (req.method === "POST" || req.method === "OPTIONS")) {
    const origin = collectOrigin(req);
    if (!origin) return reject(res, 403, "Origine refusée");
    corsCollect(res, origin);
    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.end();
      return true;
    }
    if (!allow(req)) return reject(res, 429, "Trop de mesures");
    const body = await json(req, 4000);
    collect(db(), body, origin);
    send(res, 204);
    return true;
  }

  if (path === "/api/admin/session" && req.method === "GET") {
    send(res, 200, sessionState(req));
    return true;
  }
  if (path === "/api/admin/setup" && req.method === "POST") {
    if (!sameSite(req)) return reject(res, 403, "Origine refusée");
    if (hasPassword(db())) return reject(res, 409, "Le mot de passe existe déjà");
    const body = await json(req, 4000);
    const password = String(body.password || "");
    if (password.length < 8) return reject(res, 400, "8 caractères minimum");
    setPassword(db(), password);
    record(db(), "auth", "Mot de passe du bureau créé", "auth", "setup");
    send(res, 200, { ok: true }, { "set-cookie": cookie(createSession(db()), req) });
    return true;
  }
  if (path === "/api/admin/login" && req.method === "POST") {
    if (!sameSite(req)) return reject(res, 403, "Origine refusée");
    const body = await json(req, 4000);
    if (!checkPassword(db(), body.password)) return reject(res, 401, "Mot de passe incorrect");
    record(db(), "auth", "Ouverture du bureau", "auth", "login");
    send(res, 200, { ok: true }, { "set-cookie": cookie(createSession(db()), req) });
    return true;
  }
  if (path === "/api/admin/logout" && req.method === "POST") {
    if (!sameSite(req)) return reject(res, 403, "Origine refusée");
    destroySession(db(), tokenOf(req));
    send(res, 200, { ok: true }, { "set-cookie": `${COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0` });
    return true;
  }

  if (!authed(req)) return reject(res, 401, "Connexion requise");
  if (req.method !== "GET" && !sameSite(req)) return reject(res, 403, "Origine refusée");

  if (path === "/api/admin/menu" && req.method === "GET") {
    send(res, 200, menuPayload(db(), { includeHidden: true }));
    return true;
  }
  if (path === "/api/admin/stats" && req.method === "GET") {
    const days = clamp(Number(url.searchParams.get("days")) || 30, 1, 365);
    send(res, 200, stats(db(), days));
    return true;
  }
  if (path === "/api/admin/audit" && req.method === "GET") {
    const rows = db()
      .prepare("SELECT id, at, action, summary, entity, entity_id FROM audit ORDER BY id DESC LIMIT 200")
      .all();
    send(res, 200, { entries: rows });
    return true;
  }

  const category = path.match(/^\/api\/admin\/categories\/([a-z0-9-]+)$/);
  if (category && req.method === "PATCH") {
    const id = category[1];
    if (!isCategory(id)) return reject(res, 404, "Catégorie inconnue");
    const body = await json(req, 8000);
    const current = db().prepare("SELECT * FROM categories WHERE id = ?").get(id);
    const label = clean(body.label, 40) || current.label;
    const note = body.note == null ? current.note : clean(body.note, 400);
    db().prepare("UPDATE categories SET label = ?, note = ? WHERE id = ?").run(label, note || null, id);
    record(db(), "category", `${label} : libellé ou note mis à jour`, "category", id);
    send(res, 200, menuPayload(db(), { includeHidden: true }));
    return true;
  }

  if (path === "/api/admin/products" && req.method === "POST") {
    const body = await json(req, 20000);
    const categoryId = String(body.categoryId || "");
    if (!isCategory(categoryId)) return reject(res, 400, "Catégorie inconnue");
    const name = clean(body.name, 80);
    if (!name) return reject(res, 400, "Le nom est requis");
    const id = slugify(db(), name);
    const sort = db().prepare("SELECT COALESCE(MAX(sort), -1) + 1 AS n FROM products WHERE category_id = ?").get(categoryId).n;
    db()
      .prepare(
        `INSERT INTO products
          (id, category_id, name, description, price, price_label, image, alt, credit, spicy, best_seller, sold_out, frame, visible, sort)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
      )
      .run(
        id,
        categoryId,
        name,
        clean(body.description, 500),
        money(body.price),
        clean(body.priceLabel, 40) || null,
        clean(body.image, 200) || "/logo_blanc.png",
        clean(body.alt, 120) || name,
        clean(body.credit, 80) || null,
        body.spicy ? 1 : 0,
        body.bestSeller ? 1 : 0,
        body.soldOut ? 1 : 0,
        body.visible === false ? 0 : 1,
        sort,
      );
    saveI18n(db(), id, body.i18n);
    record(db(), "create", `${name} ajouté à ${categoryId}`, "product", id);
    send(res, 201, menuPayload(db(), { includeHidden: true }));
    return true;
  }

  const product = path.match(/^\/api\/admin\/products\/([a-z0-9-]+)$/);
  if (product && req.method === "PATCH") {
    const id = product[1];
    const current = db().prepare("SELECT * FROM products WHERE id = ?").get(id);
    if (!current) return reject(res, 404, "Plat introuvable");
    const body = await json(req, 20000);
    const categoryId = isCategory(body.categoryId) ? body.categoryId : current.category_id;
    const name = clean(body.name, 80) || current.name;
    const price = body.price == null ? current.price : money(body.price);
    db()
      .prepare(
        `UPDATE products SET category_id = ?, name = ?, description = ?, price = ?, price_label = ?, alt = ?, credit = ?,
         spicy = ?, best_seller = ?, sold_out = ?, visible = ? WHERE id = ?`,
      )
      .run(
        categoryId,
        name,
        body.description == null ? current.description : clean(body.description, 500),
        price,
        body.priceLabel == null ? current.price_label : clean(body.priceLabel, 40) || null,
        body.alt == null ? current.alt : clean(body.alt, 120) || name,
        body.credit == null ? current.credit : clean(body.credit, 80) || null,
        body.spicy == null ? current.spicy : body.spicy ? 1 : 0,
        body.bestSeller == null ? current.best_seller : body.bestSeller ? 1 : 0,
        body.soldOut == null ? current.sold_out : body.soldOut ? 1 : 0,
        body.visible == null ? current.visible : body.visible ? 1 : 0,
        id,
      );
    if (body.i18n) saveI18n(db(), id, body.i18n);
    const changes = [];
    if (price !== current.price) changes.push(`prix ${current.price} → ${price} MAD`);
    if (name !== current.name) changes.push(`nom « ${name} »`);
    if ((body.visible == null ? current.visible : body.visible ? 1 : 0) !== current.visible) {
      changes.push(body.visible ? "remis sur la carte" : "retiré de la carte");
    }
    if ((body.soldOut == null ? current.sold_out : body.soldOut ? 1 : 0) !== current.sold_out) {
      changes.push(body.soldOut ? "passé en rupture" : "de nouveau disponible");
    }
    record(db(), "update", `${current.name}${changes.length ? " : " + changes.join(", ") : " mis à jour"}`, "product", id);
    send(res, 200, menuPayload(db(), { includeHidden: true }));
    return true;
  }
  if (product && req.method === "DELETE") {
    const id = product[1];
    const current = db().prepare("SELECT name, category_id FROM products WHERE id = ?").get(id);
    if (!current) return reject(res, 404, "Plat introuvable");
    const left = db().prepare("SELECT COUNT(*) AS n FROM products WHERE category_id = ? AND id != ?").get(current.category_id, id).n;
    if (left < 1) return reject(res, 400, "Garde au moins un plat dans cet onglet");
    db().prepare("DELETE FROM product_i18n WHERE product_id = ?").run(id);
    db().prepare("DELETE FROM products WHERE id = ?").run(id);
    record(db(), "delete", `${current.name} supprimé`, "product", id);
    send(res, 200, menuPayload(db(), { includeHidden: true }));
    return true;
  }

  const image = path.match(/^\/api\/admin\/products\/([a-z0-9-]+)\/image$/);
  if (image && req.method === "POST") {
    const id = image[1];
    const current = db().prepare("SELECT name FROM products WHERE id = ?").get(id);
    if (!current) return reject(res, 404, "Plat introuvable");
    const body = await json(req, 4_500_000);
    const saved = saveImage(body);
    db().prepare("UPDATE products SET image = ? WHERE id = ?").run(saved, id);
    record(db(), "image", `Photo de ${current.name} remplacée`, "product", id);
    send(res, 200, { image: saved });
    return true;
  }

  if (path === "/api/admin/reorder" && req.method === "POST") {
    const body = await json(req, 8000);
    if (!isCategory(body.categoryId) || !Array.isArray(body.ids)) return reject(res, 400, "Ordre invalide");
    const update = db().prepare("UPDATE products SET sort = ? WHERE id = ? AND category_id = ?");
    body.ids.forEach((id, index) => {
      if (typeof id === "string") update.run(index, id, body.categoryId);
    });
    record(db(), "reorder", `Ordre des plats de ${body.categoryId} modifié`, "category", body.categoryId);
    send(res, 200, menuPayload(db(), { includeHidden: true }));
    return true;
  }

  return reject(res, 404, "Introuvable");
}

function hoursFor(rows, match) {
  const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, visits: 0 }));
  for (const row of rows) {
    if (!match(row.dow)) continue;
    hours[row.hour].visits += row.visits;
  }
  return hours;
}

function collect(database, body, origin) {
  const visit = str(body.visit, 80);
  const visitor = str(body.visitor, 80);
  const tab = str(body.tab, 20);
  if (!/^[a-zA-Z0-9-]{8,80}$/.test(visit) || !/^[a-zA-Z0-9-]{8,80}$/.test(visitor)) return;
  if (!tabs().includes(tab)) return;
  const site = siteOf(origin);
  const product = str(body.product, 80).replace(/[^a-z0-9-]/g, "");
  const seconds = clamp(Number(body.seconds) || 0, 0, 120);
  const seq = clamp(Number(body.seq) || 0, 0, 1_000_000);
  const lang = str(body.lang, 5) || "fr";
  const device = DEVICES.has(body.device) ? body.device : "desktop";
  const referrer = str(body.referrer, 120).replace(/[^a-z0-9.-]/gi, "").slice(0, 120);
  const now = Date.now();
  const existing = database.prepare("SELECT last_seq FROM visits WHERE id = ?").get(visit);
  if (!existing) {
    database
      .prepare("INSERT INTO visits (id, visitor, started, last_seen, lang, device, referrer, site, last_seq) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)")
      .run(visit, visitor, now, now, lang, device, referrer, site);
  }
  const row = database.prepare("SELECT last_seq FROM visits WHERE id = ?").get(visit);
  if (seq <= row.last_seq) return;
  database.prepare("UPDATE visits SET last_seen = ?, last_seq = ? WHERE id = ?").run(now, seq, visit);
  const view = body.view ? 1 : 0;
  database
    .prepare(
      `INSERT INTO presence (visit_id, tab, product, seconds, views) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(visit_id, tab, product) DO UPDATE SET seconds = seconds + excluded.seconds, views = views + excluded.views`,
    )
    .run(visit, tab, product, seconds, view);
}

function stats(database, days) {
  const since = Date.now() - days * 24 * 3600 * 1000;
  const shift = "+1 hour";
  // Les chiffres suivent la carte publique. Les ouvertures du bureau lui-même ne comptent pas.
  const site = process.env.STATS_SITE || "solo-pizzeria.onrender.com";
  const visits = database.prepare("SELECT COUNT(*) AS n FROM visits WHERE started >= ? AND site = ?").get(since, site).n;
  const visitors = database.prepare("SELECT COUNT(DISTINCT visitor) AS n FROM visits WHERE started >= ? AND site = ?").get(since, site).n;
  const time = database
    .prepare(
      `SELECT COALESCE(SUM(p.seconds), 0) AS n FROM presence p JOIN visits v ON v.id = p.visit_id WHERE v.started >= ? AND v.site = ?`,
    )
    .get(since, site).n;
  const tabRows = database
    .prepare(
      `SELECT p.tab AS id, COALESCE(SUM(p.seconds), 0) AS seconds, COALESCE(SUM(p.views), 0) AS views
       FROM presence p JOIN visits v ON v.id = p.visit_id
       WHERE v.started >= ? AND v.site = ? GROUP BY p.tab`,
    )
    .all(since, site);
  const productRows = database
    .prepare(
      `SELECT p.product AS id, p.tab AS tab, COALESCE(SUM(p.seconds), 0) AS seconds, COALESCE(SUM(p.views), 0) AS views
       FROM presence p JOIN visits v ON v.id = p.visit_id
       WHERE v.started >= ? AND v.site = ? AND p.product != '' GROUP BY p.product ORDER BY views DESC, seconds DESC LIMIT 12`,
    )
    .all(since, site);
  const names = new Map(database.prepare("SELECT id, name FROM products").all().map((row) => [row.id, row.name]));
  const byDay = database
    .prepare(
      `SELECT strftime('%Y-%m-%d', started / 1000, 'unixepoch', ?) AS day, COUNT(*) AS visits
       FROM visits WHERE started >= ? AND site = ? GROUP BY day ORDER BY day`,
    )
    .all(shift, since, site);
  const byHour = database
    .prepare(
      `SELECT CAST(strftime('%H', started / 1000, 'unixepoch', ?) AS INTEGER) AS hour, COUNT(*) AS visits
       FROM visits WHERE started >= ? AND site = ? GROUP BY hour ORDER BY hour`,
    )
    .all(shift, since, site);
  const hourRows = database
    .prepare(
      `SELECT CAST(strftime('%w', started / 1000, 'unixepoch', ?) AS INTEGER) AS dow,
              CAST(strftime('%H', started / 1000, 'unixepoch', ?) AS INTEGER) AS hour,
              COUNT(*) AS visits
       FROM visits WHERE started >= ? AND site = ? GROUP BY dow, hour`,
    )
    .all(shift, shift, since, site);
  const byHourSplit = {
    semaine: hoursFor(hourRows, (dow) => dow >= 1 && dow <= 4),
    vendredi: hoursFor(hourRows, (dow) => dow === 5),
    samedi: hoursFor(hourRows, (dow) => dow === 6),
    dimanche: hoursFor(hourRows, (dow) => dow === 0),
  };
  const devices = database
    .prepare("SELECT COALESCE(device, 'desktop') AS device, COUNT(*) AS visits FROM visits WHERE started >= ? AND site = ? GROUP BY device")
    .all(since, site);
  const languages = database
    .prepare("SELECT COALESCE(lang, 'fr') AS lang, COUNT(*) AS visits FROM visits WHERE started >= ? AND site = ? GROUP BY lang ORDER BY visits DESC")
    .all(since, site);
  const referrers = database
    .prepare(
      `SELECT referrer, COUNT(*) AS visits FROM visits
       WHERE started >= ? AND site = ? AND referrer != '' GROUP BY referrer ORDER BY visits DESC LIMIT 8`,
    )
    .all(since, site);
  return {
    days,
    site,
    timezone: "Africa/Casablanca",
    visits,
    visitors,
    totalSeconds: time,
    avgSeconds: visits ? Math.round(time / visits) : 0,
    tabs: tabs().map((id) => {
      const row = tabRows.find((item) => item.id === id);
      return { id, seconds: row?.seconds || 0, views: row?.views || 0 };
    }),
    products: productRows.map((row) => ({ ...row, name: names.get(row.id) || row.id })),
    byDay,
    byHour,
    byHourSplit,
    devices,
    languages,
    referrers,
  };
}

function saveI18n(database, id, i18n) {
  if (!i18n || typeof i18n !== "object") return;
  const write = database.prepare(
    `INSERT INTO product_i18n (product_id, lang, name, description, alt) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(product_id, lang) DO UPDATE SET name = excluded.name, description = excluded.description, alt = excluded.alt`,
  );
  for (const lang of LANGS) {
    const text = i18n[lang];
    if (!text) continue;
    write.run(id, lang, clean(text.name, 80), clean(text.description, 500), clean(text.alt, 120));
  }
}

function saveImage(body) {
  const type = String(body.type || "");
  const ext = type === "image/png" ? "png" : type === "image/webp" ? "webp" : type === "image/jpeg" ? "jpg" : "";
  if (!ext) {
    const error = new Error("Image jpg, png ou webp");
    error.status = 400;
    throw error;
  }
  const raw = Buffer.from(String(body.data || ""), "base64");
  if (raw.length < 32 || raw.length > 3_000_000) {
    const error = new Error("Image trop lourde (3 Mo maximum)");
    error.status = 400;
    throw error;
  }
  const name = `upl_${randomName()}.${ext}`;
  writeFileSync(join(uploadsDir(), name), raw);
  return `/uploads/${name}?v=${Date.now()}`;
}

function serveUpload(res, path) {
  const name = path.slice("/uploads/".length).split("?")[0];
  if (!/^upl_[a-f0-9]+\.(jpg|png|webp)$/.test(name)) {
    send(res, 404, { error: "Introuvable" });
    return true;
  }
  const type = extname(name) === ".png" ? "image/png" : extname(name) === ".webp" ? "image/webp" : "image/jpeg";
  res.statusCode = 200;
  res.setHeader("content-type", type);
  res.setHeader("cache-control", "public, max-age=86400");
  createReadStream(join(uploadsDir(), name)).on("error", () => {
    if (!res.headersSent) res.statusCode = 404;
    res.end();
  }).pipe(res);
  return true;
}

function sessionState(req) {
  if (!hasPassword(db())) return { setup: true, authenticated: false };
  return { setup: false, authenticated: Boolean(readSession(db(), tokenOf(req))) };
}

function authed(req) {
  return Boolean(readSession(db(), tokenOf(req)));
}

function tokenOf(req) {
  const header = req.headers.cookie || "";
  const match = header.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : "";
}

function cookie(token, req) {
  const secure = req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
  return `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${14 * 24 * 3600}${secure}`;
}

function sameSite(req) {
  const site = req.headers["sec-fetch-site"];
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = req.headers.origin;
  if (!origin || origin === "null") return false;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

const PUBLIC_SITE = "https://solo-pizzeria.onrender.com";

function collectOrigin(req) {
  const origin = req.headers.origin;
  if (origin === PUBLIC_SITE || localOrigin(origin)) return origin;
  if (sameSite(req)) return origin || `https://${req.headers.host || "local"}`;
  return "";
}

function localOrigin(origin) {
  if (!origin) return false;
  try {
    const host = new URL(origin).hostname;
    return host === "localhost" || host === "127.0.0.1";
  } catch {
    return false;
  }
}

function siteOf(origin) {
  try {
    return new URL(origin).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function corsCollect(res, origin) {
  if (origin !== PUBLIC_SITE && !localOrigin(origin)) return;
  res.setHeader("access-control-allow-origin", origin);
  res.setHeader("access-control-allow-methods", "POST, OPTIONS");
  res.setHeader("access-control-allow-headers", "content-type");
  res.setHeader("vary", "Origin");
}

function allow(req) {
  const key = req.headers["x-forwarded-for"]?.split(",")[0].trim() || req.socket?.remoteAddress || "local";
  const now = Date.now();
  const bucket = (hits.get(key) || []).filter((at) => now - at < 10 * 60 * 1000);
  if (bucket.length > 240) return false;
  bucket.push(now);
  hits.set(key, bucket);
  return true;
}

function json(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        const error = new Error("Contenu trop volumineux");
        error.status = 413;
        reject(error);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        const error = new Error("JSON invalide");
        error.status = 400;
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function send(res, status, body, headers = {}) {
  res.statusCode = status;
  if (headers["set-cookie"]) res.setHeader("set-cookie", headers["set-cookie"]);
  if (status === 204) {
    res.end();
    return;
  }
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify(body ?? {}));
}

function reject(res, status, error) {
  send(res, status, { error });
  return true;
}

function clean(value, max) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

function str(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

function money(value) {
  const price = Math.round(Number(value));
  if (!Number.isFinite(price) || price < 0 || price > 9999) return 0;
  return price;
}

function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function randomName() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
