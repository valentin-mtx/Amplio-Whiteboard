#!/bin/sh
# macOS : double-clic pour lancer Amplio. La première fois : clic droit > Ouvrir (fichier non signé).
# Si le double-clic ne fait rien : dans le Terminal, chmod +x Lancer-Amplio.command
cd "$(dirname "$0")" || exit 1
if command -v python3 >/dev/null 2>&1; then python3 lancer.py "$@"; else
  echo "Python 3 est nécessaire. Installe-le depuis python.org ou avec « xcode-select --install »."
  read -r _
fi
