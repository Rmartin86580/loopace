"""Serveur local de Loopace (lancé par « Lancer le site.bat ») : http://localhost:5500
Accessible depuis cet ordinateur seulement."""
import os, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5500


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(ROOT), **k)

    def translate_path(self, path):
        # Adresses courtes, comme en ligne : /parcours sert parcours.html
        p = super().translate_path(path)
        return p + ".html" if not os.path.exists(p) and os.path.isfile(p + ".html") else p

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    print(f"Loopace : http://localhost:{PORT}\nFerme cette fenetre pour arreter.")
    ThreadingHTTPServer.request_queue_size = 128  # une page demande beaucoup de fichiers d'un coup
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
