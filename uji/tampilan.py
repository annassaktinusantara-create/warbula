# Periksa tata letak tiga tampilan: screenshot + ukuran halaman + tumpang-tindih + area sentuh.
# Pemakaian (dari folder warbula): python uji/tampilan.py _uji/tampilan [halaman]
import sys, os, subprocess, time, json
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.environ.get('SITUS') or os.path.join(HERE, '..', 'WARBULA-Buku-Navigasi')
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
PAGE = int(sys.argv[2]) if len(sys.argv) > 2 else 6
SIZES = [('hp-390x844', 390, 844, 1), ('hp-mendatar-844x390', 844, 390, 1), ('tab-768x1024', 768, 1024, 1),
         ('tab-820x1180', 820, 1180, 1), ('tab-1024x768', 1024, 768, 1), ('tab-1180x820', 1180, 820, 1),
         ('tab-1366x1024', 1366, 1024, 1), ('desk-1280x720', 1280, 720, 0), ('desk-1366x768', 1366, 768, 0),
         ('desk-1920x1080', 1920, 1080, 0), ('jendela-800x900', 800, 900, 0)]
JS = r"""() => {
  const R = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' ? r : null; };
  const vis = [...document.querySelectorAll('#book .book-page')].map(R).filter(r => r && r.right > 0 && r.left < innerWidth);
  const pageW = vis.length ? Math.round(vis[0].width) : 0, pageH = vis.length ? Math.round(vis[0].height) : 0;
  // tombol yang tertimpa elemen lain (cek titik tengah)
  const blocked = [];
  document.querySelectorAll('button, a, input[type=range]').forEach(b => {
    const r = R(b); if (!r || b.closest('dialog:not([open])') || b.closest('[hidden]') || b.closest('[inert]')) return;
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
    const x = r.left + r.width / 2, y = r.top + r.height / 2; const t = document.elementFromPoint(x, y);
    if (t && !b.contains(t) && !t.contains(b) && !t.closest('#book')) blocked.push((b.id || b.className || b.textContent).toString().trim().slice(0, 24) + ' <- ' + (t.id || t.className || t.tagName).toString().slice(0, 24));
  });
  const small = [...document.querySelectorAll('.reader-tools button, .header-actions button, #tabBar button, .tool-buttons button')].map(b => [b, R(b)]).filter(([b, r]) => r && r.height < 40).map(([b, r]) => (b.id || b.textContent.trim()).slice(0, 14) + ':' + Math.round(r.height));
  return { tampilan: document.documentElement.dataset.tampilan, orientasi: document.documentElement.dataset.orientasi, halaman: vis.length, pageW, pageH,
           gulir: document.documentElement.scrollHeight - innerHeight, tertimpa: blocked.slice(0, 6), kecil: small.slice(0, 8) };
}"""
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8774', '--bind', '127.0.0.1', '--directory', SITE], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.2)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for n, w, h, t in SIZES:
            ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=bool(t) and min(w, h) < 600, has_touch=bool(t), device_scale_factor=1)
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.add_init_script("if(!sessionStorage.getItem('u')){localStorage.clear();localStorage.setItem('warbula-last-page','%d');sessionStorage.setItem('u','1')}" % PAGE)
            pg.goto('http://127.0.0.1:8774/'); pg.wait_for_selector('#book .book-page', state='attached'); pg.wait_for_timeout(2800)
            r = pg.evaluate(JS); r['error'] = errs[:1]
            pg.screenshot(path=os.path.join(out, n + '.png'))
            print(n.ljust(22), json.dumps(r, ensure_ascii=False))
            ctx.close()
        b.close()
finally:
    srv.terminate()
