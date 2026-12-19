# Journal des modifications

Ce fichier suit le format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le [versionnage sémantique](https://semver.org/lang/fr/).

## [3.4.1] - 2026-12-19

### Corrigé

- Test du logiciel construit sous Linux : le plein écran n’est plus vérifié dans l’écran virtuel de la CI, qui n’a pas de gestionnaire de fenêtres (il l’est toujours sous Windows). Le logiciel est identique à la 3.4.0.

## [3.4.0] - 2026-12-19

### Ajouté

- Écrire à la main au lieu de taper : dans le grapheur, un appui du stylet sur la saisie (ou le bouton crayon à côté) ouvre un petit cadre d’écriture ; la formule est lue sur l’ordinateur, jusqu’à quatre lectures sont proposées et celle choisie s’ajoute au graphe. Même cadre pour un texte au tableau : commencé au stylet, il s’ouvre tout de suite (sans clavier à l’écran) ; bouton crayon de la barre du texte sinon. Le cadre s’agrandit par son coin.
- Bouton Quitter (power) à droite du bandeau, dans le logiciel : tout est enregistré avant de fermer ; pendant un cours, une question évite de quitter par erreur.

### Modifié

- Le bouton latéral du stylet (clic droit) gomme maintenant des traits entiers ; les réglages qui gardaient la petite gomme carrée par défaut passent une fois à la gomme trait (le choix reste dans « Tablette et stylet »).
- Encre bleue des stylos du bas plus foncée sur le thème clair (le bleu clair reste sur le thème sombre).
- Épaisseur du stylo par défaut : 2 (au lieu de 3), une fois pour les réglages existants.
- Le logiciel s’ouvre en plein écran (F11 pour en sortir).
- Menu du laser plus compact.

### Note

- La lecture vise les maths : pour du texte, les mots courts et les formules marchent mieux que les phrases ; les accents et les espaces entre les mots ne sont pas reconnus (chaque lecture choisie s’ajoute après une espace).

## [3.3.1] - 2026-12-19

### Modifié

- Le profil d’exemple s’affiche « Léa (Exemple) », aussi dans les installations existantes.
- Le nom complet « Amplio Whiteboard » dans le logiciel (titre de la fenêtre, menus, messages, noms des PDF et PNG exportés), dans le raccourci et la liste des programmes de Windows, et dans la documentation. Le dossier d’installation et celui des données ne changent pas : les cahiers restent en place.
- Versions macOS (`.dmg`) et Linux (`.AppImage`) jointes à chaque publication, fabriquées et testées par GitHub Actions.

### Corrigé

- Ouvrir le grapheur juste après la fermeture d’une autre fenêtre ne le vide plus (événement de fermeture tardif).
- Liste hors ligne identique quelle que soit la fin de ligne des fichiers (Windows ou Git).

## [3.3.0] - 2026-12-18

### Ajouté

- Grapheur : un appui long sur un axe l’étire (glisser vers le haut ou le bas pour l’axe des ordonnées, sur le côté pour celui des abscisses) ; double-clic sur l’axe pour revenir à la même unité sur les deux axes. Le graphe capturé au tableau garde cet étirement.
- Écrire sur un exercice épinglé : avec le stylo, le surligneur, les formes ou la gomme, le trait se pose sur la carte épinglée et la suit (il reste avec l’exercice une fois détaché, et part dans l’export). La carte se déplace par sa poignée.
- Export sur fond clair ou sombre, au choix, pour le PDF comme pour le PNG ; lignes, quadrillage ou points de la page dans l’export (option). Le PNG peut être copié pour le coller dans le chat Zoom ou un e-mail.
- Supprimer une page (menu des pages).

### Modifié

- « Effacer cette page » retire seulement les dessins, textes et éléments collés : la page, son fond PDF et son papier restent.
- Curseurs du tableau : les mêmes dessins que la barre d’outils de gauche (crayon, surligneur à sa couleur, texte, formes, formule).
- Grapheur : remplacer la figure par un modèle ou tout effacer se confirme dans la fenêtre du grapheur, sans boîte de dialogue du navigateur ou du système.
- PDF : en-tête avec la date, pages A4 paysage pleine page, dessins plus nets.
- Logiciel de bureau (Windows) : les cahiers, documents et fichiers en cache sont enregistrés dans le sous-dossier « data » du dossier d’installation (copie unique des cahiers d’une version précédente). Les mises à jour gardent ce dossier ; la désinstallation demande s’il faut le supprimer.

### Corrigé

- Lecture des formules : un fichier du modèle absent n’est plus gardé en cache comme s’il était valide (la touche R restait en échec même après avoir ajouté le modèle).
- Une carte épinglée (ou la carte des outils) déplacée ou redimensionnée deux fois de suite revenait à sa première position.
- Logiciel de bureau : la fenêtre ne s’ouvre plus hors de l’écran quand l’écran où elle était a été débranché ; une adresse mal formée ne fait plus échouer le serveur interne.

### Projet

- Code formaté (Prettier) et vérifié (ESLint) : `node tools/lint.cjs`, aussi en intégration continue. Outils dans `tools/lint/`, l’application n’a toujours pas besoin de npm.
- Le modèle de lecture des formules et le WebAssembly d’ONNX Runtime ne sont plus dans Git : `node tools/modele.cjs` les télécharge et vérifie leur SHA-256 (`tools/modele.json`). Les fiches PDF ne sont plus dans Git non plus : elles sont jointes à chaque version.
- Contrôle de la banque d’exercices générée (`node tools/fiches/exercices.cjs --check`) dans les contrôles de version.
- Les installateurs macOS et Linux sont testés après leur fabrication, dans GitHub Actions. Chaque installateur reçoit une attestation de provenance ; une étiquette de version crée une release en brouillon. Signature Windows prête à brancher : SignPath Foundation ou certificat (docs/SIGNATURE.md).
- Setup sans les poids du modèle (`Amplio-Setup-<version>-sans-modele.exe`, `node tools/desktop.cjs --sans-modele`) : la fenêtre Formule propose d’importer une fois les trois fichiers publiés par ink-on, reconnus par leur SHA-256 ; Amplio Whiteboard ne se connecte toujours à rien.
- Le grapheur est réparti en trois scripts : `geo.js` (objets et vue), `geo-window.js` (fenêtre), `geo-calc.js` (aperçu LaTeX et calculatrice).

## [3.2.0] - 2026-12-18

### Ajouté

- Outil Sélection (flèche, touche A), en tête de la barre d’outils au-dessus de Déplacer : un cadre prend ce qu’il contient, un toucher prend le trait visé, un appui long prend le mot entier. Barre au-dessus de la sélection : quatre encres, plus petit / plus grand (aussi S et D), supprimer.
- Séparation d’un graphe fusionné : pendant l’appui long, le bouton « Séparer en N graphes » rend les graphes d’avant la fusion, côte à côte.
- Nouveau logo d’application (icônes du site, de l’application installée et du logiciel de bureau), généré par `node tools/icons.mjs` depuis `tools/logo/amplio-logo.png`.
- Encadrés « Outils » (jaune, ampoule) avant chaque corrigé des 103 fiches : formules et notions utiles, avec renvoi à la partie du cours. Dans l’application : appui long sur un exercice collé → Outils, Corrigé, Épingler ; un lien des outils ouvre la partie du cours (`dist/courses.json`). Aussi dans les cartes du Programme.
- Épingler un exercice collé (épingle en haut à droite) : il reste fixe à l’écran quand le tableau bouge ou zoome ; carte déplaçable et redimensionnable.
- Surligneur à la taille de l’écriture : il mesure la ligne manuscrite sous le stylet (option « Taille selon l’écriture » de son menu, active par défaut).
- Formes : triangle (isocèle) et triangle rectangle (angle droit au point de départ, côtés réglés par le glissé, marque d’angle droit). Un toucher avec l’outil Formes sur une forme ou un trait le sélectionne : couleur, épaisseur du trait (S et D), trait continu, en tirets ou en pointillés.
- Outil Texte : on écrit directement sur le tableau, avec une barre qui suit sous le texte (gras, italique, police sans empattement, manuscrite ou avec empattement, taille, couleur, symboles) ; Entrée valide, Maj+Entrée va à la ligne, Échap annule, un toucher sur un texte le rouvre.
- Grapheur : modèles de cours (Pythagore : les carrés et une démonstration ; fonction affine ; forme canonique ; nombre dérivé et tangente ; intégrale et aire ; cercle trigonométrique), avec une explication sur le graphe. Un point peut suivre des curseurs (B = (a ; 0), M = (cos(t) ; sin(t))).
- Grapheur : nouveaux modèles groupés par niveau (Thalès ; sécante ; variations ; exponentielle et logarithme ; sommes de Riemann ; loi normale). Cercle trigonométrique animé : angle affiché en radians et en degrés, cos et sin qui suivent le point. Riemann : rectangles inférieurs et supérieurs qui encadrent l’intégrale quand n augmente.
- Grapheur : angles (Angle(A ; O ; B)), sommes de Riemann (SommeGauche, SommeDroite, SommeMilieu, SommeSup, SommeInf) et légendes à valeurs calculées ({expression}) qui suivent les curseurs. Un point défini par des curseurs se déplace à la main : les curseurs suivent.
- Onglet Calculatrice dans la fenêtre du grapheur : historique, degrés ou radians, réutilise les curseurs et fonctions du graphe, résultat en fraction quand c’est simple.
- Grapheur : appui long sur un objet → couleur, épaisseur (taille d’un point), tirets ou pointillés, nom, masquer, supprimer. Clic droit (bouton latéral) gomme les objets touchés, clic molette déplace la vue, comme au tableau.

### Modifié

- Zone de lecture LaTeX et cadre de sélection en gris neutre, comme l’outil choisi à gauche, au lieu de l’orange.
- Stylet très léger : un contact perdu quelques millisecondes ne coupe plus le trait en pointillés ; le trait continue (une seule annulation).
- Surligneur refait : pointe biseautée, bande lisse et régulière (même lissage que le stylo), sans surépaisseur là où il repasse, texte toujours net dessous ; un trait presque droit est redressé (à l’horizontale s’il en est proche). Couleurs propres au surligneur dans son menu : jaune, vert, rose, bleu, orange.
- Traînée du laser beaucoup plus brève (environ 0,5 s), lissée par une « boule » de 9 px (le trait ne suit qu’une fois le stylet éloigné) : tracé bien plus lisse.
- Boutons du stylet par défaut : bouton latéral (clic droit) = petite gomme carrée de 10 px qui découpe ; clic molette (2e bouton) = déplacer le tableau. Les réglages enregistrés avec les anciens défauts passent aux nouveaux une fois.
- Le crayon reste visible pendant un trait au stylet (Windows masque le curseur quand le stylet touche la tablette).
- Thème clair : lignes et quadrillage plus visibles qu’avant, à mi-opacité pour ne pas gêner l’écriture.
- Les outils d’un exercice s’ouvrent dans leur propre petit encadré jaune, fixe à l’écran comme une note épinglée (déplaçable, redimensionnable, croix pour fermer), au lieu d’une colonne dans l’exercice. Le corrigé reste sous l’énoncé, masqué par défaut.
- Bandeau : logo et chapitre à gauche ; minuteur (largeur fixe, les boutons ne bougent plus), Programme, thème, langue, téléchargement et « Lancer le cours » (vert) à droite.
- Pictogramme du stylo : crayon jaune d’origine pour l’encre noire ou blanche ; avec le rouge, le vert ou le bleu, tout le crayon prend la couleur de l’encre.
- Menu de la gomme simplifié : pictogramme, case « Trait entier » et curseur de taille ; la plus petite taille par défaut.
- Boutons choisis sur fond gris neutre partout (grapheur compris), plus jamais orange.
- Grapheur en orange (points, courbes, sélection) au lieu du bleu et du violet ; symboles des outils plus grands.

## [3.1.0] - 2026-12-17

### Ajouté

- Application installable (PWA) qui fonctionne hors ligne sur Windows, macOS, Linux et ChromeOS, avec un service worker.
- Sauvegarde complète au format `.amplio` (export et import), et demande de stockage persistant au navigateur.
- Logiciel de bureau pour Windows (setup `.exe`), macOS (`.dmg`) et Linux (`.AppImage`), avec son propre moteur d’affichage : aucun navigateur nécessaire. Export PDF direct dans un fichier, ouverture des sauvegardes `.amplio` par double-clic, plein écran avec F11.
- Tracé du stylet plus fluide : cuisson progressive du trait et enregistrement au premier moment libre plutôt qu’à chaque lever du stylet.
- Fenêtre temporaire `tools/infos.py` (Remplir-les-infos.cmd) pour compléter contacts et mentions dans les documents.
- Zoom et déplacement à deux doigts sur écran tactile ; sur pavé tactile, défilement pour déplacer et pincement pour zoomer.
- Rappel discret d’exporter une sauvegarde après 14 jours sans sauvegarde.
- Installation d’Amplio Whiteboard depuis la fenêtre À propos ; ouverture des fichiers `.amplio` par l’application installée (Chrome, Edge).
- En-têtes de sécurité pour une version hébergée (`dist/_headers`) et intégration continue sur Linux, Windows et macOS.
- Grapheur enrichi, façon GeoGebra : curseurs animés, commandes Segment, Droite, Vecteur, Cercle, Polygone, Milieu, Tangente, Intégrale (aire colorée), Racine, Extremum, Intersection et Fonction sur un intervalle.
- Aperçu de graphe pour chaque proposition de formule, et fusion de graphes par glisser-déposer.
- Banque d’exercices avec recherche par mots-clés dans le Programme.
- Mode cours en direct : boutons Lancer et Terminer, pastille verte pendant le cours.
- Laser avec traînée lumineuse.
- Curseur propre à chaque outil.
- Réglage des touches de la tablette, détectées directement depuis la tablette.
- Documents open source : licences, confidentialité, contribution, sécurité.
- Scripts de lancement pour macOS et Linux, contrôles de version et tests navigateur.

### Modifié

- Lissage et pression du stylet.
- Thème clair plus contrasté.
- Outil choisi affiché sur un fond neutre.
- Gomme ronde à intérieur blanc.
- Fenêtres à en-tête fixe, qui se ferment par un clic à l’extérieur.

### Supprimé

- Prédiction du tracé : la pointe devinée se voyait et tremblait.

- Vue élève et synchronisation entre onglets. Une seule vue reste, celle du professeur, partagée dans Zoom.
- Question flash : elle se pose désormais au tableau (« Poser au tableau ») ou se donne en devoir (« Donner en devoir »).

## [3.0.0]

Version de départ, non publiée séparément.
