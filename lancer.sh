#!/bin/sh
# Lance Amplio sous Linux (ou macOS dans un terminal) : ./lancer.sh [port]
cd "$(dirname "$0")" || exit 1
if command -v python3 >/dev/null 2>&1; then exec python3 lancer.py "$@"; fi
if command -v python >/dev/null 2>&1; then exec python lancer.py "$@"; fi
echo "Python 3 est nécessaire : installe-le avec le gestionnaire de paquets (par exemple « sudo apt install python3 »)." >&2
exit 1
