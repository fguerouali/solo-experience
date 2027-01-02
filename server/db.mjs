import { mkdirSync } from "node:fs";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const CATEGORIES = ["pizze", "panuozzo", "antipasti", "dolci", "bevande", "epicerie", "contact"];

export function dataDir() {
  return process.env.DATA_DIR || join(process.cwd(), "data");
}

export function openDatabase() {
  const dir = dataDir();
  mkdirSync(dir, { recursive: true });
  mkdirSync(join(dir, "uploads"), { recursive: true });
  const db = new DatabaseSync(join(dir, "solo.sqlite"));
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      motion TEXT NOT NULL,
      note TEXT,
      sort INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price INTEGER NOT NULL,
      price_label TEXT,
      image TEXT NOT NULL,
      alt TEXT NOT NULL,
      credit TEXT,
      spicy INTEGER NOT NULL DEFAULT 0,
      best_seller INTEGER NOT NULL DEFAULT 0,
      sold_out INTEGER NOT NULL DEFAULT 0,
      is_new INTEGER NOT NULL DEFAULT 0,
      frame TEXT,
      visible INTEGER NOT NULL DEFAULT 1,
      sort INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS product_i18n (
      product_id TEXT NOT NULL,
      lang TEXT NOT NULL,
      name TEXT,
      description TEXT,
      alt TEXT,
      PRIMARY KEY (product_id, lang)
    );
    CREATE TABLE IF NOT EXISTS audit (
      id INTEGER PRIMARY KEY,
      at INTEGER NOT NULL,
      action TEXT NOT NULL,
      summary TEXT NOT NULL,
      entity TEXT,
      entity_id TEXT
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      secret TEXT NOT NULL,
      expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS visits (
      id TEXT PRIMARY KEY,
      visitor TEXT NOT NULL,
      started INTEGER NOT NULL,
      last_seen INTEGER NOT NULL,
      lang TEXT,
      device TEXT,
      referrer TEXT,
      site TEXT,
      last_seq INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS presence (
      visit_id TEXT NOT NULL,
      tab TEXT NOT NULL,
      product TEXT NOT NULL,
      seconds INTEGER NOT NULL DEFAULT 0,
      views INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (visit_id, tab, product)
    );
  `);
  const visitColumns = db.prepare("PRAGMA table_info(visits)").all();
  if (!visitColumns.some((column) => column.name === "site")) {
    db.exec("ALTER TABLE visits ADD COLUMN site TEXT");
  }
  const productColumns = db.prepare("PRAGMA table_info(products)").all();
  if (!productColumns.some((column) => column.name === "sold_out")) {
    db.exec("ALTER TABLE products ADD COLUMN sold_out INTEGER NOT NULL DEFAULT 0");
    db.prepare("UPDATE products SET sold_out = 1 WHERE id = 'dolce-chocolat'").run();
  }
  if (!productColumns.some((column) => column.name === "is_new")) {
    db.exec("ALTER TABLE products ADD COLUMN is_new INTEGER NOT NULL DEFAULT 0");
  }
  seed(db);
  db.prepare("UPDATE products SET image = ? WHERE id = 'margherita' AND image LIKE '/media/margherita.webp%'").run("/media/margherita.webp?v=7");
  db.prepare("UPDATE products SET image = ? WHERE id = 'puttanesca' AND image LIKE '/media/puttanesca.webp%'").run("/media/puttanesca.webp?v=6");
  db.prepare("UPDATE products SET image = ? WHERE id = 'diavola' AND image LIKE '/media/diavola.webp%'").run("/media/diavola.webp?v=6");
  db.prepare("UPDATE products SET image = ? WHERE id = 'lombardia' AND image LIKE '/media/lombardia.webp%'").run("/media/lombardia.webp?v=2");
  db.prepare("UPDATE products SET image = ? WHERE id = 'piccolini' AND image LIKE '/media/piccolini.webp%'").run("/media/piccolini.webp?v=4");
  syncGelati(db);
  syncVitello(db);
  syncEpicerie(db);
  const password = process.env.ADMIN_PASSWORD;
  if (password) setPassword(db, password);
  return db;
}

function syncGelati(db) {
  const pistachio = db.prepare("SELECT description, credit FROM products WHERE id = 'gelato'").get();
  if (pistachio && pistachio.description === "Véritable pistache, aucun arôme ajouté.") {
    db.prepare("UPDATE products SET description = ?, credit = ?, alt = ? WHERE id = 'gelato'").run(
      "Véritable pistache, 0 arôme artificiel, très léger sucre",
      "Fait maison",
      "Gelato al pistacchio fait maison",
    );
  }
  if (db.prepare("SELECT 1 FROM products WHERE id = 'gelato-vaniglia'").get()) {
    db.prepare("UPDATE products SET image = ? WHERE id = 'gelato-vaniglia' AND image LIKE '/media/gelato-vaniglia.webp%'").run(
      "/media/gelato-vaniglia.webp?v=2",
    );
    return;
  }
  const neighbor = db.prepare("SELECT category_id, sort FROM products WHERE id = 'gelato'").get();
  if (!neighbor) return;
  db.prepare("UPDATE products SET sort = sort + 1 WHERE category_id = ? AND sort > ?").run(neighbor.category_id, neighbor.sort);
  db.prepare(
    `INSERT INTO products
      (id, category_id, name, description, price, price_label, image, alt, credit, spicy, best_seller, sold_out, frame, visible, sort)
     VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, 0, 0, 0, NULL, 1, ?)`,
  ).run(
    "gelato-vaniglia",
    neighbor.category_id,
    "Gelato alla vaniglia",
    "Véritable gousse de vanille de Madagascar, 0 arôme artificiel, très léger sucre",
    70,
    "/media/gelato-vaniglia.webp?v=2",
    "Gelato alla vaniglia fait maison",
    "Fait maison",
    neighbor.sort + 1,
  );
}

function syncVitello(db) {
  const existing = db.prepare("SELECT description, image FROM products WHERE id = 'vitello-tonnato'").get();
  if (existing) {
    if (existing.description === "Crème tonnato, jambon de bœuf, figues confites, ricotta, câpres, basilic") {
      db.prepare("UPDATE products SET description = ? WHERE id = 'vitello-tonnato'").run(
        "Crème tonnato aux anchois, jambon de bœuf, figues confites, ricotta, câpres, basilic",
      );
    }
    if (String(existing.image || "").startsWith("/media/vitello-tonnato.webp")) {
      db.prepare("UPDATE products SET image = ? WHERE id = 'vitello-tonnato'").run("/media/vitello-tonnato.webp?v=2");
    }
    orderAntipasti(db);
    return;
  }
  const category = db.prepare("SELECT id FROM categories WHERE id = 'antipasti'").get();
  if (!category) return;
  const sort = db.prepare("SELECT COALESCE(MAX(sort), -1) + 1 AS n FROM products WHERE category_id = 'antipasti'").get().n;
  db.prepare(
    `INSERT INTO products
      (id, category_id, name, description, price, price_label, image, alt, credit, spicy, best_seller, sold_out, is_new, frame, visible, sort)
     VALUES (?, ?, ?, ?, ?, NULL, ?, ?, NULL, 0, 0, 0, 1, NULL, 1, ?)`,
  ).run(
    "vitello-tonnato",
    "antipasti",
    "Vitello tonnato Papá",
    "Crème tonnato aux anchois, jambon de bœuf, figues confites, ricotta, câpres, basilic",
    90,
    "/media/vitello-tonnato.webp?v=2",
    "Vitello tonnato Papá",
    sort,
  );
  orderAntipasti(db);
}

function orderAntipasti(db) {
  const rows = db.prepare("SELECT id FROM products WHERE category_id = 'antipasti' ORDER BY sort, name").all();
  const ids = rows.map((row) => row.id);
  if (ids.join(",") !== "vitello-tonnato,piccolini,lombardia") return;
  const order = ["piccolini", "lombardia", "vitello-tonnato"];
  const update = db.prepare("UPDATE products SET sort = ? WHERE id = ?");
  order.forEach((id, index) => update.run(index, id));
}

function syncEpicerie(db) {
  if (!db.prepare("SELECT id FROM categories WHERE id = 'epicerie'").get()) {
    const bevande = db.prepare("SELECT sort FROM categories WHERE id = 'bevande'").get();
    const sort = bevande
      ? bevande.sort + 1
      : db.prepare("SELECT COALESCE(MAX(sort), -1) + 1 AS n FROM categories").get().n;
    db.prepare("UPDATE categories SET sort = sort + 1 WHERE sort >= ?").run(sort);
    db.prepare("INSERT INTO categories (id, label, motion, note, sort) VALUES (?, ?, ?, NULL, ?)").run(
      "epicerie",
      "Épicerie",
      "plate",
      sort,
    );
  }
  const products = [
    ["mozzarella-cerise", "Mozzarella cerise", "150 g net égoutté", 29, "/media/mozzarella-cerise.webp", "Mozzarella cerise Solo"],
    ["stracciatella", "Stracciatella", "Nature, 250 g", 45, "/media/stracciatella.webp", "Stracciatella Solo"],
  ];
  for (const [id, name, description, price, image, alt] of products) {
    if (db.prepare("SELECT 1 FROM products WHERE id = ?").get(id)) continue;
    const sort = db.prepare("SELECT COALESCE(MAX(sort), -1) + 1 AS n FROM products WHERE category_id = 'epicerie'").get().n;
    db.prepare(
      `INSERT INTO products
        (id, category_id, name, description, price, price_label, image, alt, credit, spicy, best_seller, sold_out, is_new, frame, visible, sort)
       VALUES (?, 'epicerie', ?, ?, ?, NULL, ?, ?, NULL, 0, 0, 0, 0, NULL, 1, ?)`,
    ).run(id, name, description, price, image, alt, sort);
  }
}

function seed(db) {
  const count = db.prepare("SELECT COUNT(*) AS n FROM categories").get().n;
  if (count > 0) return;
  const categories = JSON.parse(readFileSync(new URL("./seed-menu.json", import.meta.url), "utf8"));
  const insertCategory = db.prepare(
    "INSERT INTO categories (id, label, motion, note, sort) VALUES (?, ?, ?, ?, ?)",
  );
  const insertProduct = db.prepare(
    `INSERT INTO products
      (id, category_id, name, description, price, price_label, image, alt, credit, spicy, best_seller, sold_out, is_new, frame, visible, sort)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
  );
  categories.forEach((category, index) => {
    insertCategory.run(category.id, category.label, category.motion, category.note ?? null, index);
    category.products.forEach((product, sort) => {
      insertProduct.run(
        product.id,
        category.id,
        product.name,
        product.description ?? "",
        Number(product.price) || 0,
        product.priceLabel ?? null,
        product.image,
        product.alt || product.name,
        product.credit ?? null,
        product.spicy ? 1 : 0,
        product.bestSeller ? 1 : 0,
        product.soldOut ? 1 : 0,
        product.isNew ? 1 : 0,
        product.frame ?? null,
        sort,
      );
    });
  });
  record(db, "seed", "Carte initiale importée", "menu", "seed");
}

