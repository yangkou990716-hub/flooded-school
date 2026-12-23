# the third round's picture sheet: numbers that go up by one, spines, wet pages, pencil on desks, tape.
# python3 -I marks.py boards.jpg out.jpg folder_of_fonts   (Iansui, ChenYuluoyan, LXGWWenKaiTC, NotoSerifTC, NotoSansTC; all SIL OFL)
import sys,random,math,json
import numpy as np, cv2
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
BO,OUT,FD=sys.argv[1:4]; MW,MH=2048,2560
F=lambda n,s:ImageFont.truetype(f'{FD}/{n}',s); HAND='Iansui-Regular.ttf'
sheet=Image.new('RGB',(MW,MH),(128,128,128)); rng=np.random.default_rng(31)
def field(w,h,s,seed): r=np.random.default_rng(seed); return cv2.resize(r.random((max(2,h//s+2),max(2,w//s+2))).astype('f4'),(w,h),interpolation=cv2.INTER_CUBIC)
# ---- the number on the board. Only the patch that holds it changes: the board under it is the same board, wiped
def chalk(bg,items,k,seed): # bg: board without the old figure, at the size it is seen; items: text at twice that when k is .5
    w,h=bg.size; W,H=round(w/k),round(h/k); m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m); r=random.Random(seed)
    for x,y,t,s in items:
        f=F(HAND,s)
        for c in t: d.text((x+r.uniform(-1.6,1.6),y+r.uniform(-2,2)),c,font=f,fill=255); x+=d.textlength(c,font=f)*1.02
    gr=np.maximum(rng.normal(128,60,(H,W)),cv2.resize(rng.normal(128,60,(H//2+1,W//2+1)),(W,H))); gr=np.clip((gr-70)*3.4,0,255)/255
    a=np.asarray(m.filter(ImageFilter.GaussianBlur(.8)),'f4')/255*gr; b=np.asarray(m.filter(ImageFilter.GaussianBlur(7)),'f4')/255*.13
    base=np.asarray(bg.resize((W,H),Image.BICUBIC),'f4'); wt=np.array([236,238,230],'f4')
    for q in (a,b): base=base*(1-q[...,None])+wt*q[...,None]
    return Image.fromarray(base.clip(0,255).astype('u1')).resize((w,h),Image.LANCZOS)
def wiped(im,box): # the old figure rubbed out, as a sleeve would: a trace of it stays
    x,y,w,h=box; p=14; c=np.asarray(im.crop((x-p,y-p,x+w+p,y+h+p)).convert('RGB')); g=c.astype('f4').sum(2); low=cv2.medianBlur(c,31).astype('f4').sum(2); m=((g-low)>26).astype('u1'); m=cv2.dilate(m,np.ones((5,5),'u1'))
    q=cv2.inpaint(c,m,5,cv2.INPAINT_TELEA); q=cv2.GaussianBlur(q,(0,0),2.2); e=np.zeros(m.shape,'f4'); e[p:p+h,p:p+w]=1; q=q.astype('f4')*.93+c.astype('f4')*.07; return Image.fromarray(q[p:p+h,p:p+w].clip(0,255).astype('u1'))
boards=Image.open(BO).convert('RGB'); L=lambda n:((n%2)*1024,3860+(n//2)*310)
N=[ # board, box on it (at full size), scale, where the text starts, text size, what it becomes
 (0,0,(278,352,60,62),1,(284,358),44,['二','三','四']),
 (*L(0),(550,394,72,76),.5,(560,402),54,['五','六','七']),
 (*L(1),(992,142,72,78),.5,(1000.6,150),54,['七','八','九']),
 (*L(2),(1022,478,350,78),.5,(1030,486),54,['十一、不用寫','十二、不用寫','十三、不用寫']),
 (*L(3),(186,292,58,62),.5,(194.6,300),44,['一','二','三']),
 (*L(4),(772,226,186,78),.5,(780,234),54,['零一字','零二字','零三字']),
 (*L(5),(882,226,72,78),.5,(890.5,234),54,['二','三','四'])]
nb,na,X=[],[],8
for i,(bx,by,(x,y,w,h),k,(tx,ty),s,T) in enumerate(N):
    box=(round(bx+x*k),round(by+y*k),round(w*k),round(h*k)); bg=wiped(boards,box); nb.append(box); na.append((X,2340))
    for j,t in enumerate(T):
        p=chalk(bg,[(tx-x,ty-y,t,s)],k,i*7+j); full=Image.new('RGB',(box[2]+8,box[3]+8)); full.paste(boards.crop((box[0]-4,box[1]-4,box[0]+box[2]+4,box[1]+box[3]+4))); full.paste(p,(4,4)); sheet.paste(full,(X-4,2340-4+j*72))
    X+=box[2]+24
META={'size':[MW,MH],'numBox':nb,'numAt':na}
for part in sys.argv[4:]: exec(compile(open(part).read(),part,'exec'))
sheet.save(OUT,quality=90,subsampling=0); print(json.dumps(META))
