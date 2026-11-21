# Ambil screenshot setiap halaman buku di satu ukuran layar.
# Pemakaian: python uji/snap.py <url> <folder-keluar> <nama> <lebar> <tinggi> <sentuh:0|1>
# Dibuat deterministik: jam dibekukan, Math.random diberi benih, animasi dimatikan.
import sys, os, json, time
from playwright.sync_api import sync_playwright

url, out, name, W, H, touch = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6] == '1'
folder = os.path.join(out, name)
os.makedirs(folder, exist_ok=True)

INIT = """
(() => {
  let s = 12345;
  Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const pg = %d;
  try {
    if (!sessionStorage.getItem('__uji_set')) {
      localStorage.clear();
      localStorage.setItem('warbula-last-page', String(pg));
      sessionStorage.setItem('__uji_set', '1');
    }
  } catch (e) {}
})();
"""
NOANIM = "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}"

report = {'name': name, 'size': [W, H], 'touch': touch, 'errors': {}, 'pages': 0}
with sync_playwright() as p:
    b = p.chromium.launch()
    # hitung jumlah halaman dulu
    ctx = b.new_context(viewport={'width': W, 'height': H})
    pg = ctx.new_page(); pg.goto(url); pg.wait_for_selector('#book .book-page', state='attached')
    total = pg.evaluate("window.WARBULA_CONTENT.pages.length"); ctx.close()
    report['pages'] = total
    for i in range(total):
        ctx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1,
                            is_mobile=touch and W < 1000, has_touch=touch, reduced_motion='reduce',
                            locale='id-ID', timezone_id='Asia/Jakarta')
        page = ctx.new_page()
        page.clock.set_fixed_time('2026-11-20T09:00:00+07:00')
        page.add_init_script(INIT % i)
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.goto(url)
        page.wait_for_selector('#book .book-page', state='attached')
        page.add_style_tag(content=NOANIM)
        # desktop/tablet mendatar selalu dibuka di Beranda; untuk halaman selain sampul, tutup Beranda
        # agar yang dipotret adalah halaman bukunya
        if i != 0:
            page.evaluate("window.__beranda && window.__beranda.tutup()")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(1500)
        page.screenshot(path=os.path.join(folder, '%02d.png' % i))
        if errs: report['errors'][i] = errs
        ctx.close()
    b.close()
json.dump(report, open(os.path.join(folder, 'laporan.json'), 'w'), indent=1)
print(name, 'selesai,', total, 'halaman, error JS di', len(report['errors']), 'halaman')
