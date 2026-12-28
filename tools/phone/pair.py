# python3 tools/phone/pair.py folderA folderB out.png [names,...] [height] : the same pictures from two folders, one above the other
import sys,os
from PIL import Image
a,b,out=sys.argv[1:4]; want=sys.argv[4].split(',') if len(sys.argv)>4 and sys.argv[4] else None; H=int(sys.argv[5]) if len(sys.argv)>5 else 700
F=[f for f in sorted(os.listdir(a)) if f.endswith('.png') and os.path.exists(b+'/'+f) and (not want or any(w in f for w in want))]; L=[]
for f in F:
    p=[Image.open(d+'/'+f).convert('RGB') for d in (a,b)]; p=[i.resize((round(i.width*H/i.height),H),Image.LANCZOS) for i in p]; c=Image.new('RGB',(p[0].width,H*2+6),(255,0,0)); c.paste(p[0],(0,0)); c.paste(p[1],(0,H+6)); L.append(c)
o=Image.new('RGB',(sum(c.width+6 for c in L),H*2+6),(255,255,255)); x=0
for c in L: o.paste(c,(x,0)); x+=c.width+6
o.save(out); print(out,o.size,' '.join(f[:-4] for f in F))
