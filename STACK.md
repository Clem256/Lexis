# Stack Technique — Locallate

Architecture simplifiée **sans backend custom**, pensée pour un usage personnel, une maintenance minimale et un hébergement permanent derrière **Nginx**.

## Vue d'ensemble

| Couche | Technologie | Rôle |
| :--- | :--- | :--- |
| **Frontend** | **Vite + Svelte** *(ou React / Vue)* | Interface unifiée (onglets, dark mode, raccourcis clavier) compilée en fichiers statiques (`dist/`) |
| **Styling** | **Tailwind CSS** (bundlé localement) | Design moderne, zéro CDN externe |
| **Comparateur (Diff)** | **`jsdiff` + `diff2html`** | Calcul et affichage des différences (*inline* & *side-by-side*) 100 % côté navigateur |
| **Traduction** | **LibreTranslate** (Docker) | Moteur de traduction hors ligne CPU-only |
| **Correction** | **LanguageTool** (Docker) | Analyse orthographique, grammaticale et typographique CPU-only |
| **Serveur Web / Proxy** | **Nginx** (existant) | Sert les fichiers statiques et proxifie les appels vers les API locales |
| **CI/CD** | **GitHub Actions** | Build et déploiement automatique du frontend à chaque `git push` |

---

## Architecture & Routage Nginx

Les moteurs Docker sont isolés sur le serveur et ne sont accessibles qu'en local (`127.0.0.1`). **Nginx** fait office de passerelle unique :

- `/` → Sert le dossier statique `/var/www/locallate/dist/`
- `/api/translate` → Reverse proxy vers `http://127.0.0.1:5000` (LibreTranslate)
- `/api/check` → Reverse proxy vers `http://127.0.0.1:8010` (LanguageTool)

---

## Sécurité & Confidentialité

- **Réseau Docker isolé** : Les conteneurs LibreTranslate et LanguageTool tournent sur un réseau avec `internal: true` (aucun trafic sortant une fois les modèles téléchargés) et sont liés uniquement à `127.0.0.1`.
- **Accès protégé** : Authentification via `auth_basic` dans Nginx (ou VPN type Tailscale/WireGuard) pour empêcher toute utilisation externe.
- **Ressources maîtrisées** : Limites de mémoire (`mem_limit`) configurées sur les conteneurs CPU-only pour préserver les ressources du serveur et laisser le GPU intact.
- **Zéro requête externe** : Polices, scripts et styles sont bundlés dans `dist/`.

---

## Stratégie de Déploiement

La séparation entre les moteurs et l'interface rend les mises à jour quasi instantanées :

1. **Moteurs Docker (manuels / rares)** : Lancés une seule fois sur le serveur via `docker-compose.yml` avec `restart: unless-stopped`.
2. **Frontend (automatisé via GitHub Actions)** :
   - Déclenchement sur `push` vers `main`.
   - `npm ci && npm run build`.
   - Envoi du dossier `dist/` via `rsync` (over SSH) vers `/var/www/locallate/`.
   - Aucun rebuild Docker ni redémarrage de service nécessaire.