# The painted floor numbers as flat shapes, so that they stay sharp from any distance. python3 -I stairwell_digits.py font.ttf > web/js/stairwell-digits.js
import sys,json
from PIL import Image,ImageDraw,ImageFont
R=900; N=26; f=ImageFont.truetype(sys.argv[1],R); a,d=f.getmetrics(); cap=f.getbbox('F'); top,bot=cap[1],cap[3]; H=bot-top; out={}
for ch in '0123456789BF':
    w=int(f.getlength(ch)); im=Image.new('L',(w+40,a+d+40),0); ImageDraw.Draw(im).text((20,0),ch,font=f,fill=255); p=im.load()
    y0,y1=f.getbbox(ch)[1],f.getbbox(ch)[3]; ys=[y0+(y1-y0)*i/N for i in range(N+1)]
    def runs(y):
        y=max(y0+1,min(y1-2,int(round(y)))); L=[]; s=None
        for x in range(im.size[0]):
            on=p[x,y]>127
            if on and s is None: s=x
            if not on and s is not None: L.append((s,x)); s=None
        return L
    P=[]
    for i in range(N):
        A,B,M=runs(ys[i]+.6),runs(ys[i+1]-.6),runs((ys[i]+ys[i+1])/2)
        if len(A)!=len(B) or len(A)!=len(M): A=B=M
        for (l,r),(m,s) in zip(A,B):
            g=lambda x,y:[round((x-20)/H,4),round((bot-y)/H,4)]
            P.append([g(m,ys[i+1]),g(s,ys[i+1]),g(r,ys[i]),g(l,ys[i])])
    out[ch]=[round(w/H,4),P]
print('// Made by tools/art/stairwell_digits.py from Liberation Sans Bold (SIL OFL). Each: width, then convex pieces, in units of the height\nexport const DIGITS='+json.dumps(out,separators=(',',':'))+';')
