# Commande en ligne → caisse La Caisse

Le site envoie les commandes directement à la caisse du restaurant (La Caisse, id 4418) via la même API que le site de commande `solonapoletana.com`.

## Lancer en local

```bash
npm install
npm run dev          # http://127.0.0.1:5173
```

Par défaut tout tourne en **mode test (mock)** : menu, comptes clients, adresses et commandes sont simulés, rien ne sort de ta machine. Le contenu exact de chaque commande s'affiche dans le terminal.

Données de test :

| Quoi | Valeur |
|---|---|
| Compte existant | téléphone `06 00 00 00 00`, mot de passe `solo1234` |
| Code WhatsApp (inscription) | `1234` |
| Code promo | `SOLO10` (−10 %) |
| Adresses | rechercher « Maarif » ou « Racine » (livrable), « Ain Diab » (hors zone) |

## Les trois modes

| `.env.local` | Menu / comptes | Commandes |
|---|---|---|
| `LACAISSE_MODE=mock` (défaut) | simulés | simulées |
| `LACAISSE_MODE=live` | **réels** (La Caisse) | **bloquées** (HTTP 423, payload affiché dans le terminal) |
| `LACAISSE_MODE=live` + `LACAISSE_ALLOW_ORDERS=1` | réels | **envoyées à la caisse** |

Copie `.env.example` en `.env.local` pour changer de mode. Le mode live a besoin de `LACAISSE_JWT` : c'est la valeur de l'en-tête `x-jwt-token` visible dans `https://solonapoletana.com/assets/js/api.js` (ou demande-la à La Caisse). Elle reste côté serveur et n'est jamais envoyée au navigateur.

> ⚠️ Avant de mettre `LACAISSE_ALLOW_ORDERS=1`, préviens l'équipe : une commande de test sortira sur la caisse. Fais-le resto fermé.

## Comment c'est construit

```
navigateur ──/lacaisse/*──▶ passerelle (server/lacaisse-proxy.mjs) ──▶ foodapiv2.lalivraison.ma ──▶ caisse
```

| Fichier | Rôle |
|---|---|
| `server/lacaisse-proxy.mjs` | Passerelle : ajoute la clé, mode mock, verrou sur `payOrder`/`cancelOrder` |
| `server/fixture-menu.json` | Menu de test (produits et prix copiés de la caisse le 03/12/2026) |
| `server/index.mjs` | Serveur de production optionnel (`npm run build && npm run serve`) |
| `src/lacaisse/api.ts` | Appels API côté navigateur + session client |
| `src/lacaisse/catalog.ts` | **Correspondance produits du site ↔ produits de la caisse** (`SITE_TO_CAISSE`) |
| `src/lacaisse/order.ts` | Calcul des totaux + construction de la commande (`payOrder`) |
| `src/lacaisse/OrderContext.tsx` | État : menu caisse, panier, client, checkout |
| `src/components/order/*` | Bouton Ajouter, fiche options, panier, connexion, adresse, paiement |

Prix et options viennent toujours du menu de la caisse, chargé en direct : un changement de prix à la caisse est repris automatiquement. Si tu ajoutes un produit sur le site, ajoute son `id_produit` dans `SITE_TO_CAISSE`.

## Mise en ligne (Render, site statique)

En production, le site appelle La Caisse **directement depuis le navigateur**, exactement comme leur site de commande (`solonapoletana.com`). Pas besoin de serveur : `render.yaml` reste un site statique.

**Une seule variable à définir dans Render** (Dashboard → service *solo-experience* → *Environment*) :

| Clé | Valeur |
|---|---|
| `VITE_LACAISSE_JWT` | la clé `x-jwt-token` (la même que `LACAISSE_JWT` dans `.env.local`) |

Elle est lue au moment du build (`npm run build`). Après l'avoir ajoutée ou modifiée : *Manual Deploy → Deploy latest commit*. Sans elle, le site fonctionne mais affiche « Commande en ligne indisponible ».

Cette clé est forcément visible dans le JavaScript du site publié, comme sur `solonapoletana.com` : elle identifie le site de commande, pas un compte. Les comptes clients restent protégés par leur mot de passe.

- Le site publié est **toujours en mode réel** : chaque commande sort sur la caisse.
- Le mode test et le verrou `LACAISSE_ALLOW_ORDERS` ne concernent que `npm run dev`.
- `server/index.mjs` reste disponible si un jour tu passes sur un hébergement Node (clé cachée côté serveur).

## À surveiller

- **Paiement carte** : vérifier vers quelle page La Caisse renvoie le client après paiement (le site gère `/?commande=<id>`).
- **API non documentée** : elle peut changer. Demander à La Caisse une doc officielle ou un accès partenaire.
