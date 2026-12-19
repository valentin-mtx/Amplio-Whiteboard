# Rédiger les fiches de cours Amplio

Les fiches servent au professeur particulier de maths qui utilise Amplio, pendant ses cours sur Zoom. Chaque fiche : un cours court mais complet, puis trois exercices corrigés. Elles sont générées en PDF à partir de fragments HTML.

## Où écrire

- Une fiche = `Fiches de cours/_sources/<niveau>/NN-titre-court.html` (NN = 01, 02… selon l’ordre de progression du programme ; titre-court en minuscules sans accents, mots séparés par des tirets).
- N’écris rien hors de ton dossier de niveau. Ne modifie pas `tools/` ni `dist/`.
- Le titre du PDF est le texte du `<h1>`. Le niveau (« Collège · 6e »…) est ajouté automatiquement : ne le répète pas.

## Contenu attendu

1. **Cours** (1,5 à 3 pages A4) : rapide à lire, intéressant, abordable, mais **exhaustif sur les définitions, propriétés et formules** du chapitre au niveau visé. Une phrase d’intro indique à quoi sert la notion. Sections numérotées (`<h2>1. …</h2>`), exemples rédigés, méthode si utile. Termine par un encadré « À retenir » qui récapitule les formules.
2. **Trois exercices** progressifs : application directe, exercice intermédiaire, petit problème ou exercice de réflexion. Énoncés précis, données chiffrées réalistes.
3. **Trois corrigés** rédigés proprement, étape par étape, avec la justification attendue d’un élève de ce niveau et une conclusion claire. Vérifie chaque calcul deux fois.

Ton : clair, bienveillant, sans jargon inutile. Notations françaises : virgule décimale (LaTeX `3{,}5`), points `A(1\,;\,3)`, intervalles `[a\,;\,b]`, `\mathbb{R}`, `\ln`, etc. Respecte strictement le programme officiel du niveau : rien hors programme, sauf une remarque explicitement signalée.

## Format HTML (fragment, sans `<html>`/`<body>`)

Référence : `tools/fiches/modele.html`. Structure obligatoire :

```html
<h1>Titre du chapitre</h1>
<p class="intro">Une ou deux phrases d’introduction.</p>
<h2>1. Première partie</h2>
<p>Texte…</p>
<div class="def"><p><b>Définition.</b> …</p></div>
<div class="prop"><p><b>Propriété.</b> …</p></div>        <!-- ou class="thm" pour un théorème, class="formule" pour un formulaire -->
<div class="methode"><p><b>Méthode.</b> …</p></div>
<div class="exemple"><p><b>Exemple.</b> …</p></div>
<div class="remarque"><p><b>Remarque.</b> …</p></div>
<div class="retenir"><p><b>À retenir.</b> …</p></div>
<section class="exercices"><h2>Exercices</h2>
  <div class="exercice"><h3>Exercice 1 · Titre court</h3> … </div>
  <div class="exercice"><h3>Exercice 2 · …</h3> … </div>
  <div class="exercice"><h3>Exercice 3 · …</h3> … </div>
</section>
<section class="corriges"><h2>Corrigés</h2>
  <div class="indice"><h3>Outils pour l’exercice 1</h3><ul><li data-sec="2">…</li></ul></div>
  <div class="corrige"><h3>Corrigé de l’exercice 1</h3> … </div>
  <div class="indice"><h3>Outils pour l’exercice 2</h3><ul>…</ul></div>
  <div class="corrige"><h3>Corrigé de l’exercice 2</h3> … </div>
  <div class="indice"><h3>Outils pour l’exercice 3</h3><ul>…</ul></div>
  <div class="corrige"><h3>Corrigé de l’exercice 3</h3> … </div>
</section>
```

### Encadrés « Outils » (indices, en jaune)

Juste avant chaque corrigé, un `<div class="indice">` donne les **outils nécessaires** pour résoudre l’exercice, sans le résoudre : formules à utiliser, propriétés, notions, méthode en une ligne (ex. « Conjugué : $\overline{a+ib}=a-ib$ », « $a^m\times a^n=a^{m+n}$ », « Pythagore dans un triangle rectangle »). Deux à cinq puces courtes (`<li>`, une ligne chacune si possible), sans aucun résultat numérique de l’exercice.

- Titre : `<h3>Outils pour l’exercice N</h3>`.
- Chaque puce qui renvoie à une partie numérotée du cours de la fiche porte `data-sec="N"` (N = numéro du `<h2>N. …</h2>`). Pour une partie d’une autre fiche du même niveau : `data-fiche="03-nom-du-fichier" data-sec="N"` (nom du fichier sans `.html`). Une notion d’un niveau antérieur, absente des fiches, n’a pas d’attribut.
- Aucun autre attribut. Le PDF ajoute lui-même le lien « cours § N » et l’ampoule.

La feuille de style gère les couleurs (titres rouges, texte noir, exercices bleus, corrigés rouges, sur une nouvelle page) : **n’ajoute aucun attribut `style`, aucune balise `<style>`, `<script>`, `<img>`, `<link>` ni URL**.

- Maths en LaTeX compatible KaTeX : `$…$` en ligne, `$$…$$` centré. `\dfrac` dans le texte pour des fractions lisibles. `\begin{cases}`, `\begin{aligned}` et `\begin{pmatrix}` sont acceptés. Un dollar littéral s’écrit `\$`.
- Hors formule, écris `&lt;` et `&gt;` pour < et >. Dans une formule, `<` et `>` peuvent être écrits tels quels.
- Tableaux : `<table>` simple (valeurs, signes, variations ; flèches `$\nearrow$` / `$\searrow$`).
- Figures : `<figure><svg viewBox="…" width="…">…</svg><figcaption>…</figcaption></figure>`, SVG simple et juste (repère, triangle, solide…), sans `style` : utilise `stroke`, `fill`, `stroke-width`, `font-size`. Une à trois figures par fiche, quand elles aident vraiment.
- Listes `<ul>`/`<ol>`, gras `<b>`, italique `<i>`. Toutes les balises doivent être fermées.

## Vérifier

Après chaque fiche, depuis la racine du projet :

```
node tools/fiches/check.cjs <niveau>
```

Corrige jusqu’à « 0 en erreur » (erreurs LaTeX, balises, nombre d’exercices, de corrigés et d’encadrés indice, renvois data-sec). Ne lance pas `build.mjs` : le coordinateur génère les PDF à la fin.

## Compte rendu final

Réponds brièvement : liste des fichiers créés avec leur titre, et les points du programme volontairement laissés de côté (s’il y en a).
