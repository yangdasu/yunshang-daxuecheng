from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import sys,math,glob
out=Path(sys.argv[1])
W,H=2400,1880
bg='#f8f7f1';ink='#203a49';dim='#64777e';accent='#ac5540';line='#d9ded8';cream='#fffdf8'
im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im)
fdir=glob.glob('/System/Library/AssetsV2/com_apple_MobileAsset_Font*/*/AssetData/PingFang.ttc')[0]
sf='/System/Library/Fonts/Supplemental/Songti.ttc'
def ft(sz,bold=False):return ImageFont.truetype(fdir,sz,index=11 if bold else 3)
def song(sz):return ImageFont.truetype(sf,sz,index=0)
def mid(x,y,t,fo,c,anchor='mm'):d.text((x,y),t,font=fo,fill=c,anchor=anchor)
def left(x,y,t,fo,c):d.text((x,y),t,font=fo,fill=c,anchor='lm')
def snow_mark(cx,cy,r=16):
    # Draw the snowflake from vector strokes so the mark renders consistently
    # on machines without a particular snowflake glyph in their system font.
    for deg in (0,60,120):
        a=math.radians(deg)
        ux,uy=math.cos(a),math.sin(a)
        for sign in (-1,1):
            ex=cx+sign*r*ux;ey=cy+sign*r*uy
            d.line((cx,cy,ex,ey),fill=ink,width=3)
            bx=ex-sign*7*ux;by=ey-sign*7*uy
            for turn in (-1,1):
                aa=a+sign*math.pi+turn*math.radians(45)
                d.line((bx,by,bx+7*math.cos(aa),by+7*math.sin(aa)),fill=ink,width=3)
    d.ellipse((cx-3,cy-3,cx+3,cy+3),fill=accent)
d.ellipse((72,72,175,175),fill=ink)
for a in [0,math.pi/3,2*math.pi/3]:
 for side in [-1,1]:
  t=a+side*math.pi
  d.line([123,123,123+37*math.cos(t),123+37*math.sin(t)],fill='#f3cd8b',width=5)
left(207,115,'贵山初雪',song(85),ink)
left(207,211,'贵州民族大学  /  雪后校园漫游',ft(25),dim)
mid(2321,111,'SIX WALKING VIEWS',ft(17,True),accent,'rm')
mid(2321,151,'GUIZHOU MINZU UNIVERSITY',ft(18),dim,'rm')
d.line((80,273,2320,273),fill=line,width=2)
cards=['card0.jpg','card1.jpg','card2.jpg','card3.jpg','card4.jpg','card5.jpg']
titles=['风雨桥','思雅图书馆','贵山足球场','校史馆','百川校区湖畔','栋青图书馆']
subs=['重檐连廊 · 贵山校区','民族图案屏风 · 贵山校区','跑道、草坪与弧形看台','玻璃幕墙与红色入口','亲水栈桥 · 百川校区','“我 ♥ 民大”台阶']
X0=80;Y0=304;CW=720;CH=716;gx=40;gy=31
for i,(filename,title,sub) in enumerate(zip(cards,titles,subs)):
 row,col=divmod(i,3);x=X0+col*(CW+gx);y=Y0+row*(CH+gy)
 d.rounded_rectangle((x,y,x+CW,y+CH),radius=22,fill=cream,outline='#e4e5df',width=2)
 src=Image.open(out/'明信片'/filename).convert('RGB');iw,ih=src.size;tw,th=CW-28,438
 scale=max(tw/iw,th/ih);ww,hh=round(iw*scale),round(ih*scale)
 src=src.resize((ww,hh),Image.Resampling.LANCZOS)
 crop=src.crop(((ww-tw)//2,(hh-th)//2,(ww+tw)//2,(hh+th)//2))
 mask=Image.new('L',(tw,th));ImageDraw.Draw(mask).rounded_rectangle((0,0,tw-1,th-1),radius=15,fill=255)
 im.paste(crop,(x+14,y+14),mask);d=ImageDraw.Draw(im)
 left(x+29,y+488,f'{i+1:02d}',ft(22,True),accent)
 left(x+94,y+487,title,song(37),ink)
 left(x+94,y+549,sub,ft(20),dim)
 d.ellipse((x+24,y+593,x+76,y+645),fill='#e8eee7')
 snow_mark(x+50,y+619,14)
 left(x+95,y+620,'可步行探索  ·  可拍照留存',ft(18),dim)
d.line((80,1790,2320,1790),fill=line,width=2)
left(82,1825,'光线随时间切换  /  六段校园往事可收集',ft(20),ink)
mid(2318,1825,'离线可玩  ·  WASD / 拖动环视',ft(18),dim,'rm')
im.save(out/'贵州民族大学_贵山初雪_场景一览.jpg',quality=94,subsampling=0,optimize=True)
print(im.size)
