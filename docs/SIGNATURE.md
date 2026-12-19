# Signature du logiciel

Le setup Windows d’Amplio Whiteboard n’est pas signé : Windows SmartScreen affiche « Windows a protégé votre ordinateur » aux premiers téléchargements. Cette page explique comment le signer, et ce que chaque solution implique pour la vie privée du mainteneur. Le projet ne publie aucun nom ni contact.

## Ce qui est prêt

Le workflow `.github/workflows/desktop.yml` fabrique et teste les installateurs sur GitHub, puis joint à chacun une **attestation de provenance** (`actions/attest`) : `gh attestation verify <fichier> --repo <propriétaire>/<dépôt>` prouve qu’il vient de ce workflow et de ce code. Ce n’est pas une signature Authenticode (SmartScreen l’ignore), mais c’est gratuit, sans nom, et vérifiable par tous. Publier ces installateurs-là (la release en brouillon créée par une étiquette `v…`) plutôt qu’un setup fabriqué sur un ordinateur personnel.

Deux façons de signer, branchées dans le même workflow (**Settings › Secrets and variables › Actions**) ; sans réglage, rien ne change :

| Réglage | Type | Contenu |
|---|---|---|
| `SIGNPATH_ORGANIZATION_ID`, `SIGNPATH_PROJECT_SLUG`, `SIGNPATH_POLICY_SLUG` | variables | identifiants donnés par SignPath après acceptation |
| `SIGNPATH_API_TOKEN` | secret | jeton de l’API SignPath |
| `WIN_CSC_LINK` | secret | ou bien : un certificat `.pfx` encodé en base64, ou une adresse https vers ce fichier |
| `WIN_CSC_KEY_PASSWORD` | secret | son mot de passe |
| `AMPLIO_SANS_MODELE` | variable | `1` : installateurs sans les poids du modèle (voir plus bas) |

## Les options

| Solution | Coût | Nom affiché comme éditeur | Remarques |
|---|---|---|---|
| **SignPath Foundation** | gratuit pour l’open source | « SignPath Foundation » | Pas d’identification personnelle publique. Voir les conditions ci-dessous. |
| Azure Trusted Signing (Microsoft) | quelques euros par mois | le nom vérifié du titulaire (personne ou société) | Identité vérifiée par Microsoft, puis affichée dans chaque setup. |
| Certificat commercial (OV) | environ 200 à 400 € par an | le nom vérifié du titulaire | Clé sur un support matériel ou dans un service cloud. |

Avec Azure ou un certificat commercial, le nom du titulaire apparaît dans les propriétés du setup : cela contredit le choix de ne publier aucune donnée personnelle, sauf à passer par une structure (association, société).

Même signé, un setup gagne la confiance de SmartScreen au fil des téléchargements : l’avertissement peut rester quelques semaines.

## SignPath Foundation (recommandé)

SignPath Foundation signe gratuitement les projets open source sous licence approuvée par l’OSI (Amplio Whiteboard : AGPL-3.0-or-later). Le certificat est au nom de la fondation, qui apparaît comme éditeur ; le nom du mainteneur n’apparaît pas.

Conditions principales (à relire sur https://signpath.org au moment de la demande) :

- le logiciel est entièrement open source, sans composant propriétaire ;
- le setup est construit depuis les sources par une intégration continue vérifiable (ici GitHub Actions) ;
- chaque version à signer est approuvée à la main par le mainteneur ;
- authentification à deux facteurs sur les comptes du projet ;
- une page « Code signing policy » dans le projet (le README peut la porter).

**Point à signaler dans la demande** : les poids du modèle de lecture des formules (ink-on, architecture CoMER) n’ont pas de licence déclarée par leurs auteurs (voir `THIRD_PARTY_NOTICES.md`). SignPath demande une licence OSI pour tous les composants. La solution est prête : avec la variable `AMPLIO_SANS_MODELE = 1`, le workflow fabrique (et SignPath signe) des installateurs **sans ces poids** (`node tools/desktop.cjs --sans-modele`). Tout ce qu’ils contiennent a alors une licence claire. À la première formule, la fenêtre propose de télécharger les trois fichiers sur la page d’ink-on et de les importer ; Amplio Whiteboard vérifie leur SHA-256 et les garde, sans jamais se connecter lui-même. Si les auteurs d’ink-on déclarent une licence (ticket préparé), revenir au setup complet.

Étapes :

1. Mettre `AMPLIO_SANS_MODELE = 1` dans les variables du dépôt, lancer le workflow, publier une release avec ces installateurs (SignPath demande un projet déjà publié sous la forme à signer).
2. Demander l’admission : https://signpath.org/apply (lien du dépôt, description, licence AGPL-3.0-or-later).
3. Côté SignPath : ajouter le système de build de confiance prédéfini « GitHub.com » à l’organisation et au projet, créer une politique de signature (le nom va dans `SIGNPATH_POLICY_SLUG`) ; la configuration d’artefact a pour racine `<zip-file>` (le setup arrive dans le zip de `actions/upload-artifact`).
4. Renseigner les variables et le secret ci-dessus. À chaque étiquette `v…`, le workflow envoie le setup, le mainteneur approuve la demande sur SignPath, le setup signé remplace l’original, puis reçoit son attestation.
5. La section « Signature du code (Code signing policy) » du README est déjà écrite : y retirer « pas encore signés ».

## macOS et Linux

- **macOS** : la signature et la notarisation demandent un compte Apple Developer (99 $ par an), au nom vérifié du titulaire. Sans elles, ouvrir le `.dmg` puis faire clic droit › Ouvrir la première fois.
- **Linux** : un AppImage n’a pas besoin de signature ; l’empreinte SHA-256 de la version suffit à vérifier le fichier.

---

## English summary

The Windows setup is unsigned. The installer workflow builds and tests every installer on GitHub and attaches a provenance attestation (`gh attestation verify <file> --repo <owner>/<repo>`). It signs through SignPath (variables `SIGNPATH_ORGANIZATION_ID`, `SIGNPATH_PROJECT_SLUG`, `SIGNPATH_POLICY_SLUG`, secret `SIGNPATH_API_TOKEN`) or with a certificate (secrets `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD`) when configured; otherwise it builds unsigned. The variable `AMPLIO_SANS_MODELE = 1` builds installers without the formula-model weights, so every bundled component has a clear licence; the app then lets the user import the three files from the ink-on page once, checked by SHA-256, with no network access of its own.

Recommended: **SignPath Foundation**, free for OSI-licensed projects; the publisher shown is "SignPath Foundation", so no maintainer name is published. Conditions include a fully open-source build from CI, manual approval of each release, MFA and a code-signing policy page. Since the formula-model weights have no licence declared by their authors (see `THIRD_PARTY_NOTICES.md`), apply with the installers built without them. Azure Trusted Signing or a commercial certificate would show the holder's verified name. macOS signing needs a paid Apple Developer account; AppImages need no signature.
