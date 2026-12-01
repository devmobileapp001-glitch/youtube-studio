"""Bộ nhận giọng AI Studio. Phát danh sách câu cho trang (GET /lines.json) và nhận file (POST /voNN.wav).
Dùng (trong film/): python3 <SK>/tts_recv.py assets/vo-en-ai ../vo-lines-en-ai.json [cổng=18799]"""
import http.server, base64, os, urllib.parse, sys, json
OUT, LINES = sys.argv[1], sys.argv[2]; PORT = int(sys.argv[3]) if len(sys.argv) > 3 else 18799
os.makedirs(OUT, exist_ok=True)
class H(http.server.BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", self.headers.get("Origin") or "*")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Allow-Headers", "*")
    def do_OPTIONS(self):
        self.send_response(204); self._cors(); self.end_headers()
    def do_GET(self):  # chỉ trả các câu CHƯA có file
        L = [[x['id'], x['text']] for x in json.load(open(LINES)) if not os.path.exists(os.path.join(OUT, x['id'] + '.wav'))]
        b = json.dumps(L, ensure_ascii=False).encode()
        self.send_response(200); self._cors(); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(b)
    def do_POST(self):
        name = os.path.basename(urllib.parse.urlparse(self.path).path)
        data = self.rfile.read(int(self.headers["Content-Length"])).decode()
        open(os.path.join(OUT, name), "wb").write(base64.b64decode(data.split(",", 1)[1] if data.startswith("data:") else data))
        self.send_response(200); self._cors(); self.end_headers(); self.wfile.write(b"ok"); print("saved", name, flush=True)
    def log_message(self, *a): pass
http.server.HTTPServer(("127.0.0.1", PORT), H).serve_forever()
