import sys, subprocess, time, json
from playwright.sync_api import sync_playwright
root=sys.argv[1]; sizes=[tuple(map(int,s.split('x'))) for s in sys.argv[2:]] or [(390,780)]
srv=subprocess.Popen(['python3','-m','http.server','8765'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1.2)
JS="""()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return cs.display==='none'?'none':[Math.round(r.top),Math.round(r.bottom),Math.round(r.height),Math.round(r.width)]};
return {topbar:q('.topbar'),heading:q('.reader-heading'),rail:q('#tabRail')||q('.tab-rail'),book:q('#book'),ctrl:q('.reader-controls'),slider:q('#pageSlider'),bar:q('.reader-tools'),cvPill:q('#cvPill'),scroll:[document.scrollingElement.scrollHeight,innerHeight]}}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in sizes:
        ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=True,has_touch=True); pg=ctx.new_page()
        pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(2200)
        a=pg.evaluate(JS); pg.click('#cvPill'); pg.wait_for_timeout(1400); r=pg.evaluate(JS)
        print(f'--{w}x{h} SAMPUL',json.dumps(a)); print(f'--{w}x{h} BACA  ',json.dumps(r))
        ok = r['slider'] and r['bar'] and r['slider'][1] <= r['bar'][0]
        print('   slider di atas bilah:',ok,'| scroll:',r['scroll'][0]>r['scroll'][1]+2)
        ctx.close()
    b.close()
finally: srv.terminate()
