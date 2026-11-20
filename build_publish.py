# Membuat salinan siap-terbit (tanpa doctype/html/head/body) untuk artifact.
# Pemakaian: python3 build_publish.py WARBULA-Buku-Navigasi publish
import re,sys,shutil,os
src,dst=sys.argv[1],sys.argv[2]
shutil.rmtree(dst,ignore_errors=True);os.makedirs(dst)
for f in ('assets','app.js','content.js','style.css'):
    (shutil.copytree if os.path.isdir(f'{src}/{f}') else shutil.copy)(f'{src}/{f}',f'{dst}/{f}')
s=open(f'{src}/index.html',encoding='utf-8').read()
s=re.sub(r'<!doctype html>\s*','',s,flags=re.I);s=re.sub(r'<html[^>]*>\s*<head>','',s)
s=s.replace('</head><body>','');s=re.sub(r'<meta charset="UTF-8">|<meta name="viewport"[^>]*>','',s);s=s.replace('</body></html>','')
open(f'{dst}/index.html','w',encoding='utf-8').write(s)
