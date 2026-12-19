# Amplio Whiteboard

**Tableau blanc pensé pour les cours particuliers de mathématiques.** Écris au stylet, explique, puis donne un exercice en un minimum de gestes. Partage la fenêtre dans Zoom : le cours part chez l’élève en PDF.

Amplio Whiteboard est un logiciel pour Windows, macOS et Linux. Pas de compte, de serveur ni de suivi : tes cahiers restent sur ton ordinateur.

*English below.*

![Le tableau d’Amplio Whiteboard](docs/captures/01-tableau.png)

## Télécharger

Télécharge `Amplio-Setup-3.4.1.exe` (Windows), `Amplio-3.4.1.dmg` (macOS) ou `Amplio-3.4.1.AppImage` (Linux) sur la page **[Releases](../../releases)**.

Le setup n’est pas signé. Si Windows affiche « Windows a protégé votre ordinateur » : « Informations complémentaires », puis « Exécuter quand même ».

Variante `Amplio-Setup-3.4.1-sans-modele.exe` : sans le modèle de lecture des formules, dont les auteurs n’indiquent pas la licence ; la fenêtre Formule explique comment l’importer une fois depuis la page d’ink-on.

Guide complet (vérification, tablette, mise à jour, emplacement des cahiers) : [docs/INSTALLER.md](docs/INSTALLER.md).

## Ce que fait Amplio Whiteboard

- **Écriture au stylet** : pression et lissage réglables. Tablettes graphiques (XP-Pen, Wacom, Huion…), souris, écran tactile. Les touches de la tablette se règlent en les pressant.
- **Outils de tableau** : gomme, surligneur, laser, sélection, formes, texte tapé, pages lignées ou quadrillées, import de PDF, images collées, zoom à deux doigts.
- **Grapheur** dans l’esprit de GeoGebra : fonctions, curseurs animés, figures, tangentes, dérivées, intégrales, sommes de Riemann, axes étirables. 13 modèles de cours du collège à la terminale. Le graphe se pose sur le tableau en vectoriel.
- **Calculatrice** dans la fenêtre du grapheur : historique, degrés ou radians, fractions.
- **Formules manuscrites** : encadre une formule, Amplio Whiteboard propose son LaTeX. La reconnaissance tourne sur l’ordinateur.
- **Programmes et exercices** : programmes officiels français (collège, lycée) et américains (Common Core, AP), banque d’exercices avec recherche, 103 fiches de cours en PDF. Un exercice collé montre ses outils et son corrigé ; épinglé, on peut écrire dessus.
- **Suivi** : profils d’élèves, objectifs, devoirs, minuteur, mode « cours en direct ».
- **Export et sauvegarde** : cours en PDF ou page en PNG, sur fond clair ou sombre ; sauvegarde complète dans un fichier `.amplio`.

| | |
|---|---|
| ![Thème sombre](docs/captures/02-theme-sombre.png) | ![Exercice, corrigé et outils](docs/captures/04-exercice-outils-corrige.png) |
| ![Cercle trigonométrique](docs/captures/06-cercle-trigonometrique.png) | ![Sommes de Riemann](docs/captures/07-sommes-de-riemann.png) |
| ![Pythagore](docs/captures/05-grapheur-pythagore.png) | ![Calculatrice](docs/captures/08-calculatrice.png) |

## Vie privée

Amplio Whiteboard n’utilise ni micro ni caméra, n’a pas de compte et n’envoie rien sur Internet : sa politique de sécurité bloque toute connexion extérieure. Le professeur reste responsable de ce qu’il note sur ses élèves ; mieux vaut des pseudonymes. Détails : [PRIVACY.md](PRIVACY.md).

## Pour les développeurs

Code en HTML, CSS et JavaScript, sans compilation ni dépendance distante. L’application est dans `dist/`, le logiciel de bureau (Electron) dans `desktop/` ; npm ne sert qu’à fabriquer le setup et aux outils de format (`tools/lint/`).

Le modèle de lecture des formules (environ 19 Mo) et les fiches PDF ne sont pas dans Git : `node tools/modele.cjs` télécharge le modèle et vérifie son empreinte ; les fiches PDF sont jointes à chaque version (ou `node tools/fiches/build.mjs`).

