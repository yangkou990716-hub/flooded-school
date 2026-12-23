# The library's printed matter: spines, borrowing cards, pages, signs, covers.
# python3 -I tools/art/library.py <folder of fonts> [web]   ->  web/data/library.jpg , web/js/library-print.js
# fonts: folders iansui-400, lxgw-wenkai-tc-400, lxgw-wenkai-tc-700, cactus-classical-serif-400, huninn-400, each with its slices (.ttf) and table.json;
# Noto Serif/Sans CJK from the system. Every title, author, press and name here is made up.
import sys,json,math,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
FD=sys.argv[1]; OUT=sys.argv[2] if len(sys.argv)>2 else 'web'
W,H=2048,4096; D=1.5 # a millimetre of spine is this many pixels
R=random.Random(31)
# ---------------------------------------------------------------- letters
class Face:
    def __init__(s,k):
        s.k=k; s.c={}
        s.t=json.load(open(f'{FD}/{k}/table.json')) if os.path.isdir(f'{FD}/{k}') else None
    def at(s,ch,n):
        f=None
        if s.t is not None: f=s.t.get(str(ord(ch)))
        key=(f,n)
        if key not in s.c:
            if f: s.c[key]=ImageFont.truetype(f'{FD}/{s.k}/{f}',n)
            else:
                p,w=('Serif','Bold') if s.t is not None else s.k
                s.c[key]=ImageFont.truetype(f'/usr/share/fonts/opentype/noto/Noto{p}CJK-{w}.ttc',n,index=3)
        return s.c[key]
F={'serif':Face(('Serif','Bold')),'serifm':Face(('Serif','Medium')),'black':Face(('Serif','Black')),'sans':Face(('Sans','Bold')),'sansm':Face(('Sans','Medium')),'heavy':Face(('Sans','Black')),'light':Face(('Sans','Regular')),
   'kai':Face('lxgw-wenkai-tc-700'),'kaim':Face('lxgw-wenkai-tc-400'),'ming':Face('cactus-classical-serif-400'),'round':Face('huninn-400'),'hand':Face('iansui-400')}
SS=3
class Ink: # a mask drawn three times too large and brought down
    def __init__(s,w,h): s.w,s.h=int(w),int(h); s.m=Image.new('L',(s.w*SS,s.h*SS),0); s.d=ImageDraw.Draw(s.m)
    def ch(s,c,x,y,n,face,turn=0,k=255): # centred on x,y
        f=F[face].at(c,max(4,int(round(n*SS)))); b=f.getbbox(c,anchor='mm')
        if turn:
            q=Image.new('L',(int(n*SS*2),int(n*SS*2)),0); ImageDraw.Draw(q).text((n*SS,n*SS),c,font=f,fill=k,anchor='mm'); q=q.rotate(turn,resample=Image.BICUBIC); s.m.paste(255,(int(x*SS-n*SS),int(y*SS-n*SS)),q)
        else: s.d.text((x*SS,y*SS),c,font=f,fill=k,anchor='mm')
    def down(s,t,x,y,n,face,step=1.06,jit=0,r=None): # top of the first letter at y
        for i,c in enumerate(t):
            if c==' ': y+=n*.45; continue
            jx,jy=(r.uniform(-jit,jit),r.uniform(-jit,jit)) if jit else (0,0); s.ch(c,x+jx,y+n/2+jy,n,face); y+=n*step
        return y
    def wide(s,t,n,face,gap=0): return sum((F[face].at(c,max(4,int(round(n*SS)))).getlength(c)/SS+gap) for c in t)-gap
    def across(s,t,x,y,n,face,al='l',gap=0,jit=0,r=None):
        w=s.wide(t,n,face,gap); x=x-(w if al=='r' else w/2 if al=='c' else 0)
        for c in t:
            f=F[face].at(c,max(4,int(round(n*SS)))); l=f.getlength(c)/SS; jx,jy=(r.uniform(-jit,jit),r.uniform(-jit,jit)) if jit else (0,0); s.d.text(((x+jx)*SS,(y+jy)*SS),c,font=f,fill=255,anchor='lm'); x+=l+gap
        return w
    def line(s,a,b,w=1,k=255): s.d.line([(a[0]*SS,a[1]*SS),(b[0]*SS,b[1]*SS)],fill=k,width=max(1,int(round(w*SS))))
    def rect(s,x0,y0,x1,y1,k=255,w=0): s.d.rectangle((x0*SS,y0*SS,x1*SS-1,y1*SS-1),fill=None if w else k,outline=k if w else None,width=int(w*SS))
    def arr(s): return np.asarray(s.m.resize((s.w,s.h),Image.BOX),np.float32)/255
NR=np.random.default_rng(7)
def noise(h,w,s,seed=None): # smooth noise, 0..1, features of s pixels (s may be a pair: down, across)
    a,b=(s if isinstance(s,tuple) else (s,s)); g=np.random.default_rng(seed) if seed is not None else NR
    n=g.random((max(2,int(h/a)+3),max(2,int(w/b)+3)),dtype=np.float32); im=Image.fromarray((n*255).astype(np.uint8)).resize((int(w+2*b)+2,int(h+2*a)+2),Image.BICUBIC); x,y=int(b),int(a); return np.asarray(im,np.float32)[y:y+h,x:x+w]/255
def fbm(h,w,s,seed=None):
    a,b=(s if isinstance(s,tuple) else (s,s)); k=lambda q:(max(1.1,a/q),max(1.1,b/q)); return noise(h,w,(a,b),seed)*.5+noise(h,w,k(2))*.3+noise(h,w,k(4))*.2
