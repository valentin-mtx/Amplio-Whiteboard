// Programmes officiels de mathématiques, onglet réservé à la vue prof.
// Les contenus restent dans la langue du programme ; l’interface suit en(anglais, français).
// Sources : BO n° 16 du 17-04-2025 (cycle 3), BO n° 10 du 5-03-2026 (cycle 4), BO n° 14 du 2-04-2026 (lycée),
// programmes de terminale de 2019, Common Core State Standards et descriptions de cours du College Board.
Object.assign(paths, { curriculum: 'M4 4h11l5 5v11H4ZM15 4v5h5M8 13h8M8 17h5M8 9h3' })
const CURRICULA = {
  fr: {
    source: () =>
      en(
        'Summaries of the official texts in force in 2026–2027. Check details in the Bulletin officiel and on Éduscol.',
        'Synthèse des textes officiels en vigueur en 2026-2027. Pour le détail, voir le Bulletin officiel et Éduscol.'
      ),
    groups: [
      {
        name: ['Collège · cycles 3 and 4', 'Collège · cycles 3 et 4'],
        levels: [
          {
            id: '6e',
            name: '6e',
            sub: ['New programme since 2025', 'Nouveau programme depuis 2025'],
            eq: 'Grade 6',
            note: [
              'Cycle 3 programme (BO no. 16, 17 April 2025), in force in 6e since September 2025.',
              'Programme du cycle 3 (BO n° 16 du 17 avril 2025), appliqué en 6e depuis la rentrée 2025.'
            ],
            parts: [
              [
                'Nombres, calcul et résolution de problèmes',
                [
                  'Grands nombres entiers : lire, écrire, comparer, ranger',
                  'Fractions : comparer, encadrer, ranger, y compris les nombres mixtes ; repérage sur une droite graduée',
                  'Additionner et soustraire deux fractions dans des cas simples ; multiplier une fraction par un entier',
                  'Nombres décimaux : comparer, ranger, encadrer, arrondir',
                  'Quatre opérations ; produit de deux décimaux introduit par les aires ; division euclidienne',
                  'Problèmes à une ou plusieurs étapes, appuyés sur des schémas en barres'
                ]
              ],
              [
                'Pré-algèbre (nouveau)',
                [
                  'Motifs évolutifs : observer, prolonger, généraliser',
                  'Balances et égalités : rechercher un nombre inconnu',
                  'Passage progressif à l’écriture symbolique'
                ]
              ],
              [
                'Grandeurs et mesures',
                [
                  'Longueurs et périmètres ; conversions d’unités',
                  'Aires : comparer, mesurer, aire du rectangle et du carré',
                  'Volume : dénombrer des cubes unités (cm³)',
                  'Angles : vocabulaire, mesure en degrés',
                  'Durées, en lien avec la division euclidienne'
                ]
              ],
              [
                'Espace et géométrie',
                [
                  'Solides : reconnaitre, justifier leur nature à partir des faces ; patron du cube',
                  'Cercle et disque',
                  'Angles : somme des angles d’un triangle, bissectrice',
                  'Médiatrice d’un segment, cercle circonscrit à un triangle',
                  'Symétrie axiale',
                  'Repérage et déplacements dans le méso-espace'
                ]
              ],
              [
                'Proportionnalité',
                [
                  'Définir la proportionnalité entre deux grandeurs',
                  'Reconnaitre une situation de proportionnalité',
                  'Procédures : linéarité, retour à l’unité',
                  'Échelles, échelle graphique, plans et cartes'
                ]
              ],
              [
                'Données et probabilités',
                [
                  'Lire, interpréter et produire tableaux et diagrammes',
                  'Une probabilité est un nombre entre 0 et 1',
                  'Probabilités simples en situation d’équiprobabilité'
                ]
              ],
              [
                'Pensée informatique',
                [
                  'Instructions et séquences d’instructions',
                  'Entrées et sorties',
                  'Boucles de répétition, programmation par blocs'
                ]
              ],
              [
                'Retiré de la 6e',
                [
                  'Formules d’aire du triangle et du disque, formules de volume',
                  'Critères de divisibilité par 3 et par 9',
                  'Coefficient de proportionnalité explicite, agrandissements et réductions'
                ]
              ]
            ]
          },
          {
            id: '5e',
            name: '5e',
            sub: ['New programme since 2026', 'Nouveau programme depuis 2026'],
            eq: 'Grade 7',
            note: [
              'Cycle 4 programme (BO no. 10, 5 March 2026), in force in 5e since September 2026. Automatisms are worked all year.',
              'Programme du cycle 4 (BO n° 10 du 5 mars 2026), appliqué en 5e depuis la rentrée 2026. Automatismes travaillés toute l’année.'
            ],
            parts: [
              [
                'Nombres et calculs',
                [
                  'Priorités opératoires, distributivité simple sur des exemples numériques',
                  'Multiples et diviseurs, critères de divisibilité par 3 et par 9 ; diviser par un décimal',
                  'Nombres relatifs : opposé, valeur absolue, droite graduée, comparer, additionner, soustraire',
                  'Fractions : comparer, additionner et soustraire avec des dénominateurs quelconques',
                  'Puissances : carré et cube ; carrés des entiers de 0 à 12',
                  'Calcul littéral : produire une formule, substituer, réduire ax + bx, tester une égalité',
                  'Équations du type ax = b et x + a = b, résolues par les opérations inverses',
                  'Démontrer par le calcul littéral, contre-exemple'
                ]
              ],
              [
                'Espace et géométrie',
                [
                  'Repérage sur une droite graduée et dans un repère orthogonal',
                  'Perspective cavalière et patrons : pavé, cube, prisme droit, cylindre',
                  'Volumes du cube, du pavé et du prisme droit ; unités de volume et de capacité',
                  'Aire du disque, volume du cylindre de révolution',
                  'Angles alternes-internes et correspondants ; somme des angles d’un triangle',
                  'Triangles : constructions, médiatrices, hauteurs, médianes, aire',
                  'Parallélogrammes et parallélogrammes particuliers : propriétés, aires',
                  'Symétrie centrale (demi-tour)'
                ]
              ],
              [
                'Organisation et gestion de données, probabilités',
                [
                  'Effectifs et fréquences (décimale, fraction, pourcentage)',
                  'Tableaux, diagrammes en barres, diagrammes circulaires, graphiques',
                  'Moyenne simple d’une série',
                  'Vocabulaire : expérience aléatoire, issue, évènement ; équiprobabilité',
                  'Expériences à deux épreuves, fréquences et probabilités'
                ]
              ],
              [
                'Proportionnalité et fonctions',
                [
                  'Proportions et pourcentages',
                  'Coefficient de proportionnalité en contexte (prix unitaire, vitesse, échelle)',
                  'Tableaux et graphiques de proportionnalité',
                  '« En fonction de » : tableaux de valeurs, formules, graphiques'
                ]
              ],
              [
                'Pensée informatique',
                [
                  'Programmation par blocs : instructions, entrées, sorties',
                  'Prévoir la valeur d’une expression, modifier un programme',
                  'Boucle répéter n fois'
                ]
              ]
            ]
          },
          {
            id: '4e',
            name: '4e',
            sub: ['2020 programme · new in 2027', 'Programme 2020 · nouveau en 2027'],
            eq: 'Grade 8',
            note: [
              'Pupils in 4e in 2026–2027 still follow the 2020 cycle 4 programme (indicative yearly benchmarks). The new programme applies in 4e from September 2027.',
              'Les élèves de 4e en 2026-2027 suivent encore le programme 2020 du cycle 4 (repères annuels indicatifs). Le nouveau programme s’applique en 4e à la rentrée 2027.'
            ],
            parts: [
              [
                'Nombres et calculs',
                [
                  'Nombres relatifs : multiplication et division',
                  'Fractions : les quatre opérations, inverse',
                  'Puissances, puissances de 10 et notation scientifique',
                  'Calcul littéral : développer, factoriser, double distributivité',
                  'Équations du premier degré, mise en équation d’un problème'
                ]
              ],
              [
                'Espace et géométrie',
                [
                  'Théorème de Pythagore et réciproque ; racine carrée',
                  'Cosinus d’un angle aigu dans le triangle rectangle',
                  'Théorème de Thalès dans le triangle',
                  'Translations',
                  'Pyramide et cône de révolution : représentations, volumes'
                ]
              ],
              [
                'Données, probabilités, proportionnalité',
                [
                  'Moyenne pondérée, médiane, étendue',
                  'Calculs de probabilités, fréquences',
                  'Quatrième proportionnelle, pourcentages, grandeurs quotients'
                ]
              ],
              [
                'Algorithmique et programmation',
                ['Variables, boucles, instructions conditionnelles, programmation par blocs']
              ],
              [
                'Nouveau programme 4e (rentrée 2027)',
                [
                  'Relatifs : produit et quotient, enchaînements d’opérations',
                  'Nombres rationnels, inverse, opérations sur les fractions',
                  'Puissances d’exposant positif, racine carrée, encadrement',
                  'Équations ax + b = cx + d',
                  'Pythagore, réciproque et contraposée ; droite des milieux ; cercle circonscrit au triangle rectangle',
                  'Pyramide et cône : volumes ; translations',
                  'Ratio, quatrième proportionnelle, coefficient multiplicateur, partage proportionnel',
                  'Probabilités : vocabulaire ensembliste, évènement contraire, fluctuation',
                  'Programmation : variables et instructions conditionnelles'
                ]
              ]
            ]
          },
          {
            id: '3e',
            name: '3e',
            sub: ['2020 programme · new in 2028', 'Programme 2020 · nouveau en 2028'],
            eq: 'Grade 9 · Algebra I',
            note: [
              'Pupils in 3e in 2026–2027 still follow the 2020 cycle 4 programme. The new programme applies in 3e from September 2028. National exam: diplôme national du brevet.',
              'Les élèves de 3e en 2026-2027 suivent encore le programme 2020 du cycle 4. Le nouveau programme s’applique en 3e à la rentrée 2028. Examen : diplôme national du brevet.'
            ],
            parts: [
              [
                'Nombres et calculs',
                [
                  'Nombres premiers, décomposition en facteurs premiers, fractions irréductibles',
                  'Puissances et notation scientifique ; racines carrées',
                  'Identités remarquables : développer, factoriser',
                  'Équation produit nul, équations x² = a',
                  'Inéquations du premier degré'
                ]
              ],
              [
                'Espace et géométrie',
                [
                  'Théorème de Thalès et réciproque',
                  'Trigonométrie : cosinus, sinus, tangente',
                  'Homothéties et rotations ; agrandissements et réductions',
                  'Sphère et boule : volume, sections de solides, repérage sur la sphère'
                ]
              ],
              [
                'Fonctions',
                [
                  'Notion de fonction : image, antécédent, représentations',
                  'Fonctions linéaires et affines',
                  'Pourcentages d’évolution'
                ]
              ],
              [
                'Données et probabilités',
                ['Indicateurs statistiques : moyenne, médiane, étendue', 'Probabilités : expériences à deux épreuves']
              ],
              [
                'Algorithmique et programmation',
                ['Écrire, structurer et corriger un programme : boucles, conditions, variables']
              ],
              [
                'Nouveau programme 3e (rentrée 2028)',
                [
                  'Puissances d’exposant négatif, notation scientifique',
                  'Double distributivité, trois identités remarquables, équation produit nul, inéquations',
                  'Thalès (réciproque, contraposée), trigonométrie, boule et sphère',
                  'Vecteurs, somme de vecteurs, relation de Chasles',
                  'Quartiles et boîtes à moustaches',
                  'P(A ∪ B) + P(A ∩ B) = P(A) + P(B), simulation',
                  'Fonctions linéaires et affines, fonction carré',
                  'Programmation : conditions composées, boucle conditionnelle'
                ]
              ]
            ]
          }
        ]
      },
      {
        name: ['Lycée · general track', 'Lycée · voie générale'],
        levels: [
          {
            id: '2de',
            name: 'Seconde',
            sub: ['New programme since 2026 · 4 h a week', 'Nouveau programme depuis 2026 · 4 h par semaine'],
            eq: 'Grade 10 · Geometry / Algebra II',
            note: [
              'BO no. 14, 2 April 2026, in force since September 2026. Three cross-cutting parts and four themes spiralled through the year.',
              'BO n° 14 du 2 avril 2026, appliqué depuis la rentrée 2026. Trois parties transversales et quatre parties thématiques à travailler en spirale.'
            ],
            parts: [
              [
                'Automatismes',
                [
                  'Travail régulier toute l’année, en préparation de l’épreuve anticipée de première',
                  'Calcul numérique et algébrique, proportions et pourcentages, lecture de graphiques et de données',
                  'Transition : identités remarquables, inéquations et boîtes à moustaches à reprendre'
                ]
              ],
              [
                'Vocabulaire ensembliste et logique',
                [
                  'Ensemble des solutions d’une équation ou d’une inéquation',
                  'Ensemble de définition d’une fonction, ensemble de référence en statistique, ensembles de points'
                ]
              ],
              [
                'Algorithmique et programmation',
                ['Variables et instructions élémentaires', 'Notion de fonction en Python']
              ],
              [
                'Nombres et calculs, algèbre',
                [
                  'Arithmétique : multiples, diviseurs, nombres premiers',
                  'Nombres réels, intervalles, valeur absolue, intervalle de centre a',
                  'Inéquations, solutions sous forme d’intervalles',
                  'Identités remarquables dans les deux sens',
                  'Équations en lien avec les fonctions',
                  'Comparer deux quantités par leur différence ou leur rapport'
                ]
              ],
              [
                'Géométrie',
                [
                  'Vecteurs : outil pour démontrer et modéliser, coordonnées, colinéarité',
                  'Coordonnées du milieu, distance',
                  'Droites du plan : équations, intersection de deux droites sécantes',
                  'Supprimés : projeté orthogonal et trigonométrie'
                ]
              ],
              [
                'Fonctions',
                [
                  'Ensemble de définition',
                  'Fonctions de référence : affines, valeur absolue, carré, inverse, racine carrée, cube',
                  'Fonctions paires et impaires',
                  'Variations et extrémums',
                  'Tableaux de signes d’un produit ou d’un quotient, inéquations f(x) > 0'
                ]
              ],
              [
                'Statistiques et probabilités',
                [
                  'Information chiffrée : proportions, évolutions, coefficient multiplicateur, évolutions successives et réciproques',
                  'Statistique descriptive : moyenne par classes, classe médiane, écart type, boîtes à moustaches',
                  'Croisement de deux variables qualitatives : tableau croisé, fréquences conditionnelles et marginales',
                  'Probabilités conditionnelles, arbres pondérés, inversion des conditionnements',
                  'Échantillonnage'
                ]
              ]
            ]
          },
          {
            id: '1es',
            name: ['Première · core maths', 'Première · maths du tronc commun'],
            sub: ['Within enseignement scientifique · 1 h 30', 'Intégré à l’enseignement scientifique · 1 h 30'],
            eq: 'Grade 11 · Algebra II',
            note: [
              'For pupils without the maths specialty. New programme (BO no. 14, 2 April 2026). Assessed by the épreuve anticipée de mathématiques at the end of première.',
              'Pour les élèves sans spécialité mathématiques. Nouveau programme (BO n° 14 du 2 avril 2026). Évalué par l’épreuve anticipée de mathématiques en fin de première.'
            ],
            parts: [
              [
                'Automatismes',
                [
                  'Liste commune aux trois programmes de première',
                  'Diagrammes en boîte et probabilités conditionnelles à consolider pendant la transition'
                ]
              ],
              [
                'Analyse de l’information chiffrée',
                ['Proportions, évolutions, indices', 'Analyse statistique de deux caractères quantitatifs']
              ],
              [
                'Phénomènes aléatoires',
                [
                  'Indépendance de deux évènements',
                  'Répétition de n épreuves de Bernoulli identiques et indépendantes, n ≤ 4'
                ]
              ],
              [
                'Phénomènes d’évolution, modélisation par des fonctions',
                [
                  'Variation linéaire : suites arithmétiques et fonctions affines, notation u(n)',
                  'Modélisation quadratique : parabole, racines d’un polynôme sous forme factorisée',
                  'Variation exponentielle : suites géométriques, fonctions exponentielles de base a, cas décroissant',
                  'Supprimé : nombre dérivé'
                ]
              ]
            ]
          },
          {
            id: '1spe',
            name: ['Première · maths specialty', 'Première · spécialité maths'],
            sub: ['New programme since 2026 · 4 h a week', 'Nouveau programme depuis 2026 · 4 h par semaine'],
            eq: 'Grade 11 · Precalculus',
            note: [
              'BO no. 14, 2 April 2026. Few changes overall; automatisms now appear explicitly. Épreuve anticipée de mathématiques at the end of the year, without a calculator.',
              'BO n° 14 du 2 avril 2026. Peu de changements ; les automatismes deviennent explicites. Épreuve anticipée de mathématiques en fin d’année, sans calculatrice.'
            ],
            parts: [
              [
                'Parties transversales',
                [
                  'Vocabulaire ensembliste et logique',
                  'Algorithmique et programmation : notion de liste',
                  'Automatismes : évolutions, calcul numérique et algébrique, fonctions, statistiques, probabilités'
                ]
              ],
              [
                'Algèbre',
                [
                  'Suites numériques et modèles discrets : arithmétiques, géométriques, sens de variation, suites sans limite',
                  'Second degré : forme canonique, discriminant, racines, factorisation, signe',
                  'Parabole : axe de symétrie, sommet'
                ]
              ],
              [
                'Analyse',
                [
                  'Dérivation : nombre dérivé, tangente, fonctions dérivées (carré, inverse, racine carrée), dérivée de x ↦ g(ax + b)',
                  'Approximation affine : f(a + h) ≈ f(a) + f′(a)h',
                  'Variations et courbes représentatives, extremums',
                  'Fonction exponentielle : propriétés, lien avec les suites géométriques, dérivée de t ↦ e^(at)',
                  'Trigonométrie : cercle trigonométrique, radian, cosinus et sinus, parité, périodicité, courbes'
                ]
              ],
              [
                'Géométrie',
                [
                  'Calcul vectoriel et produit scalaire, coordonnées dans une base orthonormée',
                  'Projection orthogonale d’un point sur une droite',
                  'Géométrie repérée : équations de droites, vecteur normal, cercles'
                ]
              ],
              [
                'Probabilités et statistiques',
                [
                  'Probabilités conditionnelles, arbres et tableaux, probabilités totales, cas des faux positifs',
                  'Indépendance, succession de deux épreuves indépendantes, épreuves de Bernoulli (n ≤ 4)',
                  'Variables aléatoires réelles : loi, espérance, variance, écart type',
                  'Linéarité de l’espérance, formule de König-Huygens',
                  'Expérimentations avec le tableur et Python'
                ]
              ]
            ]
          },
          {
            id: '1techno',
            name: ['Première · technological track', 'Première · voie technologique'],
            sub: ['New programme since 2026 · core curriculum', 'Nouveau programme depuis 2026 · tronc commun'],
            eq: 'Grade 11',
            note: [
              'STMG, STI2D, STL, ST2S, STD2A, STHR, STAV. Few changes; two-variable statistics added. Épreuve anticipée at the end of première.',
              'STMG, STI2D, STL, ST2S, STD2A, STHR, STAV. Peu de changements ; ajout des statistiques à deux variables. Épreuve anticipée en fin de première.'
            ],
            parts: [
              [
                'Parties transversales',
                [
                  'Vocabulaire ensembliste et logique',
                  'Algorithmique et programmation (sauf STD2A), activités géométriques (STD2A)',
                  'Automatismes'
                ]
              ],
              [
                'Analyse',
                [
                  'Suites arithmétiques et géométriques, terme de rang n',
                  'Fonctions x ↦ ax², ax² + c, a(x − x₁)(x − x₂) ; axe de symétrie',
                  'Polynômes de degré 3 sous forme factorisée, équation ax³ = c, racine cubique',
                  'Nombre dérivé par le taux de variation, dérivation et variations'
                ]
              ],
              [
                'Statistiques et probabilités',
                [
                  'Séries à deux variables quantitatives : nuage de points, point moyen, ajustement affine',
                  'Probabilités conditionnelles, indépendance',
                  'Expériences à plusieurs épreuves indépendantes, variables aléatoires'
                ]
              ]
            ]
          },
          {
            id: 'tspe',
            name: ['Terminale · maths specialty', 'Terminale · spécialité maths'],
            sub: ['2019 programme · 6 h a week', 'Programme 2019 · 6 h par semaine'],
            eq: 'Grade 12 · AP Calculus',
            note: [
              'Programme in force until 2026–2027. A new terminale programme applies from September 2027.',
              'Programme en vigueur jusqu’en 2026-2027. Un nouveau programme de terminale s’applique à la rentrée 2027.'
            ],
            parts: [
              [
                'Algèbre et géométrie',
                [
                  'Combinatoire et dénombrement : k-uplets, permutations, combinaisons, triangle de Pascal',
                  'Vecteurs, droites et plans de l’espace',
                  'Orthogonalité et distances, produit scalaire dans l’espace',
                  'Représentations paramétriques et équations cartésiennes'
                ]
              ],
              [
                'Analyse',
                [
                  'Suites : raisonnement par récurrence, limites, suites monotones',
                  'Limites de fonctions, asymptotes',
                  'Dérivation : composition, dérivée seconde, convexité',
                  'Continuité, théorème des valeurs intermédiaires',
                  'Fonction logarithme népérien',
                  'Fonctions sinus et cosinus : dérivées, variations',
                  'Primitives, équations différentielles y′ = ay + b',
                  'Calcul intégral, intégration par parties, valeur moyenne'
                ]
              ],
              [
                'Probabilités',
                [
                  'Succession d’épreuves indépendantes, loi binomiale',
                  'Sommes de variables aléatoires, espérance et variance',
                  'Concentration : inégalité de Bienaymé-Tchebychev',
                  'Loi des grands nombres'
                ]
              ],
              [
                'Algorithmique et programmation',
                ['Listes en Python, algorithmes sur les suites, les fonctions et les probabilités']
              ]
            ]
          },
          {
            id: 'tcomp',
            name: ['Terminale · complementary maths', 'Terminale · maths complémentaires'],
            sub: ['Option · 3 h a week', 'Option · 3 h par semaine'],
            eq: 'Grade 12 · Precalculus / AP Statistics',
            note: [
              'For pupils who dropped the maths specialty after première. 2019 programme, replaced in September 2027.',
              'Pour les élèves qui ont arrêté la spécialité maths après la première. Programme 2019, remplacé à la rentrée 2027.'
            ],
            parts: [
              [
                'Modèles et outils',
                [
                  'Suites : modèles discrets, limites',
                  'Fonctions : dérivation, convexité, exponentielle, logarithme',
                  'Primitives et calcul intégral',
                  'Équations différentielles simples'
                ]
              ],
              [
                'Probabilités et statistiques',
                [
                  'Lois discrètes : binomiale, géométrique',
                  'Lois à densité : uniforme, exponentielle',
                  'Statistique à deux variables : ajustements'
                ]
              ],
              ['Thèmes d’étude', ['Situations de modélisation issues des sciences, de l’économie et de la santé']]
            ]
          },
          {
            id: 'texp',
            name: ['Terminale · expert maths', 'Terminale · maths expertes'],
            sub: ['Option for specialty pupils · 3 h a week', 'Option avec la spécialité · 3 h par semaine'],
            eq: 'Grade 12 · AP Calculus BC+',
            note: [
              'Taken with the maths specialty. 2019 programme.',
              'Suivie en plus de la spécialité maths. Programme 2019.'
            ],
            parts: [
              [
                'Nombres complexes',
                [
                  'Point de vue algébrique : forme algébrique, conjugué, module',
                  'Point de vue géométrique : affixe, argument, forme trigonométrique et exponentielle',
                  'Équations polynomiales, racines n-ièmes de l’unité',
                  'Trigonométrie, formules de Moivre et d’Euler'
                ]
              ],
              [
                'Arithmétique',
                [
                  'Divisibilité, division euclidienne, congruences',
                  'PGCD, théorème de Bézout, théorème de Gauss',
                  'Nombres premiers, petit théorème de Fermat'
                ]
              ],
              [
                'Graphes et matrices',
                [
                  'Calcul matriciel : opérations, inverse, systèmes linéaires',
                  'Graphes : chaînes, matrice d’adjacence',
                  'Chaînes de Markov, marches aléatoires, état stable'
                ]
              ]
            ]
          }
        ]
      }
    ]
  },
  us: {
    source: () =>
      en(
        'Common Core State Standards for grades 6–8 and high school, adopted with changes by most states. Course order varies by district. AP courses follow the College Board course descriptions.',
        'Common Core State Standards pour les grades 6 à 8 et le lycée, adoptés avec des variantes par la plupart des États. L’ordre des cours varie selon les districts. Les cours AP suivent les descriptions du College Board.'
      ),
    groups: [
      {
        name: ['Middle school · Common Core', 'Middle school · Common Core'],
        levels: [
          {
            id: 'g6',
            name: 'Grade 6',
            sub: ['Age 11–12', '11-12 ans'],
            eq: '6e',
            parts: [
              [
                'Ratios & Proportional Relationships',
                [
                  'Ratio language and ratio reasoning',
                  'Unit rates, tables of equivalent ratios',
                  'Percent of a quantity, unit conversions'
                ]
              ],
              [
                'The Number System',
                [
                  'Divide fractions by fractions',
                  'Multi-digit decimals, GCF and LCM',
                  'Rational numbers on the number line, absolute value',
                  'Coordinate plane, all four quadrants'
                ]
              ],
              [
                'Expressions & Equations',
                [
                  'Whole-number exponents, expressions with variables',
                  'Equivalent expressions, properties of operations',
                  'One-step equations and inequalities',
                  'Dependent and independent variables'
                ]
              ],
              [
                'Geometry',
                [
                  'Area of triangles, quadrilaterals and polygons',
                  'Volume of right rectangular prisms with fractional edges',
                  'Nets and surface area'
                ]
              ],
              [
                'Statistics & Probability',
                [
                  'Statistical questions and distributions',
                  'Mean, median, mean absolute deviation, interquartile range',
                  'Dot plots, histograms, box plots'
                ]
              ]
            ]
          },
          {
            id: 'g7',
            name: 'Grade 7',
            sub: ['Age 12–13', '12-13 ans'],
            eq: '5e',
            parts: [
              [
                'Ratios & Proportional Relationships',
                [
                  'Unit rates with fractions',
                  'Proportional relationships, constant of proportionality',
                  'Multistep ratio and percent problems'
                ]
              ],
              ['The Number System', ['Add, subtract, multiply and divide rational numbers']],
              [
                'Expressions & Equations',
                [
                  'Equivalent linear expressions',
                  'Equations px + q = r and p(x + q) = r',
                  'Linear inequalities in context'
                ]
              ],
              [
                'Geometry',
                [
                  'Scale drawings, constructing triangles',
                  'Cross-sections of 3D figures',
                  'Area and circumference of a circle',
                  'Angle relationships, area, volume and surface area'
                ]
              ],
              [
                'Statistics & Probability',
                [
                  'Random sampling and inferences about populations',
                  'Comparing two populations',
                  'Probability models, compound events, simulations'
                ]
              ]
            ]
          },
          {
            id: 'g8',
            name: 'Grade 8',
            sub: ['Age 13–14', '13-14 ans'],
            eq: '4e',
            parts: [
              ['The Number System', ['Irrational numbers, rational approximations']],
              [
                'Expressions & Equations',
                [
                  'Integer exponents, square and cube roots, scientific notation',
                  'Proportional relationships, slope',
                  'Linear equations in one variable',
                  'Systems of two linear equations'
                ]
              ],
              [
                'Functions',
                ['Define, evaluate and compare functions', 'Linear functions y = mx + b, modelling relationships']
              ],
              [
                'Geometry',
                [
                  'Rotations, reflections, translations, dilations',
                  'Congruence and similarity, angle sums',
                  'Pythagorean theorem and its converse',
                  'Volume of cylinders, cones and spheres'
                ]
              ],
              [
                'Statistics & Probability',
                ['Scatter plots, line of best fit', 'Two-way tables, bivariate categorical data']
              ]
            ]
          }
        ]
      },
      {
        name: ['High school · core courses', 'High school · cours principaux'],
        levels: [
          {
            id: 'alg1',
            name: 'Algebra I',
            sub: ['Usually grade 9', 'En général grade 9'],
            eq: '3e – 2de',
            parts: [
              [
                'Number & Quantity',
                [
                  'Rational exponents, properties of rational and irrational numbers',
                  'Units and quantities in modelling'
                ]
              ],
              [
                'Algebra',
                [
                  'Linear equations and inequalities, literal equations',
                  'Systems of linear equations',
                  'Polynomials: operations, factoring',
                  'Quadratic equations: factoring, completing the square, quadratic formula'
                ]
              ],
              [
                'Functions',
                [
                  'Function notation, domain and range',
                  'Linear, quadratic and exponential functions',
                  'Arithmetic and geometric sequences',
                  'Transformations of graphs'
                ]
              ],
              [
                'Statistics',
                [
                  'One-variable data: centre and spread',
                  'Two-variable data: scatter plots, linear models, residuals, correlation'
                ]
              ]
            ]
          },
          {
            id: 'geo',
            name: 'Geometry',
            sub: ['Usually grade 10', 'En général grade 10'],
            eq: '2de',
            parts: [
              [
                'Congruence & proof',
                [
                  'Rigid motions and congruence',
                  'Proofs about lines, angles, triangles, parallelograms',
                  'Geometric constructions'
                ]
              ],
              [
                'Similarity & trigonometry',
                [
                  'Dilations and similarity',
                  'Right-triangle trigonometry, special right triangles',
                  'Laws of sines and cosines'
                ]
              ],
              ['Circles', ['Arcs, angles, chords, tangents', 'Arc length and sector area, radians']],
              [
                'Coordinates & measurement',
                [
                  'Proving theorems with coordinates, equations of circles',
                  'Volume formulas, cross-sections, modelling'
                ]
              ],
              ['Probability', ['Conditional probability, independence, two-way tables']]
            ]
          },
          {
            id: 'alg2',
            name: 'Algebra II',
            sub: ['Usually grade 11', 'En général grade 11'],
            eq: '2de – 1re',
            parts: [
              ['Number & Quantity', ['Complex numbers, operations, quadratic equations with complex solutions']],
              [
                'Polynomial & rational functions',
                ['Polynomial identities, remainder theorem, zeros', 'Rational and radical expressions and equations']
              ],
              [
                'Exponential & logarithmic functions',
                ['Logarithms and their properties', 'Exponential growth and decay models']
              ],
              [
                'Trigonometric functions',
                ['Unit circle, radian measure', 'Graphs of sine and cosine, periodic models']
              ],
              [
                'Sequences & statistics',
                ['Arithmetic and geometric series', 'Normal distributions, sampling, margin of error']
              ]
            ]
          }
        ]
      },
      {
        name: ['Advanced and AP · College Board', 'Approfondissement et AP · College Board'],
        levels: [
          {
            id: 'precalc',
            name: 'Precalculus',
            sub: ['Grade 11 or 12', 'Grade 11 ou 12'],
            eq: '1re – Tle spécialité',
            parts: [
              [
                'Functions',
                [
                  'Families of functions, composition, inverses',
                  'Polynomial, rational, exponential and logarithmic functions'
                ]
              ],
              [
                'Trigonometry',
                [
                  'Trigonometric identities and equations',
                  'Inverse trigonometric functions',
                  'Polar coordinates and polar form of complex numbers'
                ]
              ],
              ['Vectors & matrices', ['Vectors in the plane, operations', 'Matrices, determinants, linear systems']],
              ['Other topics', ['Conic sections, parametric equations', 'Sequences, series, introduction to limits']]
            ]
          },
          {
            id: 'apprecalc',
            name: 'AP Precalculus',
            sub: ['College Board exam', 'Examen du College Board'],
            eq: '1re – Tle spécialité',
            parts: [
              [
                'Unit 1 · Polynomial and rational functions',
                ['Rates of change, polynomial and rational behaviour, transformations']
              ],
              [
                'Unit 2 · Exponential and logarithmic functions',
                ['Sequences, exponential and logarithmic models, semi-log plots']
              ],
              [
                'Unit 3 · Trigonometric and polar functions',
                ['Periodic phenomena, sine and cosine models, polar graphs']
              ],
              [
                'Unit 4 · Functions with parameters, vectors and matrices',
                ['Parametric functions, vectors, matrices (not on the exam)']
              ]
            ]
          },
          {
            id: 'calcab',
            name: 'AP Calculus AB',
            sub: ['Grade 12, first-year university level', 'Grade 12, niveau première année d’université'],
            eq: 'Tle spécialité',
            parts: [
              [
                'Limits & derivatives',
                [
                  'Limits and continuity',
                  'Differentiation: definition and rules',
                  'Chain rule, implicit and inverse functions',
                  'Applications: related rates, linearisation, L’Hôpital',
                  'Analytical applications: mean value theorem, extrema, curve sketching'
                ]
              ],
              [
                'Integrals',
                [
                  'Accumulation, Riemann sums, fundamental theorem',
                  'Antiderivatives, substitution',
                  'Differential equations, slope fields, exponential models',
                  'Applications: area, volume, average value'
                ]
              ]
            ]
          },
          {
            id: 'calcbc',
            name: 'AP Calculus BC',
            sub: ['AB plus additional units', 'Programme AB et unités supplémentaires'],
            eq: 'Tle spécialité + maths expertes',
            parts: [
              ['All AB content', ['Limits, derivatives, integrals and their applications']],
              [
                'BC only',
                [
                  'Integration by parts, partial fractions, improper integrals',
                  'Euler’s method, logistic models',
                  'Parametric, polar and vector-valued functions',
                  'Infinite sequences and series, convergence tests, Taylor series'
                ]
              ]
            ]
          },
          {
            id: 'apstat',
            name: 'AP Statistics',
            sub: ['Grade 11 or 12', 'Grade 11 ou 12'],
            eq: 'Probabilités et statistiques 1re – Tle',
            parts: [
              ['Exploring data', ['One-variable and two-variable data, regression']],
              ['Collecting data', ['Sampling methods, experimental design']],
              [
                'Probability',
                ['Probability rules, random variables, binomial and geometric distributions', 'Sampling distributions']
              ],
              [
                'Inference',
                ['Confidence intervals and tests for proportions and means', 'Chi-square tests, inference for slopes']
              ]
            ]
          }
        ]
      }
    ]
  }
}
const pick2 = v => (Array.isArray(v) ? en(v[0], v[1]) : v)
let programView = readLocal(rootKey + 'program', { sys: 'fr', id: '' })
function programBody(l) {
  return (
    '<div class="progBody">' +
    (l.note ? '<small>' + esc(pick2(l.note)) + '</small>' : '') +
    l.parts
      .map(
        ([title, items]) =>
          '<section><h4>' +
          esc(title) +
          '</h4><ul>' +
          items.map(i => '<li>' + esc(i) + '</li>').join('') +
          '</ul></section>'
      )
      .join('') +
    '</div>'
  )
}
// Programme: large window over the board, levels on the left, contents on the right.
// The search field looks through the exercises of the course sheets (bank.js), grouped by level.
function programLevel() {
  const sys = CURRICULA[programView.sys] ? programView.sys : 'fr',
    data = CURRICULA[sys],
    levels = data.groups.flatMap(g => g.levels)
  return { sys, data, levels, level: levels.find(l => l.id === programView.id) || levels[0] }
}
function programMain() {
  const { data, level } = programLevel()
  if (programQuery.trim())
    return '<h3>' + en('Exercises', 'Exercices') + ' · « ' + esc(programQuery.trim()) + ' »</h3>' + searchResults()
  return (
    '<h3>' +
    esc(pick2(level.name)) +
    '</h3><p class="progSub">' +
    esc(pick2(level.sub)) +
    ' · ≈ ' +
    esc(level.eq) +
    '</p>' +
    levelExercises(level) +
    programBody(level) +
    '<small class="progSource">' +
    esc(data.source()) +
    ' ' +
    en('≈ shows the nearest level in the other system.', '≈ indique le niveau le plus proche dans l’autre système.') +
    '</small>'
  )
}
function programRefresh(top = false) {
  const main = modal.querySelector('.progMain')
  if (!main) return
  const y = main.scrollTop
  main.innerHTML = programMain()
  main.scrollTop = top ? 0 : y
}
function showProgram() {
  const { sys, data, level } = programLevel()
  const nav = data.groups
    .map(
      g =>
        '<small class="progGroup">' +
        esc(pick2(g.name)) +
        '</small>' +
        g.levels
          .map(l =>
            btn(
              'prog:open:' + l.id,
              '',
              pick2(l.name),
              'progLevel' + (l === level && !programQuery.trim() ? ' chosen' : ''),
              '<span>' + esc(pick2(l.name)) + '</span><small>≈ ' + esc(l.eq) + '</small>'
            )
          )
          .join('')
    )
    .join('')
  const old = modal.open ? modal.querySelector('.progNav')?.scrollTop : null
  hidePop()
  modal.innerHTML =
    '<div class="progShell"><div class="spread progTop"><h2>' +
    en('Maths curricula', 'Programmes de maths') +
    '</h2><label class="progSearch">' +
    icon('search', 18) +
    '<input type="search" id="progQuery" autocomplete="off" spellcheck="false" maxlength="80" value="' +
    esc(programQuery) +
    '" placeholder="' +
    en('Search exercises: fraction, probability, sachant…', 'Chercher un exercice : fraction, probabilité, sachant…') +
    '" aria-label="' +
    en('Search exercises', 'Chercher un exercice') +
    '"></label><div class="seg progSys">' +
    b('prog:sys:fr', '', en('France', 'France'), sys === 'fr' ? 'active' : '') +
    b('prog:sys:us', '', en('United States', 'États-Unis'), sys === 'us' ? 'active' : '') +
    '</div>' +
    btn('close', 'close', en('Close', 'Fermer')) +
    '</div><div class="progGrid"><nav class="progNav">' +
    nav +
    '</nav><article class="progMain">' +
    programMain() +
    '</article></div></div>'
  if (!modal.open) modal.showModal()
  if (old != null) modal.querySelector('.progNav').scrollTop = old
  else modal.querySelector('.progLevel.chosen')?.scrollIntoView({ block: 'nearest' })
  const input = $('#progQuery'),
    main = modal.querySelector('.progMain')
  let wait = 0
  input.oninput = () => {
    clearTimeout(wait)
    wait = setTimeout(() => {
      const had = !!programQuery.trim()
      programQuery = input.value
      if (had !== !!programQuery.trim())
        modal
          .querySelectorAll('.progLevel')
          .forEach(el =>
            el.classList.toggle('chosen', !programQuery.trim() && el.dataset.a === 'prog:open:' + level.id)
          )
      programRefresh(true)
    }, 160)
  }
  input.onkeydown = e => {
    if (e.key === 'Escape' && input.value) {
      e.preventDefault()
      e.stopPropagation()
      input.value = ''
      input.oninput()
    }
  }
  main.addEventListener(
    'toggle',
    e => {
      const d = e.target.closest?.('details[data-sheet]')
      if (!d) return
      const name = d.dataset.sheet
      if (d.open === openSheets.has(name)) return
      if (d.open) openSheets.add(name)
      else openSheets.delete(name)
      programRefresh()
    },
    true
  )
  main.addEventListener('click', e => {
    const jump = e.target.closest('[data-jump]')
    if (!jump) return
    e.preventDefault()
    main.querySelector('#exo-' + CSS.escape(jump.dataset.jump))?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  })
  if (!bank)
    loadBank()
      .then(() => {
        if (modal.open && modal.querySelector('.progShell')) programRefresh()
      })
      .catch(() => {
        const m = modal.querySelector('.progMain .exoList small, .progMain>.muted')
        if (m)
          m.textContent = en(
            'The exercises could not be loaded (open the site through the local server).',
            'Les exercices n’ont pas pu être chargés (ouvre le site par le serveur local).'
          )
      })
}
function programAction(a) {
  const [, op, id] = a.split(':')
  if (op === 'place' || op === 'page') return placeExercise(+id, op)
  if (op === 'hint') {
    const n = +id
    if (openHints.has(n)) openHints.delete(n)
    else openHints.add(n)
    return programRefresh()
  }
  if (op === 'sol') {
    const n = +id
    if (openSolutions.has(n)) openSolutions.delete(n)
    else openSolutions.add(n)
    return programRefresh()
  }
  if (op === 'sys' && id !== programView.sys) programView = { sys: id, id: '' }
  if (op === 'open') {
    programView.id = id
    programQuery = ''
  }
  writeLocal(rootKey + 'program', programView)
  showProgram()
  if (op === 'open') modal.querySelector('.progMain').scrollTop = 0
}
// A click beside the Programme window (on the dimmed board) closes it.
modal.addEventListener('click', e => {
  if (e.target === modal && modal.querySelector('.progShell')) modal.close()
})
