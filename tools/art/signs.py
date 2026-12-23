# Draws every sign, clock and sheet of paper into one atlas. python3 -I signs.py out.png font_hand font_print
import sys,random,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
out,FH,FP=sys.argv[1:4]; S=2048; A=Image.new('RGB',(S,S),(200,200,196)); random.seed(7)
hand=lambda n:ImageFont.truetype(FH,n); pr=lambda n:ImageFont.truetype(FP,n)
def put(im,x,y): A.paste(im,(x,y))
def ctext(d,box,t,f,fill,sp=0):
    x0,y0,x1,y1=box; w=d.textlength(t,font=f)+sp*(len(t)-1); x=(x0+x1-w)/2; a=f.getbbox('國'); y=(y0+y1)/2-(a[1]+a[3])/2
    for c in t: d.text((x,y),c,font=f,fill=fill); x+=d.textlength(c,font=f)+sp
def vtext(d,x,y,t,f,fill,step):
    for c in t: d.text((x-d.textlength(c,font=f)/2,y),c,font=f,fill=fill); y+=step
def aged(im,amt=6):
    n=Image.effect_noise(im.size,amt*2).convert('L').filter(ImageFilter.GaussianBlur(1.2)); n2=Image.effect_noise((max(2,im.size[0]//40),max(2,im.size[1]//40)),60).convert('L').resize(im.size,Image.BICUBIC)
    p=im.load(); a=n.load(); b=n2.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            k=(a[x,y]-128)*.10+(b[x,y]-128)*.06; r,g,bl=p[x,y]; p[x,y]=(int(max(0,min(255,r+k))),int(max(0,min(255,g+k))),int(max(0,min(255,bl+k*.9))))
    return im
# class plates 512x240 at row 0
for i,t in enumerate(['三年二班','音樂教室','三年四班','樓梯間']):
    im=Image.new('RGB',(500,230),(236,234,224)); d=ImageDraw.Draw(im); d.rectangle((8,8,491,221),outline=(38,88,70),width=5); ctext(d,(0,6,500,226),t,pr(104),(28,72,58),6); put(aged(im),i*512+6,5)
# clocks 480x480 at row 256: each one minute apart
for i in range(4):
    im=Image.new('RGB',(500,500),(214,214,208)); d=ImageDraw.Draw(im); d.ellipse((4,4,495,495),fill=(74,78,76)); d.ellipse((20,20,479,479),fill=(238,237,228))
    for k in range(60):
        a=k*math.pi/30; r0=205 if k%5 else 192; d.line([(250+math.sin(a)*r0,250-math.cos(a)*r0),(250+math.sin(a)*218,250-math.cos(a)*218)],fill=(30,30,30),width=3 if k%5 else 7)
    for k in range(1,13):
        a=k*math.pi/6; f=pr(44); t=str(k); w=d.textlength(t,font=f); d.text((250+math.sin(a)*160-w/2,250-math.cos(a)*160-27),t,font=f,fill=(28,28,28))
    m=[7,8,9,10][i]; h=4+m/60
    for (a,l,w) in [(h*math.pi/6,105,13),(m*math.pi/30,165,8)]: d.line([(250-math.sin(a)*24,250+math.cos(a)*24),(250+math.sin(a)*l,250-math.cos(a)*l)],fill=(20,20,22),width=w)
    a=[31,31,31,31][i]*math.pi/30; d.line([(250-math.sin(a)*34,250+math.cos(a)*34),(250+math.sin(a)*182,250-math.cos(a)*182)],fill=(160,40,34),width=3); d.ellipse((241,241,259,259),fill=(30,30,30)); put(aged(im,3),i*512+6,262)
# notice board 1500x640 at (0,776): cork, sheets pinned by hand
B=Image.new('RGB',(1500,640),(112,132,112)); d=ImageDraw.Draw(B)
def sheet(w,h,col,head,lines,f=hand,rot=0,x=0,y=0,hs=34,bs=24,grid=False):
    im=Image.new('RGBA',(w,h),col+(255,)); q=ImageDraw.Draw(im)
    if grid:
        for k in range(0,h,34): q.line([(14,k+96),(w-14,k+96)],fill=(150,170,160,255),width=1)
    tw=q.textlength(head,font=f(hs)); q.text(((w-tw)/2,18),head,font=f(hs),fill=(40,44,52,255)); yy=34+hs
    for l in lines: q.text((22,yy+8),l,font=f(bs),fill=(52,56,66,255)); yy+=bs+12
    im=im.rotate(rot,expand=True,resample=Image.BICUBIC); sh=Image.new('RGBA',im.size,(20,26,22,90)); sh.putalpha(im.getchannel('A').point(lambda v:int(v*.35))); B.paste(sh,(x+5,y+6),sh); B.paste(im,(x,y),im); q=ImageDraw.Draw(B); cx=x+im.size[0]//2; q.ellipse((cx-7,y+8,cx+7,y+22),fill=(176,60,48))
ctext(d,(0,8,1500,76),'公 佈 欄',pr(50),(236,232,214))
sheet(330,430,(244,240,226),'十二月份行事曆',['3日　複習考','8日　期末大掃除','12日　家長日','17日　躲避球賽','22日　冬至　吃湯圓','25日　行憲紀念日','32日　補課'],pr,-1.2,40,96,30,25)
sheet(300,380,(250,236,170),'拾獲物品',['水壺一個（藍）','雨傘兩把','外套一件','鑰匙一串','請至學務處認領'],hand,1.6,410,110,38,28)
sheet(360,460,(226,236,240),'整潔比賽成績',['一年一班　　九十二','一年二班　　九十','二年一班　　八十八','二年三班　　九十一','三年二班　　九十五','三年四班　　九十','四年一班　　八十九'],pr,.6,750,100,32,25)
sheet(320,300,(248,224,216),'借用雨傘',['用完請晾乾','再放回傘架','謝謝你'],hand,-2.2,1140,100,42,34)
sheet(290,190,(240,244,224),'節約用水',['隨手關緊水龍頭'],hand,1.4,1160,420,42,30)
put(aged(B),0,776)
# framed motto 500x640 at (1530,776)
im=Image.new('RGB',(500,640),(226,214,184)); d=ImageDraw.Draw(im); d.rectangle((14,14,485,625),outline=(120,86,50),width=6); vtext(d,340,60,'輕聲慢步',hand(116),(44,40,40),132); vtext(d,160,110,'靠右走',hand(84),(120,54,44),104); put(aged(im),1530,776)
# small labels at row 1430
def label(x,y,w,h,t,bg,fg,fs,sp=4,border=None):
    im=Image.new('RGB',(w,h),bg); d=ImageDraw.Draw(im); 
    if border: d.rectangle((5,5,w-6,h-6),outline=border,width=4)
    ctext(d,(0,0,w,h),t,pr(fs),fg,sp); put(aged(im,4),x,y)
label(6,1430,500,150,'掃具櫃',(204,210,204),(40,70,60),92); label(520,1430,300,150,'滅火器',(176,38,30),(246,240,232),82); label(830,1430,300,150,'安全門',(38,110,74),(238,246,238),82); label(1140,1430,420,150,'飲用水請煮沸',(238,238,230),(36,84,130),60)
label(1570,1430,460,150,'請勿奔跑',(240,232,196),(150,44,34),92,8,(150,44,34))
# broadcast speaker grille 300x300, louvre 300x300, cabinet vents
im=Image.new('RGB',(300,300),(186,176,156)); d=ImageDraw.Draw(im)
for y in range(18,284,9):
    for x in range(18,284,9): d.ellipse((x,y,x+4,y+4),fill=(52,46,40))
put(aged(im,3),6,1600)
im=Image.new('RGB',(300,300),(176,186,182)); d=ImageDraw.Draw(im)
for y in range(20,290,26): d.rectangle((24,y,276,y+7),fill=(70,78,76)); d.line((24,y+8,276,y+8),fill=(214,220,216),width=2)
put(aged(im,3),316,1600)
# more paper: an escape plan, a timetable, an honour roll, drawings, bin labels
def sheet(w,h,bg): im=Image.new('RGB',(w,h),bg); return im,ImageDraw.Draw(im)
im,d=sheet(420,300,(240,240,232)); ctext(d,(0,6,420,44),'避難逃生圖',pr(28),(40,40,44),4); R=random.Random(4); G=(60,64,70)
pts=[(30,60),(150,52),(210,86),(300,60),(392,96),(372,170),(396,262),(250,280),(170,250),(60,272),(26,180)]; d.line(pts+[pts[0]],fill=G,width=4)
for a,b in [((150,52),(120,150)),((120,150),(26,180)),((120,150),(200,176)),((210,86),(200,176)),((200,176),(170,250)),((200,176),(290,160)),((300,60),(290,160)),((290,160),(372,170)),((290,160),(250,280))]: d.line([a,b],fill=G,width=3)
for (x,y,dx,dy) in [(66,196,9,3),(222,196,8,5),(318,76,7,6)]:
    for i in range(6): d.line([(x+dx*i-dy,y+dy*i+dx),(x+dx*i+dy,y+dy*i-dx)],fill=G,width=2)
g=(30,130,70); d.line([(80,120),(150,100),(180,140),(150,210),(110,240)],fill=g,width=4); d.line([(340,220),(310,190),(250,220),(215,140),(250,110)],fill=g,width=4)
for x,y in [(80,120),(340,220)]: d.ellipse((x-7,y-7,x+7,y+7),fill=(200,40,30)); d.text((x+10,y-9),'您在此',font=pr(17),fill=(200,40,30))
put(aged(im,4),630,1600)
im,d=sheet(300,420,(250,248,238)); ctext(d,(0,8,300,48),'三年二班  課表',pr(26),(30,40,60),2); cols=['一','二','三','四','四','五']; sub=['國語','數學','自然','社會','音樂','體育','美勞','英語','閱讀','綜合']; R=random.Random(12)
for i,c in enumerate(cols): ctext(d,(36+i*43,54,36+i*43+43,82),c,pr(20),(40,60,90))
for j in range(7):
    y=84+j*46; ctext(d,(4,y,36,y+44),'一二三四五六七'[j],pr(18),(90,90,90))
    for i in range(6): ctext(d,(36+i*43,y,36+i*43+43,y+44),R.choice(sub),hand(19),(50,50,56))
for i in range(8): d.line([(6,84+i*46-1),(294,84+i*46-1)],fill=(150,156,170),width=1)
for i in range(7): d.line([(36+i*43,54),(36+i*43,406)],fill=(150,156,170),width=1)
put(aged(im,3),1060,1600)
im,d=sheet(300,420,(196,52,40)); d.rectangle((12,12,287,407),outline=(236,196,96),width=3); ctext(d,(0,18,300,72),'榮譽榜',pr(38),(250,222,130),8)
for j,(a,b) in enumerate([('拾金不昧','林予安'),('書法比賽','張以寧'),('全勤','陳柏睿'),('全勤','陳柏睿'),('游泳','三年二班'),('整潔','周芷晴')]): d.text((30,88+j*50),a,font=pr(23),fill=(252,236,200)); d.text((170,88+j*50),b,font=hand(26),fill=(255,246,220))
put(aged(im,4),1370,1600)
def crayon(d,p,c,w,R): 
    for k in range(3): d.line([(x+R.uniform(-2,2),y+R.uniform(-2,2)) for x,y in p],fill=c,width=w)
R=random.Random(3); K=(60,60,70); BL=(70,130,190); RD=(190,60,50); YE=(236,170,40); GR=(70,140,80); BR=(150,90,50)
def rect(d,x,y,w,h,c,n=2): crayon(d,[(x,y),(x+w,y),(x+w,y+h),(x,y+h),(x,y)],c,n,R)
def kid(d,x,y,c=K,s=1): d.ellipse((x-6*s,y-12*s,x+6*s,y),outline=c,width=2); crayon(d,[(x,y),(x,y+16*s),(x-5*s,y+28*s)],c,2,R); crayon(d,[(x,y+16*s),(x+5*s,y+28*s)],c,2,R); crayon(d,[(x-9*s,y+6*s),(x+9*s,y+5*s)],c,2,R)
def sea(d,y,h):
    for i in range(int(h/1.3)): crayon(d,[(3+k*17.4,y+i*1.3+R.uniform(-2,2)) for k in range(11)],(70+R.randrange(30),140+R.randrange(30),190),1,R)
def a0(d): sea(d,66,36); rect(d,34,34,78,38,BR,3); crayon(d,[(28,34),(72,10),(118,34)],RD,3,R); [rect(d,x,44,11,12,BL) for x in (42,66,90)]
def a1(d): [crayon(d,[(3+i*5.2,4),(3+i*5.2+R.uniform(-3,3),100)],(90+R.randrange(30),160+R.randrange(20),175),2,R) for i in range(34)]; [kid(d,26+i*32,40+(i%2)*18) for i in range(5)]
def a2(d): crayon(d,[(0,84),(180,82)],GR,4,R); crayon(d,[(124,82),(124,46)],BR,5,R); [crayon(d,[(124+14*math.cos(a),36+12*math.sin(a)),(124+22*math.cos(a+1),36+17*math.sin(a+1))],GR,6,R) for a in range(9)]; [kid(d,30+i*24,54,(RD,BL,K)[i]) for i in range(3)]; d.ellipse((60,64,72,76),outline=YE,width=3)
def a3(d): [crayon(d,[(20+i*16,92-i*9),(20+i*16,83-i*9),(36+i*16,83-i*9)],K,3,R) for i in range(9)]; kid(d,60,40,RD); kid(d,140,6,RD,.8)
def a4(d): d.ellipse((40,24,120,72),outline=(230,120,40),width=4); crayon(d,[(118,48),(148,28),(146,68),(118,48)],(230,120,40),3,R); d.ellipse((54,38,62,46),fill=K); [d.ellipse((18+i*4,30-i*9,26+i*4,38-i*9),outline=BL,width=2) for i in range(3)]
def a5(d): rect(d,20,20,140,60,GR,4); [kid(d,44+i*18,66,K,.8) for i in range(6)]; crayon(d,[(50,38),(90,36),(130,40)],(230,230,220),2,R); kid(d,150,58,RD,1.1)
def a6(d): d.ellipse((66,10,114,46),outline=K,width=3); crayon(d,[(90,46),(90,84)],K,3,R); [d.line([(82,24),(82,28)],fill=K,width=3),d.line([(98,24),(98,28)],fill=K,width=3)]; d.arc((78,24,102,40),20,160,fill=RD,width=3); crayon(d,[(60,96),(74,56),(106,56),(120,96)],BL,4,R)
def a7(d): [rect(d,12+c*32,12+r*30,22,20,BL) for c in range(5) for r in range(3)]; d.rectangle((76,42,98,62),fill=YE)
for i,(fn,bg,t) in enumerate([(a0,(246,243,232),'我的學校'),(a1,(240,240,236),'游泳課'),(a2,(248,246,238),'下課'),(a3,(244,244,240),'樓梯'),(a4,(238,244,246),'金魚'),(a5,(247,242,234),'上課'),(a6,(246,240,236),'老師'),(a7,(240,242,238),'晚上')]):
    im,d=sheet(180,105,bg); fn(d); d.text((178-d.textlength(t,font=hand(13)),1),t,font=hand(13),fill=(60,60,60)); put(aged(im,3),1680+(i%2)*182,1600+(i//2)*108)
label(6,1912,200,110,'一般垃圾',(214,214,206),(50,54,60),42,2); label(214,1912,200,110,'紙類',(206,218,232),(30,60,110),46,2); label(422,1912,200,110,'瓶罐',(236,228,190),(110,80,20),46,2)
A.save(out,quality=90)