```sh
node tools/modele.cjs          # modèle de lecture des formules (touche R), une fois
node tools/lint.cjs            # format (Prettier) et règles (ESLint) du code
node tests/recognition.cjs     # tests unitaires (Node.js 20 ou plus)
node tests/smoke.mjs           # test navigateur : Chrome ou Edge sans interface
node tools/pwa.cjs             # après modification de dist : met à jour la liste hors ligne
node tools/release.cjs --check # contrôles (licences, CSP, données privées, version)
node tools/desktop.cjs         # setup du logiciel dans desktop/out/ (ou Construire-le-setup.cmd)
node tests/desktop.mjs         # test du logiciel de bureau
node tools/captures.mjs        # captures d’écran de docs/captures
python3 lancer.py              # serveur local pour le développement : http://127.0.0.1:4173/
```

Architecture : [CLAUDE.md](CLAUDE.md). Contribution : [CONTRIBUTING.md](CONTRIBUTING.md). Failles : [SECURITY.md](SECURITY.md).

## Signature du code (Code signing policy)

Les installateurs sont fabriqués par GitHub Actions depuis ce dépôt (`.github/workflows/desktop.yml`), testés, puis accompagnés d’une attestation de provenance : `gh attestation verify <fichier> --repo <propriétaire>/<dépôt>` confirme qu’un fichier vient de ce workflow et de ce code.

Ils ne sont pas encore signés. Une fois le projet accepté par SignPath Foundation, la ligne suivante s’appliquera : *Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org).*

- Auteurs et relecteurs : les membres du dépôt. Approbation de chaque signature : le propriétaire du dépôt.
- Vie privée : ce programme ne transmet aucune information à d’autres systèmes en réseau, sauf demande expresse de son utilisateur (liens ouverts dans le navigateur). Voir [PRIVACY.md](PRIVACY.md).

Détails : [docs/SIGNATURE.md](docs/SIGNATURE.md).

## Licences

- Code : [AGPL-3.0-or-later](LICENSE). Une version modifiée distribuée ou mise en ligne doit publier son code.
- Contenus pédagogiques (fiches, exercices) : [CC BY-SA 4.0](CONTENT-LICENSE).
- Composants tiers (KaTeX, PDF.js, ONNX Runtime, ink-on, polices, Electron) : voir [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Zoom, GeoGebra, XP-Pen, Wacom et Huion sont cités à titre descriptif ; le projet n’est lié à aucun d’eux.

**IA** : les exercices et leurs corrigés ont été rédigés avec l’aide d’une IA, puis relus par l’auteur. L’IA a aussi aidé à déboguer et à écrire une partie du code.

---

## English

**A bilingual maths whiteboard for one-to-one tutoring.** Write with a pen, explain, then set an exercise in as few gestures as possible. Share the window in Zoom; the lesson goes to the student as a PDF.

Amplio Whiteboard is desktop software for Windows, macOS and Linux. No account, no server, no tracking: notebooks stay on your computer.

**Download:** `Amplio-Setup-3.4.1.exe` (Windows), `Amplio-3.4.1.dmg` (macOS) or `Amplio-3.4.1.AppImage` (Linux) on the **[Releases](../../releases)** page. The setup is unsigned: on “Windows protected your PC”, click “More info”, then “Run anyway”. Guide: [docs/INSTALLER.md](docs/INSTALLER.md). `Amplio-Setup-3.4.1-sans-modele.exe` leaves out the formula model, whose licence its authors do not state; the Formula window explains how to import it once from the ink-on page.

**Code signing policy:** installers are built and tested by GitHub Actions from this repository, with a provenance attestation (`gh attestation verify <file> --repo <owner>/<repo>`). They are not signed yet; once accepted by SignPath Foundation: *Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org).* Committers and reviewers: repository members; approver of each signature: the repository owner. Privacy: this program does not transfer any information to other networked systems unless specifically requested by the user. Details: [docs/SIGNATURE.md](docs/SIGNATURE.md).

Features:

- Pen input with pressure and smoothing; eraser, highlighter, laser, selection, shapes, typed text, PDF import.
- GeoGebra-style grapher: sliders, tangents, derivatives, integrals, Riemann sums, stretchable axes, 13 course models, calculator.
- On-device handwritten formula recognition to LaTeX.
- French and US curricula, exercise bank with worked solutions; pinned exercises you can write on.
- Student profiles, homework, timer; PDF or PNG export on light or dark paper; full `.amplio` backups.

**Licences:** code under AGPL-3.0-or-later, teaching content under CC BY-SA 4.0, third-party components under their own licences ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)). Privacy: [PRIVACY.md](PRIVACY.md). Contributing: [CONTRIBUTING.md](CONTRIBUTING.md).

**AI:** the exercises and their solutions were written with the help of AI, then reviewed by the author. AI also helped debug the app and write part of the code.
