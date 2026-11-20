# Ambil screenshot semua halaman di 7 ukuran layar sekaligus (paralel).
# Pemakaian (dari folder warbula): python uji/snap_all.py _uji/patokan
import sys, os, subprocess, time

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, '..', 'WARBULA-Buku-Navigasi')
out = sys.argv[1]
PORT = 8765
SIZES = [  # nama, lebar, tinggi, sentuh
    ('hp-360x640', 360, 640, 1),
    ('hp-390x844', 390, 844, 1),
    ('hp-412x915', 412, 915, 1),
    ('tab-768x1024', 768, 1024, 1),
    ('tab-1024x768', 1024, 768, 1),
    ('desk-1366x768', 1366, 768, 0),
    ('desk-1920x1080', 1920, 1080, 0),
]
only = sys.argv[2:]
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '--directory', SITE],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)
try:
    procs = [subprocess.Popen([sys.executable, os.path.join(HERE, 'snap.py'), 'http://127.0.0.1:%d/' % PORT, out, n, str(w), str(h), str(t)])
             for n, w, h, t in SIZES if not only or n in only]
    for pr in procs: pr.wait()
finally:
    srv.terminate()
