// Petit serveur de production (optionnel) : sert le site compilé (dist/) + la passerelle /lacaisse.
// Utile si tu héberges le site sur un service Node (Render "Web Service", VPS…) au lieu d'un site statique,
// car la clé La Caisse doit rester côté serveur.
//
//   npm run build && npm run serve
//
// Variables : PORT, LACAISSE_MODE (mock|live), LACAISSE_JWT, LACAISSE_ALLOW_ORDERS (1 pour activer les commandes)

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createLaCaisseMiddleware } from "./lacaisse-proxy.mjs";
import { handle as handleOffice } from "./office.mjs";

const root = join(fileURLToPath(new URL("..", import.meta.url)), "dist");
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

const laCaisse = createLaCaisseMiddleware({
  mode: process.env.LACAISSE_MODE,
  jwt: process.env.LACAISSE_JWT,
  allowOrders: process.env.LACAISSE_ALLOW_ORDERS === "1",
});

createServer((req, res) => {
  handleOffice(req, res)
    .then((done) => {
      if (done || res.writableEnded) return;
      laCaisse(req, res, async () => {
    const path = normalize(decodeURIComponent(new URL(req.url || "/", "http://x").pathname)).replace(/^([.][.][/\\])+/, "");
    let file = join(root, path);
    try {
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    } catch {
      file = join(root, "index.html");
    }
    try {
      const data = await readFile(file);
      res.setHeader("Content-Type", types[extname(file)] || "application/octet-stream");
      res.end(data);
    } catch {
      res.statusCode = 404;
      res.end("Not found");
    }
      });
    })
    .catch((error) => {
      console.error(error);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.end("Erreur interne");
      }
    });
}).listen(Number(process.env.PORT) || 3000, () => {
  console.log(`Site servi sur http://localhost:${Number(process.env.PORT) || 3000}`);
});