export function hasPassword(db) {
  return Boolean(db.prepare("SELECT value FROM meta WHERE key = 'password'").get());
}

export function setPassword(db, password) {
  db.prepare("INSERT INTO meta (key, value) VALUES ('password', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(
    hashPassword(password),
  );
}

export function checkPassword(db, password) {
  const row = db.prepare("SELECT value FROM meta WHERE key = 'password'").get();
  if (!row || typeof password !== "string") return false;
  return verifyPassword(password, row.value);
}

function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

function verifyPassword(password, stored) {
  const [kind, saltHex, hashHex] = String(stored).split("$");
  if (kind !== "scrypt" || !saltHex || !hashHex) return false;
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), 32);
  const expected = Buffer.from(hashHex, "hex");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function createSession(db) {
  const id = randomBytes(16).toString("hex");
  const secret = randomBytes(32).toString("hex");
  const expires = Date.now() + 14 * 24 * 3600 * 1000;
  db.prepare("INSERT INTO sessions (id, secret, expires) VALUES (?, ?, ?)").run(id, secret, expires);
  const mac = createHmac("sha256", secret).update(id).digest("hex");
  return `${id}.${mac}`;
}

export function readSession(db, token) {
  if (!token || !token.includes(".")) return null;
  const [id, mac] = token.split(".");
  const row = db.prepare("SELECT secret, expires FROM sessions WHERE id = ?").get(id);
  if (!row || row.expires < Date.now()) return null;
  const expected = createHmac("sha256", row.secret).update(id).digest("hex");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return id;
}

