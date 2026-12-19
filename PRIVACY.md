# Confidentialité et RGPD / Privacy

Données stockées par Amplio Whiteboard, où, et comment les effacer. Ce n’est pas un avis juridique.

**What data Amplio Whiteboard stores, where, and how to delete it. This is not legal advice.**

---

## Français

### Ce que stocke Amplio Whiteboard

Amplio Whiteboard fonctionne entièrement sur l’ordinateur, dans le logiciel (ou le navigateur pour le développement) : les données restent sur l’appareil de l’utilisateur.

| Données | Où | Pourquoi | Comment l’effacer |
| --- | --- | --- | --- |
| Cahiers : pages, traits, formules, graphes, textes, notes du prof | localStorage (clé « tandem-v1 » pour le cahier d’exemple, clés « tandem-v2: » pour les autres) | Garder le tableau d’une séance à l’autre | Supprimer le profil, ou effacer les données du site |
| Profils d’élèves, objectifs, devoirs | localStorage (clés « tandem-v2: ») | Suivi pédagogique | Fenêtre Confidentialité (supprimer un profil et ses données), ou effacer les données du site |
| Préférences (thème, stylo, touches de la tablette, panneau, minuteur) | localStorage (clés « tandem-v2: ») | Garder les réglages | Effacer les données du site |
| Langue de l’interface | sessionStorage | Le temps de l’onglet | Effacée à la fermeture de l’onglet |
| PDF de la bibliothèque, pages PDF importées, images collées | IndexedDB, base « Amplio » | Supports de cours | Supprimer le support ou la page, supprimer le profil, ou effacer les données du site |
| Fichiers de l’application (usage hors ligne, version navigateur seulement) | Cache Storage | Fonctionner sans connexion | Effacer les données du site |

Dans le logiciel, ces données (cache compris) sont sous Windows dans le sous-dossier `data` du dossier d’installation (par défaut `%LOCALAPPDATA%\Programs\Amplio\data`, ou `%APPDATA%\Amplio` si ce dossier n’est pas accessible en écriture), sous macOS dans `~/Library/Application Support/Amplio`, sous Linux dans `~/.config/Amplio`. Les mises à jour les conservent ; sous Windows, la désinstallation demande s’il faut les supprimer (non par défaut). Supprime ce dossier pour tout effacer.

### Ce qu’Amplio Whiteboard n’envoie jamais

- Aucun serveur Amplio Whiteboard ne reçoit vos données.
- Aucun compte, cookie, mesure d’audience ni télémétrie.
- Aucun accès au micro ni à la caméra.
- La reconnaissance de formules manuscrites est locale : le tracé n’est jamais envoyé à un service distant.
- La politique de sécurité du contenu (CSP) bloque les connexions vers d’autres sites (`connect-src 'self'`).

Zoom est un service séparé, choisi par le professeur ; son partage d’écran obéit à sa propre politique de confidentialité.

### Qui est responsable

En usage local, le projet ne traite aucune donnée pour le compte de l’utilisateur. Le professeur qui y inscrit des informations sur ses élèves en est responsable de traitement pour ses propres usages.

### Conseils au professeur pour respecter le RGPD

- Utiliser des pseudonymes pour les profils d’élèves.
- Ne collecter que le nécessaire (minimisation) et ne rien noter de sensible : santé, situation familiale, difficultés personnelles.
- Protéger la session (mot de passe, verrouillage automatique) et chiffrer le disque de l’ordinateur.
- Supprimer les profils et leurs données à la fin du suivi.
- Informer les parents et les élèves de ce qui est noté et où.

### Élèves mineurs

Les élèves sont souvent mineurs. Pour eux, il est recommandé d’informer les parents, de limiter les données au strict nécessaire et de suivre les conseils ci-dessus.

### Sauvegarde et portabilité

- **Sauvegarde complète** : le fichier `.amplio` contient tous les cahiers, profils, réglages et documents (Confidentialité > Exporter une sauvegarde / Restaurer). Il se crée et se recharge depuis Amplio Whiteboard. Conservez-le en lieu sûr : il contient les mêmes données personnelles.
- **Export PDF** : le PDF du cours, envoyé à l’élève par e-mail, ne contient pas les notes privées du professeur.

### Contact

Pour une question de confidentialité, ouvre un ticket (Issues) sur le dépôt GitHub, sans y mettre de données personnelles d’élèves. Le projet ne publie pas d’adresse e-mail.

---

## English

### What Amplio Whiteboard stores

Amplio Whiteboard runs entirely on the computer, in the desktop app (or a browser for development); data stays on the user’s device. In the desktop app it lives, cache included, in the `data` subfolder of the install folder on Windows (by default `%LOCALAPPDATA%\Programs\Amplio\data`, or `%APPDATA%\Amplio` when that folder cannot be written), in `~/Library/Application Support/Amplio` on macOS and `~/.config/Amplio` on Linux. Updates keep it; on Windows the uninstaller asks whether to delete it (no by default).

- **Notebooks** (pages, strokes, formulas, graphs, text, tutor notes): localStorage, key “tandem-v1” for the sample notebook, keys starting with “tandem-v2:” for the others. Delete the profile or clear the site data in the browser.
- **Student profiles, goals, homework**: localStorage, keys starting with “tandem-v2:”. Delete a profile and its data in the Confidentiality window, or clear the site data.
- **Preferences** (theme, pen, tablet buttons, panel, timer): localStorage, keys starting with “tandem-v2:”. Clear the site data.
- **Interface language**: sessionStorage, cleared when the tab closes.
- **Library PDF files, imported PDF pages and pasted images**: IndexedDB, database “Amplio”. Remove the item or page, delete the profile, or clear the site data.
- **Application files for offline use**: Cache Storage. Clear the site data.

### What Amplio Whiteboard never sends

- No Amplio Whiteboard server receives your data. No account, cookie, analytics or telemetry.
- No access to the microphone or the camera.
- Handwritten formula recognition runs locally in the browser; strokes are never sent to a remote service.
- The content security policy (CSP) blocks connections to other sites (`connect-src 'self'`).

Zoom is a separate service chosen by the teacher and follows its own privacy policy.

### Responsibility

When used locally, the project does not process data on behalf of the user. A teacher who records information about students is the data controller for their own use.

### Tips for teachers (GDPR)

- Use pseudonyms for student profiles.
- Collect only what is needed, and do not record sensitive information such as health data.
- Protect the session with a password and automatic lock; encrypt the computer’s disk.
- Delete profiles and their data at the end of the lessons.
- Inform parents and students about what is recorded and where.

### Backup and portability

- The `.amplio` file is a full backup containing personal data: store it securely.
- The lesson PDF is the file sent to the student. It does not contain the teacher’s private notes.

### Contact

For a privacy question, open an issue on the GitHub repository, without any student personal data. The project publishes no e-mail address.