def lay(a,m,c,k=1.0): m=(m*k)[...,None]; a[:]=a*(1-m)+np.asarray(c,np.float32)/255*m
sm=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---------------------------------------------------------------- what the books are called
LIT='第八節課的雨 靠窗第三排 借來的雨傘 鞋子還濕著 操場變成鏡子以後 蟬聲值日表 沒有人的點名 放學路上的河 長廊盡處 外婆的潮汐表 遲到的夏天 轉學生的便當 二樓以上是晴天 寫給下一位讀者 把燈留著 晚自習的海 海邊沒有鐘 午休時不要醒來 紙船航行紀 榕樹下的黑板 最後一個座位 水聲練習簿 小鎮來信 三月的門牌 舊制服 補考前夜 空著的信箱 星期六的鐘聲 夏日借書證 遠足那天 給海的請假單 老師沒有回頭 回聲筆記 雲朵值日生 濕頁集 低聲說話的人 雨停在第幾頁 傘下的同學 木麻黃與風 鐵皮屋頂上的詩 天亮以前的操場 窗台上的金魚 沒寄出的明信片 燈塔與值日生 寂靜的造句 讀到一半的書 旱季 對岸的教室 潮間帶日記 夜讀燈 青苔階梯 漂書記 渡船口 午後三點十分 藍色分機 倒數第二頁 游過圖書館 月台上的椅子 鑰匙孔裡的風 晴天備忘錄 第二件外套 沿著牆走 門後的雨聲 抽屜裡的島 等水退'.split()
SCI='潮汐淺說 水的三種樣子 光走過的路 玻璃為什麼透明 聲音在水裡 池塘生物圖鑑 海平面測量法 雲的分類 月亮與水 數字的脾氣 圓周漫遊 貝殼圖說 校園植物五十種 螞蟻的路線 天氣觀測入門 影子有多長 石頭的年紀 種子旅行 候鳥時刻表 會浮的與會沉的 折射 表面張力趣談 虹吸原理 海流 淡水魚小圖鑑 氣泡的一生 鹽的結晶 一滴水的顯微鏡 冬夜星圖 地下水'.split()
APP='防潮手冊 屋頂漏水怎麼辦 木工一百問 水電修理入門 急救箱裡有什麼 縫紉第一課 書籍修補與保存 抽水機原理 鋼筋與混凝土 校舍建築圖集 游泳教學 簡易造船 紙的製造 燈泡與電路 腳踏車修理 省水的方法'.split()
SOC='走廊禮儀 值日生手冊 我們這一班 班會怎麼開 校規問答 避難演習須知 統計小常識 港口經濟 鄉土教材彙編 民俗與節令 合作社的故事 學生自治淺談 教室布置五十例 遺失物處理辦法'.split()
GEO='鹽田記 港口舊事 島上的路 河道變遷考 沒畫進地圖的村子 海岸線一百年 老地圖讀法 燈塔志 渡口考 水災紀實 本校沿革 築堤史 溪流與聚落 世界港口 水面下的城市 南方航線 地名由來 低地國家'.split()
ART='怎樣畫水 合唱入門 剪紙圖樣 校園歌曲八十首 素描靜物 透視法 攝影暗房 樂理初步 壁報設計 書法九宮格 直笛練習曲 水彩技法 泳池設計 空間與光'.split()
PHI='安靜的用處 如何坐著 等待的倫理 問題與椅子 記憶的地板 想了很久的人 孤獨練習 夢的索引 看不見的同學 山腳下的小廟 節日從哪裡來 善意的距離'.split()
GEN='目錄之目錄 一間學校的索引 剪報年鑑 圖書分類淺說 本館藏書簿 閱覽室規則集 百科小辭典 年度大事記 未歸還書目 讀者意見簿'.split()
WHO='方以晴 江若水 鄭語棠 蘇未央 簡敬之 白行舟 藍靜 余岸 林遠汀 施雨農 葉止 何春望 賴冬青 潘予墨 杜澄 高鳴秋 羅晚 沈聿 顏書平 徐渡 魏長青 黎小滿 康與 蕭默 游知夏 石田生 丁未 祝安'.split()
PRESS='岸邊文化 長廊書局 白堊出版 青苔社 綠窗書屋 海風兒童 九宮格 午後出版'.split()
CLS={'LIT':['863.57','863.51','863.55','859.6','857.63'],'SCI':['307','328.8','351.9','330','367.8','388.1','310'],'APP':['427','441.5','442','443.6','411.1','474'],'SOC':['520','527.8','538.8','551.2','523.3'],'GEO':['733.9','660','682','609','716'],'ART':['910','941','947','952','972'],'PHI':['100','176.1','191','272','199'],'GEN':['020','040','011','050','017']}
P=dict(red=(122,38,34),maroon=(92,32,38),navy=(33,46,78),forest=(44,64,52),ochre=(170,130,62),cream=(216,204,172),slate=(100,116,130),brown=(96,66,46),teal=(52,90,92),rust=(168,94,56),stone=(134,130,120),white=(226,220,202),mustard=(190,152,70),rose=(176,126,118),olive=(104,102,66),plum=(90,78,100),sky=(150,170,178),black=(38,36,38),sand=(190,168,130),mint=(152,172,152),coral=(190,104,82),ink=(46,62,84))
GILT=(206,172,100)
# ---------------------------------------------------------------- one spine
def spine(w,h,b,seed):
    r=random.Random(seed); g=np.random.default_rng(seed); st=b['st']; c=np.asarray(P[b['c']],np.float32)/255; a=np.ones((h,w,3),np.float32)*c; I=lambda:Ink(w,h)
    a*=(1+.10*(fbm(h,w,60,seed)-.5))[...,None]
    cloth=st in('cloth','rebind','set');
    if cloth: t=noise(h,w,(1.6,2.6),seed+1)*.5+noise(h,w,(2.6,1.6),seed+2)*.5; a*=(1+.16*(t-.5))[...,None]
    else: a*=(1+.05*(noise(h,w,2,seed+1)-.5))[...,None]
    lab=b.get('lab',True); top=h*.06; bot=h*(.70 if lab else .84); T=b['t']; two=P[b.get('c2','cream')]; tx=b.get('tc',GILT); fc=b['f']; cx=w/2
    if st=='cloth':
        m=I(); [m.rect(0,y,w,y+q) for y,q in ((h*.035,2),(h*.035+4,1),(h*.955,2),(h*.955-3,1))]; lay(a,m.arr(),tx,.8)
        n=min(w*.60,(bot-top-h*.02)/(len(T)*1.1),21); m=I(); y=m.down(T,cx,top+h*.03+max(0,(bot-top-h*.17-len(T)*n*1.1)*.25),n,fc,1.1); lay(a,m.arr(),tx,.92)
        if y+h*.12<bot and w>18: m=I(); k=min(n*.58,9.5); m.down(b['a'],cx,min(y+n*.9,bot-len(b['a'])*k*1.08),k,'serif',1.08); lay(a,m.arr(),tx,.8)
    elif st=='rebind': # taken apart and bound again by the library: buckram, and a typed slip
        n=min(w*.52,(bot-top-10)/(len(T)*1.08),16); l=len(T)*n*1.08+14; y0=top+h*.05; m=I(); m.rect(max(2,cx-n*.78),y0,min(w-2,cx+n*.78),y0+l); lay(a,m.arr(),(214,202,170),.94); m=I(); m.down(T,cx,y0+7,n,'sansm',1.08); lay(a,m.arr(),(52,46,42),.9)
    elif st=='paper': # a pale paperback, a block of colour at the head
        k=b.get('bk',.16); m=I(); m.rect(0,0,w,h*k); lay(a,m.arr(),two);
        if b.get('foot'): m=I(); m.rect(0,h*.93,w,h); lay(a,m.arr(),two)
        n=min(w*.66,(bot-h*(k+.03))/(len(T)*1.07),22); m=I(); y=m.down(T,cx,h*(k+.035),n,fc,1.07); lay(a,m.arr(),tx,.93)
        if y+h*.10<bot and w>13: m=I(); q=min(n*.6,9.5); m.down(b['a'],cx,min(y+n*.7,bot-len(b['a'])*q*1.08),q,'sansm',1.08); lay(a,m.arr(),tx,.72)
    elif st=='two': # two colours, title across the seam of them
        k=b.get('bk',.62); m=I(); m.rect(0,0,w,h*k); lay(a,m.arr(),two); m=I(); m.rect(0,h*k,w,h*k+2); lay(a,m.arr(),(236,228,206),.8)
        n=min(w*.68,(h*k-h*.09)/(len(T)*1.06),24); m=I(); m.down(T,cx,h*.05,n,fc,1.06); lay(a,m.arr(),tx,.95)
    elif st=='set': # volumes of one work
        m=I(); [m.rect(0,h*y,w,h*y+q) for y,q in ((.05,2),(.115,1),(.50,1),(.62,1),(.95,2))]; lay(a,m.arr(),tx,.85); n=min(w*.62,h*.34/(len(T)*1.06),21); m=I(); m.down(T,cx,h*.135,n,fc,1.06); lay(a,m.arr(),tx,.92); v=b['v']; q=min(w*.60,20) if len(v)<2 else min(w*.8/len(v)*1.1,17); m=I(); m.across(v,cx,h*.56,q,'serif','c'); lay(a,m.arr(),tx,.92)
        if b.get('v2'): m=I(); m.down(b['v2'],cx,h*.64,min(w*.36,8.5),'serifm',1.04); lay(a,m.arr(),tx,.75)
    elif st=='pocket': # numbered pocket library: a stripe and a number
        m=I(); m.rect(0,h*.045,w,h*.045+w*.85); lay(a,m.arr(),two); m=I(); m.across(b['v'],cx,h*.045+w*.43,min(w*.52,13),'sans','c'); lay(a,m.arr(),(240,234,216),.95); n=min(w*.62,(bot-h*.05-w*1.05)/(len(T)*1.06),17); m=I(); y=m.down(T,cx,h*.05+w*1.02,n,fc,1.06); lay(a,m.arr(),tx,.92)
        if y+h*.12<bot: m=I(); q=min(n*.62,8.5); m.down(b['a'],cx,min(y+n*.7,bot-len(b['a'])*q*1.07),q,'kai',1.07); lay(a,m.arr(),tx,.75)
    if not lab or h*.955-h*.70>w*1.6: # the press, at the foot
        m=I(); q=min(w*.34,7.5); p=b['p'];
        if w>15: m.down(p,cx,h*.93-len(p)*q*1.02,q,'sansm',1.02); lay(a,m.arr(),tx if st!='rebind' else (190,180,160),.6*(0 if lab else 1))
    # creases of a paperback that has been read
    if st in('paper','two','pocket') and w>12:
        for _ in range(r.randrange(0,4)): x=r.uniform(w*.25,w*.75); m=I(); m.line((x,0),(x+r.uniform(-1,1),h),.7); lay(a,m.arr()*(.4+.6*noise(h,w,9)),(240,236,224),.30*r.random())
    # faded by the window, rubbed at head and tail
    k=b.get('fade',.10); lum=a.mean(2,keepdims=True); a[:]=a*(1-k)+(lum*.55+.42*np.array([1,.96,.86],np.float32)*.9)*k
    yy=np.arange(h,dtype=np.float32)[:,None]; xx=np.arange(w,dtype=np.float32)[None,:]
    rub=np.maximum(sm(4,0,yy),sm(4,0,h-1-yy))*sm(.40,.62,noise(h,w,(3,5),seed+3)); edge=np.maximum(sm(2.2,0,xx),sm(2.2,0,w-1-xx))*sm(.55,.8,noise(h,w,(10,4),seed+4)); lay(a,np.maximum(rub*.42,edge*.42).astype(np.float32),(206,196,172))
    a*=(1-.13*sm(.60,.85,fbm(h,w,26,seed+5)))[...,None]
    # the call number
    if lab:
        lw=min(w-1,36); lh=43; x0=(w-lw)/2; y0=h-lh-int(D*22)+r.uniform(-1.5,1.5); s=I(); s.rect(x0,y0,x0+lw,y0+lh); q=s.arr(); lay(a,q,r.choice([(232,226,206),(228,220,194),(236,232,216)]),.97); e=I(); col=b.get('band',(150,52,46)); e.rect(x0,y0+3,x0+lw,y0+5); e.rect(x0,y0+lh-5,x0+lw,y0+lh-3); lay(a,e.arr(),col,.85)
        m=I(); k=min(9.4,lw/3.35); [m.across(t,cx,y0+12+j*10.2,k,'sansm','c') for j,t in enumerate(b['call'])]; full=m.arr(); lay(a,full,(44,42,46),.88); lay(a,q*sm(.62,.8,noise(h,w,8,seed+8)),(196,180,140),.35)
    # round, as a back is
    u=(xx+.5)/w; rd=np.where(u<.5,u,1-u)*2; prof=.50+.50*sm(0,.30 if cloth else .20,rd); hi=np.exp(-((u-.42)/.16)**2)*(.10 if cloth else .06); a*=(prof+hi)[...,None]
    return np.clip(a,0,1)
