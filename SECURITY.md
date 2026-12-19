# Sécurité / Security

## Versions prises en charge / Supported versions

Seule la dernière version publiée reçoit les corrections de sécurité.

Only the latest published version receives security fixes.

## Signaler une faille / Reporting a vulnerability

Ne publiez pas de faille dans un ticket public. Utilisez le rapport privé « Report a vulnerability » (Signaler une vulnérabilité) de l’onglet **Security** du dépôt GitHub.

Do not report vulnerabilities in public issues. Use the private “Report a vulnerability” option in the **Security** tab of the GitHub repository.

Décrivez le problème, les étapes pour le reproduire et le navigateur utilisé. Ne joignez pas de données personnelles d’élèves.

Describe the problem, the steps to reproduce it, and the browser used. Do not include any student personal data.

## Délai de réponse / Response time

Première réponse visée sous 7 jours.

We aim to reply within 7 days.

## Périmètre / Scope

Sont concernés :

- les failles XSS via du texte saisi par l’utilisateur ;
- le contournement de la politique de sécurité du contenu (CSP) ;
- les contenus importés : PDF, images, fichiers `.amplio` ;
- le service worker (mise en cache hors ligne).

In scope:

- XSS through user-entered text;
- bypasses of the content security policy (CSP);
- imported content: PDF, images, `.amplio` files;
- the service worker (offline caching).

## Hors périmètre / Out of scope

- L’accès physique au navigateur ou à la session de l’ordinateur.
- Les données non chiffrées au repos : choix de conception, car tout reste dans le navigateur. Amplio Whiteboard n’a pas d’authentification.

Out of scope:

- Physical access to the browser or the computer session.
- Data not encrypted at rest: a design choice, since everything stays in the browser. Amplio Whiteboard has no authentication.

## Contact

Le projet ne publie pas d’adresse e-mail : le rapport privé de l’onglet Security est la seule voie pour les failles.

The project publishes no e-mail address: the private report in the Security tab is the only channel for vulnerabilities.
