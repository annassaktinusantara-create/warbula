import asyncio,sys,json
from playwright.async_api import async_playwright
F='file:///mnt/user-data/outputs/artifacts/e92fb0f7-3901-42b9-ad57-742acfe3ae19/index.html'
W=int(sys.argv[1]); H=int(sys.argv[2]); SERIF=sys.argv[3] if len(sys.argv)>3 else ''; FS=float(sys.argv[5]) if len(sys.argv)>5 else 1.0; F=sys.argv[4] if len(sys.argv)>4 else F
JS="""()=>{const pages=[...document.querySelectorAll('#book .book-page')].filter(p=>{const r=p.getBoundingClientRect();return r.width>50&&r.right>0&&r.left<innerWidth&&r.bottom>0});const p=pages[0];if(!p)return null;
const pc=p.querySelector('.page-content')||p;const R=pc.getBoundingClientRect();const sc=R.width/480;const U=v=>+(v/sc).toFixed(1);
const fo=p.querySelector('.folio');const ft=fo?U(fo.getBoundingClientRect().top-R.top):null;
const pb=p.querySelector('.page-body');let maxb=0,who='';(pb||p).querySelectorAll('*').forEach(e=>{const cs=getComputedStyle(e);if(cs.position==='absolute'||cs.display==='none')return;const rr=e.getBoundingClientRect();if(rr.height>0&&e.children.length===0){const b=U(rr.bottom-R.top);if(b>maxb){maxb=b;who=e.tagName+':'+(e.textContent||'').trim().slice(0,22)}}});
const co=p.querySelector('.callout');let c=null;if(co){const r=co.getBoundingClientRect();c={top:U(r.top-R.top),bottom:U(r.bottom-R.top),h:U(r.height)}}
const h2=p.querySelector('h2');return {scale:+sc.toFixed(3),h2:(h2?h2.textContent:'').slice(0,28),contentBottom:maxb,who,folioTop:ft,co:c,pcScroll:[pc.scrollHeight,pc.clientHeight]}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={'width':W,'height':H},device_scale_factor=1,is_mobile=True,has_touch=True)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(F);
        if SERIF: await pg.add_style_tag(content='@font-face{font-family:Georgia;src:local("%s")}@font-face{font-family:Georgia;font-weight:bold;src:local("%s Bold"),local("%s")}@font-face{font-family:Arial;src:local("Roboto")}@font-face{font-family:Arial;font-weight:bold;src:local("Roboto Bold"),local("Roboto")}'%(SERIF,SERIF,SERIF))
        await pg.wait_for_timeout(2000)
        seen=set();rows=[]
        for i in range(80):
            if FS!=1.0:
                await pg.evaluate("(k)=>{document.querySelectorAll('#book .page-content *').forEach(e=>{if(e.dataset.fs)return;const f=parseFloat(getComputedStyle(e).fontSize);e.dataset.fs=1;e.style.fontSize=(f*k)+'px'})}",FS)
                await pg.wait_for_timeout(120)
            r=await pg.evaluate(JS);st=await pg.evaluate("document.querySelector('#pageStatus')?.textContent")
            rows.append((i,st,r))
            key=(st,r and r['h2'])
            if key in seen and i>3:break
            seen.add(key)
            await pg.keyboard.press('ArrowRight');await pg.wait_for_timeout(700)
        await b.close()
    for i,st,r in rows:
        if not r:print(i,st,'NONE');continue
        flag=''
        if r['folioTop'] is not None and r['contentBottom']>r['folioTop']-2: flag+=' KENA-FOLIO(%.1f)'%(r['contentBottom']-r['folioTop'])
        if r['contentBottom']>648: flag+=' POTONG'
        print(i,'|',st[:22],'|',r['h2'][:20],'| bottom',r['contentBottom'],'folio',r['folioTop'],'| callout',r['co'],flag)
    print('ERR',errs[:3])
asyncio.run(main())