def tops(w,b,seed): # looking down on it: boards and leaves
    h=18; a=np.ones((h,w,3),np.float32)*np.array([.80,.75,.62],np.float32)*(1 if b['st'] not in('paper','pocket') else .97); a*=(.80+.28*noise(h,w,(40,1.15),seed))[...,None]; c=np.asarray(P[b['c']],np.float32)/255; e=2 if w>16 else 1; a[:,:e]=c*.8; a[:,-e:]=c*.55; a*=(.92+.16*noise(h,w,(6,9),seed+1))[...,None]; return np.clip(a,0,1)
# ---------------------------------------------------------------- shelves of them
def call(k,r,v=None): return [r.choice(CLS[k]),str(r.randrange(1010,9990)),v or r.choice(['','','c.2','c.3','v.1','86','91','79'])]
BAND={'LIT':(158,48,44),'SCI':(46,92,150),'APP':(190,120,40),'SOC':(120,80,140),'GEO':(66,120,72),'ART':(200,92,120),'PHI':(90,90,96),'GEN':(40,40,44)}
def single(t,k,r,hc): # an ordinary single book. hc: how tall this kind of shelf runs, mm
    st=r.choices(['cloth','paper','two','rebind'],[3,5,3,2])[0]; n=len(t); w=r.choice([13,15,17,19,21,23,26,30,34]) if n<8 else r.choice([15,18,21,24]);
    b=dict(t=t,a=r.choice(WHO),p=r.choice(PRESS),st=st,w=w,h=r.uniform(hc*.90,hc),call=call(k,r),band=BAND[k],fade=r.choice([.04,.08,.14,.24,.34]),lab=r.random()<.93)
    if st=='cloth': b.update(c=r.choice(['red','maroon','navy','forest','brown','teal','ink','plum','olive','black']),f=r.choice(['serif','black','kai','ming']),tc=r.choice([GILT,GILT,(222,210,176)]))
    elif st=='rebind': b.update(c=r.choice(['brown','navy','forest','maroon','olive','slate']),f='sansm')
    elif st=='paper': c=r.choice(['white','cream','sand','sky','mint','white','cream']); q=r.choice(['red','navy','teal','rust','forest','mustard','plum','coral','slate']); b.update(c=c,c2=q,f=r.choice(['serif','black','sans','kai','round','ming']),tc=r.choice([(50,46,46),P[q],(50,46,46)]),bk=r.choice([.05,.10,.16,.03]),foot=r.random()<.4)
    else: c=r.choice(['cream','white','sand','slate','stone']); q=r.choice(['navy','red','teal','rust','forest','plum','ochre','coral','ink']); b.update(c=c,c2=q,f=r.choice(['sans','heavy','serif','black','round']),tc=(238,232,214) if q!='ochre' else (48,40,34),bk=r.choice([.62,.66,.70]))
    return b
CN='一二三四五六七八九十'
def num(i): return CN[i-1] if i<=10 else '十'+CN[i-11] if i<20 else '二十'
def shelf(names,k,r,hc,sets=()):
    L=[single(t,(k if isinstance(k,str) else k[i%len(k)]),r,hc) for i,t in enumerate(names)]; out=L[:]
    for at,S in sets: out[at:at]=S
    return out
r=R
def vols(t,n,c,k,w,h,f='black',start=1,v2=None,num_=str,tc=GILT,st='set',c2='red'):
    q=call(k,r); return [dict(t=t,a=r.choice(WHO),p=PRESS[0],st=st,c=c,c2=c2,w=w+r.uniform(-1.5,1.5),h=h+r.uniform(-.8,.4),f=f,tc=tc,v=num_(i),v2=v2(i) if v2 else None,call=[q[0],q[1],'v.'+str(i)],band=BAND[k],fade=r.choice([.05,.1,.16])) for i in range(start,start+n)]
lit=LIT[:]; r.shuffle(lit); mix=SCI+APP; r.shuffle(mix); hum=SOC+PHI+GEN; r.shuffle(hum); big=GEO+ART; r.shuffle(big)
kind={t:k for k,L in dict(LIT=LIT,SCI=SCI,APP=APP,SOC=SOC,GEO=GEO,ART=ART,PHI=PHI,GEN=GEN).items() for t in L}
S=[ # name, height mm, books
 ('lit1',212,shelf(lit[:46],'LIT',r,208)),
 ('sci',212,shelf(mix[:36],[kind[t] for t in mix[:36]],r,208,[(14,vols('少年科學',9,'teal','SCI',17,204,'sans',tc=(236,228,204)))])),
 ('hum',212,shelf(hum[:34],[kind[t] for t in hum[:34]],r,208,[(9,vols('校刊合訂本',8,'maroon','GEN',25,206,'kai',num_=num))])),
 ('pocket',186,[dict(t=t,a=r.choice(WHO),p=PRESS[7],st='pocket',c='cream' if i<44 else 'white',c2=['coral','teal','navy','mustard'][(i//11)%4],w=r.choice([11,12,13,14,16,18,20]),h=r.uniform(178,183),f=r.choice(['serif','kai']),tc=(52,46,44),v=str(i+1),call=call('LIT',r),band=BAND['LIT'],fade=r.choice([.05,.12,.2]),lab=r.random()<.9) for i,t in enumerate((lit[20:]+lit[:44]))]),
 ('big',262,shelf(big,[kind[t] for t in big],r,256,[(8,vols('海岸氣象年報',8,'slate','GEO',21,252,'sansm',68,tc=(236,232,216),v2=lambda i:'民國'))])),
 ('ref',262,vols('學生百科',12,'forest','GEN',38,254)+[single('學生名冊','GEN',r,250)]+vols('水位紀錄',9,'navy','SCI',30,248,'serif',num_=num)+shelf(ART[:9]+GEO[:4],['ART']*9+['GEO']*4,r,256)),
]
A=Image.new('RGB',(W,H),(10,8,7)); meta=[]; y=0
def put(im,x,y): A.paste(Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)),(x,y))
drawn={}
def run(name,hmm,L,y,after=None):
    h=int(round(hmm*D)); X=2; B=[]; body=np.zeros((h,W,3),np.float32); body[:]=(np.array([13,10,8],np.float32)/255)*(1+.5*noise(h,W,7)[...,None]); top=np.zeros((18,W,3),np.float32)
    for i,b in enumerate(L):
        w=max(14,int(round(b['w']*D))); hb=min(h-2,int(round(b['h']*D)))
        if X+w+1>W-2: break
        s=spine(w,hb,b,1000+i*7+len(meta)*997); t=tops(w,b,i)
        if after: s,t=after(s,t,b,i)
        body[h-hb:h,X:X+w]=s; body[:,X+w]=.02; top[:,X:X+w]=t; m=s[int(hb*.08):int(hb*.62)].reshape(-1,3).mean(0); B.append([X,w,hb,[round(float(v),3) for v in m]]+([1] if b['st']=='set' else [])); X+=w+1
    put(top,0,y); put(body,0,y+20); meta.append(dict(name=name,y=y+20,h=h,mm=hmm,b=B)); return y+20+h+2
for n,h,L in S: y=run(n,h,L,y)
# the shelf the water stops at: a brown tide line and cockled leaves; and the shelf that has been under for a long time
def stained(s,t,b,i):
    h,w=s.shape[:2]; g=11+i; yy=np.arange(h,dtype=np.float32)[:,None]; ln=h*(.70+.08*math.sin(i*.61)+.05*math.sin(i*1.7))+6*(noise(1,w,9,g)-.5)*2; d=yy-ln; wet=sm(-1,3,d); s=s*(1-.26*wet[...,None])*np.array([1,.985,.95])**wet[...,None]; tide=np.exp(-(d/2.2)**2)*.6+np.exp(-((d-9)/4)**2)*.25; lay(s,(tide*np.ones((h,w))).astype(np.float32),(96,72,44)); bl=sm(.60,.78,fbm(h,w,13,g+1))*wet; lay(s,bl.astype(np.float32),(190,178,150),.30); return np.clip(s,0,1).astype(np.float32),t*.9
def drowned(s,t,b,i):
    h,w=s.shape[:2]; g=501+i; l=s.mean(2,keepdims=True); s=s*.62+l*.38*np.array([.96,1.02,.98]); s=s*.86+.07; bl=sm(.52,.74,fbm(h,w,20,g)); lay(s,bl.astype(np.float32),(168,172,150),.42); al=sm(.60,.80,fbm(h,w,(22,9),g+3)); lay(s,al.astype(np.float32),(70,88,58),.5); return np.clip(s,0,1).astype(np.float32),np.clip(t*.86*np.array([.93,1,.93]),0,1).astype(np.float32)
q=lit[46:]+SCI[:16]+PHI[:10]+APP[:8]; r.shuffle(q); y=run('tide',212,shelf(q[:47],[kind[t] for t in q[:47]],r,208),y,stained)
q=lit[8:30]+SOC[:9]+SCI[12:30]; r.shuffle(q); y=run('deep',212,shelf(q[:47],[kind[t] for t in q[:47]],r,208),y,drowned)
print('spines end at',y,[ (m['name'],len(m['b'])) for m in meta])
# ---------------------------------------------------------------- the rest of the sheet
box={}
def place(n,im,x,y): A.paste(im,(x,y)); box[n]=[x,y,im.size[0],im.size[1]]
def paper(w,h,c,seed,rough=1.0,edge=.10): a=np.ones((h,w,3),np.float32)*np.asarray(c,np.float32)/255; a*=(1+.05*rough*(fbm(h,w,40,seed)-.5)+.035*rough*(noise(h,w,2,seed+1)-.5))[...,None]; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); e=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy)); lay(a,(sm(16,0,e+8*(noise(h,w,14,seed+2)-.5))*edge*2).astype(np.float32),(150,118,70)); return a
def wetten(a,seed,k=.5): # dried once: a few thin tide lines, a breath darker inside
    h,w=a.shape[:2]; f=noise(h,w,190,seed)*.72+noise(h,w,60,seed+1)*.22+noise(h,w,16,seed+2)*.06; gy,gx=np.gradient(f); q=np.hypot(gx,gy)+1e-5
    for t,s_ in ((.50,1.0),(.60,.7)): d=(f-t)/q; lay(a,(np.exp(-(d/1.1)**2)*(d<0)+np.exp(-np.maximum(d,0)/7)*(d>=0)*.55).astype(np.float32),(150,112,60),.42*k*s_); lay(a,sm(0,30,d).astype(np.float32),(176,150,104),.12*k)
    return a
