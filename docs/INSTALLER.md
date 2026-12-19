# Installer Amplio Whiteboard

## Français

### Installer le logiciel

Amplio Whiteboard s’installe comme un logiciel ordinaire. Il embarque son propre moteur d’affichage : ni navigateur ni Python ne sont nécessaires.

#### Windows

1. Télécharge `Amplio-Setup-3.4.1.exe` et `SHA256SUMS.txt` depuis la page **Releases** du dépôt.
2. (Recommandé) Vérifie le fichier, voir plus bas « Vérifier le fichier ».
3. Double-clique sur `Amplio-Setup-3.4.1.exe`. Si Windows affiche « Windows a protégé votre ordinateur » (le setup n’est pas signé), clique sur **Informations complémentaires**, puis sur **Exécuter quand même**.
4. Choisis le dossier d’installation.
5. Ouvre Amplio Whiteboard depuis le menu Démarrer ou le raccourci du bureau. F11 passe en plein écran.

#### Vérifier le fichier

Le fichier `SHA256SUMS.txt` contient l’empreinte SHA-256 de `Amplio-Setup-3.4.1.exe`. Dans PowerShell, place-toi dans le dossier où tu as téléchargé les fichiers, puis lance :

```
Get-FileHash .\Amplio-Setup-3.4.1.exe -Algorithm SHA256
```

Compare la valeur affichée (`Hash`) avec la ligne correspondante de `SHA256SUMS.txt`. Si elles sont identiques, le fichier est intact.

Vérification plus forte, avec l’outil `gh` de GitHub : `gh attestation verify .\Amplio-Setup-3.4.1.exe --repo <propriétaire>/<dépôt>` confirme que le fichier a été fabriqué par le workflow du dépôt, depuis son code (attestation de provenance).

**Setup sans modèle** (`Amplio-Setup-3.4.1-sans-modele.exe`) : identique, sans les poids du modèle de lecture des formules. À la première formule (touche R), la fenêtre propose de télécharger `encoder_int8.onnx`, `decoder_int8.onnx` et `vocab.json` sur la page d’ink-on, puis de les importer : Amplio Whiteboard vérifie leur empreinte et les garde. Amplio Whiteboard lui-même ne se connecte à rien.

#### macOS et Linux

Télécharge `Amplio-3.4.1.dmg` (macOS) ou `Amplio-3.4.1.AppImage` (Linux) depuis la page **Releases**. Comme le setup Windows, ils sont fabriqués et testés par GitHub Actions (`.github/workflows/desktop.yml`), avec une attestation de provenance.

- **macOS :** ouvre le fichier `.dmg` et glisse `Amplio.app` dans Applications. La première fois, fais clic droit > Ouvrir (logiciel non signé).
- **Linux :** rends le fichier `.AppImage` exécutable avec `chmod +x Amplio-3.4.1.AppImage`, puis lance-le.

### Où sont mes cahiers

Les cahiers, les documents importés et les fichiers en cache sont enregistrés :

- Windows : dans le sous-dossier `data` du dossier d’installation (par défaut `%LOCALAPPDATA%\Programs\Amplio\data`). Si tu installes Amplio Whiteboard dans un dossier où ta session ne peut pas écrire (par exemple `C:\Program Files`), il utilise `%APPDATA%\Amplio`. À la première ouverture, les cahiers d’une version précédente (`%APPDATA%\Amplio`) sont copiés dans `data` ; l’ancien dossier n’est pas modifié.
- macOS : `~/Library/Application Support/Amplio`
- Linux : `~/.config/Amplio`

Les mises à jour conservent ces données.

Pour transporter tes cahiers sur un autre ordinateur, fais une sauvegarde : dans **Confidentialité**, choisis **Exporter une sauvegarde (.amplio)**. Sur l’autre ordinateur, installe Amplio Whiteboard, puis double-clique sur le fichier `.amplio` (il s’ouvre dans Amplio Whiteboard) ou utilise **Restaurer**.

### Tablette graphique

- Installe le pilote du fabricant de ta tablette.
- Sous Windows, active **Windows Ink** pour que la pression du stylet arrive jusqu’à Amplio Whiteboard.
- Dans Amplio Whiteboard, ouvre **Tablette et stylet** pour régler les touches de la tablette : appuie sur une touche pour la détecter. Tu peux régler aussi le bouton latéral et le clic molette.

### Mettre à jour

Installe le nouveau setup par-dessus l’ancien. Tes cahiers sont conservés. Par précaution, fais d’abord une sauvegarde `.amplio` (Confidentialité > Exporter une sauvegarde).

### Désinstaller

Sous Windows : **Paramètres > Applications**, choisis Amplio Whiteboard, puis **Désinstaller**. Le désinstalleur demande s’il faut supprimer aussi les cahiers (dossier `data`) ; la réponse par défaut est **Non**, et une nouvelle installation dans le même dossier les retrouve. Fais une sauvegarde `.amplio` avant de répondre Oui. Les cahiers d’une version antérieure à la 3.3 (`%APPDATA%\Amplio`) restent en place : supprime ce dossier à la main si tu n’en as plus besoin.

### Pour les développeurs

