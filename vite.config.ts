import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { createLaCaisseMiddleware } from "./server/lacaisse-proxy.mjs";

// Passerelle /lacaisse en dev et en preview (voir server/lacaisse-proxy.mjs et LACAISSE.md)
function laCaisse(env: Record<string, string>): Plugin {
  const options = {
    mode: env.LACAISSE_MODE || "mock",
    jwt: env.LACAISSE_JWT,
    allowOrders: env.LACAISSE_ALLOW_ORDERS === "1",
  };
  return {
    name: "lacaisse-gateway",
    configureServer(server) {
      server.middlewares.use(createLaCaisseMiddleware(options));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createLaCaisseMiddleware(options));
    },
  };
}

export default defineConfig(({ mode, command }) => {
  // Lit .env, .env.local… : les variables LACAISSE_* restent côté serveur (passerelle locale).
  const env = loadEnv(mode, process.cwd(), "LACAISSE_");
  const build = command === "build";
  if (build && !loadEnv(mode, process.cwd(), "VITE_").VITE_LACAISSE_JWT) {
    console.warn("\n⚠️  VITE_LACAISSE_JWT manquant : la commande en ligne ne fonctionnera pas sur le site publié.\n");
  }
  return {
    plugins: [
      react(),
      tailwindcss(),
      laCaisse(env),
      {
        name: "solo-office",
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const { officeMiddleware } = await import("./server/office.mjs");
            officeMiddleware()(req, res, next);
          });
        },
        configurePreviewServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const { officeMiddleware } = await import("./server/office.mjs");
            officeMiddleware()(req, res, next);
          });
        },
      },
    ],
    define: {
      // Affiche le bandeau "mode test" tant que les commandes réelles ne sont pas activées
      // En production (site publié) : toujours réel.
      __LACAISSE_TEST__: JSON.stringify(!build && !(env.LACAISSE_MODE === "live" && env.LACAISSE_ALLOW_ORDERS === "1")),
    },
    server: {
      host: "127.0.0.1",
      port: 5173,
    },
  };
});
