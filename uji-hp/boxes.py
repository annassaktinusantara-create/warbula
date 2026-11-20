# Mengukur kotak berwarna/bergaris (callout, kartu, dll.) terhadap nomor halaman/bilah nav: boxes.py <folder> <lebar> <tinggi>
import sys,subprocess,time
from playwright.sync_api import sync_playwright
root,W,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);LIM=float(sys.argv[4]) if len(sys.argv)>4 else 10
srv=subprocess.Popen(['python3','-m','http.server','8766'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1.2)
JS="""()=>{const pages=[...document.querySelectorAll('#book .book-page')].filter(p=>{const r=p.getBoundingClientRect();return r.width>50&&r.right>0&&r.left<innerWidth&&r.bottom>0});const p=pages[0];if(!p)return null;
const r=p.getBoundingClientRect(),sc=r.width/480;const fo=p.querySelector('.folio,.page-nav');const pb=p.querySelector('.page-body');if(!fo||!pb)return {h2:'',gap:null};
const ft=fo.getBoundingClientRect().top;let worst=null;
pb.querySelectorAll('*').forEach(e=>{const cs=getComputedStyle(e);if(cs.position==='absolute'||cs.display==='none')return;
const hasBox=(cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&e.children.length>0)||parseFloat(cs.borderTopWidth)>0||parseFloat(cs.borderLeftWidth)>0||parseFloat(cs.borderBottomWidth)>0;
if(!hasBox&&e.children.length)return;const b=e.getBoundingClientRect();if(b.width<2||b.height<2)return;
const gap=(ft-b.bottom)/sc;if(worst===null||gap<worst[0])worst=[+gap.toFixed(1),(e.className||e.tagName).toString().slice(0,18)]});
const h2=p.querySelector('h2');return {h2:h2?h2.textContent.slice(0,24):'',gap:worst}}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True);pg=ctx.new_page()
    pg.goto('http://localhost:8766/index.html');pg.wait_for_timeout(2500);seen=set()
    for i in range(72):
        r=pg.evaluate(JS);st=pg.evaluate("document.querySelector('#pageStatus')?.textContent")
        if r and r['gap'] and r['gap'][0]<LIM: print(i,st,'|',r['h2'],'| jarak ke bilah',r['gap'])
        pg.keyboard.press('ArrowRight');pg.wait_for_timeout(600)
        k=(st,r and r['h2'])
        if k in seen and i>3:break
        seen.add(k)
    b.close()
finally: srv.terminate()
print('selesai')