- Prérequis : Node.js 20 ou plus récent, pour les tests et la fabrication.
- Modèle de lecture des formules, pas dans Git : `node tools/modele.cjs` (fait aussi par `tools/desktop.cjs`).
- Fabriquer le setup : `node tools/desktop.cjs` ou, sous Windows, double-clic sur `Construire-le-setup.cmd`. Le setup sort dans `desktop/out/`. Signature : [SIGNATURE.md](SIGNATURE.md).
- Tests : `node tests/recognition.cjs` puis `node tests/smoke.mjs` (ce dernier utilise Chrome ou Edge sans interface).
- Serveur local, pour le développement seulement : `python3 lancer.py` (Python 3.9 ou plus récent), puis ouvre http://127.0.0.1:4173/ dans Chrome ou Edge. Sous Windows, `py -3 lancer.py` ou `Lancer-Amplio.cmd`.

---

## English

### Install the software

Amplio Whiteboard installs like any program. It includes its own display engine: no browser and no Python needed.

#### Windows

1. Download `Amplio-Setup-3.4.1.exe` and `SHA256SUMS.txt` from the **Releases** page of the repository.
2. (Recommended) Check the file, see "Check the file" below.
3. Double-click `Amplio-Setup-3.4.1.exe`. If Windows shows "Windows protected your PC" (the setup is not signed), click **More info**, then **Run anyway**.
4. Choose the install folder.
5. Open Amplio Whiteboard from the Start menu or the desktop shortcut. F11 switches to full screen.

#### Check the file

`SHA256SUMS.txt` contains the SHA-256 hash of `Amplio-Setup-3.4.1.exe`. In PowerShell, go to the folder where you downloaded the files, then run:

```
Get-FileHash .\Amplio-Setup-3.4.1.exe -Algorithm SHA256
```

Compare the `Hash` value with the matching line in `SHA256SUMS.txt`. If they are identical, the file is intact.

Stronger check, with GitHub's `gh` tool: `gh attestation verify .\Amplio-Setup-3.4.1.exe --repo <owner>/<repo>` confirms the file was built by the repository's workflow from its code (provenance attestation).

**Setup without the model** (`Amplio-Setup-3.4.1-sans-modele.exe`): the same, without the formula model weights. At the first formula (R key), the window offers to download `encoder_int8.onnx`, `decoder_int8.onnx` and `vocab.json` from the ink-on page, then to import them: Amplio Whiteboard checks their hashes and keeps them. Amplio Whiteboard itself connects to nothing.

#### macOS and Linux

Download `Amplio-3.4.1.dmg` (macOS) or `Amplio-3.4.1.AppImage` (Linux) from the **Releases** page. Like the Windows setup, they are built and tested by GitHub Actions (`.github/workflows/desktop.yml`), with a provenance attestation.

- **macOS:** open the `.dmg` and drag `Amplio.app` to Applications. The first time, right-click > Open (the app is not signed).
- **Linux:** make the `.AppImage` executable with `chmod +x Amplio-3.4.1.AppImage`, then run it.

### Where are my notebooks

Notebooks, imported documents and cached files are saved:

- Windows: in the `data` subfolder of the install folder (by default `%LOCALAPPDATA%\Programs\Amplio\data`). If Amplio Whiteboard is installed in a folder your account cannot write to (such as `C:\Program Files`), it uses `%APPDATA%\Amplio`. On first start, the notebooks of an earlier version (`%APPDATA%\Amplio`) are copied into `data`; the old folder is left as it was.
- macOS: `~/Library/Application Support/Amplio`
- Linux: `~/.config/Amplio`

Updates keep this data.

To move your notebooks to another computer, make a backup: in **Privacy**, choose **Export a backup (.amplio)**. On the other computer, install Amplio Whiteboard, then double-click the `.amplio` file (it opens in Amplio Whiteboard) or use **Restore**.

### Graphics tablet

- Install the driver from your tablet's maker.
- On Windows, enable **Windows Ink** so the pen pressure reaches Amplio Whiteboard.
- In Amplio Whiteboard, open **Tablet and pen** to set the tablet keys: press a tablet key to detect it. You can also set the side button and the middle click.

### Update

Install the new setup over the old one. Your notebooks are kept. As a precaution, first make a `.amplio` backup (Privacy > Export a backup).

### Uninstall

On Windows: **Settings > Apps**, choose Amplio Whiteboard, then **Uninstall**. The uninstaller asks whether to delete the notebooks too (the `data` folder); the default answer is **No**, and a new install in the same folder finds them again. Make a `.amplio` backup before answering Yes. Notebooks of a version older than 3.3 (`%APPDATA%\Amplio`) stay in place: delete that folder by hand if you no longer need it.

### For developers

- Requirements: Node.js 20 or newer, for tests and building.
- Formula model, not stored in Git: `node tools/modele.cjs` (also run by `tools/desktop.cjs`).
- Build the setup: `node tools/desktop.cjs`, or on Windows double-click `Construire-le-setup.cmd`. The setup goes to `desktop/out/`. Signing: [SIGNATURE.md](SIGNATURE.md).
- Tests: `node tests/recognition.cjs`, then `node tests/smoke.mjs` (the latter uses Chrome or Edge in headless mode).
- Local server, for development only: `python3 lancer.py` (Python 3.9 or newer), then open http://127.0.0.1:4173/ in Chrome or Edge. On Windows, `py -3 lancer.py` or `Lancer-Amplio.cmd`.
