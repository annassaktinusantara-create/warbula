# Satu file mandiri untuk artifact: python3 build_single.py WARBULA-Buku-Navigasi out.html
import re,sys,os,io,base64
from PIL import Image
src,out=sys.argv[1],sys.argv[2]
def uri(path):
    ext=path.rsplit('.',1)[1].lower();raw=open(path,'rb').read()
    if ext in('png','jpg','jpeg') and len(raw)>150000:
        im=Image.open(path);im.thumbnail((1100,1100));buf=io.BytesIO()
        im.save(buf,'WEBP',quality=78);return 'data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
    return 'data:image/%s;base64,%s'%('jpeg' if ext=='jpg' else ('svg+xml' if ext=='svg' else ext),base64.b64encode(raw).decode())
cache={}
def inline_assets(t):
    def r(m):
        p=os.path.join(src,m.group(1))
        if not os.path.isfile(p):return m.group(0)
        cache.setdefault(p,uri(p));return cache[p]
    return re.sub(r'\./(assets/[^"\')\s?]+)(?:\?[^"\')\s]*)?',r,t)
rd=lambda f:open(os.path.join(src,f),encoding='utf-8').read()
h=rd('index.html')
icons={}
for n in range(1,13):
    p=os.path.join(src,'assets/menu-icons/bab-%02d.png'%n)
    if os.path.isfile(p):
        im=Image.open(p);im.thumbnail((240,240));b=io.BytesIO();im.save(b,'WEBP',quality=80);icons['%02d'%n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()

css=inline_assets(rd('style.css'));pf=rd('assets/vendor/page-flip.browser.js');ct=inline_assets(rd('content.js'));ap=inline_assets(rd('app.js'));ap=ap.replace('./assets/menu-icons/bab-${c.number}.png','${window.__ICONS[c.number]||""}');ap=re.sub(r"const script=document\.createElement\('script'\);.*?document\.head\.append\(script\);","setTimeout(()=>init(),0);",ap,count=1,flags=re.S)
h=re.sub(r'<link rel="stylesheet"[^>]*>','<style>'+css.replace('\\','\\\\')+'</style>',h)
h=re.sub(r'<script src="./assets/vendor[^>]*></script><script src="./app.js[^>]*></script>','',h)
if '<script src="./content.js' in h: h=re.sub(r'<script src="./content.js[^>]*></script>','',h)
h=h.replace('</body></html>','')
import json
h+='<script>window.__ICONS='+json.dumps(icons)+'</script><script>'+pf.replace('</script','<\\/script')+'</script><script>'+ct.replace('</script','<\\/script')+'</script><script>'+ap.replace('</script','<\\/script')+'</script></body></html>'
h=re.sub(r'<style>.*?</style>',lambda m:m.group(0).replace('\\\\','\\'),h,flags=re.S)
os.makedirs(os.path.dirname(out),exist_ok=True);open(out,'w',encoding='utf-8').write(h)
print(round(len(h)/1e6,2),'MB')
