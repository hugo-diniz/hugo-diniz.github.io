# Portfolio — Hugo Diniz

Portfolio de **Hugo Diniz**, étudiant en 3ᵉ année de **BUT Réseaux & Télécommunications, parcours Cybersécurité** à l'IUT de Blagnac.
Réalisé dans le cadre de la **SAÉ 54 — Portfolio évalué de S6**.

🔗 **Site en ligne : [hugo-diniz.github.io](https://hugo-diniz.github.io/)**

---

## Contenu

| Page | Description |
|---|---|
| `index.html` | Accueil : présentation, profil, terminal interactif, stage à la BA 118, certifications, domaines de compétences, contact |
| `parcours.html` | Carnet de vol des expériences (stage, réserve, préparation militaire, photographie) et diplômes |
| `competences.html` | Les 5 compétences du BUT R&T parcours Cybersécurité, les apprentissages critiques de BUT3, les preuves associées et une auto-évaluation |
| `projets.html` | Projet de stage (gestion d'artefacts pour un réseau cloisonné) et lab personnel |
| `exterieur.html` | Projets extérieurs : drone FPV et photographie sportive (galerie) |
| `bilan.html` | Bilan et retour d'expérience : travail en équipe, valeurs, adaptation, points forts, axes de progrès, projet professionnel |
| `mentions_legales.html` · `404.html` | Mentions légales et page d'erreur |

## Choix techniques

- **HTML, CSS et JavaScript natifs** : aucun framework, aucune dépendance, aucun outil de build.
- **Site 100 % statique**, hébergé sur GitHub Pages.
- **Police Space Grotesk hébergée localement** (licence SIL Open Font) : aucune requête vers un service tiers.
- **Mode clair uniquement**, responsive du mobile au grand écran, barre d'onglets en bas sur téléphone.
- **Accessibilité** : structure sémantique, textes alternatifs, navigation au clavier, focus visibles, respect de l'option « réduire les animations ».

## Animations

Toutes écrites à la main, en CSS et en JavaScript, sans bibliothèque :

- radar animé : balayage synchronisé avec les échos, avion qui trace sa route jusqu'à la cible, inclinaison selon la souris ;
- titres révélés mot à mot, sous-titre qui se « décode » ;
- valeurs épinglées qui défilent à l'horizontale, domaines qui s'allument au centre de l'écran ;
- carnet de vol dont la ligne suit le défilement ;
- cartes avec lumière et inclinaison au survol, boutons magnétiques, onde au clic ;
- galerie dévoilée en volet, agrandissement au clic ;
- transitions entre les pages (View Transitions API).

## Terminal interactif

Un faux terminal façon Terminal macOS sur l'accueil permet d'explorer le portfolio en ligne de commande.

- **Profil** : `whoami`, `formation`, `experience`, `competences`, `skills`, `projets`, `certifs`, `langues`, `valeurs`, `stage`, `contact`, `cv`
- **Fichiers** : `ls [-l]`, `cd <page>`, `cat <fichier>`, `tree`, `pwd`, `open`
- **Réseau** : `ping`, `traceroute`, `nmap`, `ifconfig`, `ssh`, `curl`
- **Système** : `neofetch`, `top`, `uname -a`, `uptime`, `env`, `echo $USER`, `date`, `history`, `theme <clair|sombre|cocarde>`, `clear`, `exit`
- **Quartier libre** : `alphabet` (alphabet OTAN), `morse`, `zulu` (heure Zulu et groupe date-heure), `metar`, `squawk`, `briefing`, `radio`, `decollage`… et quelques commandes cachées

Autocomplétion avec Tab (commandes, pages, fichiers), historique avec ↑ ↓, Ctrl+C pour interrompre, Ctrl+L pour effacer, `man <commande>`, suggestion en cas de faute de frappe, boutons de fenêtre fonctionnels (fermer, réduire, plein écran), taille « colonnes × lignes » dans le titre.
Toute la sortie est construite en `textContent` : rien de ce que tape le visiteur n'est interprété comme du HTML.

## Performances

- Animations continues mises en pause hors écran et dans les onglets en arrière-plan.
- Calculs de défilement et de souris limités à un passage par image (`requestAnimationFrame`).
- Miniatures de la galerie en WebP, images en pleine qualité chargées seulement à l'agrandissement.
- Images chargées à la demande (`loading="lazy"`), métadonnées des photos supprimées.

## Sécurité

- Aucun serveur applicatif, aucune base de données, aucun formulaire, aucun cookie ni traceur.
- **Content-Security-Policy** stricte et **Referrer-Policy** définies dans chaque page : seuls les fichiers du site peuvent être chargés et exécutés.
- Aucun script en ligne ; protection contre l'affichage du site dans un cadre tiers (clickjacking).
- Liens externes en `rel="noopener noreferrer"`.
- [`.well-known/security.txt`](.well-known/security.txt) pour signaler une vulnérabilité.
- `robots.txt` : le dossier `docs/` (CV) n'est pas indexé par les moteurs de recherche.
- Fichier `_headers` prêt pour un hébergement qui accepte les en-têtes HTTP (Cloudflare Pages, Netlify) : HSTS, X-Frame-Options, Permissions-Policy…

> GitHub Pages ne permet pas de définir des en-têtes HTTP personnalisés : la politique de sécurité est donc posée en `<meta>`.

## Structure

```
├── index.html, parcours.html, competences.html, projets.html,
│   exterieur.html, bilan.html, mentions_legales.html, 404.html
├── style/style.css        # feuille de style unique
├── script.js              # animations
├── terminal.js            # terminal interactif (accueil)
├── init.js                # chargé avant l'affichage (anti-clickjacking)
├── font/                  # Space Grotesk (woff2)
├── image/                 # images, miniatures WebP, favicons
├── docs/                  # CV en PDF
├── .well-known/security.txt
├── robots.txt, sitemap.xml, _headers, .nojekyll
```

## Lancer le site en local

```bash
git clone https://github.com/hugo-diniz/hugo-diniz.github.io.git
cd hugo-diniz.github.io
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

## Déploiement

Publication automatique par GitHub Pages depuis la branche `main`, dossier racine (*Settings → Pages*), avec HTTPS forcé.

## Crédits

- Conception et développement : Hugo Diniz.
- Photographies sportives : © Hugo Diniz.
- Logo de l'IUT de Blagnac : propriété de l'IUT de Blagnac.
- Police : [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk), licence SIL Open Font.

© 2026 Hugo Diniz — tous droits réservés.
