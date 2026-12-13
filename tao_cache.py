"""Chạy sau mỗi lần sửa tài nguyên. Ký tự xuống dòng được chuẩn hóa khi băm văn bản."""
from pathlib import Path
from hashlib import sha256
import json

root = Path(__file__).resolve().parent
files = sorted(p for p in root.rglob('*') if p.is_file() and p.parent in (root,root/'phong')
               and p.suffix in {'.html','.css','.js','.json','.png','.woff2'} and p.name != 'sw.js')
def digest(p):
    data = p.read_bytes() if p.suffix in {'.png','.woff2'} else p.read_text(encoding='utf8').encode()
    return sha256(data).hexdigest()
manifest = {p.relative_to(root).as_posix():digest(p) for p in files}
body = (root/'worker.in').read_text(encoding='utf8')
table = json.dumps(manifest, ensure_ascii=False, sort_keys=True)
build = sha256((table + body).encode()).hexdigest()[:20]
(root/'sw.js').write_text('const BUILD = '+json.dumps(build)+';\nconst FILES = '+table+';\n'+body, encoding='utf8')
print(build,len(files))