img=lambda a: Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
BLUE,BLK,PEN,STAMP=(44,58,120),(48,46,50),(96,94,96),(168,46,44)
def card(title,num_,cls,rows,seed,w=288,h=484):
    r=random.Random(seed); a=paper(w,h,(226,208,160),seed,1.2,.14); g=(110,128,96); m=Ink(w,h); m.across('借　書　卡',w/2,24,19,'kai','c'); m.line((14,42),(w-14,42),1.2);
    for j,t in enumerate(['書　名','登錄號']): m.across(t,16,59+j*25,11.5,'serifm'); m.line((66,69+j*25),(w-16,69+j*25),.8)
    X=[14,86,142,206,w-14]; y0=104; rh=24.6; n=14
    for j in range(n+1): m.line((14,y0+j*rh),(w-14,y0+j*rh),1.0 if j<2 else .7)
    for x in X: m.line((x,y0),(x,y0+n*rh),.8)
    for x0,x1,t in zip(X,X[1:],['借出','班級','姓名','歸還']): m.across(t,(x0+x1)/2,y0+rh/2,11.5,'serifm','c')
    lay(a,m.arr(),g,.9); m=Ink(w,h); m.across(title,70,58,14.5,'hand',jit=.4,r=r); m.across(num_+'　'+cls,70,83,13,'hand',jit=.4,r=r); lay(a,m.arr(),BLUE,.9)
    for j,(d,k,who,b,ink) in enumerate(rows):
        yy=y0+rh*(j+1.5)+r.uniform(-1.3,1.3); m=Ink(w,h); m.across(k,(X[1]+X[2])/2,yy,12.4,'hand','c',jit=.5,r=r); m.across(who,(X[2]+X[3])/2,yy,14.6,'hand','c',jit=.6,r=r); lay(a,m.arr(),ink,.88)
        for t,x,c in ((d,(X[0]+X[1])/2,STAMP),(b,(X[3]+X[4])/2,(70,62,130))):
            if t: q=Ink(w,h); q.across(t,x+r.uniform(-2,2),yy+r.uniform(-1,1),11.6,'sansm','c'); lay(a,q.arr()*(.55+.6*noise(h,w,5,seed+j)).clip(0,1),c,.85)
    return img(wetten(a,seed+9,.8))
K='二年三班'; me='林予安'
c1=card('借來的雨傘','08812','863.57',[('74.03.12',K,me,'74.03.05',BLUE),('79.02.30',K,me,'79.03.08',BLUE),('88.11.31',K,me,'88.12.07',BLK),('97.12.22',K,me,'97.12.22',BLUE),('104.12.32',K,me,'',PEN),('115.12.22',K,me,'',BLUE),('128.12.22',K,me,'74.03.12',BLUE)],41)
c2=card('水的三種樣子','03107','330',[('82.09.14',a,b,'82.09.14',c) for a,b,c in [('三年二班','周柏叡',BLUE),('一年一班','陳以樂',BLK),('三年二班','許牧恩',BLUE),('二年一班','黃品妍',PEN),('三年四班','張以寧',BLUE),('二年三班','周芷晴',BLK),('一年二班','陳柏睿',BLUE),(K,me,BLUE)]],42)
c3=card('把燈留著','11530','863.57',[(f'{115-11*i}.12.22',K,me,f'{104-11*i}.12.22' if i<8 else '',[BLUE,BLK,BLUE,PEN][i%4]) for i in range(9)],43)
# a page set the old way, down and to the left
def page(head,no,text,seed,w=400,h=568,first=False,pic=None,y0=70):
    a=paper(w,h,(228,218,190),seed,1.0,.16); m=Ink(w,h); n=13.4; st=n*1.17; lead=22.2; x=w-46; rows=int((h-y0-46)/st);
    m.down(head,w-19,74,9.5,'serifm',1.12); m.across(no,30 if int(no)%2 else w-30,h-24,10,'serifm','c'); L=[];
    if pic: pic(m,w,h)
    if first: m.down(first,x-6,y0+n*2,20,'kai',1.2); x-=lead*2.6
    for para in text.split('/'):
        col='　　'+para
        while col and x>26:
            t=col[:rows]; col=col[rows:]
            if col and col[0] in '，。、」？：': t+=col[0]; col=col[1:]
            yy=y0
            for ch in t:
                if ch in '，。、': m.ch(ch,x+n*.36,yy+n*.10,n,'serifm')
                elif ch in '「」': m.ch({'「':'﹁','」':'﹂'}[ch],x,yy+n/2,n,'serifm')
                elif ch not in '　': m.ch(ch,x,yy+n/2,n,'serifm')
                yy+=st
            x-=lead
    lay(a,m.arr(),(50,44,40),.88); return a
