import sys, subprocess, time, json
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['python3','-m','http.server','8765'],cwd=sys.argv[1] if len(sys.argv)>1 else '/home/claude/work/WARBULA-Buku-Navigasi',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1.2)
JS = """
() => {
  const vis = el => { const r=el.getBoundingClientRect(), s=getComputedStyle(el); return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&r.bottom>0&&r.top<innerHeight; };
  const small=[]; 
  document.querySelectorAll('button,a,input,[role=button],select').forEach(el=>{ if(!vis(el)) return; const r=el.getBoundingClientRect(); if(r.width<44||r.height<44){ small.push({id:el.id||'',cls:(el.className&&el.className.baseVal===undefined?el.className:'').toString().slice(0,30),txt:(el.getAttribute('aria-label')||el.textContent||'').trim().slice(0,22),w:Math.round(r.width),h:Math.round(r.height)}); } });
  const book=document.querySelector('#book'); const br=book.getBoundingClientRect();
  const page=document.querySelector('#book .book-page'); let pr=page?page.getBoundingClientRect():null;
  const fs={};
  document.querySelectorAll('body *').forEach(el=>{ if(!vis(el)) return; if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())) return; const s=getComputedStyle(el); let px=parseFloat(s.fontSize); const inBook=el.closest('#book'); let eff=px; if(inBook&&pr){ eff=px*(pr.width/480);} const k=Math.round(eff*10)/10; if(eff<11){ (fs[k]=fs[k]||[]).push((el.className&&el.className.baseVal===undefined?el.className:el.tagName).toString().slice(0,22)+':'+el.textContent.trim().slice(0,14)); } });
  const sc=document.scrollingElement;
  return {vw:innerWidth,vh:innerHeight,bookRect:[Math.round(br.x),Math.round(br.y),Math.round(br.width),Math.round(br.height)],pageW:pr&&Math.round(pr.width),scale:pr&&+(pr.width/480).toFixed(3),docH:sc.scrollHeight,scrolls:sc.scrollHeight>innerHeight+2,small,fs:Object.fromEntries(Object.entries(fs).map(([k,v])=>[k,v.slice(0,5)]))};
}
"""
try:
    with sync_playwright() as p:
        b=p.chromium.launch()
        for name,w,h in [('390x780',390,780),('360x640',360,640),('412x915',412,915)]:
            ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True)
            pg=ctx.new_page(); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2500)
            r0=pg.evaluate(JS)
            pg.click('#cvPill'); pg.wait_for_timeout(1500)
            r1=pg.evaluate(JS)
            print('=====',name,'SAMPUL'); print(json.dumps(r0,ensure_ascii=False)[:1800])
            print('=====',name,'MENU'); print(json.dumps(r1,ensure_ascii=False)[:2600])
            ctx.close()
        b.close()
finally: srv.terminate()
