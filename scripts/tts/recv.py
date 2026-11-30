"""Bộ nhận file âm thanh cục bộ cho AI Studio Generate speech (JS trong trang POST data URL về đây).
Dùng: python3 scripts/tts/recv.py <thư mục lưu> [cổng=18799]"""
import http.server, base64, os, urllib.parse, sys
OUT = sys.argv[1]; PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 18799
class H(http.server.BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", self.headers.get("Origin") or "*")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Allow-Headers", "*")
    def do_OPTIONS(self):
        self.send_response(204); self._cors(); self.end_headers()
    def do_POST(self):
        name = os.path.basename(urllib.parse.urlparse(self.path).path) or "x.wav"
        data = self.rfile.read(int(self.headers["Content-Length"])).decode()
        b = base64.b64decode(data.split(",", 1)[1] if data.startswith("data:") else data)
        open(os.path.join(OUT, name), "wb").write(b)
        self.send_response(200); self._cors(); self.end_headers(); self.wfile.write(b"ok")
    def log_message(self, *a): pass
http.server.HTTPServer(("127.0.0.1", PORT), H).serve_forever()
