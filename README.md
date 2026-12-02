# Portfolio — Hugo Diniz

Portfolio de Hugo Diniz, étudiant en 3e année de BUT Réseaux et Télécommunications (IUT de Blagnac).
Site 100 % statique (HTML + CSS, polices hébergées dans `font/`), prêt pour **GitHub Pages**.

## Mettre le site en ligne avec GitHub Pages

### Option A — sans ligne de commande (le plus simple)
1. Crée un compte sur https://github.com si ce n'est pas déjà fait.
2. Clique sur **+ → New repository**.
   - Nom : `TON-PSEUDO.github.io` (remplace TON-PSEUDO par ton pseudo GitHub exact) → le site sera sur `https://TON-PSEUDO.github.io/`.
   - (Avec un autre nom, ex. `portfolio`, il sera sur `https://TON-PSEUDO.github.io/portfolio/`.)
   - Visibilité **Public**, puis **Create repository**.
3. Sur la page du dépôt vide, clique sur **uploading an existing file**.
4. Dézippe l'archive sur ton PC, ouvre le dossier, sélectionne **tout son contenu** (pas le dossier lui-même) et glisse-le dans la page. Les sous-dossiers sont conservés.
   - Le fichier `.nojekyll` est caché : sous Windows, active « Afficher les éléments masqués » ; sous macOS, `Cmd + Maj + .`. Il n'est pas obligatoire, mais conseillé.
5. Clique sur **Commit changes**.
6. Va dans **Settings → Pages** :
   - Source : **Deploy from a branch**
   - Branch : **main**, dossier **/ (root)** → **Save**.
7. Attends 1 à 2 minutes (onglet **Actions** pour suivre), puis ouvre l'adresse affichée en haut de **Settings → Pages**.

### Option B — avec Git
```bash
cd dossier-du-site
git init
git add .
git commit -m "Portfolio BUT3"
git branch -M main
git remote add origin https://github.com/TON-PSEUDO/TON-PSEUDO.github.io.git
git push -u origin main
```
Puis active Pages comme à l'étape 6 ci-dessus.

### Mettre à jour le site plus tard
Modifie le fichier sur GitHub (icône crayon) ou renvoie les fichiers modifiés (**Add file → Upload files**), puis **Commit changes**. Le site se met à jour en une minute.

### Optionnel
- Nom de domaine perso : **Settings → Pages → Custom domain**.
- Coche **Enforce HTTPS** dès que l'option est disponible.

## Structure
- `index.html` — accueil : projet OSC R&T, mission BA 118, certifications, compétences, CV, contact
- `parcours.html` — expériences et diplômes
- `competences.html` — portfolio SAÉ 5.4 : 5 compétences RT (parcours Cyber), apprentissages critiques BUT3, preuves, auto-évaluation
- `bilan.html` — bilan SAÉ 5.4 : équipe, valeurs, adaptation, retours, points forts, axes de progrès, conseils, projet professionnel
- `projets.html` — gestion d’artefacts (BA 118), lab personnel
- `exterieur.html` — projets extérieurs : drone FPV et photographie sportive (galerie)
- `mentions_legales.html`, `404.html`
- `style/style.css` — charte « Air & Espace » minimaliste
- `script.js` — animations (apparitions, compteurs, galerie)
- `font/` — Space Grotesk (licence SIL Open Font)
- `docs/CV_DINIZ_Hugo.pdf` — CV sans téléphone, adresse ni photo

## Après la mise en ligne
- L'aperçu de partage (`image/og.jpg`) et les adresses canoniques pointent vers `https://hugo-diniz.github.io/`. Si l'adresse du site change, mets-les à jour dans chaque page.

## Sécurité
- Site 100 % statique : pas de serveur applicatif, pas de base de données, pas de formulaire, aucun script ou police tiers (tout est auto-hébergé), aucun cookie ni traceur.
- `Content-Security-Policy` et `Referrer-Policy` posées en `<meta>` dans chaque page (GitHub Pages ne permet pas d'en-têtes HTTP personnalisés).
- `init.js` : empêche l'affichage du site dans un cadre tiers (clickjacking).
- Liens externes en `rel="noopener noreferrer"`.
- `.well-known/security.txt` : contact pour signaler une faille (à renouveler avant la date `Expires`).
- `robots.txt` : le dossier `docs/` (CV) n'est pas indexé.
- `_headers` : en-têtes HTTP complets (HSTS, X-Frame-Options, Permissions-Policy…), pris en compte uniquement sur Cloudflare Pages ou Netlify.
- Côté GitHub : activer la double authentification du compte, et « Enforce HTTPS » dans Settings → Pages.
