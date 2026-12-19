"""Lance Amplio uniquement sur la boucle locale, sans dépendance externe.

Usage : python3 lancer.py [port] [--no-browser]
Le port par défaut est 4173. Garder toujours le même port : les cahiers sont liés à l'adresse exacte.
Une fois Amplio installé comme application, il s'ouvre aussi sans ce serveur (copie hors ligne).
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import webbrowser


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".json": "application/json",
        ".webmanifest": "application/manifest+json",
        ".wasm": "application/wasm",
        ".onnx": "application/octet-stream",
        ".svg": "image/svg+xml",
        ".woff2": "font/woff2",
        ".ttf": "font/ttf",
    }

    def end_headers(self):
        # Revalidate every file so that a modified script is never mixed with an older cached one.
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()")
        super().end_headers()

    def log_message(self, format, *args):
        # Only errors are printed: the console stays readable during a lesson.
        if len(args) > 1 and str(args[1]).startswith(("4", "5")) and str(args[1]) != "404":
            super().log_message(format, *args)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    port = int(args[0]) if args else 4173
    root = Path(__file__).resolve().parent / "dist"
    if not (root / "index.html").is_file():
        sys.exit("Dossier dist introuvable. Extrais toute l'archive.")
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=str(root)))
    except OSError as error:
        sys.exit(f"Port {port} indisponible : Amplio tourne peut-être déjà. Sinon essaie un autre port. {error}")
    with server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Amplio  {url}    Ctrl+C pour fermer")
        if not (root / "engine" / "encoder_int8.onnx").is_file():
            print("Lecture des formules (R) : modèle absent, lance  node tools/modele.cjs  une fois.")
        if "--no-browser" not in sys.argv:
            webbrowser.open_new_tab(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
