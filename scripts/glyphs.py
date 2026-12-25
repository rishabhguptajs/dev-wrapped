"""Turn an open-licence display font into scissored-paper letter shapes (assets/glyphs.json).
Only needed if you change the font: pip install fonttools, then run this."""
import json, math, os, random
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import BasePen
H=os.path.dirname(os.path.abspath(__file__)); F=TTFont(H+'/../assets/fonts/bowlby.woff')
gs=F.getGlyphSet(); cm=F.getBestCmap(); K=1000/F['head'].unitsPerEm; R=random.Random(4)
class Flat(BasePen):
    def __init__(s,g): super().__init__(g); s.c=[]
    def _moveTo(s,p): s.c.append([p])
    def _lineTo(s,p): s.c[-1].append(p)
    def _curveToOne(s,a,b,c):
        o=s.c[-1][-1]
        for i in range(1,9):
            t=i/8;u=1-t;s.c[-1].append(tuple(u**3*o[k]+3*u*u*t*a[k]+3*u*t*t*b[k]+t**3*c[k] for k in(0,1)))
def even(p,step=17):
    p=p+[p[0]];out=[];carry=0
    for a,b in zip(p,p[1:]):
        L=math.dist(a,b);d=carry
        while d<L: out.append((a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L));d+=step
        carry=d-L
    return out
out={}
for ch in "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,:%×-_&'/+#!?":
    if ord(ch) not in cm: print('missing',ch); continue
    pen=Flat(gs);gs[cm[ord(ch)]].draw(pen);cs=[[(x*K,-y*K) for x,y in c] for c in pen.c if len(c)>2]
    d='';box=[]
    for c in cs:
        xs=[p[0] for p in c];ys=[p[1] for p in c];box.append((min(xs),min(ys),max(xs),max(ys)))
        if ch in '0689' and c is not max(cs,key=lambda k:max(p[1] for p in k)-min(p[1] for p in k)): continue  # the eye covers this hole
        q=[(x+R.uniform(-4.5,4.5),y+R.uniform(-4.5,4.5)) for x,y in even(c)]
        d+='M'+'L'.join(f'{x:.0f} {y:.0f}' for x,y in q)+'Z'
    big=max(box,key=lambda b:(b[2]-b[0])*(b[3]-b[1])) if box else (0,0,0,0); eyes=[]
    if ch in '04689':
        for b in box:
            if b is big: continue
            cx,cy=(b[0]+b[2])/2,(b[1]+b[3])/2
            eyes.append([round(cx),round(cy),round(min((big[2]-big[0])*.33,(big[3]-big[1])*({'0':.3,'4':.13}.get(ch,.19))))])
    if ch=='4': eyes=sorted(eyes,key=lambda e:e[1])[:1]
    if not eyes and ch in '12357': eyes=[[round((big[0]+big[2])/2+(70 if ch=='1' else 0)),-560,165]]; extra=1
    else: extra=0
    out[ch]=dict(x=extra,w=round(gs[cm[ord(ch)]].width*K),b=[round(v) for v in big],d=d,e=eyes)
out[' ']=dict(w=300,b=[0,0,0,0],d='',e=[])
json.dump(out,open(H+'/../assets/glyphs.json','w'),ensure_ascii=False);print(len(out),'glyphs')
