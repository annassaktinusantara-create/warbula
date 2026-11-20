import sys, subprocess, time, json, os
from playwright.sync_api import sync_playwright
root=sys.argv[1]; out=sys.argv[2]; W=int(sys.argv[3]); H=int(sys.argv[4]); os.makedirs(out,exist_ok=True)
srv=subprocess.Popen(['python3','-m','http.server','8765'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1.2)
JS="""()=>{
 const pages=[...document.querySelectorAll('#book .book-page')].filter(p=>{const r=p.getBoundingClientRect();return r.width>50&&r.right>0&&r.left<innerWidth&&r.bottom>0});
 const p=pages[0]; if(!p) return null; const r=p.getBoundingClientRect(); const sc=r.width/480;
 const small=[]; let over=null;
 const pc=p.querySelector('.page-content')||p; if(pc.scrollHeight>pc.clientHeight+3) over=[pc.scrollHeight,pc.clientHeight];
 p.querySelectorAll('*').forEach(el=>{ if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())) return; const s=getComputedStyle(el); if(s.display==='none'||s.visibility==='hidden') return; const rr=el.getBoundingClientRect(); if(rr.width<2||rr.height<2) return; const eff=parseFloat(s.fontSize)*sc; if(eff<9) small.push([+eff.toFixed(1),(el.className&&el.className.baseVal===undefined?el.className:el.tagName).toString().slice(0,20),el.textContent.trim().slice(0,16)]); });
 let col=null; const fo=p.querySelector('.folio'); const pb=p.querySelector('.page-body'); if(fo&&pb){const ft=fo.getBoundingClientRect().top; let mb=0; pb.querySelectorAll('*').forEach(e=>{const cs=getComputedStyle(e); if(cs.position==='absolute'||cs.display==='none')return; const rr=e.getBoundingClientRect(); if(rr.height>0&&rr.width>0&&e.children.length===0&&rr.bottom>mb) mb=rr.bottom;}); if(mb>ft-1) col=+(mb-ft).toFixed(1);} 
 let cut=0; p.querySelectorAll('.page-body *').forEach(e=>{const rr=e.getBoundingClientRect(); if(rr.width>0&&(rr.right>r.right+1||rr.left<r.left-1)) cut++;});
 const h2=p.querySelector('h2'); 
 return {scale:+sc.toFixed(3),h2:h2?h2.textContent.slice(0,30):'',over,col,cut,small:small.slice(0,6),nsmall:small.length};
}"""
rows=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':W,'height':H},device_scale_factor=1,is_mobile=True,has_touch=True)
    pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
    n=int(pg.evaluate("document.querySelector('#ovGrid')?document.querySelectorAll('#ovGrid .ov-thumb').length:0") or 0)
    seen=set()
    for i in range(70):
        r=pg.evaluate(JS); st=pg.evaluate("document.querySelector('#pageStatus')?.textContent")
        pg.screenshot(path=f'{out}/p{i:02d}.png')
        rows.append((i,st,r))
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(750)
        key=(st, r and r['h2'])
        if key in seen and i>3: break
        seen.add(key)
    b.close()
finally: srv.terminate()
for i,st,r in rows:
    if r is None: print(i,st,'NO PAGE'); continue
    flag=('OVER%s'%r['over'] if r['over'] else '')+(' COLLIDE%s'%r['col'] if r['col'] else '')+(' CUT%d'%r['cut'] if r['cut'] else '')+(' SMALL%d%s'%(r['nsmall'],r['small'][:2]) if r['nsmall'] else '')
    print(i,'|',st,'|',r['h2'][:18],'|',r['scale'],flag.replace(str(r['small'][:2]),'') if False else (flag.split(' SMALL')[0]), ' nsmall=%d'%r['nsmall'])
print('ERR',errs[:5])
