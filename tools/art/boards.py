# chalkboards and the class pin board. python3 -I boards.py outdir font_hand font_print
import sys,random,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
out,FH,FP=sys.argv[1:4]; W,H=2048,620; hand=lambda n:ImageFont.truetype(FH,n); pr=lambda n:ImageFont.truetype(FP,n)
def noise(w,h,s,seed):
    random.seed(seed); n=Image.effect_noise((max(2,w//s),max(2,h//s)),90).convert('L'); return n.resize((w,h),Image.BICUBIC)
def board(items,seed):
    base=Image.new('RGB',(W,H),(38,72,58)); smear=noise(W,H,60,seed); st=noise(W,H//8,6,seed).resize((W,H)).filter(ImageFilter.GaussianBlur(5)); k=Image.blend(smear,st,.45).filter(ImageFilter.GaussianBlur(9)); base=Image.composite(Image.new('RGB',(W,H),(92,122,108)),base,k.point(lambda v:max(0,min(255,int((v-104)*1.05)))))
    grain=ImageChops.lighter(noise(W,H,1,seed+1),noise(W,H,2,seed+2)).point(lambda v:max(0,min(255,int((v-70)*3.4))))
    def ink(mask,col,strength=1.0):
        nonlocal base; soft=mask.filter(ImageFilter.GaussianBlur(.8)); m=ImageChops.multiply(soft,grain).point(lambda v:int(v*strength)); base=Image.composite(Image.new('RGB',(W,H),col),base,m); dust=mask.filter(ImageFilter.GaussianBlur(7)).point(lambda v:int(v*.13)); base=Image.composite(Image.new('RGB',(W,H),col),base,dust)
    for it in items: ink(*it)
    return base
def text(lines): # (x,y,str,size,vertical)
    m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m); r=random.Random(5)
    for x,y,t,s,v in lines:
        f=hand(s)
        for c in t:
            d.text((x+r.uniform(-1.6,1.6),y+r.uniform(-2,2)),c,font=f,fill=255)
            if v: y+=s*1.08
            else: x+=d.textlength(c,font=f)*1.02
    return m
Wt,Y,R=(236,238,230),(240,222,140),(236,160,150)
date=text([(1935,40,'十二月二十二日',58,1),(1860,40,'星期二',50,1),(1860,250,'晴',50,1)])
duty=text([(60,40,'值日生',54,0),(66,120,'林予安',50,0),(66,186,'周柏叡',50,0),(60,300,'應到　三十',44,0),(60,358,'實到　三十一',44,0)])
hw=[(560,44,'今天的功課',62,0),(560,150,'一、國語習作第十二課',56,0),(560,232,'二、數學課本第八十七頁',56,0),(560,314,'三、把明天的日記寫完',56,0)]
line=Image.new('L',(W,H),0); d=ImageDraw.Draw(line); d.line([(400,30),(404,590)],fill=210,width=5); d.line([(560,122),(884,119)],fill=200,width=5); d.line([(1815,30),(1812,590)],fill=210,width=5)
B=Image.new('RGB',(W,4790),(210,204,188))
v0=[(date,Wt),(duty,Wt),(line,Y),(text(hw),Wt)]
B.paste(board(v0,3),(0,0))
B.paste(board(v0+[(text([(560,396,'四、帶一件乾的衣服',56,0)]),Wt)],3),(0,H))
B.paste(board(v0+[(text([(560,396,'四、帶一件乾的衣服',56,0),(560,478,'五、椅子排好再回家',56,0)]),Wt),(text([(1440,500,'已檢查',44,0)]),R)],3),(0,H*2))
# class pin board: paper blossoms of colour, pupils' pages, nobody's real name
P=Image.new('RGB',(W,H),(196,178,140)); P=Image.composite(Image.new('RGB',(W,H),(180,160,122)),P,noise(W,H,3,9)); d=ImageDraw.Draw(P); r=random.Random(11)
def ct(d,x0,x1,y,t,f,c): d.text(((x0+x1-d.textlength(t,font=f))/2,y),t,font=f,fill=c)
for i,(c,k) in enumerate(zip('學習園地',[(196,84,70),(214,150,60),(72,130,96),(64,110,150)])):
    x=640+i*200; d.rounded_rectangle((x,22,x+150,142),14,fill=k); ct(d,x,x+150,30,c,pr(92),(250,246,234))
def page(w,h,col,draw,rot,x,y):
    im=Image.new('RGBA',(w,h),col+(255,)); draw(ImageDraw.Draw(im),w,h); im=im.rotate(rot,expand=True,resample=Image.BICUBIC); sh=Image.new('RGBA',im.size,(30,24,14,0)); sh.putalpha(im.getchannel('A').point(lambda v:int(v*.32))); P.paste(sh,(x+4,y+6),sh); P.paste(im,(x,y),im); q=ImageDraw.Draw(P); cx=x+im.size[0]//2; q.ellipse((cx-6,y+6,cx+6,y+18),fill=(60,110,160))
def essay(title,name,lines):
    def f(d,w,h):
        for k in range(1,int(w/30)): d.line([(k*30,54),(k*30,h-14)],fill=(150,190,160,255),width=1)
        ct(d,0,w,10,title,hand(32),(40,44,60,255)); d.text((w-110,h-40),name,font=hand(24),fill=(60,60,80,255))
        for j,l in enumerate(lines): 
            y=62
            for c in l: d.text((w-46-j*30,y),c,font=hand(24),fill=(56,60,84,255)); y+=27
    return f
def sea(d,w,h):
    d.rectangle((0,0,w,h*.45),fill=(196,222,236,255)); d.rectangle((0,h*.45,w,h),fill=(84,150,178,255))
    for k in range(9): y=h*.5+k*h*.055; d.arc((k*13%60,y,w-k*17%50,y+20),200,340,fill=(220,240,244,255),width=4)
    d.rectangle((w*.3,h*.28,w*.7,h*.47),fill=(236,222,190,255),outline=(90,70,60,255),width=4)
    for k in range(4): d.rectangle((w*(.34+k*.09),h*.33,w*(.40+k*.09),h*.40),fill=(110,140,150,255))
def sun(d,w,h):
    d.rectangle((0,0,w,h),fill=(250,240,214,255)); d.ellipse((w*.55,h*.1,w*.8,h*.1+w*.25),fill=(236,120,70,255)); d.polygon([(0,h),(w*.4,h*.45),(w*.75,h)],fill=(110,160,110,255)); d.polygon([(w*.4,h),(w*.8,h*.55),(w,h)],fill=(80,136,104,255)); d.line([(w*.2,h*.9),(w*.2,h*.7)],fill=(90,70,50,255),width=6)
page(300,400,(250,248,238),essay('我的學校','陳以樂',['我的學校在水邊','早上走樓梯的時','候鞋子會先濕','老師說那是正常','的，所以我們都','慢慢走。']),-1.5,60,180)
page(360,270,(255,255,255),sea,1.8,420,200); page(300,390,(248,246,232),essay('下雨天','許牧恩',['下雨天的時候操','場會變成鏡子。','我看見另一間教','室，窗戶也開著','風吹過來的時候','兩邊都沒有動。']),1.1,830,176)
page(350,262,(255,255,255),sun,-2,1180,196); page(300,380,(250,246,236),essay('值日生','黃品妍',['擦黑板要從上面','往下擦，最後把','椅子排整齊。','我數了三次，都','多一張。']),-.8,1580,190)
for k in range(7): page(120,96,[(240,206,120),(200,226,200),(240,190,180)][k%3],lambda d,w,h:ct(d,0,w,30,'優',pr(40),(170,50,40,255)),r.uniform(-6,6),430+k*150,500)
B.paste(P,(0,H*3))
# staves: each has one line more than it should
sl=Image.new('L',(W,H),0); d=ImageDraw.Draw(sl)
for y0 in (150,400):
    for k in range(6): d.line([(360,y0+k*22),(1690,y0+k*22)],fill=215,width=3)
    for x in (360,800,1245,1690): d.line([(x,y0),(x,y0+110)],fill=215,width=4)
nt=Image.new('L',(W,H),0); d=ImageDraw.Draw(nt); mel=[[5,3,1,3],[2,2,1,None],[3,4,5,4],[3,3,3,None],[2,2,2,None],[3,5,5,None]]
for m_,bar in enumerate(mel):
    y0=150 if m_<3 else 400; x=440+(m_%3)*445
    for k,n in enumerate(bar):
        if n is None: d.ellipse((x+k*92-2,y0+40,x+k*92+22,y0+58),outline=255,width=5); continue
        cy=y0+110-n*11; d.ellipse((x+k*92-15,cy-11,x+k*92+15,cy+11),fill=240); d.line([(x+k*92+14,cy),(x+k*92+14,cy-66)],fill=240,width=5)
B.paste(board([(date,Wt),(sl,Wt),(nt,Wt),(text([(60,40,'音樂課',64,0),(60,140,'第九課',46,0),(60,230,'先吸氣',50,0),(60,300,'再開口',50,0)]),Wt),(text([(420,546,'注意　休止符也要唱出來',46,0)]),Y)],21),(0,H*4))
# two posters of instruments, 368 x 600
def poster(x,t,f):
    im=Image.new('RGB',(368,600),(236,230,210)); q=ImageDraw.Draw(im); q.rectangle((10,10,357,589),outline=(120,140,130),width=4); ct(q,0,368,500,t,pr(50),(60,70,72)); f(q); B.paste(im,(x,H*5+20))
def drum(q): q.ellipse((74,250,294,340),fill=(150,60,50)); q.rectangle((74,160,294,295),fill=(176,74,58)); q.ellipse((74,115,294,205),fill=(240,228,200),outline=(90,60,40),width=6); [q.line([(74+i*44,160+abs(i-2.5)*-6+30),(96+i*44,300)],fill=(236,206,120),width=5) for i in range(5)]; q.line([(230,40),(150,140)],fill=(120,84,50),width=12)
def flute(q): q.polygon([(90,420),(120,440),(300,100),(270,82)],fill=(206,176,120)); [q.ellipse((120+i*26,372-i*48,138+i*26,390-i*48),fill=(60,44,30)) for i in range(6)]; q.polygon([(262,92),(304,112),(320,60),(296,48)],fill=(120,84,56))
poster(0,'小鼓',drum); poster(410,'直笛',flute)
im=Image.new('RGB',(1180,420),(24,46,40)); q=ImageDraw.Draw(im); q.rectangle((8,8,1171,411),outline=(190,196,186),width=5); ct(q,30,390,20,'主隊',pr(74),(236,234,220)); ct(q,790,1150,20,'客隊',pr(74),(236,234,220)); ct(q,400,780,26,'第　節',pr(64),(236,234,220)); ct(q,400,780,26,'5',pr(64),(232,196,90))
for x in (60,220,820,980): q.rectangle((x,130,x+140,370),fill=(238,234,220)); q.line([(x,250),(x+140,250)],fill=(150,146,134),width=3)
for x,c in ((60,'3'),(220,'8'),(820,'3'),(980,'8')): ct(q,x,x+140,128,c,pr(190),(30,34,36))
ct(q,400,780,190,'比賽中',pr(56),(200,90,70)); B.paste(im,(820,H*5+20))
for i,mm in enumerate((11,12)): # two more stopped clocks, a minute apart again
    im=Image.new('RGB',(290,290),(214,214,208)); q=ImageDraw.Draw(im); q.ellipse((2,2,287,287),fill=(74,78,76)); q.ellipse((12,12,277,277),fill=(238,237,228))
    for k in range(60): a=k*math.pi/30; r0=119 if k%5 else 111; q.line([(145+math.sin(a)*r0,145-math.cos(a)*r0),(145+math.sin(a)*126,145-math.cos(a)*126)],fill=(30,30,30),width=2 if k%5 else 4)
    for k in range(1,13): a=k*math.pi/6; t=str(k); f=pr(26); q.text((145+math.sin(a)*92-q.textlength(t,font=f)/2,145-math.cos(a)*92-15),t,font=f,fill=(28,28,28))
    h_=4+mm/60
    for a,l,w_ in ((h_*math.pi/6,60,7),(mm*math.pi/30,95,5)): q.line([(145-math.sin(a)*14,145+math.cos(a)*14),(145+math.sin(a)*l,145-math.cos(a)*l)],fill=(20,20,22),width=w_)
    a=31*math.pi/30; q.line([(145-math.sin(a)*20,145+math.cos(a)*20),(145+math.sin(a)*105,145-math.cos(a)*105)],fill=(160,40,34),width=2); B.paste(im,(820+i*280,H*5+455))
# six more boards at half size, for the rooms further in
T=lambda day,wd,sky:text([(1935,40,day,58,1),(1860,40,wd,50,1),(1860,250,sky,50,1)])
D=lambda a,b,c='':text([(60,40,'值日生',54,0),(66,120,a,50,0),(66,186,b,50,0)]+([(60,300,c,44,0)] if c else []))
def lesson(title,L,date_,duty_): return [(date_,Wt),(duty_,Wt),(line,Y),(text([(560,44,title,62,0)]+[(560+(470 if len(L)>5 and i>=5 else 0),150+(i%5 if len(L)>5 else i)*84,t,54,0) for i,t in enumerate(L)]),Wt)]
six=[lesson('自然　水的三態',['一、冰','二、水','三、水蒸氣','四、'],T('十二月二十二日','星期二','晴'),D('吳承翰','吳承翰')),
 lesson('數學　直式乘法',['三十七乘八　二九六','五十二乘六　三一二','六十四乘七　四四八','八十一乘九　七二九','座號乘以零　自己算'],T('十二月三十二日','星期二','晴'),D('許牧恩','江語彤')),
 lesson('聽寫',['一、窗戶','二、樓梯','三、走廊','四、雨鞋','五、窗戶','六、黑板','七、回聲','八、樓梯','九、走廊','十、不用寫'],T('十二月二十二日','星期二','陰'),D('陳以樂','林予安')),
 lesson('班會紀錄',['主席　江語彤','紀錄　江語彤','一、明天提早放學','二、後門不要關','三、照上次的決定'],T('十二月二十一日','星期二','晴'),D('張以寧','周芷晴','出席　○人')),
 lesson('作文',['題目　我昨天沒有來學校','至少三百字','不會寫的字先空著','寫完的人去叫下一個'],T('十二月二十二日','星期八','晴'),D('黃品妍','吳承翰')),
 lesson('月考　國語',['時間　四點七分到四點七分','座號一到三十一','缺考　無','考完把椅子靠好'],T('二月三十日','星期二','雨'),D('周柏叡','陳以樂'))]
for i,v in enumerate(six): B.paste(board(v,20+i).resize((1024,310),Image.LANCZOS),((i%2)*1024,3860+(i//2)*310))
B.save(out+'/boards.jpg',quality=88)
