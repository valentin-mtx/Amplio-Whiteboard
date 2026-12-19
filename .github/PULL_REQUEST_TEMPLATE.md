## Résumé / Summary

<!-- Qu’est-ce qui change, et pourquoi ? What changes, and why? -->

## Vérifications / Checklist

- [ ] `node tests/recognition.cjs` passe.
- [ ] `node tests/smoke.mjs` passe (si l’interface a changé).
- [ ] `node tools/pwa.cjs` a été exécuté (si `dist` a changé).
- [ ] Testé dans les deux thèmes, clair et sombre.
- [ ] Testé dans les deux langues, français et anglais.
- [ ] Aucune ressource externe ajoutée (polices, CDN, scripts distants).
- [ ] Les textes ajoutés sont traduits avec `en(anglais, français)`.
- [ ] Le texte utilisateur inséré en HTML passe par `esc()`.
- [ ] La console du navigateur ne montre aucune erreur.
- [ ] Les clés de stockage historiques sont conservées, ou une migration testée est fournie.
- [ ] Les commits sont signés (DCO, `git commit -s`).
