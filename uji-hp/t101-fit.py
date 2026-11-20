import asyncio,sys
from playwright.async_api import async_playwright
ROOT=sys.argv[1]; W,H=int(sys.argv[2]),int(sys.argv[3]); FIT=sys.argv[4]=='1'; WIDE=float(sys.argv[5])
JS="""()=>{const ps=[...document.querySelectorAll('#book .book-page')].filter(p=>{const r=p.getBoundingClientRect();return r.width>50&&r.right>0&&r.left<innerWidth&&r.bottom>0});const p=ps[0];if(!p)return null;const pc=p.querySelector('.page-content');const R=pc.getBoundingClientRect();const sc=R.width/480;const fo=p.querySelector('.folio');const body=p.querySelector('.page-body');if(!fo||!body)return {skip:1};const lim=(fo.getBoundingClientRect().top-R.top)/sc;let m=0;body.querySelectorAll('*').forEach(e=>{if(e.closest('svg')||e.closest('.folio'))return;const cs=getComputedStyle(e);if(cs.display==='none'||cs.position==='absolute')return;const r=e.getBoundingClientRect();if(r.height>0&&r.bottom>m)m=r.bottom});return {h:(p.querySelector('h2')||{textContent:''}).textContent.slice(0,20),over:+((m-R.top)/sc-lim).toFixed(1),fit:p.dataset.fit||'-',menu:body.classList.contains('menu-page')}}"""
async def main():
    import subprocess,os
    srv=subprocess.Popen(['python3','-m','http.server','8765'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    await asyncio.sleep(1)
    async with async_playwright() as p:
        b=await p.chromium.launch();ctx=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1,is_mobile=True,has_touch=True)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        if not FIT: await pg.route('**/app.js*',lambda r:r.fulfill(response=None) if False else r.continue_())
        await pg.goto('http://localhost:8765/index.html')
        if not FIT: await pg.evaluate("window.fitText=null")
        # lebih lebar: perbesar jarak huruf (simulasi font fallback lebih lebar)
        await pg.add_style_tag(content='#book .page-body *{font-size-adjust:%s !important}'%WIDE) if WIDE else None
        await pg.wait_for_timeout(1500)
        if not FIT: await pg.evaluate("window.fitText=null")
        bad=0;n=0;rows=[]
        ntab=await pg.evaluate("document.querySelectorAll('.bab-tab').length")
        for t in range(ntab):
            await pg.evaluate("(t)=>document.querySelectorAll('.bab-tab')[t].click()",t)
            await pg.wait_for_timeout(1300)
            seen=set()
            for i in range(14):
                r=await pg.evaluate(JS);st=await pg.evaluate("document.querySelector('#pageStatus')?.textContent")
                if r and not r.get('skip') and not r.get('menu'):
                    key=(st,r.get('h'))
                    if key in seen: break
                    seen.add(key);n+=1
                    if r['over']>0: bad+=1
                    rows.append((t+1,st,r))
                await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(500)
        await b.close()
    srv.kill()
    for t,st,r in rows:
        if r['over']>0 or r['fit'] not in('-','1'): print(t,(st or '')[:22],r)
    print('halaman',n,'masih meluap',bad,'ERR',errs[:3])
asyncio.run(main())