export function destroySession(db, token) {
  const id = token?.split(".")[0];
  if (id) db.prepare("DELETE FROM sessions WHERE id = ?").run(id);
}

export function record(db, action, summary, entity, entityId) {
  db.prepare("INSERT INTO audit (at, action, summary, entity, entity_id) VALUES (?, ?, ?, ?, ?)").run(
    Date.now(),
    action,
    summary,
    entity ?? null,
    entityId ?? null,
  );
}

function productRow(row, i18n) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    priceLabel: row.price_label || undefined,
    image: row.image,
    alt: row.alt,
    credit: row.credit || undefined,
    spicy: Boolean(row.spicy),
    bestSeller: Boolean(row.best_seller),
    soldOut: Boolean(row.sold_out),
    isNew: Boolean(row.is_new),
    frame: row.frame || undefined,
    visible: Boolean(row.visible),
    i18n,
  };
}

function i18nFor(db, ids) {
  const map = new Map();
  if (ids.length === 0) return map;
  const marks = ids.map(() => "?").join(",");
  const rows = db.prepare(`SELECT product_id, lang, name, description, alt FROM product_i18n WHERE product_id IN (${marks})`).all(...ids);
  for (const row of rows) {
    const bag = map.get(row.product_id) || {};
    bag[row.lang] = { name: row.name || "", description: row.description || "", alt: row.alt || "" };
    map.set(row.product_id, bag);
  }
  return map;
}

export function menuPayload(db, { includeHidden }) {
  const categories = db.prepare("SELECT * FROM categories ORDER BY sort, id").all();
  const products = db
    .prepare(
      `SELECT * FROM products ${includeHidden ? "" : "WHERE visible = 1"} ORDER BY sort, name`,
    )
    .all();
  const texts = i18nFor(db, products.map((product) => product.id));
  return {
    categories: categories.map((category) => ({
      id: category.id,
      label: category.label,
      motion: category.motion,
      note: category.note || undefined,
      products: products.filter((product) => product.category_id === category.id).map((product) => productRow(product, texts.get(product.id) || {})),
    })),
  };
}

export function isCategory(id) {
  return CATEGORIES.includes(id) && id !== "contact";
}

export function tabs() {
  return CATEGORIES;
}

export function slugify(db, name) {
  const base =
    name
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "plat";
  let id = base;
  let n = 2;
  while (db.prepare("SELECT 1 FROM products WHERE id = ?").get(id)) {
    id = `${base}-${n++}`;
  }
  return id;
}

export function uploadsDir() {
  return join(dataDir(), "uploads");
}
