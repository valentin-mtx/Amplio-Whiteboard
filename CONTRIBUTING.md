# Contribuer à Amplio Whiteboard

Merci de contribuer à Amplio Whiteboard ! Le projet vise la simplicité : un tableau de maths qui tourne dans le navigateur, sans compilation, sans serveur ni compte.

## Philosophie

- **Simple** : HTML, CSS et JavaScript, sans compilation ni dépendance npm. Le site statique du dossier `dist` se modifie directement. npm ne sert qu’aux outils : setup (`desktop/`) et format (`tools/lint/`).
- **Local** : les données restent dans le navigateur de l’utilisateur.

## Lancer le projet

Depuis la racine du dépôt :

- Python : `python3 lancer.py`
- Windows : double-cliquer sur `Lancer-Amplio.cmd`
- Linux : `./lancer.sh`
- macOS : double-cliquer sur `Lancer-Amplio.command`

Puis ouvrir http://127.0.0.1:4173/.

Pour la lecture des formules (touche R), télécharger une fois le modèle : `node tools/modele.cjs`. Il n’est pas dans Git (environ 19 Mo, empreintes SHA-256 dans `tools/modele.json`). Sans lui, tout le reste fonctionne.

## Structure

`CLAUDE.md` décrit l’architecture (rôle de chaque script, ordre de chargement, stockage). Lisez-le avant une modification importante.

Contenus pédagogiques : `Fiches de cours/_sources/`, `tools/fiches/`, `dist/exercises.json`, `dist/mvp.html` et `dist/parabole.pdf`.

### Fichiers générés, versionnés exprès

Le site n’a pas d’étape de compilation : il doit tourner tel quel depuis le dépôt. Ces fichiers sont donc produits par un outil **et** gardés dans Git. Ne pas les modifier à la main ; les contrôles (`node tools/release.cjs --check`, aussi en CI) refusent une copie périmée.

| Fichier | Produit par | Après |
|---|---|---|
| `dist/sw.js` (listes `SHELL`, `ASSETS` et versions) | `node tools/pwa.cjs` | toute modification de `dist` |
| `dist/exercises.json`, `dist/courses.json` | `node tools/fiches/exercices.cjs` | modification d’une fiche de `_sources` |
| `dist/icons/*.png`, `dist/favicon-32.png`, `desktop/build/icon.png` | `node tools/icons.mjs` | changement du logo |
| `docs/captures/*.png` | `node tools/captures.mjs` | changement visible de l’interface |

Hors de Git : le modèle de lecture des formules et le WebAssembly d’ONNX Runtime (`node tools/modele.cjs`), les fiches PDF (`node tools/fiches/build.mjs`, jointes aux versions).

### Abréviations courantes

Le code est dense ; ces noms reviennent partout.

| Nom | Sens |
|---|---|
| `S` | état de la séance (pages, titre, réglages du cours), enregistré dans localStorage |
| `p`, `current()` | une page, la page affichée ; `p.items` ses éléments |
| `o` | un élément de page : trait (`pen`, `marker`), forme, `text`, `note` (exercice collé), `graph`, `image` |
| `pts` | points d’un trait `[x, y, pression]`, en unités du tableau |
| `g`, `sc` | un objet du grapheur, une scène (`sc.objs`, `sc.view`) |
| `k`, `unit`, `uy` | échelle ; unité en x, unité en y (axes étirés : `ry`) |
| `L`, `T`, `R`, `B`, `W`, `H` | bords et taille d’un cadre (gauche, haut, droite, bas, largeur, hauteur) |
| `en(a, b)` | texte anglais `a`, français `b` selon la langue |
| `esc(s)` | échappe un texte avant de l’insérer en HTML |
| `commit`, `save`, `saveSoon` | annulation et enregistrement (voir `CLAUDE.md`) |

## Règles de code

