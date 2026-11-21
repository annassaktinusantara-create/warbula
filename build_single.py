# Satu file HTML mandiri untuk artifact (semua aset di-inline).
# Pemakaian: python build_single.py WARBULA-Buku-Navigasi keluar.html
# Membaca <link rel="stylesheet"> dan <script src> dari index.html sesuai urutannya,
# jadi menambah/memecah file JS tidak perlu mengubah skrip ini.
import re, sys, os, io, base64, json
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
cache = {}


def rd(rel):
    return open(os.path.join(src, rel), encoding='utf-8').read()


def data_uri(path):
    ext = path.rsplit('.', 1)[1].lower()
    raw = open(path, 'rb').read()
    if ext in ('png', 'jpg', 'jpeg') and len(raw) > 150000:  # gambar besar: kecilkan ke WebP
        im = Image.open(path); im.thumbnail((1100, 1100)); buf = io.BytesIO()
        im.save(buf, 'WEBP', quality=78)
        return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
    mime = {'jpg': 'jpeg', 'svg': 'svg+xml'}.get(ext, ext)
    return 'data:image/%s;base64,%s' % (mime, base64.b64encode(raw).decode())


def inline_assets(text):
    def repl(m):
        p = os.path.join(src, m.group(1))
        if not os.path.isfile(p): return m.group(0)
        if p not in cache: cache[p] = data_uri(p)
        return cache[p]
    # ./assets/... (HTML/JS) atau ../assets/... (file di css/)
    return re.sub(r'\.\.?/(assets/[^"\')\s?]+)(?:\?[^"\')\s]*)?', repl, text)


def safe_script(js):
    return js.replace('</script', '<\\/script')


# ikon menu bab: miniatur WebP 240px, dipakai lewat window.__ICONS
icons = {}
for n in range(1, 13):
    p = os.path.join(src, 'assets/menu-icons/bab-%02d.png' % n)
    if os.path.isfile(p):
        im = Image.open(p); im.thumbnail((240, 240)); b = io.BytesIO(); im.save(b, 'WEBP', quality=80)
        icons['%02d' % n] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

html = rd('index.html')

# CSS: ganti setiap <link rel="stylesheet"> dengan <style> berisi file itu (lambda = tanpa masalah backslash)
def css_tag(m):
    href = re.search(r'href="\./([^"?]+)', m.group(0)).group(1)
    return '<style>' + inline_assets(rd(href)) + '</style>'
html = re.sub(r'<link rel="stylesheet"[^>]*>', css_tag, html)

# JS: kumpulkan semua <script src="./..."> sesuai urutan, lalu buang tag aslinya
scripts = re.findall(r'<script src="\./([^"?]+)[^"]*"></script>', html)
html = re.sub(r'\s*<script src="\./[^"]+"></script>', '', html)
if not any(s.endswith('inti.js') for s in scripts):
    sys.exit('inti.js tidak ditemukan di index.html')

parts = ['<script>window.__ICONS=' + json.dumps(icons) + '</script>']
for rel in scripts:
    js = rd(rel)
    if rel.endswith('inti.js'):
        js, n = re.subn(r'/\* MUAT-ISI.*?/\* /MUAT-ISI \*/', 'setTimeout(() => init(), 0);', js, flags=re.S)
        if n != 1: sys.exit('penanda MUAT-ISI tidak ditemukan di inti.js')
        js = js.replace('./assets/menu-icons/bab-${c.number}.png', '${window.__ICONS[c.number]||""}')
        parts.append('<script>' + safe_script(inline_assets(rd('content.js'))) + '</script>')
        js = inline_assets(js)
    elif not rel.startswith('assets/vendor/'):
        js = inline_assets(js)
    parts.append('<script>' + safe_script(js) + '</script>')

if '</body>' not in html: sys.exit('</body> tidak ditemukan di index.html')
html = html.replace('</body>', '\n'.join(parts) + '\n</body>', 1)

if os.path.dirname(out): os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w', encoding='utf-8').write(html)
print(round(len(html) / 1e6, 2), 'MB,', len(scripts), 'skrip')
