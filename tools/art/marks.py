# the third round's picture sheet: numbers that go up by one, spines, wet pages, pencil on desks, tape.
# python3 -I marks.py boards.jpg out.jpg folder_of_fonts   (Iansui, ChenYuluoyan, LXGWWenKaiTC, NotoSerifTC; all SIL OFL)
import sys,random,math,json
import numpy as np, cv2
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
BO,OUT,FD=sys.argv[1:4]; MW,MH=2048,2048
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
nb,na,X,NY=[],[],8,1800
for i,(bx,by,(x,y,w,h),k,(tx,ty),s,T) in enumerate(N):
    box=(round(bx+x*k),round(by+y*k),round(w*k),round(h*k)); bg=wiped(boards,box); nb.append(box); na.append((X,NY))
    for j,t in enumerate(T):
        p=chalk(bg,[(tx-x,ty-y,t,s)],k,i*7+j); full=Image.new('RGB',(box[2]+8,box[3]+8)); full.paste(boards.crop((box[0]-4,box[1]-4,box[0]+box[2]+4,box[1]+box[3]+4))); full.paste(p,(4,4)); sheet.paste(full,(X-4,NY-4+j*72))
    X+=box[2]+24
META={'size':[MW,MH],'numBox':nb,'numAt':na}

def A(im): return np.asarray(im.convert('RGB'),'f4')/255
def I(a): return Image.fromarray((np.clip(a,0,1)*255).astype('u1'))
def blur(a,s): return cv2.GaussianBlur(a,(0,0),s) if s>0 else a
def warp(a,amp,s,seed): h,w=a.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype='f4'),np.arange(h,dtype='f4')); return cv2.remap(a,X+(field(w,h,s,seed)-.5)*amp,Y+(field(w,h,s,seed+1)-.5)*amp,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
# ---- six sheets of paper that have been in the water. Written with a fountain pen, a ball pen, a pencil; ink runs, pencil does not
PEN='ChenYuluoyan-Thin.ttf'; PW,PH=340,480; K=3
def write(d,x,y,t,s,r,col=255,v=False,font=PEN,lh=1.0,w=0):
    f=F(font,s)
    for c in t:
        d.text((x+r.uniform(-.03,.03)*s,y+r.uniform(-.035,.035)*s),c,font=f,fill=col,stroke_width=w,stroke_fill=col)
        if v: y+=s*lh*r.uniform(.94,1.03)
        else: x+=d.textlength(c,font=f)*r.uniform(.94,1.03)
    return x,y
def paper(i,rules,ink,color,run,fade,tint=(.955,.94,.885)):
    W,H=PW*K,PH*K; r=random.Random(40+i); q=np.ones((H,W,3),'f4')*np.array(tint,'f4'); cl=field(W,H,170,300+i)*.6+field(W,H,60,320+i)*.4
    rl=Image.new('RGB',(W,H),(255,255,255)); rules(ImageDraw.Draw(rl),W,H); q*=blur(A(rl),.8)
    m=Image.new('L',(W,H),0); ink(ImageDraw.Draw(m),W,H,r); k=np.asarray(m,'f4')/255; k*=.72+.42*field(W,H,9,340+i) # the pen presses and lifts
    wet=np.clip((field(W,H,210,360+i)-.36)*3.2,0,1); sharp=blur(k,.9); soft=blur(warp(k,26,34,380+i),7); wide=blur(warp(k,60,60,390+i),24)
    kk=sharp*(1-wet*fade)+run*(soft*1.5*wet+wide*1.6*wet*wet); col=np.array(color,'f4'); q*=1-np.clip(kk,0,1)[...,None]*(1-col)
    halo=blur(k,40)*run; q*=1-np.clip(halo*wet,0,.35)[...,None]*(1-np.array([.62,.70,.93],'f4') if run else 0)
    q*=1-.11*blur(np.clip((cl-.42)*2.2,0,1),22)[...,None]*np.array([.6,.8,1.4]); tide=blur(field(W,H,430,410+i)+.16*field(W,H,90,430+i)+.03*field(W,H,22,440+i),3); edge=tide-.66; q*=1-(.15*np.exp(-(edge/.007)**2)+.07*np.exp(-np.clip(edge,0,1)/.05)*(edge>0))[...,None]*np.array([.6,.9,1.3]) # a tide mark where it once dried
    fib=rng.normal(0,.012,(H,W)).astype('f4'); q+=blur(fib,1.1)[...,None]*2; X,Y=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H)); fold=np.exp(-((Y-.5+.004*np.sin(X*9))/.0035)**2); q*=1-.13*fold[...,None]; q+=.05*np.exp(-((Y-.508)/.004)**2)[...,None]
    sheet.paste(I(q).resize((PW,PH),Image.LANCZOS),(i*PW,0))