- Respecter l’**ordre des scripts** de `dist/index.html`. Ne pas convertir un fichier seul en module.
- **Format** : `node tools/lint.cjs` formate avec Prettier (120 colonnes, guillemets simples, sans point-virgule) puis vérifie avec ESLint. Les noms déclarés au premier niveau d’un script sont visibles des autres : la configuration (`tools/lint/eslint.config.mjs`) les calcule seule.
- Pas de **dépendance npm** dans l’application, ni de bibliothèque chargée depuis un CDN.
- Pas de **ressource externe** : polices, scripts et modèles restent locaux.
- Pas de **télémétrie** ni de service distant (reconnaissance, polices, CDN) sans discussion préalable.
- Passer tout texte utilisateur inséré en HTML par `esc()`.
- Conserver les clés de stockage historiques (« tandem-v1 », « tandem-v2: ») ou fournir une migration testée.
- Garder les deux thèmes (clair, et sombre gris #141414) avec l’accent orange.
- Respecter les réglages de l’utilisateur : ne pas les réinitialiser lors d’une mise à jour.

## Vérifications avant d’envoyer

1. Format et règles : `node tools/lint.cjs` (la CI lance `node tools/lint.cjs --check`).
2. Tests unitaires : `node tests/recognition.cjs` (Node.js 20 ou plus).
3. Tests navigateur : `node tests/smoke.mjs` (Chrome sans interface).
4. Après modification de `dist` : `node tools/pwa.cjs` (liste de fichiers du service worker).
5. Test manuel : les deux thèmes, les deux langues, console sans erreur.
6. Matériel si possible : tablette graphique, souris, écran tactile, plusieurs navigateurs.

Version complète : `node tools/release.cjs` (contrôles et archive zip).

## Contenus pédagogiques

Sous licence CC BY-SA 4.0 (fichier `CONTENT-LICENSE`).

- Fiches et exercices rédigés avec l’aide d’une IA : à relire avant diffusion.
- Citer et vérifier les sources officielles des programmes.
- Vérifier la structure avec `node tools/fiches/check.cjs`, puis générer les PDF avec `node tools/fiches/build.mjs`.

## Traductions

Ajouter chaque nouveau texte en français et en anglais, avec `en(anglais, français)`. Relire les deux langues.

## Signaler un bug

Utiliser le formulaire de ticket « Bug » dans l’onglet Issues. Indiquer le système, le navigateur, le périphérique et les étapes pour reproduire le problème.

**Ne jamais joindre de données personnelles d’élèves** (noms, photos, notes, fichiers `.amplio` contenant de vraies données).

Pour une idée, utiliser le modèle « Fonctionnalité ». Pour une faille de sécurité, suivre `SECURITY.md` et ne pas la publier dans un ticket public.

## Signature DCO

Les contributions suivent la certification d’origine (DCO). Signer chaque commit avec `git commit -s`, qui ajoute une ligne « Signed-off-by » au message.

## Code de conduite

Le projet suit le Contributor Covenant 2.1 (`CODE_OF_CONDUCT.md`).

## Licences

- Code : AGPL-3.0-or-later (`LICENSE`).
- Contenus pédagogiques : CC BY-SA 4.0 (`CONTENT-LICENSE`).
- Composants tiers : licences listées dans `THIRD_PARTY_NOTICES.md`.

---

## English summary

Amplio Whiteboard is a bilingual maths whiteboard for private tutoring. It runs in the browser, with no build step, no npm dependency, no external resource and no telemetry.

- Run locally with `python3 lancer.py` (or the launcher for your system), then open http://127.0.0.1:4173/. For formula reading, download the model once with `node tools/modele.cjs` (not stored in Git; SHA-256 pinned in `tools/modele.json`).
- Format and lint with `node tools/lint.cjs` (Prettier, ESLint; tools in `tools/lint/`, the app itself needs no npm).
- Generated files are kept in Git on purpose, since the site has no build step: `dist/sw.js` (`node tools/pwa.cjs`), `dist/exercises.json` and `dist/courses.json` (`node tools/fiches/exercices.cjs`). CI rejects stale copies. PDF sheets are not in Git: they are attached to each release.
- Read `CLAUDE.md` for the architecture. Respect the script load order in `dist/index.html`.
- Translate texts with `en(English, French)` and escape user text with `esc()`.
- Keep the historical storage keys or provide a tested migration. Keep both themes.
- Before submitting, run `node tests/recognition.cjs`, `node tests/smoke.mjs`, and `node tools/pwa.cjs` after changing `dist`. Test both themes and both languages by hand, and check the console.
- Learning content is under CC BY-SA 4.0 and was drafted with AI help: please review it.
- Sign commits with `git commit -s` (DCO). Follow the Code of Conduct (Contributor Covenant 2.1).
- Report security issues privately, as described in `SECURITY.md`.
