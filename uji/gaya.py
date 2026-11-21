# Uji kesetaraan CSS: rekam gaya terhitung (getComputedStyle) SETIAP elemen, termasuk ::before/::after
# dan elemen tersembunyi, di banyak keadaan (ukuran layar x halaman x dialog/fokus/malam).
# Pemakaian (dari folder warbula):
#   python uji/gaya.py rekam _uji/gaya-patokan.json      # sebelum mengubah CSS
#   python uji/gaya.py rekam _uji/gaya-baru.json
#   python uji/gaya.py banding _uji/gaya-patokan.json _uji/gaya-baru.json
# Rekaman menyimpan sidik (hash) per elemen; bila beda, jalankan 'rinci' untuk melihat properti mana:
#   python uji/gaya.py rinci <nama-keadaan> <jalur-elemen>
import sys, os, json, subprocess, time, hashlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.environ.get('SITUS') or os.path.join(HERE, '..', 'WARBULA-Buku-Navigasi')  # SITUS=folder lain (mis. worktree lama)
PORT = int(os.environ.get('PORT_UJI') or 8767)
URL = 'http://127.0.0.1:%d/' % PORT
SIZES = [('hp360', 360, 640, 1), ('hp390', 390, 844, 1), ('hp412', 412, 915, 1), ('tab768', 768, 1024, 1),
         ('tab1024', 1024, 768, 1), ('desk1366', 1366, 768, 0), ('desk1920', 1920, 1080, 0)]
PAGES = [0, 1, 2, 3, 4, 6, 9, 20, 33, 45, 60, 66, 69, 70, 71]
# keadaan tambahan: (nama, halaman, localStorage tambahan, js yang dijalankan setelah muat)
EXTRA = [
    ('malam', 6, {}, "document.getElementById('nightButton').click()"),
    ('malam-sampul', 0, {}, "document.getElementById('nightButton').click()"),
    ('fokus', 6, {'warbula-fokus': '1'}, ''),
    ('isi', 6, {}, "document.getElementById('openContents').click()"),
    ('cari', 6, {}, "document.getElementById('searchButton').click();const i=document.getElementById('searchInput');i.value='fosil';i.dispatchEvent(new Event('input',{bubbles:true}))"),
    ('peta-hlm', 6, {}, "window.__openOverview()"),
    ('lencana', 6, {}, "window.__openBadges()"),
    ('catatan', 6, {}, "window.__notes.open()"),
    ('hafalan', 6, {}, "document.getElementById('cardStart').click()"),
    ('tentang', 6, {}, "document.getElementById('about').showModal()"),
    ('laci', 6, {}, "document.getElementById('tabMore')?.click()"),
    ('bagikan', 9, {}, "document.getElementById('sharePageButton').click()"),
    ('intip', 6, {}, "const s=document.getElementById('pageSlider');s.value=30;s.dispatchEvent(new Event('input',{bubbles:true}))"),
    ('dibaca', 0, {'warbula-last': '20', 'warbula-dibaca': json.dumps(list(range(3, 30))), 'warbula-stamps': '["01","02","03"]'}, ''),
]
NOANIM = "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}"
DUMP = r"""(want) => {
  const out = {};
  const all = [document.documentElement, ...document.querySelectorAll('*')];
  // kunci stabil: tiap langkah = tag#id atau tag.kelas + urutan di antara saudara dengan tanda yang sama,
  // jadi elemen yang disisipkan di tempat lain (toast, dsb.) tidak menggeser kunci elemen lain
  const sig = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + '.' + [...el.classList].filter(c => !/^(is-|here|read|active|on|open)/.test(c)).sort().join('.');
  const path = el => { const p = []; while (el && el.parentElement) { if (el.id) { p.unshift(sig(el)); break; } const sg = sig(el); const sib = [...el.parentElement.children].filter(x => sig(x) === sg); p.unshift(sg + ':' + sib.indexOf(el)); el = el.parentElement; } return p.join('/'); };
  // diurutkan: browser menyebut variabel CSS (--x) dalam urutan acak tiap muat
  const ser = cs => { const a = []; for (let i = 0; i < cs.length; i++) { const k = cs[i]; a.push(k + ':' + cs.getPropertyValue(k)); } return a.sort().join(';') + ';'; };
  // pseudo-elemen tanpa content tidak dirender: cukup catat nilai content-nya
  const pseudo = (el, w) => { const cs = getComputedStyle(el, w); const c = cs.getPropertyValue('content'); return (c === 'none' || c === 'normal') ? 'content:' + c : ser(cs); };
  // hash di dalam browser (cyrb53) agar data yang dikirim kecil
  const h = (str) => { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); };
  for (const el of all) {
    if (el.closest('script,style,head')) continue;
    const p0 = path(el), p = (want && p0 === '') ? '(root)' : p0;  // 'rinci' memakai (root) untuk <html>
    if (want && p !== want) continue;
    const s = ser(getComputedStyle(el)) + '|B|' + pseudo(el, '::before') + '|A|' + pseudo(el, '::after').split(location.origin).join('');  // alamat server tidak ikut dibandingkan
    out[p] = want ? s : h(s);
  }
  return out;
}"""


def states():
    for n, w, h, t in SIZES:
        for pg in PAGES:
            yield ('%s-p%02d' % (n, pg), w, h, t, pg, {}, '')
        for en, pg, ls, js in EXTRA:
            yield ('%s-%s' % (n, en), w, h, t, pg, ls, js)