def grid(d,W,H):
    n=10; s=W*.8/n; x0=W*.1
    for a in range(n+1): d.line([(x0+a*s,H*.08),(x0+a*s,H*.08+14*s)],fill=(150,196,164),width=3)
    for b in range(15): d.line([(x0,H*.08+b*s),(x0+n*s,H*.08+b*s)],fill=(150,196,164),width=3)
def lines(d,W,H):
    for b in range(17): d.line([(0,H*.14+b*W*.082),(W,H*.14+b*W*.082)],fill=(172,196,222),width=3)
    d.line([(W*.13,0),(W*.13,H)],fill=(232,170,170),width=3)
def cols(d,W,H):
    for b in range(9): d.line([(W*(.92-b*.1),H*.07),(W*(.92-b*.1),H*.93)],fill=(214,160,150),width=3)
def none(d,W,H): pass
def essay(d,W,H,r):
    s=W*.8/10; T=['星期天','','　　星期天我一個','人到學校。樓梯下','面的燈還開著。我','把鞋子排好，等大','家來。','　　大家都在，只','是沒有人說話。'] 
    for i,t in enumerate(T):
        for j,c in enumerate(('　　　　' if i==0 else '')+t): write(d,W*.9-(i+1)*s+s*.10,H*.08+j*s+s*.03,c,int(s*.92),r,w=1)
def lines_ink(d,W,H,r):
    for j in range(15): # the same line, over and over, and the hand gets tired
        t='我不會再把水帶進教室。'; s=int(W*(.066-.0008*j)); write(d,W*(.16+r.uniform(-.004,.012)),H*.14+(j+.02)*W*.082-W*.078+W*.0025*j,t if j<14 else '我不會再把水',s,r,w=1)
def note(d,W,H,r):
    for i,t in enumerate(['下課以後','在老地方等我','走外面那條','不要走樓梯']): write(d,W*(.80-i*.17),H*(.12+.05*i),t,int(W*.105),r,v=True,w=2)
def sums(d,W,H,r):
    P='LXGWWenKaiTC-Regular.ttf'
    def col(x,y,L,s,f=PEN):
        for i,t in enumerate(L):
            if t=='-' and i==2: d.line([(x-W*.03,y+i*s*1.0+s*.42),(x+W*.17,y+i*s*1.0+s*.36)],fill=235,width=4); continue
            write(d,x,y+i*s,t,int(s),r,w=1)
    col(W*.12,H*.08,['　37','×　8','-','296'],W*.095); col(W*.42,H*.10,['　52','×　6','-','312'],W*.095); col(W*.70,H*.07,['　31','-　30','-','　　1'],W*.095)
    col(W*.14,H*.44,['30','30','30','31'],W*.09); write(d,W*.40,H*.46,'數了三次',int(W*.08),r,w=1); write(d,W*.40,H*.54,'一樣',int(W*.08),r,w=1)
    for k in range(6): x=W*(.16+k*.12); d.line([(x,H*.78),(x+W*.07,H*.775)],fill=230,width=5); d.line([(x+W*.035,H*.775),(x+W*.035,H*.83)],fill=230,width=5); d.line([(x+W*.035,H*.80),(x+W*.062,H*.80)],fill=230,width=5); d.line([(x+W*.012,H*.80),(x+W*.012,H*.83)],fill=230,width=5); d.line([(x-W*.004,H*.832),(x+W*.075,H*.83)],fill=230,width=5)
    d.ellipse((W*.62,H*.44,W*.70,H*.50),outline=150,width=4)
