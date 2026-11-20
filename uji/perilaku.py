# Uji perilaku (hal yang tidak tampak di screenshot statis).
# Pemakaian (dari folder warbula): python uji/perilaku.py [folder-situs]
# Mencetak satu baris per pemeriksaan: OK / GAGAL.
import sys, os, subprocess, time
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'WARBULA-Buku-Navigasi')
PORT = 8766
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '--directory', SITE],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.2)
URL = 'http://127.0.0.1:%d/' % PORT
hasil = []


def cek(nama, ok, info=''):
    hasil.append(ok)
    print(('OK    ' if ok else 'GAGAL ') + nama + (('  [' + str(info) + ']') if info else ''))


def buka(b, w, h, touch, storage=None):
    ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=touch and w < 1000, has_touch=touch)
    if storage:
        ctx.add_init_script('if(!sessionStorage.getItem("__u")){localStorage.clear();%s;sessionStorage.setItem("__u","1")}' %
                            ';'.join('localStorage.setItem(%r,%r)' % kv for kv in storage.items()))
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_selector('#book .book-page', state='attached'); pg.wait_for_timeout(1500)
    return ctx, pg, errs


try:
    with sync_playwright() as p:
        b = p.chromium.launch()

        # --- HP ---
        ctx, pg, errs = buka(b, 390, 844, True)
        cek('HP: tombol Tentang di header dibuat sekali', pg.locator('#aboutHeader').count() == 1)
        cek('HP: pil sampul tampil, teks Mulai', pg.locator('#cvPill strong').inner_text() == 'Mulai Menjelajah')
        cek('HP: body.on-cover di sampul', pg.evaluate("document.body.classList.contains('on-cover')"))
        pg.click('#tabMore'); pg.wait_for_timeout(200)
        n = pg.locator('#moreSheet button').count()
        cek('HP: laci Lainnya berisi 10 alat', n == 10, n)
        cek('HP: laci terbuka', pg.evaluate("!document.getElementById('moreSheet').hidden"))
        pg.keyboard.press('Escape')
        # ke halaman 6 lewat tombol Mulai lalu Lanjut
        pg.evaluate("document.querySelector('#cvPill').click()"); pg.wait_for_timeout(1500)
        for _ in range(5):
            pg.evaluate("[...document.querySelectorAll('#book [data-book-action=next]')].find(x=>x.offsetParent)?.click()")
            pg.wait_for_timeout(1100)
        cek('HP: setelah pindah halaman, bukan di sampul', not pg.evaluate("document.body.classList.contains('on-cover')"))
        last = pg.evaluate("localStorage.getItem('warbula-last')")
        pg.click('#tabHome'); pg.wait_for_timeout(1200)
        pg.evaluate("document.querySelector('[data-book-action=prev]') && 0")
        # kembali ke sampul dengan muat ulang (resume)
        pg.evaluate("localStorage.setItem('warbula-last-page','0')"); pg.reload(); pg.wait_for_timeout(1800)
        t = pg.locator('#cvPill strong').inner_text()
        cek('HP: pil sampul jadi Lanjut Membaca setelah membaca', t == 'Lanjut Membaca', '%s, last=%s' % (t, last))
        rail = pg.evaluate("(()=>{const r=document.getElementById('tabRail');return r?[r.classList.contains('fade-r'),r.scrollWidth>r.clientWidth]:null})()")
        cek('HP: deret tab memberi fade kanan bila meluap', rail and rail[0] == rail[1], rail)
        cek('HP: tanpa error JS', not errs, errs[:2])
        ctx.close()

        # --- Fokus diingat ---
        ctx, pg, errs = buka(b, 1366, 768, False, {'warbula-fokus': '1', 'warbula-last-page': '6'})
        cek('Desktop: Mode Fokus dipulihkan dari localStorage', pg.evaluate("document.body.classList.contains('fokus')"))
        cek('Desktop: Rel Bab dibuat', pg.locator('.rel-bab').count() == 1)
        cek('Desktop: balon Rel dibuat', pg.locator('.rel-bab .rb-tip').count() == 1)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        cek('Desktop: keluar Fokus tersimpan', pg.evaluate("localStorage.getItem('warbula-fokus')") == '0')
        cek('Desktop: tanpa error JS', not errs, errs[:2])
        ctx.close()

        # --- Fitur yang dipecah dari init() ---
        ctx, pg, errs = buka(b, 1366, 768, False, {'warbula-last-page': '9'})
        cek('Dibuat: pil Jejak Baca, Intip slider, tab bab, toast lencana',
            pg.evaluate("['.trail-pill','#sliderPeek','#tabRail','#badgeToast'].every(s=>document.querySelector(s))"))
        pg.evaluate("window.__openOverview()"); pg.wait_for_timeout(400)
        n = pg.locator('#overviewDialog .ov-thumb').count()
        cek('Peta Halaman terbuka dengan miniatur', pg.evaluate("document.getElementById('overviewDialog').open") and n > 60, n)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        pg.evaluate("window.__openBadges()"); pg.wait_for_timeout(300)
        cek('Koleksi Lencana terbuka', pg.evaluate("document.getElementById('badgeDialog').open"))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        pg.evaluate("window.__notes.open()"); pg.wait_for_timeout(300)
        cek('Buku Catatan terbuka', pg.evaluate("document.getElementById('noteDialog').open"))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        pg.evaluate("(()=>{const s=document.getElementById('pageSlider');s.value=30;s.dispatchEvent(new Event('input',{bubbles:true}))})()")
        pg.wait_for_timeout(300)
        cek('Intip Halaman muncul saat slider digeser', pg.evaluate("(()=>{const p=document.getElementById('sliderPeek');return !!p&&getComputedStyle(p).display!=='none'&&!p.hidden&&p.classList.length>=0&&p.textContent.length>0})()"))
        pg.evaluate("[...document.querySelectorAll('#tabRail .bab-tab')][4].click()"); pg.wait_for_timeout(1500)
        cek('Tab bab 05 membuka bab 5', '5' in pg.locator('#pageStatus').inner_text(), pg.locator('#pageStatus').inner_text())
        cek('Fitur pecahan: tanpa error JS', not errs, errs[:2])
        ctx.close()

        # --- Kartu Hafalan ---
        ctx, pg, errs = buka(b, 1366, 768, False)
        pg.evaluate("document.getElementById('cardStart').click()"); pg.wait_for_timeout(400)
        cek('Kartu Hafalan terbuka', pg.evaluate("document.getElementById('cardDialog').open"), errs[:1])
        ctx.close()

        # --- Lencana: baca seluruh bab 1 -> notifikasi muncul tanpa menunggu lama ---
        ctx, pg, errs = buka(b, 390, 844, True)
        pg.evaluate("document.querySelector('#cvPill').click()"); pg.wait_for_timeout(1200)
        pg.evaluate("document.querySelector('.chapter-tile')?.click()"); pg.wait_for_timeout(1200)
        for _ in range(8):
            pg.evaluate("[...document.querySelectorAll('#book [data-book-action=next]')].find(x=>x.offsetParent)?.click()")
            pg.wait_for_timeout(1000)
        stamps = pg.evaluate("localStorage.getItem('warbula-stamps')")
        pg.wait_for_timeout(1200)
        toast = pg.evaluate("(()=>{const t=document.getElementById('badgeToast');return !!t&&!t.hidden})()")
        cek('Lencana: notifikasi muncul setelah bab selesai', toast, 'stamps=%s' % stamps)
        cek('Lencana: tanpa error JS', not errs, errs[:2])
        ctx.close()
        b.close()
finally:
    srv.terminate()
print('HASIL: %d/%d OK' % (sum(hasil), len(hasil)))
