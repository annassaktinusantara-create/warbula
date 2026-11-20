# Membuat WARBULA-Buku-Navigasi/assets/sungai-hp.svg (sungai perspektif untuk latar bawah HP)
# Pemakaian: python3 gen_sungai.py
import math,random
random.seed(11)
base=[(398,60,6),(380,84,13),(352,114,26),(318,146,44),(278,176,66),(236,204,92),(192,232,124),(146,262,164),(96,300,214)]
amp=[0,5,-9,-16,-6,12,20,9,0]   # kelokan sungai (geser tegak lurus arah alir)
C=[]
for (x,y,w),a in zip(base,amp):
    C.append((x+a*0.62,y+a*0.78,w))
def interp(t):
    f=t*(len(C)-1);i=min(int(f),len(C)-2);u=f-i
    # Catmull-Rom
    p=lambda k:C[max(0,min(len(C)-1,k))]
    p0,p1,p2,p3=p(i-1),p(i),p(i+1),p(i+2)
    r=[]
    for k in range(3):
        r.append(0.5*((2*p1[k])+(-p0[k]+p2[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u*u+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*u**3))
    return tuple(r)
def tangent(t):
    e=0.01;a=interp(max(0,t-e));b=interp(min(1,t+e))
    dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1
    return dx/l,dy/l
def bank(side,n=60):
    pts=[]
    for i in range(n+1):
        t=i/n;x,y,w=interp(t);dx,dy=tangent(t);nx,ny=-dy,dx
        pts.append((x+side*nx*w/2,y+side*ny*w/2))
    return pts
def path(pts): return 'M'+' L'.join('%.1f %.1f'%p for p in pts)
L=bank(1);R=bank(-1)
water=path(L)+' L'+' L'.join('%.1f %.1f'%p for p in reversed(R))+'Z'
o=[]
o.append('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMaxYMax slice">
<defs>
<filter id="w" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7"/><feGaussianBlur stdDeviation="0.5"/></filter>
<filter id="soft"><feGaussianBlur stdDeviation="3.2"/></filter>
<filter id="soft2"><feGaussianBlur stdDeviation="1.2"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .4  0 0 0 0 .4  0 0 0 .22 0"/></filter>
<clipPath id="wc"><path d="WATER"/></clipPath>
<linearGradient id="wg" gradientUnits="userSpaceOnUse" x1="398" y1="60" x2="96" y2="300"><stop offset="0" stop-color="#dcece6"/><stop offset=".25" stop-color="#b2dad2"/><stop offset=".6" stop-color="#76b9b1"/><stop offset="1" stop-color="#3f9097"/></linearGradient>
<linearGradient id="refl" gradientUnits="userSpaceOnUse" x1="398" y1="60" x2="96" y2="300"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".4" stop-color="#f6fbf6" stop-opacity=".5"/><stop offset="1" stop-color="#eaf6f0" stop-opacity=".25"/></linearGradient>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".22" stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="#fff" stop-opacity="1"/></linearGradient>
<mask id="m"><rect width="400" height="300" fill="url(#haze)"/></mask>
<radialGradient id="mist" cx="1" cy=".2" r=".5"><stop offset="0" stop-color="#fffdf2" stop-opacity=".9"/><stop offset="1" stop-color="#fffdf2" stop-opacity="0"/></radialGradient>
</defs>
<g mask="url(#m)">'''.replace('WATER',water))
o.append('<g filter="url(#soft)" opacity=".55">')
for i in range(14):
    t=0.02+i*0.045;x,y,w=interp(t);dx,dy=tangent(t);nx,ny=-dy,dx
    for s in (1,-1):
        off=w/2+10+random.random()*22+t*40
        cx,cy=x+s*nx*off,y+s*ny*off;r=5+t*20+random.random()*5
        o.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s"/>'%(cx,cy,r*1.3,r,random.choice(['#8fae82','#7f9f74','#a2b98a'])))
o.append('</g><g filter="url(#w)">')
for side,col in ((1,'#9bb36c'),(-1,'#8fae6a')):
    b=bank(side);pts=[]
    for i,(x,y) in enumerate(b):
        t=i/60;dx,dy=tangent(t);nx,ny=-dy,dx;wd=6+t*34
        pts.append((x+side*nx*wd,y+side*ny*wd))
    o.append('<path d="%s" fill="%s" opacity=".55"/>'%(path(b)+' L'+' L'.join('%.1f %.1f'%p for p in reversed(pts))+'Z',col))
o.append('</g>')
o.append('<g filter="url(#w)"><path d="%s" fill="url(#wg)"/><path d="%s" fill="url(#refl)"/></g>'%(water,water))
o.append('<g clip-path="url(#wc)"><rect width="400" height="300" filter="url(#grain)" opacity=".8"/></g>')
o.append('<g filter="url(#soft2)" fill="none" stroke="#2f7f86" stroke-linecap="round" opacity=".35">')
for side in (1,-1): o.append('<path d="%s" stroke-width="5"/>'%path(bank(side)[24:]))
o.append('</g><g fill="none" stroke-linecap="round" filter="url(#w)">')
for i in range(70):
    t=(0.12+random.random()*0.88)**0.8
    x,y,w=interp(t);off=(random.random()-.5)*w*0.78;dx,dy=tangent(t);nx,ny=-dy,dx
    px,py=x+nx*off,y+ny*off;rw=2+t*34*(0.5+random.random())
    o.append('<path d="M%.1f %.1f q%.1f %.1f %.1f 0" stroke="#fff" stroke-width="%.2f" opacity="%.2f"/>'%(px-rw/2,py,rw/2,-rw*0.12,rw,0.5+t*1.6,0.35+t*0.45))
for i in range(26):
    t=0.2+random.random()*0.8;x,y,w=interp(t);off=(random.random()-.5)*w*.7
    dx,dy=tangent(t);nx,ny=-dy,dx;px,py=x+nx*off,y+ny*off;rw=3+t*26
    o.append('<path d="M%.1f %.1f q%.1f %.1f %.1f 0" stroke="#2c7a82" stroke-width="%.2f" opacity="%.2f"/>'%(px-rw/2,py+2+t*2,rw/2,rw*0.1,rw,0.5+t*1.1,0.3+t*0.2))
o.append('</g><g fill="none" stroke="#fff" stroke-linecap="round" filter="url(#w)">')
for k,off in enumerate((-0.28,0.05,0.3)):
    pts=[]
    for i in range(9,61):
        t=i/60;x,y,w=interp(t);dx,dy=tangent(t);nx,ny=-dy,dx
        pts.append((x+nx*off*w,y+ny*off*w))
    o.append('<path d="%s" stroke-width="%.1f" opacity=".45"/>'%(path(pts),1.0+k*0.5))
o.append('</g><g filter="url(#w)">')
for t,off,rx,ry in [(0.80,.30,9,5),(0.88,-.34,12,6.5),(0.93,.12,8,4.5),(0.72,-.3,6,3.4),(0.97,-.15,14,7)]:
    x,y,w=interp(t);dx,dy=tangent(t);nx,ny=-dy,dx;px,py=x+nx*off*w,y+ny*off*w
    o.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="none" stroke="#fff" stroke-width="1.4" opacity=".7"/>'%(px,py+ry*.6,rx*1.5,ry*1.1))
    o.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#7d8478"/>'%(px,py,rx,ry))
    o.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#b4b8a8"/>'%(px-rx*.2,py-ry*.3,rx*.7,ry*.55))
o.append('</g><g fill="none" stroke-linecap="round" filter="url(#w)">')
for i in range(60):
    t=0.1+random.random()*0.9;side=random.choice((1,-1))
    x,y,w=interp(t);dx,dy=tangent(t);nx,ny=-dy,dx
    off=w/2+random.random()*(4+t*26);px,py=x+side*nx*off,y+side*ny*off;h=3+t*16
    col=random.choice(['#5f8a45','#7aa152','#4d7a3f','#8bb35a'])
    for j in range(3):
        a=(j-1)*0.45+random.uniform(-.15,.15)
        o.append('<path d="M%.1f %.1f q%.1f %.1f %.1f %.1f" stroke="%s" stroke-width="%.2f" opacity=".85"/>'%(px,py,a*h*.4,-h*.6,a*h*.9,-h,col,0.6+t*1.3))
o.append('</g><rect width="400" height="300" fill="url(#mist)"/></g></svg>')
open('WARBULA-Buku-Navigasi/assets/sungai-hp.svg','w').write('\n'.join(o))