def leave(d,W,H,r):
    for i,(a,b) in enumerate([('班級','三年二班'),('座號','31'),('姓名',''),('事由','水'),('日期','12/22 到 12/22'),('家長','')]):
        y=H*(.24+i*.105); d.text((W*.12,y),a,font=F('NotoSerifTC_wght.ttf',int(W*.062)),fill=190); d.line([(W*.30,y+W*.085),(W*.88,y+W*.085)],fill=120,width=3); write(d,W*.34,y-W*.02,b,int(W*.095),r,w=2)
    d.text((W*.36,H*.09),'請　假　單',font=F('NotoSerifTC_wght.ttf',int(W*.07)),fill=205)
paper(0,grid,essay,(.10,.13,.42),1.0,.55); paper(1,lines,lines_ink,(.12,.12,.16),.12,.12); paper(2,none,note,(.07,.12,.40),1.0,.62,(.93,.90,.80)); paper(3,lines,sums,(.24,.24,.26),0,.10); paper(4,none,leave,(.10,.12,.30),.8,.5,(.90,.93,.90)); paper(5,cols,essay,(.12,.17,.52),1.6,.97)
# ---- the class, in a photograph that has hung in the sun. One place in it is empty, and nobody has moved up
def photo(W,H):
    S=3; w,h=W*S,H*S; r=random.Random(9); im=Image.new('RGB',(w,h),(196,200,190)); d=ImageDraw.Draw(im)
    d.rectangle((0,0,w,h*.60),fill=(206,200,182)); d.rectangle((0,h*.40,w,h*.60),fill=(150,170,158)) # the wall of the school
    for k in range(5): x=w*(.03+k*.2); d.rectangle((x,h*.06,x+w*.145,h*.33),fill=(92,104,108)); d.rectangle((x,h*.06,x+w*.145,h*.33),outline=(220,218,206),width=9); d.line([(x+w*.072,h*.06),(x+w*.072,h*.33)],fill=(214,212,200),width=9)
    d.rectangle((0,h*.60,w,h),fill=(186,176,154))
    hair=[(66,60,58),(78,70,66),(58,54,54)]; skin=[(214,176,146),(206,166,136),(222,186,158)]
    def kid(x,y,s,girl,sit,grown=False):
        sk=r.choice(skin); hr=r.choice(hair); b=s*(1.0 if not grown else 1.12); sh=(232,230,220) if not grown else (120,130,142)
        lean=r.uniform(-.04,.04)*s
        if sit: d.rectangle((x-.44*b,y+1.62*b,x+.44*b,y+2.25*b),fill=(44,54,84)); d.rectangle((x-.34*b,y+2.2*b,x-.10*b,y+3.1*b),fill=sk); d.rectangle((x+.10*b,y+2.2*b,x+.34*b,y+3.1*b),fill=sk); [d.rectangle((x+q*b-.14*b,y+2.72*b,x+q*b+.14*b,y+3.12*b),fill=(236,234,226)) for q in (-.22,.22)]; [d.ellipse((x+q*b-.17*b,y+3.02*b,x+q*b+.17*b,y+3.32*b),fill=(70,66,66)) for q in (-.23,.23)]
        else: d.rectangle((x-.40*b,y+1.7*b,x+.40*b,y+3.4*b),fill=(44,54,84))
        d.rounded_rectangle((x-.58*b,y+.52*b,x+.58*b,y+1.85*b),int(.24*b),fill=sh); [d.rounded_rectangle((x+q*.52*b-.13*b,y+.62*b,x+q*.52*b+.13*b,y+1.75*b),int(.12*b),fill=tuple(int(c*.95) for c in sh)) for q in (-1,1)]
        d.polygon([(x-.2*b,y+.5*b),(x+.2*b,y+.5*b),(x,y+.78*b)],fill=sk); d.rectangle((x-.14*b,y+.3*b,x+.14*b,y+.6*b),fill=tuple(int(c*.86) for c in sk))
        X=x+lean
        if girl: d.ellipse((X-.50*b,y-.52*b,X+.50*b,y+.50*b),fill=hr); d.rectangle((X-.50*b,y,X+.50*b,y+.36*b),fill=hr)
        d.ellipse((X-.40*b,y-.42*b,X+.40*b,y+.46*b),fill=sk); d.pieslice((X-.45*b,y-.55*b,X+.45*b,y+.38*b),180,360,fill=hr); d.rectangle((X-.36*b,y-.12*b,X+.36*b,y-.03*b),fill=hr) if girl else None
        for q in (-.17,.17): d.ellipse((X+q*b-.12*b,y+.0*b,X+q*b+.12*b,y+.12*b),fill=tuple(int(c*.84) for c in sk))
        d.ellipse((X-.07*b,y+.10*b,X+.07*b,y+.22*b),fill=tuple(int(c*.90) for c in sk)); d.ellipse((X-.12*b,y+.27*b,X+.12*b,y+.33*b),fill=tuple(int(c*.80) for c in sk))
    s=h*.074
    rows=[(11,.285,.80,None),(11,.395,.83,6),(9,.520,.68,None)]
    for ri,(n,y,span,gap) in enumerate(rows):
        for k in range(n):
            x=w*(.5+(k-(n-1)/2)*span/n); 
            if gap==k: continue
            if ri==2: d.rectangle((x-.5*s,h*y+1.5*s,x+.5*s,h*y+2.6*s),fill=(132,92,58))
            kid(x+r.uniform(-.05,.05)*s,h*y+r.uniform(-.13,.10)*s*(0 if ri==2 else 1),s*r.uniform(.94,1.03),(k*7+ri*3)%5 in(1,3),ri==2,ri==2 and k==4)
    a=A(im); bg=np.zeros((h,w),'f4'); g0=a.mean(2); hi=blur(g0,S*5); rel=np.clip((np.roll(hi,int(S*3.5),1)-hi)*1.6+(np.roll(hi,int(S*3),0)-hi)*1.0,-.30,.30); a*=(1+rel)[...,None]; a*=(.88+.20*field(w,h,int(S*40),71))[...,None]; a=np.clip((a-.5)*1.12+.47,0,1) # light from the left; no two shirts equally bright
    X_,Y_=np.meshgrid(np.linspace(-1,1,w),np.linspace(-1,1,h)); rr=X_**2+Y_**2; a=blur(a,S*1.9)*(1-np.clip(rr*.6-.25,0,1))[...,None]+blur(a,S*3.2)*np.clip(rr*.6-.25,0,1)[...,None]; a=np.maximum(a,blur(np.clip(a-.62,0,1),S*7)*.7+a*.98)
    lum=a.mean(2,keepdims=True); a=lum+(a-lum)*.62; a=a*np.array([1.0,.965,.86])*.62+np.array([.30,.28,.235]) # faded towards yellow
    a=blur(a,1); g=rng.normal(0,.030,(h//2,w//2)).astype('f4'); a+=cv2.resize(g,(w,h))[...,None]; light=np.exp(-(((np.linspace(0,1,w)[None]-.80)/.34)**2+((np.linspace(0,1,h)[:,None]-.10)/.55)**2)); a=a*(1-.34*light[...,None])+.34*light[...,None]*np.array([.95,.91,.80])
    st=(X_*.55+Y_*.62)+.34*field(w,h,int(h*.3),77)+.05*field(w,h,int(h*.05),78); e=st-.93; a*=1-.13*np.clip(e*18,0,1)[...,None]*np.array([.7,.9,1.2]); a*=1-.24*np.exp(-(e/.010)**2)[...,None]*np.array([.7,.9,1.2]) # damp has come in at the edge
    return I(a).resize((W,H),Image.LANCZOS)
PX,PY,PWD,PHT=0,496,760,560; mount=Image.new('RGB',(PWD,PHT),(226,220,202)); md=ImageDraw.Draw(mount); mount.paste(photo(680,440),(40,36)); t='三年二班　全體'; f=F('NotoSerifTC_wght.ttf',30); md.text(((PWD-md.textlength(t,font=f))/2,494),t,font=f,fill=(88,78,64)); a=A(mount); a*=(1-.09*blur(np.clip((field(PWD,PHT,140,81)-.4)*2,0,1),18))[...,None]*np.array([1,.985,.95]); sheet.paste(I(a),(PX,PY))
# ---- marks rubbed into other surfaces: grey 200 leaves the surface as it is, darker is a mark, lighter is where something was
N0=200/255.
def blank(w,h): return np.full((h,w,3),N0,'f4')
def mul(a,m,c): a*=1-np.clip(m,0,1)[...,None]*(1-np.array(c,'f4')); return a
def strokes(w,h,fn,k=3,b=.8): m=Image.new('L',(w*k,h*k),0); fn(ImageDraw.Draw(m),w*k,h*k); g=np.asarray(m,'f4')/255; g=blur(g,b*k*.5)*(.55+.75*field(w*k,h*k,5,rng.integers(1e6))); return cv2.resize(g,(w,h),interpolation=cv2.INTER_AREA)
# how tall somebody was, on a door post: always the same day
CX,CY,CW,CH=776,496,208,800
def tall(d,W,H):
    r=random.Random(3); top,bot=2.10,1.24 # metres over the floor
    for v in (129,132,134,138,141,206):
        y=H*(1-(v/100-bot)/(top-bot)); d.line([(W*.36+r.uniform(-8,8),y+r.uniform(-3,3)),(W*.70+r.uniform(-12,12),y+r.uniform(-3,3))],fill=235,width=6); write(d,W*.74,y-W*.075+r.uniform(-4,4),str(v),int(W*.125),r,col=225,w=1)
        write(d,W*.05,y-W*.065,'12/22',int(W*.105),r,col=165)
sheet.paste(I(mul(blank(CW,CH),strokes(CW,CH,tall,3,.7)*1.15,(.30,.30,.33))),(CX,CY))
# four desk tops, .60 by .42 m, seen from the chair
DX_,DY_,DW,DH=1000,496,360,252
def desk(i):
    r=random.Random(60+i); a=blank(DW,DH)
    a*=1-.15*blur(np.clip((field(DW,DH,80,500+i)-.35)*1.8,0,1),12)[...,None]*np.array([.8,.9,1.0]); a*=1+.10*np.exp(-(((np.linspace(0,1,DW)[None]-.5)/.27)**2+((np.linspace(0,1,DH)[:,None]-.72)/.22)**2))[...,None] # where forearms have lain
    def f(d,W,H):
        def cnt(x,y,n,s):
            for j in range(n):
                for q,(p0,p1) in enumerate([((0,0),(.8,0)),((.4,0),(.4,.9)),((.4,.45),(.8,.45)),((.08,.45),(.08,.9)),((-.1,.92),(.95,.9))]): d.line([(x+(j*1.25+p0[0])*s,y+p0[1]*s),(x+(j*1.25+p1[0])*s,y+p1[1]*s)],fill=210,width=5)
        if i==0: cnt(W*.08,H*.12,6,W*.055); write(d,W*.72,H*.76,'30+1',int(W*.075),r,col=190,w=1); [d.arc((W*.66+k*6,H*.26+k*5,W*.86-k*6,H*.50-k*5),0,350,fill=120+k*8,width=4) for k in range(9)]
        if i==1: [d.line([(W*(.08+.032*k),H*.965),(W*(.08+.032*k),H*(.965-.022-(.03 if k%5==0 else 0)))],fill=180,width=4) for k in range(20)]; d.polygon([(W*.20,H*.26),(W*.40,H*.14),(W*.48,H*.26),(W*.40,H*.38)],outline=200,width=5); d.line([(W*.20,H*.26),(W*.13,H*.16),(W*.13,H*.36),(W*.20,H*.26)],fill=200,width=5); d.ellipse((W*.42,H*.23,W*.437,H*.255),fill=220); [d.arc((W*(.24+k*.055),H*.20,W*(.29+k*.055),H*.32),280,80,fill=170,width=4) for k in range(3)]
        if i==2: write(d,W*.08,H*.10,'還有幾節',int(W*.075),r,col=200,w=1); write(d,W*.36,H*.22,'沒有了',int(W*.068),r,col=150,w=0); d.line([(W*.635,H*.03),(W*.63,H*.96)],fill=235,width=7); d.line([(W*.638,H*.03),(W*.633,H*.96)],fill=235,width=5) # this side is mine
        if i==3: [d.line([(W*.66,H*(.12+k*.042)),(W*(.66+.22*r.uniform(.8,1)),H*(.12+k*.042)+r.uniform(-6,6))],fill=160,width=9) for k in range(8)]; write(d,W*.08,H*.70,'林',int(W*.10),r,col=120,w=1)
    m=strokes(DW,DH,f,4,.75); a=mul(a,m*1.1,(.36,.35,.37))
    def cut(d,W,H):
        for k in range(26): x,y,t,l=r.random()*W,r.random()*H,r.gauss(.1,.5),W*r.uniform(.03,.28); d.line([(x,y),(x+math.cos(t)*l,y+math.sin(t)*l)],fill=r.randint(60,190),width=r.choice([2,2,3,5]))
        for k in range(8): x,y=r.random()*W,r.random()*H; q=r.uniform(3,9); d.ellipse((x-q,y-q,x+q,y+q),fill=200)
    a=mul(a,strokes(DW,DH,cut,4,.4)*.75,(.42,.36,.30)); 
    if i in(1,3): yy,xx=np.mgrid[0:DH,0:DW]; ring=np.abs(np.hypot(xx-DW*(.80 if i==1 else .3),yy-DH*(.62 if i==1 else .40))-DW*.062); a=mul(a,np.exp(-(ring/2.0)**2)*(.25+.6*field(DW,DH,30,700+i)),(.55,.5,.44)) # a wet cup stood here
    if i==0: a[int(DH*.62):int(DH*.62)+30,int(DW*.52):int(DW*.52)+40]*=np.array([1.12,1.10,1.02])
    e=np.minimum.reduce([np.arange(DW)[None]*np.ones((DH,1)),np.arange(DW)[::-1][None]*np.ones((DH,1)),np.arange(DH)[:,None]*np.ones((1,DW)),np.arange(DH)[::-1][:,None]*np.ones((1,DW))]); a*=1+.17*np.exp(-e/(1.2+5*field(DW,DH,26,720+i)))[...,None] # corners worn pale
    sheet.paste(I(a),(DX_+(i%2)*(DW+8),DY_+(i//2)*(DH+8)))
for i in range(4): desk(i)
# what is left on walls, eight squares of half a metre: four of scuffs, two of tape, one of glue, one drawn by somebody small
SY,SQ=1320,248
def spot(i):
    r=random.Random(90+i); a=blank(SQ,SQ); yy,xx=np.mgrid[0:SQ,0:SQ]/SQ; soft=np.clip(np.minimum.reduce([xx,1-xx,yy,1-yy])*9,0,1)
    if i<4:
        def f(d,W,H):
            for k in range([5,9,3,12][i]):
                x,y=W*r.uniform(.15,.8),H*r.uniform(.25,.9); L=W*r.uniform(.05,.30); t=r.gauss(0,.22); w=r.choice([4,5,7,11,18]); cu=r.uniform(-.05,.05); P=[(x+L*q,y+L*q*math.tan(t)-H*cu*math.sin(q*3.1)) for q in np.linspace(0,1,24)]; d.line(P,fill=r.randint(90,215),width=w,joint='curve')
        m=strokes(SQ,SQ,f,4,1.0); sk=cv2.resize(field(SQ,SQ,3,800+i)[:, :SQ//6],(SQ,SQ)); a=mul(a,blur(m,.7)*soft*np.clip(sk*1.9-.25,0,1),(.40,.39,.40)); a=mul(a,blur(np.clip(field(SQ,SQ,90,820+i)-.4,0,1),14)*soft*.5,(.75,.73,.68))
        if i==2: # paint knocked off by a chair back
            yl=.45+.03*np.sin(xx*7)+.02*(field(SQ,SQ,14,833)-.5); w_=.030*np.clip(1-((xx-.47)/.33)**2,0,1)*(.35+1.1*field(SQ,SQ,9,830)); c=blur(((np.abs(yy-yl)<w_)&(field(SQ,SQ,5,831)>.30)).astype('f4'),.7); a=a*(1-c[...,None])+c[...,None]*np.array([.80,.79,.75])*N0*1.02; a=mul(a,np.clip(blur(c,1.6)-c,0,1)*1.2,(.4,.4,.4))
    elif i in(4,5):
        L=[(.16,.18,.30,8),(.80,.17,.26,-14),(.17,.83,.28,-6),(.82,.84,.10,20)] if i==4 else [(.5,.30,.5,3),(.46,.52,.34,-4)]
        for (x,y,l,g) in L:
            t=math.radians(g); u=(xx-x)*math.cos(t)+(yy-y)*math.sin(t); v=-(xx-x)*math.sin(t)+(yy-y)*math.cos(t); wob=(field(SQ,SQ,7,840+i)-.5)*.02; m=((np.abs(u)+wob<l/2)&(np.abs(v)+wob*.4<.052)).astype('f4'); m=blur(m,.6); q=np.array([1.02,.90,.62]); cr=field(SQ,SQ,9,850+i); a=a*(1-m[...,None])+m[...,None]*a*q*(1.03-.10*blur(np.clip((cr-.45)*4,0,1),1.2))[...,None]; a=mul(a,np.clip(blur(m,1.4)-m,0,1)*.9,(.5,.46,.4))
        if i==4: m=((xx>.17)&(xx<.81)&(yy>.17)&(yy<.84)).astype('f4'); a*=1+.085*blur(m,1.2)[...,None]*np.array([1,1,1.06]) # the wall kept its colour behind what hung there
    elif i==6:
        for k in range(4): x,y=[(.2,.2),(.78,.22),(.24,.8),(.8,.78)][k]; m=np.exp(-(((xx-x)/.035)**2+((yy-y)/.03)**2)**2)*(.5+field(SQ,SQ,8,860+k)); a=mul(a,m,(.70,.62,.46))
        m=((xx>.14)&(xx<.85)&(yy>.13)&(yy<.86)).astype('f4'); a*=1+.06*blur(m,1.0)[...,None]
    else:
        def f(d,W,H):
            d.line([(W*.12,H*.84),(W*.9,H*.82)],fill=210,width=8); d.rectangle((W*.2,H*.42,W*.62,H*.83),outline=215,width=8); d.line([(W*.16,H*.42),(W*.41,H*.2),(W*.66,H*.42)],fill=215,width=8); [d.rectangle((W*(.26+.17*k),H*.5,W*(.36+.17*k),H*.61),outline=200,width=7) for k in range(2)]
            [d.arc((W*(.05+.14*k),H*.70,W*(.21+.14*k),H*.80),200,340,fill=170,width=7) for k in range(6)] # a house, and the water comes up to its windows
        a=mul(a,strokes(SQ,SQ,f,4,1.0),(.36,.40,.62))
    sheet.paste(I(a),(4+i*256,SY))
for i in range(8): spot(i)
# labels on exercise books: four, 200 by 132
for i,(t,n) in enumerate([('國語','林予安'),('數學','許牧恩'),('自然','31'),('聯絡簿','')]):
    W,H=600,396; r=random.Random(20+i); m=Image.new('RGB',(W,H),(240,236,222)); d=ImageDraw.Draw(m); d.rounded_rectangle((14,14,W-14,H-14),26,outline=(176,60,52),width=6); d.rounded_rectangle((28,28,W-28,H-28),20,outline=(176,60,52),width=2)
    f=F('NotoSerifTC_wght.ttf',92); d.text(((W-d.textlength(t,font=f))/2,40),t,font=f,fill=(70,58,54)); d.text((60,206),'三年二班',font=F('NotoSerifTC_wght.ttf',44),fill=(100,88,80)); d.line([(270,330),(540,330)],fill=(150,140,130),width=3); d.text((60,282),'姓名',font=F('NotoSerifTC_wght.ttf',44),fill=(100,88,80)); k=Image.new('L',(W,H),0); write(ImageDraw.Draw(k),290,262,n,66,r,w=2)
    k=np.asarray(k,'f4')/255; a=A(m)*(1-np.clip(blur(k,1)+.5*blur(k,8),0,1)[...,None]*(1-np.array([.10,.13,.38]))); a*=(1-.16*blur(np.clip((field(W,H,190,900+i)-.4)*2,0,1),20))[...,None]*np.array([1,.98,.92]); sheet.paste(I(a).resize((200,132),Image.LANCZOS),(1000+i*208,1030))
META.update({'labels':[1000,1030,200,132,208],'pages':[0,0,PW,PH,6],'photo':[PX,PY,PWD,PHT],'tall':[CX,CY,CW,CH],'desks':[DX_,DY_,DW,DH,DW+8,DH+8],'spots':[4,SY,SQ,256]})
sheet.save(OUT,quality=90,subsampling=0); print(json.dumps(META))
