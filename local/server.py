"""Server kecil untuk uji laman di komputer sendiri. Dijalankan oleh UJI-LAMAN.bat."""
import functools
import http.server
import json
import os
import sys
import urllib.error
import urllib.request
import webbrowser

FOLDER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def baca_env():
    """Baca .env setiap kali, supaya perubahan tidak perlukan server dimulakan semula."""
    nilai = {}
    try:
        with open(os.path.join(FOLDER, ".env"), encoding="utf-8-sig") as fail:
            for baris in fail:
                kunci, ada, isi = baris.strip().partition("=")
                if ada and not kunci.startswith("#"):
                    nilai[kunci.strip()] = isi.strip().strip("\"'")
    except FileNotFoundError:
        pass
    return nilai


def hantar_emel(subjek, teks):
    """Hantar e-mel ujian sebenar melalui Resend. Pulangkan mesej untuk Peti e-mel ujian."""
    env = baca_env()
    kepada = [e.strip() for e in env.get("KAUNSELOR_EMEL", "").split(",") if e.strip()]
    if "--tanpa-emel" in sys.argv or not env.get("RESEND_API_KEY") or not kepada:
        return "Tidak dihantar: isi RESEND_API_KEY dan KAUNSELOR_EMEL dalam fail .env dahulu."
    permintaan = urllib.request.Request(
        "https://api.resend.com/emails",
        data=json.dumps({
            "from": env.get("EMEL_DARI") or "E-Kaunseling <onboarding@resend.dev>",
            "to": kepada, "subject": subjek, "text": teks,
        }).encode(),
        headers={"Authorization": "Bearer " + env["RESEND_API_KEY"],
                 "Content-Type": "application/json", "User-Agent": "uji-laman/1.0"},
    )
    try:
        with urllib.request.urlopen(permintaan, timeout=10):
            return "Dihantar kepada " + ", ".join(kepada)
    except urllib.error.HTTPError as ralat:
        return f"Gagal: Resend {ralat.code} {ralat.read().decode(errors='replace')[:300]}"
    except (OSError, ValueError) as ralat:
        return f"Gagal: {type(ralat).__name__}. Semak internet dan fail .env."


class Pelayan(http.server.SimpleHTTPRequestHandler):
    # Sesetengah Windows menghantar .js sebagai teks biasa, jadi tetapkan sendiri
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".mjs": "text/javascript"}

    def send_head(self):
        # Jangan sekali-kali hidangkan .env, .git atau fail tersembunyi lain (termasuk nama pendek Windows, ENV~1)
        laluan = os.path.relpath(os.path.realpath(self.translate_path(self.path)), os.path.realpath(FOLDER))
        if "~" in laluan or any(b.startswith(".") and b != "." for b in laluan.replace("\\", "/").split("/")):
            self.send_error(404)
            return None
        return super().send_head()

    def do_POST(self):
        # Hanya laman ujian ini sendiri boleh meminta e-mel dihantar
        port = self.server.server_address[1]
        asal = [f"http://localhost:{port}", f"http://127.0.0.1:{port}"]
        if self.path != "/uji-emel" or self.headers.get("Origin") not in asal:
            self.send_error(404)
            return
        try:
            data = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length", 0)), 10000)))
            hasil = hantar_emel(str(data["subject"]), str(data["text"]))
        except (ValueError, KeyError, TypeError):
            self.send_error(400)
            return
        isi = json.dumps({"hasil": hasil}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(isi)))
        self.end_headers()
        self.wfile.write(isi)

    def do_GET(self):
        # /admin buka admin.html, sama seperti di Vercel
        if self.path.split("?")[0].rstrip("/") == "/admin":
            self.path = "/admin.html"
        super().do_GET()

    def end_headers(self):
        # Jangan simpan cache, supaya perubahan terus nampak selepas Refresh
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(http.server.ThreadingHTTPServer):
    allow_reuse_address = False
    # Pelayar meminta banyak fail serentak; jangan tolak sambungan
    request_queue_size = 64


def main():
    handler = functools.partial(Pelayan, directory=FOLDER)
    for port in range(5500, 5510):
        try:
            server = Server(("127.0.0.1", port), handler)
            break
        except OSError:
            continue
    else:
        sys.exit("Tidak dapat mula. Tutup tetingkap ujian lama, kemudian cuba lagi.")

    url = f"http://localhost:{port}"
    print()
    print("  LAMAN UJIAN SEDANG BERJALAN")
    print(f"  Laman tempahan : {url}")
    print(f"  Panel kaunselor: {url}/admin")
    print()
    print("  Biarkan tetingkap ini terbuka. Tutup tetingkap ini untuk berhenti.")
    if "--tanpa-pelayar" not in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
