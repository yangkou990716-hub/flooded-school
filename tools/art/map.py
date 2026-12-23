import json,sys; from PIL import Image,ImageDraw
d=json.load(open(sys.argv[1])); A=[p for v in d['v'] for p in v['p']]; x0=min(p[0] for p in A)-1; x1=max(p[0] for p in A)+1; z0=min(p[1] for p in A)-1; z1=max(p[1] for p in A)+1; s=min(1500/(x1-x0),1000/(z1-z0)); W,H=int((x1-x0)*s),int((z1-z0)*s)
im=Image.new('RGB',(W,H),(28,28,30)); D=ImageDraw.Draw(im,'RGBA'); T=lambda p:((p[0]-x0)*s,(p[1]-z0)*s)
def col(y):
    if y<-2: return (20,60,120)
    if y<-.1: return (60,150,190)
    if y<1: return (200,190,150)
    if y<2.5: return (220,150,80)
    return (210,80,80)
for v in sorted(d['v'],key=lambda v:v['y']): D.polygon([T(p) for p in v['p']],fill=col(v['y'])+(150,),outline=(255,255,255,120))
for v in d['b']: D.polygon([T(p) for p in v['p']],fill=(0,0,0,70),outline=(0,0,0,160))
for x in d['x']: a,b=T(x['p']); D.ellipse((a-7,b-7,a+7,b+7),fill=(255,0,255)); D.text((a+8,b-6),x['k']+x['to'],fill=(255,255,255))
for g in range(int(x0)+1,int(x1)+1):
    if g%5==0: D.line([T((g,z0)),T((g,z1))],fill=(255,255,255,40)); D.text((T((g,z0))[0]+2,2),str(g),fill=(255,255,255))
for g in range(int(z0)+1,int(z1)+1):
    if g%5==0: D.line([T((x0,g)),T((x1,g))],fill=(255,255,255,40)); D.text((2,T((x0,g))[1]+2),str(g),fill=(255,255,255))
if len(sys.argv)>3:
    for x,y,z,k in json.load(open(sys.argv[3])):
        lo,hi=float(sys.argv[4]),float(sys.argv[5])
        if lo<=y<=hi: a,b=T((x,z)); D.ellipse((a-2,b-2,a+2,b+2),fill=(80,255,80) if k else (255,40,40))
im.save(sys.argv[2],quality=88)