T1='她把書闔上以後，沒有馬上站起來。閱覽室裡只剩這一盞燈，桌面上的光圓圓的，像一口淺淺的井。雨已經停了很久，屋簷還在滴水，一下，又一下，好像有人慢慢地數著什麼。/她想起外婆說過，離開房間的時候要把燈留著，後來的人才知道，這裡剛剛有人坐過。那時候她問，後來的人是誰呢。外婆沒有回答，只是把燈罩扶正，又把椅子靠攏。/她現在明白了，那不是一句可以回答的話。她把椅子靠攏，把借書卡放回袋子裡，照著上一個人的字跡，把名字再寫了一次。'
T2='窗外的操場很平，平得像一張還沒有寫字的紙。她在門口站了一會兒，數了數架上的書，又數了一次。/每一排都少一本。不是同一本，也許是同一本，她沒有辦法確定。書與書之間留著一道細細的縫，剛好可以放進一隻手，或者一個人側著身子經過時的影子。/「還有人嗎。」她很輕地說。聲音走到最後一排書架那裡，停了停，又走回來，比她剛才說的還要輕。/她沒有關燈。'
T3='海水一天之中漲落兩次。月亮把海面輕輕提起來，又放下去；太陽也出一點力，只是離得太遠。把每天最高的水面記下來，連成一條線，就是一張潮汐表。/表上的數字有時候會比前一天多一點。多出來的那一點，不必急著寫進紀錄，先擦乾尺，再量一次。/如果還是一樣，就把日期寫上去。'
def tide(m,w,h):
    x0,x1,y0=34,w-60,150
    for j in range(5): m.line((x0,y0-60+j*30),(x1,y0-60+j*30),.5,120)
    m.line((x0,y0-70),(x0,y0+70),1.1); m.line((x0,y0+66),(x1,y0+66),1.1); q=[(x0+i*(x1-x0)/160,y0-34*math.sin(i/160*4*math.pi)-i*.17) for i in range(161)]
    for a,b in zip(q,q[1:]): m.line(a,b,1.7)
    for i,t in enumerate(['0','6','12','18','24']): m.across(t,x0+i*(x1-x0)/4,y0+78,8.5,'serifm','c')
    m.across('圖七　一日潮位',(x0+x1)/2,y0+97,10,'serifm','c')
