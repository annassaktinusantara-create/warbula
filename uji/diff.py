# Bandingkan dua set screenshot. Pemakaian: python uji/diff.py _uji/patokan _uji/baru
# Menulis gambar beda (merah) ke <baru>/_beda/ dan mencetak ringkasan.
import sys, os, json
from PIL import Image, ImageChops

a, b = sys.argv[1], sys.argv[2]
TOL = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0  # persen piksel beda yang ditoleransi
bad = 0; total = 0
for size in sorted(os.listdir(a)):
    da, db = os.path.join(a, size), os.path.join(b, size)
    if not os.path.isdir(da) or not os.path.isdir(db): continue
    ra = json.load(open(os.path.join(da, 'laporan.json'))); rb = json.load(open(os.path.join(db, 'laporan.json')))
    if rb['errors']: print('  !', size, 'error JS baru:', rb['errors'])
    rows = []
    for f in sorted(x for x in os.listdir(da) if x.endswith('.png')):
        pb = os.path.join(db, f)
        total += 1
        if not os.path.exists(pb): rows.append((f, 'HILANG')); bad += 1; continue
        ia, ib = Image.open(os.path.join(da, f)).convert('RGB'), Image.open(pb).convert('RGB')
        if ia.size != ib.size: rows.append((f, 'ukuran beda')); bad += 1; continue
        d = ImageChops.difference(ia, ib).convert('L').point(lambda v: 255 if v > 24 else 0)
        n = sum(d.histogram()[255:]); pct = 100 * n / (ia.size[0] * ia.size[1])
        if pct > TOL:
            bad += 1; rows.append((f, '%.3f%%' % pct))
            os.makedirs(os.path.join(db, '_beda'), exist_ok=True)
            red = Image.new('RGB', ib.size, (255, 0, 0))
            Image.composite(red, ib, d).save(os.path.join(db, '_beda', f))
    print(size, ':', 'SAMA' if not rows else '%d beda -> %s' % (len(rows), ', '.join('%s %s' % r for r in rows[:12])))
print('TOTAL: %d/%d halaman berbeda' % (bad, total))
