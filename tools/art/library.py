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
print('sheet used to',max(b[1]+b[3] for b in box.values()),'of',H); A.save(OUT+'/data/library.jpg',quality=90,subsampling=0)
js='// Written by tools/art/library.py: where things lie on data/library.jpg, in pixels of '+f'{W}x{H}.\n// PRINT.rows: shelves of spines; b: [x, width, height, mean colour, 1 if one volume of many] of each book, tops of the books in the 20 pixels above\nexport const PRINT='+json.dumps(dict(w=W,h=H,d=D,rows={m['name']:dict(y=m['y'],h=m['h'],b=m['b']) for m in meta},box=box),separators=(',',':'),ensure_ascii=False)+';\n'
open(OUT+'/js/library-print.js','w').write(js); print(os.path.getsize(OUT+'/data/library.jpg'),len(js))