pA=page('把燈留著','86',T1,51,first='第七章　燈'); pB=page('把燈留著','87',T2,52); pD=page('潮汐淺說','13',T3,55,pic=tide,y0=282)
# the slip at the back, stamped each time, and the pocket the card lives in
def slip(seed,w=400,h=568):
    r=random.Random(seed); a=paper(w,h,(214,198,160),seed,1.2,.2); m=Ink(w,h); m.rect(44,30,w-44,360); lay(a,m.arr(),(232,224,198),.96); m=Ink(w,h); m.across('到　期　單',w/2,54,19,'kai','c'); m.across('請在最後一個日期以前歸還',w/2,79,11,'serifm','c')
    for j in range(10): m.line((56,96+j*28.5),(w-56,96+j*28.5),.7)
    for x in (56,152,248,344): m.line((x,96),(x,96+9*28.5),.7)
    lay(a,m.arr(),(84,96,120),.85); D_=['74.03.19','79.03.09','88.12.08','97.12.29','104.12.22','104.12.32','115.12.22','115.12.22','115.12.22','115.12.22','115.02.30','115.12.22','115.12.22','115.13.01','115.12.22','115.12.22','74.03.12','115.12.22','115.12.22','115.12.22','115.12.22']
    for i,t in enumerate(D_): q=Image.new('L',(96*SS,30*SS),0); f=F['sansm'].at('0',int(13.5*SS)); ImageDraw.Draw(q).text((48*SS,15*SS),t,font=f,fill=255,anchor='mm'); q=q.rotate(r.uniform(-7,7),resample=Image.BICUBIC).resize((96,30),Image.BOX); x,y=int(56+i%3*96+r.uniform(-5,5)),int(96+i//3*28.5+r.uniform(-4,3)); g=np.asarray(q,np.float32)/255; g=g*(.45+.75*noise(30,96,5,i)).clip(0,1); lay(a[y:y+30,x:x+96],g,r.choice([(120,50,120),(60,60,140),(160,48,46)]),.9)
    m=Ink(w,h); m.rect(70,392,w-70,h-28); lay(a,m.arr(),(196,170,118),.95); m=Ink(w,h); m.rect(70,392,w-70,h-28,255,1.1); m.across('借書卡袋',w/2,430,14,'kai','c'); m.across('卡片請勿取出',w/2,456,10.5,'serifm','c'); lay(a,m.arr(),(110,84,52),.8); return a
X=0
Y0=y+2
for n,im in (('p1',img(wetten(pA,61,.5))),('p2',img(wetten(pB,62,.5))),('p3',img(wetten(pD,63,1.0))),('slip',img(wetten(slip(56),64,.6)))): place(n,im,X,Y0); X+=402
for n,im in (('card1',c1),): place(n,im,X,Y0); X+=290
print('row one ends',X,Y0+568)
Y1=Y0+570; X=0
for n,im in (('card2',c2),('card3',c3)): place(n,im,X,Y1); X+=290
# signs in the hand of the school's other signs: cream, dark green
GRN=(34,74,58)
def sign(w,h,draw,seed,c=(226,224,208),edge=True,ink=GRN):
    a=paper(w,h,c,seed,.8,.05); m=Ink(w,h)
    if edge: m.rect(5,5,w-5,h-5,255,2.4)
    draw(m); lay(a,m.arr(),ink,.94); return img(a)
C10=['總類','哲學類','宗教類','科學類','應用科學','社會科學','中國史地','世界史地','語文類','藝術類']
sx,sy=X,Y1
for i in range(11):
    n,t=(f'{i}00' if i else '000'),(C10[i] if i<10 else '')
    place('c'+str(i),sign(290,94,lambda m:(m.across(n,20,48,40 if i<10 else 38,'serif'),m.across(t,276,49,33 if len(t)<4 else 30,'kai','r')),70+i),sx+(i%3)*292,sy+(i//3)*96)
place('desk',sign(290,94,lambda m:m.across('借還書處',145,49,44,'kai','c',6),83),sx+2*292,sy+3*96)
rules=['一　請保持肅靜。','二　每人限借二冊，借期七日。','三　書本請保持乾燥。','四　請勿在書上寫名字。','五　離開時，椅子請靠攏。','六　最後離開的人，請關燈。']
def rl(m): m.across('閱　覽　規　則',210,40,27,'kai','c'); m.line((40,64),(380,64),1.4); [m.across(t,38,91+j*30.5,18.5,'kaim') for j,t in enumerate(rules)]
place('rules',sign(420,292,rl,84),sx+3*292+2,sy)
# covers of the ones that float shut
def cover(t,who,c,c2,face,k,seed,w=196,h=272):
    a=np.ones((h,w,3),np.float32)*np.asarray(P[c],np.float32)/255; a*=(1+.08*(fbm(h,w,50,seed)-.5)+.05*(noise(h,w,2,seed)-.5))[...,None]; m=Ink(w,h); tc=(236,228,206) if sum(P[c])<330 else (50,46,46)
    if k==0: m.rect(14,14,w-14,h-14,255,1.6); m.rect(18,18,w-18,h-18,255,.7); lay(a,m.arr(),GILT,.8); m=Ink(w,h); m.down(t,w*.5,48,min(24,170/len(t)),face,1.12); lay(a,m.arr(),GILT,.92)
    if k==1: m.rect(0,h*.62,w,h); lay(a,m.arr(),P[c2]); m=Ink(w,h); [m.line((0,h*(.66+j*.042)),(w,h*(.66+j*.042)),1.2+j*.25,150) for j in range(8)]; lay(a,m.arr(),(232,228,214),.55); m=Ink(w,h); m.down(t,w*.80,22,min(25,130/len(t)),face,1.1); m.down(who,w*.62,30,11,'sansm',1.1); lay(a,m.arr(),tc,.92)
    if k==2: m.d.ellipse((w*.24*SS,h*.34*SS,w*.76*SS,(h*.34+w*.52)*SS),fill=255); lay(a,m.arr(),P[c2]); m=Ink(w,h); m.across(t,w/2,44,min(27,170/len(t)),face,'c',1); m.across(who,w/2,h-34,12,'sansm','c'); lay(a,m.arr(),tc,.92)
    m=Ink(w,h); m.rect(w-52,h-60,w-14,h-18); lay(a,m.arr(),(232,226,206),.95); m=Ink(w,h); m.across('863.57',w-33,h-48,9,'sansm','c'); m.across(str(4000+seed),w-33,h-37,9,'sansm','c'); lay(a,m.arr(),(44,42,46),.85)
    xx=np.arange(w,dtype=np.float32)[None]; a*=(1-.28*np.exp(-((xx-9)/2.2)**2))[...,None]; e=np.minimum(np.minimum(xx,w-1-xx),np.minimum(np.arange(h)[:,None],h-1-np.arange(h)[:,None])); lay(a,(sm(5,0,e+4*(noise(h,w,7,seed)-.5))*.5).astype(np.float32),(206,196,172)); return img(wetten(a,seed+3,.7))
cv=[('紙船航行紀','白行舟','sky','navy','kai',1),('把燈留著','葉止','navy','mustard','black',2),('外婆的潮汐表','林遠汀','maroon','red','ming',0),('雲的分類','杜澄','white','slate','heavy',1),('旱季','何春望','sand','rust','black',2),('夜讀燈','沈聿','forest','red','kai',0)]
cx,cy=580,Y1+4*96+2
for i,(t,who,c,c2,f,k) in enumerate(cv): place('v'+str(i),cover(t,who,c,c2,f,k,90+i),cx+i*198,cy)
# drawer fronts of the card catalogue, edge labels, the book that is there too many times
zh=['書名 ㄅ－ㄈ','書名 ㄉ－ㄌ','書名 ㄍ－ㄏ','書名 ㄐ－ㄒ','書名 ㄓ－ㄙ','書名 ㄧ－ㄩ','著者 ㄅ－ㄌ','著者 ㄍ－ㄒ','著者 ㄓ－ㄩ','分類 000－400','分類 500－900','分類 1000']
for i,t in enumerate(zh): place('d'+str(i),sign(136,44,lambda m:m.across(t,68,22,17 if len(t)<9 else 15,'kaim','c'),110+i,(230,222,196),False,(50,46,60)),(i%4)*138,Y1+487+(i//4)*46)
for i in range(10): place('e'+str(i),sign(132,38,lambda m:m.across(f'{i}00－{i}99',66,19,19,'sansm','c'),130+i,(232,228,212),False,(150,52,46)),1780+(i%2)*134,Y1+418+(i//2)*40)
yb=dict(t='畢業紀念冊',a='',p='本校',st='set',c='maroon',w=22,h=258,f='kai',tc=GILT,v='三十一',v2='第三十一屆',call=['527.8','3131','c.31'],band=BAND['SOC'],fade=.06)
hs=int(262*D); s=spine(int(22*D),int(258*D),yb,3131); t=tops(int(22*D),yb,31)
ymeta=dict(name='same',b=[]); 
ys=np.zeros((hs,34*3+2,3),np.float32)+.03; tt=np.zeros((18,34*3+2,3),np.float32)
for i in range(3): ys[hs-s.shape[0]:,i*34:i*34+33]=s; tt[:,i*34:i*34+33]=t
SAME=(sx+3*292+2+424,Y1)
def plaque(w=420,h=86):
    a=np.ones((h,w,3),np.float32)*np.array([.17,.10,.065],np.float32); a*=(1+.5*(noise(h,w,(2,60),200)-.5)+.25*(noise(h,w,(1.3,30),201)-.5))[...,None]; m=Ink(w,h); m.rect(5,5,w-5,h-5,255,1.6); m.across('開卷有益',w/2+8,h/2+1,58,'kai','c',34); lay(a,m.arr()*(.82+.3*noise(h,w,6,202)).clip(0,1),(205,164,84),.95); m=Ink(w,h); m.down('壬寅年立',24,20,10,'kaim',1.1); lay(a,m.arr(),(196,156,80),.7); return img(a)
place('plaque',plaque(),sx+3*292+2,Y1+294)
print('same goes to',SAME,'needs',34*3+2,20+hs)
if SAME[0]+104<=W: put(tt,SAME[0],SAME[1]); put(ys,SAME[0],SAME[1]+20); meta.append(dict(name='same',y=SAME[1]+20,h=hs,mm=262,b=[[SAME[0]+i*34,33,s.shape[0],[round(float(v),3) for v in s[30:240].reshape(-1,3).mean(0)]] for i in range(3)]))
# the globe: a sea that has faded, land in old print, no names. Coastlines: Natural Earth 1:110m (public domain), thinned out; pairs of half degrees
LAND="-119:-160,-120:-162,-129:-162,-131:-161,-133:-161,-124:-161,-121:-159,-119:-160 -318:-159,-322:-159,-327:-157,-326:-156,-322:-157,-319:-158,-318:-159 -90:-156,-88:-157,-87:-160,-101:-162,-108:-161,-97:-156,-90:-156 -198:-144,-194:-144,-192:-145,-199:-145,-202:-145,-205:-144,-198:-144 -137:-142,-138:-144,-142:-145,-150:-144,-148:-143,-144:-142,-143:-139,-141:-138,-137:-142 -360:-169,-340:-168,-316:-171,-286:-170,-307:-167,-306:-164,-314:-162,-301:-163,-293:-161,-311:-158,-316:-156,-317:-154,-303:-155,-292:-153,-292:-151,-290:-150,-228:-147,-225:-149,-201:-151,-200:-150,-205:-148,-207:-145,-193:-147,-180:-147,-178:-145,-152:-148,-138:-146,-134:-144,-137:-139,-135:-134,-126:-129,-116:-127,-115:-128,-124:-130,-125:-131,-124:-132,-131:-136,-124:-141,-122:-147,-141:-153,-154:-153,-147:-156,-156:-157,-156:-158,-153:-160,-119:-165,-116:-166,-100:-163,-86:-164,-57:-161,-59:-159,-71:-159,-72:-157,-40:-151,-31:-149,-32:-147,-21:-143,0:-143,15:-140,22:-142,27:-140,54:-141,64:-139,68:-137,77:-140,109:-132,123:-136,138:-136,139:-138,136:-141,138:-141,136:-144,140:-145,148:-140,155:-139,166:-134,174:-134,176:-132,179:-134,192:-135,199:-134,206:-131,212:-134,227:-132,240:-135,270:-132,270:-131,275:-134,291:-134,298:-137,309:-137,323:-141,342:-143,339:-147,332:-149,327:-152,329:-156,334:-158,324:-158,320:-162,339:-168,357:-169,-360:-169 -136:-108,-130:-109,-136:-111,-145:-109,-149:-106,-142:-108,-139:-105,-136:-108 -117:-102,-115:-103,-116:-104,-119:-104,-120:-104,-121:-105,-122:-104,-120:-103,-118:-103,-117:-102 291:-82,293:-82,297:-82,297:-84,296:-86,295:-86,294:-87,292:-87,289:-82,289:-81,291:-82 346:-82,348:-83,346:-88,337:-93,333:-92,334:-90,346:-82 349:-72,354:-76,357:-75,352:-83,350:-83,350:-80,348:-79,349:-75,345:-69,349:-72 334:-44,333:-45,331:-43,328:-40,330:-41,334:-44 -360:-33,357:-34,359:-33,-360:-33 100:-27,101:-31,99:-31,94:-50,91:-51,88:-50,87:-43,89:-40,89:-32,95:-29,98:-24,100:-27 287:-28,291:-30,293:-38,298:-41,306:-52,306:-63,299:-76,293:-78,290:-76,287:-78,281:-76,279:-72,276:-71,276:-69,274:-71,276:-66,272:-70,269:-65,263:-63,233:-70,230:-68,232:-64,229:-57,227:-52,228:-53,227:-49,228:-44,228:-45,233:-41,242:-39,246:-33,248:-34,247:-33,251:-28,254:-28,259:-30,261:-25,265:-24,264:-23,265:-22,271:-24,273:-24,274:-25,271:-30,280:-35,283:-30,284:-22,287:-28 249:-20,247:-20,248:-19,252:-17,255:-17,250:-19,249:-20 217:-14,222:-13,231:-17,221:-16,211:-14,212:-12,217:-14 304:-11,299:-13,297:-11,297:-11,300:-11,300:-10,300:-11,302:-11,303:-10,303:-8,304:-8,305:-10,304:-11 268:-2,269:-6,271:-7,277:-3,289:-8,295:-12,294:-15,297:-18,302:-21,296:-20,289:-15,285:-19,278:-16,275:-17,277:-15,276:-11,267:-7,266:-8,264:-6,267:-4,261:-2,265:-1,268:-2 250:3,247:0,240:0,242:-3,247:-1,243:-4,246:-11,244:-11,245:-9,243:-9,242:-5,241:-6,241:-11,239:-11,239:-7,238:-6,240:1,242:3,250:3 257:2,257:1,256:1,256:-1,257:-2,256:-2,255:-1,255:2,255:4,256:4,256:3,257:3,257:2 212:-12,205:-8,197:4,191:10,195:10,208:0,207:-1,212:-6,212:-12 236:4,238:2,236:2,232:-8,230:-8,227:-6,220:-6,218:1,219:4,221:3,226:6,233:14,238:11,235:6,236:4 253:17,251:11,248:12,247:16,246:15,244:14,245:16,251:18,251:20,253:17 162:12,161:12,160:14,159:16,160:20,162:19,164:15,163:13,162:12 243:37,244:37,245:34,243:29,248:28,248:25,247:26,241:28,242:29,240:30,240:33,243:37 -145:40,-140:39,-140:39,-138:39,-139:38,-137:37,-137:36,-138:37,-142:37,-143:35,-143:36,-145:36,-148:36,-149:37,-149:37,-145:37,-145:37,-146:39,-147:39,-146:40,-145:40 221:37,219:36,217:37,217:39,218:40,220:40,222:40,222:39,221:37 -159:46,-148:41,-156:40,-154:41,-159:43,-164:45,-170:44,-165:46,-159:46 242:46,241:44,240:46,240:47,241:49,243:51,244:50,242:46 31:76,30:73,28:74,25:75,25:76,31:76 18:82,20:81,19:78,18:78,17:78,16:82,18:82 282:74,281:70,274:69,272:67,270:69,262:68,264:66,261:62,259:67,265:71,271:71,273:75,275:74,279:76,281:82,283:83,284:80,282:74 288:88,291:89,291:87,286:84,283:85,282:83,280:83,280:85,283:87,284:91,288:88 -247:97,-248:97,-251:98,-254:100,-256:100,-257:102,-252:101,-247:97 -112:101,-114:100,-106:97,-106:93,-108:94,-108:96,-111:94,-113:95,-119:95,-115:101,-112:103,-112:101 287:101,289:98,286:99,285:96,287:92,285:93,284:92,284:99,283:104,284:108,287:101 -14:105,-20:104,-18:106,-19:108,-15:110,-11:109,-14:105 -6:117,-8:115,-4:115,-6:112,3:105,3:103,-12:100,-7:103,-11:104,-8:105,-9:107,-6:108,-10:110,-10:112,-11:111,-12:114,-10:117,-6:117 -170:131,-170:130,-169:131,-163:129,-163:128,-162:128,-160:127,-162:127,-165:127,-166:128,-171:126,-172:127,-174:127,-173:128,-172:131,-170:131 -29:133,-29:132,-27:130,-37:127,-46:128,-44:129,-48:130,-44:130,-49:131,-47:133,-41:131,-29:133 -360:138,-349:133,-349:134,-344:134,-340:132,-345:131,-346:129,-357:131,-357:132,-360:132,-360:130,360:130,355:129,358:125,347:123,341:120,338:121,327:120,324:116,326:115,324:110,321:109,320:106,317:106,314:102,311:111,312:114,327:122,329:125,320:121,319:124,313:123,308:120,310:118,303:118,303:119,300:119,284:118,270:109,276:108,280:108,283:104,280:97,276:93,270:87,265:87,255:80,259:74,258:70,253:69,252:73,254:74,249:76,251:79,242:78,244:81,243:82,236:78,235:77,238:75,245:75,238:70,244:63,243:61,244:60,243:56,237:49,232:46,222:43,221:41,217:43,212:40,219:27,218:23,210:17,210:20,200:27,198:18,206:11,208:3,203:6,200:13,197:17,197:16,198:23,194:34,191:31,188:32,189:36,183:46,181:46,181:44,174:43,173:40,161:32,160:21,155:16,147:32,145:43,141:42,133:51,115:51,113:54,109:53,103:56,100:60,96:60,102:50,102:52,103:52,104:48,108:48,113:53,114:48,120:45,116:40,115:38,111:34,97:28,87:25,85:34,78:43,77:47,69:56,70:59,68:55,65:60,71:46,74:44,75:37,87:25,85:23,89:21,102:24,102:21,95:8,81:-5,78:-9,78:-17,81:-22,82:-29,80:-32,70:-40,71:-48,65:-51,65:-57,60:-62,52:-68,39:-70,36:-68,36:-63,30:-54,29:-44,24:-36,24:-29,27:-24,26:-17,24:-10,18:-2,20:6,17:10,14:9,12:9,9:13,5:13,-4:9,-9:10,-16:9,-25:15,-33:24,-35:29,-32:36,-34:44,-29:53,-19:60,-19:65,-12:72,-4:70,3:73,19:75,22:74,21:68,38:61,40:64,43:66,58:62,62:63,68:62,72:69,72:73,55:73,52:79,58:82,67:84,77:82,83:84,73:90,78:95,70:93,73:90,68:89,65:91,67:92,61:93,55:85,58:82,53:80,50:82,47:81,48:80,45:81,48:75,46:76,46:73,45:73,39:81,39:83,26:91,25:91,25:88,37:80,34:81,34:78,32:76,31:80,18:89,13:86,6:86,6:84,2:82,0:77,-4:73,-11:72,-13:74,-18:74,-19:86,-3:88,-2:92,-9:97,-3:97,-4:100,3:100,9:106,16:107,18:108,16:111,17:114,21:115,22:113,19:111,22:108,39:109,43:110,43:115,48:114,49:117,47:118,58:120,46:120,43:121,43:126,51:130,48:132,44:131,43:129,36:125,34:123,38:120,34:117,32:112,26:111,21:119,17:117,11:117,10:124,38:140,56:142,63:141,60:140,62:139,81:136,82:134,80:133,66:133,70:132,70:129,74:128,73:130,74:130,79:129,81:130,80:131,84:133,88:132,89:134,87:137,93:136,94:135,91:134,93:133,107:138,109:138,107:136,118:138,120:137,122:138,120:139,121:140,137:136,138:137,134:139,133:142,140:146,146:144,144:143,146:141,145:138,147:137,143:133,145:132,150:136,150:138,147:139,149:141,146:143,150:144,149:146,151:145,151:143,153:142,152:144,155:145,163:143,161:147,174:148,172:149,174:150,202:153,209:155,214:153,222:153,228:152,219:148,246:146,247:147,254:147,263:142,265:144,280:143,278:145,281:146,299:144,306:142,318:142,322:139,336:139,339:137,342:138,340:139,341:140,357:139,-360:138 -191:138,-193:138,-197:138,-200:139,-198:139,-196:140,-191:138 -360:143,358:142,-360:143 -181:139,-181:137,-178:139,-175:134,-171:138,-171:140,-165:139,-163:138,-164:136,-163:135,-167:133,-172:133,-175:130,-186:124,-189:118,-186:118,-185:114,-165:110,-164:107,-160:102,-157:105,-160:109,-153:113,-157:118,-155:120,-156:125,-148:125,-139:122,-139:118,-135:116,-129:121,-123:114,-124:113,-115:109,-112:107,-111:104,-120:100,-133:100,-142:94,-130:98,-128:97,-130:96,-129:92,-123:92,-121:94,-120:92,-131:87,-132:89,-129:91,-134:90,-141:86,-140:83,-147:82,-144:82,-148:82,-150:78,-151:79,-150:77,-152:74,-153:78,-153:76,-154:76,-151:71,-163:63,-160:54,-161:50,-163:52,-168:60,-178:61,-178:59,-180:58,-188:59,-193:57,-195:55,-196:45,-193:39,-189:36,-184:37,-182:39,-181:42,-174:43,-178:32,-167:31,-168:22,-163:18,-159:19,-154:17,-150:22,-144:25,-142:24,-144:23,-143:18,-143:22,-140:24,-136:21,-130:20,-124:21,-125:20,-114:12,-108:12,-103:8,-100:3,-101:0,-97:0,-97:-2,-96:-1,-90:-3,-89:-5,-80:-6,-71:-10,-69:-15,-70:-18,-77:-26,-79:-36,-82:-44,-95:-50,-98:-57,-108:-69,-112:-70,-117:-68,-114:-74,-118:-77,-125:-78,-125:-82,-130:-82,-130:-84,-127:-85,-130:-87,-131:-90,-135:-91,-135:-93,-131:-94,-138:-101,-136:-105,-142:-106,-143:-108,-151:-103,-151:-97,-148:-94,-151:-93,-149:-88,-146:-89,-145:-85,-149:-86,-146:-79,-147:-74,-143:-65,-140:-40,-143:-35,-152:-29,-160:-14,-163:-12,-163:-9,-160:-5,-162:-4,-162:-2,-154:8,-156:17,-159:18,-162:14,-171:20,-175:27,-182:28,-189:32,-193:31,-207:37,-211:40,-212:46,-228:63,-230:64,-229:60,-219:47,-220:46,-224:49,-225:52,-230:55,-228:57,-235:66,-241:69,-249:81,-248:91,-249:96,-246:96,-245:94,-246:98,-255:102,-256:105,-258:106,-268:116,-294:122,-303:118,-301:123,-308:119,-307:118,-308:116,-317:112,-330:109,-315:115,-314:118,-324:117,-324:119,-328:120,-332:123,-329:126,-322:128,-323:129,-322:130,-330:129,-336:131,-329:133,-323:132,-334:137,-313:143,-273:138,-256:141,-252:139,-249:140,-249:139,-243:140,-230:138,-228:137,-231:136,-218:135,-216:136,-218:137,-216:137,-212:138,-203:135,-197:136,-195:137,-192:136,-192:135,-188:138,-193:140,-193:142,-190:144,-186:143,-183:140,-185:139,-181:139 -228:146,-229:145,-222:145,-220:146,-216:143,-215:144,-217:146,-211:145,-209:142,-202:139,-205:139,-205:138,-214:138,-227:137,-232:138,-235:140,-225:141,-236:141,-232:143,-239:143,-236:145,-228:146 -153:146,-153:146,-160:146,-162:147,-162:147,-161:148,-156:147,-153:146 -173:146,-172:145,-165:148,-161:145,-162:144,-156:146,-148:143,-144:143,-136:140,-134:138,-138:137,-124:134,-128:130,-136:133,-129:127,-130:125,-138:127,-132:124,-150:129,-157:129,-156:131,-148:131,-146:135,-158:140,-177:141,-179:142,-177:142,-180:142,-180:144,-177:147,-172:148,-173:146 -201:148,-194:147,-196:146,-193:145,-193:143,-197:143,-205:145,-201:145,-203:147,-201:148 -186:146,-189:144,-191:144,-192:146,-192:147,-191:148,-189:148,-181:148,-184:146,-186:146 -241:143,-246:142,-252:144,-248:147,-250:149,-243:149,-231:147,-238:145,-241:143 301:150,299:149,292:150,293:151,301:150 -187:150,-188:149,-191:149,-194:150,-193:151,-190:151,-187:150 290:151,289:150,278:149,274:151,278:152,290:151 -197:153,-195:153,-196:150,-202:150,-202:151,-205:151,-205:153,-197:153 -216:152,-212:152,-213:150,-227:149,-224:150,-233:150,-235:150,-231:153,-218:151,-221:153,-216:152 115:141,107:142,103:144,111:150,122:153,138:153,117:149,111:145,115:141 -189:154,-178:151,-162:151,-160:151,-161:149,-185:150,-188:153,-194:154,-189:154 -232:155,-233:154,-234:153,-243:152,-246:152,-242:154,-238:155,-232:155 49:156,45:155,41:155,43:156,42:157,46:157,47:156,49:156 -192:156,-195:156,-196:156,-197:158,-191:157,-192:156 -200:157,-199:156,-203:156,-210:157,-208:157,-211:158,-211:159,-207:158,-202:158,-200:157 210:157,199:156,203:158,204:159,211:157,210:157 37:159,43:158,38:157,34:154,26:156,21:159,37:159 51:161,55:160,52:159,37:160,35:161,41:161,51:161 102:161,95:160,93:160,94:161,90:161,97:162,97:161,100:162,103:161,102:161 200:158,190:158,182:161,192:163,200:160,200:158 -174:159,-172:159,-182:156,-192:159,-193:160,-189:162,-185:163,-174:159 -137:166,-124:165,-135:163,-131:163,-142:160,-154:159,-151:157,-160:154,-156:154,-179:153,-176:154,-177:156,-170:155,-176:157,-170:159,-174:161,-164:161,-175:161,-183:164,-159:166,-137:166 -54:167,-42:165,-63:164,-46:164,-44:163,-46:162,-32:164,-24:163,-40:160,-35:160,-39:158,-39:155,-37:154,-43:153,-40:152,-39:150,-41:150,-39:149,-47:147,-45:144,-50:145,-44:141,-51:143,-50:142,-53:140,-45:140,-80:131,-86:125,-85:124,-87:120,-93:122,-98:123,-107:132,-108:134,-102:140,-109:139,-109:142,-103:141,-112:143,-109:145,-115:149,-123:152,-137:152,-143:154,-134:155,-146:157,-131:159,-136:160,-121:164,-101:165,-89:163,-94:165,-87:166,-54:167"
def world(w=704,h=352,q=3):
    def poly(p):
        m=Image.new('L',(w*q,h*q),0); d=ImageDraw.Draw(m)
        for t in p:
            L=[[float(x)/2,float(y)/2] for x,y in (v.split(':') for v in t.split(','))]
            for i in range(1,len(L)): L[i][0]+=round((L[i-1][0]-L[i][0])/360)*360 # some cross the date line
            if abs(L[0][0]-L[-1][0])>180: L+=[[L[-1][0],-90],[L[0][0],-90]] # and one goes round the pole
            for o in (-360,0,360): d.polygon([((x+180+o)/360*w*q,(90-y)/180*h*q) for x,y in L],fill=255)
        return np.asarray(m.resize((w,h),Image.BOX),np.float32)/255
    L=poly(LAND.split(' ')); near=np.asarray(Image.fromarray((L*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7)),np.float32)/255; lat=np.abs(np.linspace(90,-90,h))[:,None]*np.ones((1,w)); n=fbm(h,w,26,300)
    a=np.ones((h,w,3),np.float32)*np.array([116,160,172],np.float32)/255; lay(a,near*.75,(170,198,196)); dry=np.exp(-((lat-24)/11)**2)*sm(.42,.62,n); g=np.ones((h,w,3),np.float32)*np.array([164,172,112],np.float32)/255; lay(g,sm(.45,.7,fbm(h,w,18,301)),(196,184,124)); lay(g,dry.astype(np.float32),(218,192,128)); lay(g,sm(58,72,lat+14*(n-.5)).astype(np.float32),(222,216,196)); a=a*(1-L[...,None])+g*L[...,None]
    gy,gx=np.gradient(L); lay(a,np.clip(np.hypot(gx,gy)*1.7,0,1),(96,84,58),.8); m=Ink(w,h); [m.line((i*w/12,0),(i*w/12,h),.9) for i in range(13)]; [m.line((0,j*h/6),(w,j*h/6),.9) for j in range(1,6)]; lay(a,m.arr(),(70,96,104),.42); m=Ink(w,h); [m.rect(i*8,h/2-1,i*8+4.5,h/2+1) for i in range(w//8)]; lay(a,m.arr(),(160,60,46),.8)
    a*=(.95+.10*fbm(h,w,70,302))[...,None]; lay(a,sm(.55,.80,noise(h,w,46,303))*.16,(196,176,128)); return img(a)
place('globe',world(),1320,1362)
# leaves of the plant nobody waters, each half of one laid out in the corner of a square: its rib up the left side
def leaf(seed,g,l,gold,w=112):
    y,x=np.mgrid[0:w,0:w].astype(np.float32)/w; y=1-y; a=np.ones((w,w,3),np.float32)*np.asarray(g,np.float32)/255; f=fbm(w,w,(16,34),seed); lay(a,sm(.42,.70,f)*gold*.8,l); v=np.zeros((w,w),np.float32)
    for i in range(7): t=.02+i*.135; d=y-(t+x*.42); v=np.maximum(v,np.exp(-(d/.010)**2)*np.clip(1-x*.8,0,1)*.6); lay(a,np.exp(-((d+.045)/.03)**2)*.20*(x>.02),(16,44,18))
    v=np.maximum(v,np.exp(-(x/.024)**2)); lay(a,v,(168,190,112),.75); a*=(1+.16*(noise(w,w,3,seed+1)-.5)+.14*(noise(w,w,22,seed+2)-.5))[...,None]; lay(a,sm(.84,.97,noise(w,w,14,seed+3))*(.5 if gold>.88 else .22),(134,104,48)); return img(a)
for i,(g,l,k) in enumerate([((58,104,44),(150,172,84),.55),((70,116,48),(186,190,104),.85),((46,90,42),(110,146,66),.4),((142,140,58),(196,170,84),.9)]): q=leaf(320+i*7,g,l,k); place('leaf'+str(i),q,1500+i*116,704); place('fael'+str(i),q.transpose(Image.TRANSVERSE),1500+i*116,820)
print('sheet used to',max(b[1]+b[3] for b in box.values()),'of',H); A.save(OUT+'/data/library.jpg',quality=90,subsampling=0)
js='// Written by tools/art/library.py: where things lie on data/library.jpg, in pixels of '+f'{W}x{H}.\n// PRINT.rows: shelves of spines; b: [x, width, height, mean colour, 1 if one volume of many] of each book, tops of the books in the 20 pixels above\nexport const PRINT='+json.dumps(dict(w=W,h=H,d=D,rows={m['name']:dict(y=m['y'],h=m['h'],b=m['b']) for m in meta},box=box),separators=(',',':'),ensure_ascii=False)+';\n'
open(OUT+'/js/library-print.js','w').write(js); print(os.path.getsize(OUT+'/data/library.jpg'),len(js))
