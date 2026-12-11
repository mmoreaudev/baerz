# Bærzº

Page profil one-page, sans scroll : intro cinématique, œil en fond, carte centrée, liens réseaux.
HTML/CSS/JS statique + deux fonctions serverless pour l'admin des liens. Aucune dépendance.

## Structure

| Fichier | Rôle |
|---|---|
| `index.html`, `style.css`, `main.js` | La page publique |
| `icons.js` | Icônes des plateformes (partagées avec l'admin) |
| `admin.html`, `admin.js` | Page `/admin` pour gérer les liens |
| `api/links.js` | `GET` liste publique · `PUT` mise à jour (session admin requise) |
| `api/session.js` | `POST` connexion · `GET` état · `DELETE` déconnexion |
| `dev-server.js` | Serveur local (statique + `/api`) |

## En local

```bash
cp .env.example .env    # puis mets ton mot de passe dans ADMIN_PASSWORD
npm run dev             # http://localhost:3000  ·  admin : http://localhost:3000/admin
```

En local, les liens sont enregistrés dans `.data/links.json` (ignoré par git).

## Déploiement sur Vercel

1. Importe le repo GitHub dans Vercel (aucun réglage de build : preset « Other »).
2. **Settings → Environment Variables** : ajoute `ADMIN_PASSWORD` (et `ADMIN_SECRET`, une longue chaîne aléatoire).
3. **Storage** : connecte une base **Upstash Redis** (Marketplace) au projet. Elle ajoute `KV_REST_API_URL` et `KV_REST_API_TOKEN` automatiquement.
4. Redéploie. Les liens se gèrent sur `https://ton-domaine/admin`.

Sans base Redis, le site affiche les liens par défaut et l'admin refuse d'enregistrer, avec un message qui l'explique.

## Sécurité

- Mot de passe uniquement côté serveur (`ADMIN_PASSWORD`), comparé en temps constant, avec un délai après chaque échec.
- Session signée HMAC dans un cookie `HttpOnly`, `SameSite=Strict`, `Secure` en production, valable 12 h.
- URLs validées côté serveur (http/https uniquement, 20 liens max).
