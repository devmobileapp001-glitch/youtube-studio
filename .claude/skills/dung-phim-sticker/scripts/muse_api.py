"""Hàm gọi API tool Muse (http://127.0.0.1:8765). Dùng chung cho các script khác."""
import json, time, urllib.request, urllib.parse
API = 'http://127.0.0.1:8765'
def req(path, body=None, method=None, form=None):
    if form is not None:
        data = urllib.parse.urlencode(form).encode(); h = {'Content-Type': 'application/x-www-form-urlencoded'}
    else:
        data = json.dumps(body).encode() if body is not None else None; h = {'Content-Type': 'application/json'}
    r = urllib.request.urlopen(urllib.request.Request(API + path, data=data, headers=h, method=method))
    return json.loads(r.read().decode(), strict=False)
def project(pid): return req(f'/api/mv/{pid}')
def wait_assets(pid, ids, timeout=1800):
    """Chờ tới khi mọi asset trong ids có image_path."""
    t0 = time.time()
    while time.time() - t0 < timeout:
        A = {a['id']: a for a in project(pid)['assets']}
        if all(A.get(i, {}).get('image_path') for i in ids): return A
        time.sleep(20)
    raise TimeoutError('Muse chưa vẽ xong')