def capture(b, st, want=None):
    name, w, h, t, pg, ls, js = st
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=bool(t) and w < 1000,
                        has_touch=bool(t), reduced_motion='reduce', locale='id-ID', timezone_id='Asia/Jakarta')
    page = ctx.new_page()
    page.clock.set_fixed_time('2026-11-20T09:00:00+07:00')
    sets = {'warbula-last-page': str(pg), **ls}
    page.add_init_script("""(()=>{let s=12345;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
      try{if(!sessionStorage.getItem('__g')){localStorage.clear();const o=%s;for(const k in o)localStorage.setItem(k,o[k]);sessionStorage.setItem('__g','1')}}catch(e){}})()""" % json.dumps(sets))
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL)
    page.wait_for_selector('#book .book-page', state='attached')
    page.add_style_tag(content=NOANIM)
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(2700)  # lewat jadwal toast Istilah (1,4 dtk) dan cek lencana (2,5 dtk)
    if js:
        page.evaluate(js)
        page.wait_for_timeout(500)
    data = page.evaluate(DUMP, want)
    ctx.close()
    return data, errs


def run_chunk(chunk):
    res = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for st in chunk:
            data, errs = capture(b, st)
            res[st[0]] = {'n': len(data), 'err': errs,
                          'h': data}
        b.close()
    return res


def serve():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '--directory', SITE],
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    return srv


cmd = sys.argv[1]
if cmd == 'rekam':
    out = sys.argv[2]
    all_st = list(states())
    chunks = [all_st[i::6] for i in range(6)]
    srv = serve()
    try:
        with ThreadPoolExecutor(6) as ex:
            parts = list(ex.map(run_chunk, chunks))
    finally:
        srv.terminate()
    res = {}
    for p_ in parts: res.update(p_)
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    json.dump(res, open(out, 'w'))
    errs = {k: v['err'] for k, v in res.items() if v['err']}
    print('direkam %d keadaan, %d elemen total; error JS: %s' % (len(res), sum(v['n'] for v in res.values()), errs or 'tidak ada'))
elif cmd == 'banding':
    # banding <patokan> <baru> [<patokan-ulang>]: elemen yang beda antara patokan dan patokan-ulang = noise, diabaikan
    a, b_ = json.load(open(sys.argv[2])), json.load(open(sys.argv[3]))
    if len(sys.argv) > 4:
        a2 = json.load(open(sys.argv[4])); noisy = 0
        for k in a:
            for p_ in set(a[k]['h']) | set(a2.get(k, {}).get('h', {})):
                if a[k]['h'].get(p_) != a2.get(k, {}).get('h', {}).get(p_):
                    a[k]['h'].pop(p_, None); b_.get(k, {}).get('h', {}).pop(p_, None); noisy += 1
        print('diabaikan sebagai noise (beda antar dua patokan):', noisy, 'elemen-keadaan')
    beda = 0; contoh = []
    for k in a:
        if k not in b_: print('keadaan hilang:', k); beda += 1; continue
        ha, hb = a[k]['h'], b_[k]['h']
        diff = [p for p in set(ha) | set(hb) if ha.get(p) != hb.get(p)]
        if diff:
            beda += 1; contoh.append((k, len(diff), sorted(diff)[:3]))
    for c in contoh[:15]: print('  BEDA', c[0], c[1], 'elemen, mis.', c[2])
    print('HASIL: %d/%d keadaan berbeda' % (beda, len(a)))
elif cmd == 'rinci':
    name, want = sys.argv[2], sys.argv[3]
    st = next(s for s in states() if s[0] == name)
    srv = serve()
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(); data, _ = capture(b, st, want); b.close()
    finally:
        srv.terminate()
    sys.stdout.reconfigure(encoding='utf-8'); print(data.get(want, 'tidak ada'))
elif cmd == 'ulang':
    # ulang <patokan.json> <baru.json> <folder-situs-lama>: keadaan yang berbeda direkam ulang SATU PER SATU
    # (tanpa beban paralel) di situs lama dan baru, lalu dibandingkan langsung. Yang tetap beda = beda nyata.
    a, b_ = json.load(open(sys.argv[2])), json.load(open(sys.argv[3]))
    lama = sys.argv[4]
    names = [k for k in a if k in b_ and a[k]['h'] != b_[k]['h']]
    print('memeriksa ulang', len(names), 'keadaan')
    srvA = subprocess.Popen([sys.executable, '-m', 'http.server', '8771', '--bind', '127.0.0.1', '--directory', lama], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    srvB = subprocess.Popen([sys.executable, '-m', 'http.server', '8771', '--bind', '127.0.0.2', '--directory', SITE], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    nyata = 0
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            allst = {s[0]: s for s in states()}
            for nm in names:
                st = allst[nm]
                URL = 'http://127.0.0.1:8771/'; da, _ = capture(b, st); da2, _ = capture(b, st)
                URL = 'http://127.0.0.2:8771/'; db, _ = capture(b, st)
                # elemen yang berbeda antara dua rekaman versi lama = bergantung waktu, diabaikan
                diff = [k for k in set(da) | set(db) if da.get(k) == da2.get(k) and da.get(k) != db.get(k)]
                if diff:
                    nyata += 1; print('  BEDA NYATA', nm, len(diff), sorted(diff)[:3])
    finally:
        srvA.terminate(); srvB.terminate()
    print('HASIL ULANG: %d/%d keadaan tetap berbeda' % (nyata, len(names)))

