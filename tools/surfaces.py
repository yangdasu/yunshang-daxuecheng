import numpy as np, cv2, math,random
from PIL import Image, ImageDraw, ImageFont,ImageFilter
from pathlib import Path
from glob import glob
random.seed(540)
rng=np.random.default_rng(151)
T=Path('tex')
def save(name,ar,q=90):
 if not isinstance(ar,Image.Image): ar=Image.fromarray(np.clip(ar,0,255).astype('uint8'))
 if ar.mode=='RGBA':ar.save(T/(name+'.png'),compress_level=8)
 else: ar.convert('RGB').save(T/(name+'.jpg'),quality=q,subsampling=0)
def noise(nx,ny=None,w=1024,h=1024):
 if ny==None:ny=nx
 grid=rng.standard_normal((ny,nx)).astype('float32')
 x,y=np.meshgrid((np.arange(w,dtype='float32')+.5)*nx/w,(np.arange(h,dtype='float32')+.5)*ny/h)
 return cv2.remap(grid,x,y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
def fb(n=4,g=.62,lev=6,w=1024,h=1024):
 return sum(noise(n*(2**i),w=w,h=h)*g**i for i in range(lev))
def rgb(v,base=None):
 if base==None: base=(0,0,0)
 return np.array(base).reshape(1,1,3)+v[:,:,None]
def mix(a,b,p):return a+(b-a)*np.clip(p,0,1)[:,:,None]
def dist(x,s):return abs((x+.5*s)%s-.5*s)
N=1024
y,x=np.mgrid[:N,:N]
fine=noise(1024); m=noise(210)
rough=fb(5,.69)
gr=rng.normal(0,1,(N,N))
snow=rgb(2.3*rough+2.0*m+4.3*gr,[242,245,248])
save('snow',snow,91)
lay=fb(5,.57,7)+.18*m+.08*gr
def paving(n,p,off=0):
 dx=dist(x+np.floor(y/p)*off,n);dy=dist(y,p)
 seam=np.minimum(dx,dy)
 var=rng.normal(0,4.2,(1024//p,1024//n))
 tiles=var[(y//p)%len(var),((x+np.floor(y/p)*off)//n).astype(int)%var.shape[1]]
 return tiles-64*np.clip(1.35-seam*.86,0,1)-10*np.exp(-seam*.7)+7*(seam==2)
slab=paving(128,128)
base=rgb(rough*6+gr*13+m*8+slab,(191,191,184))
sav=mix(base,snow+rgb(slab*.48),.88+.275*lay)
save('snowplaza',sav,92)
save('walk',mix(base,snow+rgb(slab*.42),.73+.37*lay),92)
base2=rgb(rough*3+fine*12+m*6+paving(128,64,64),(162,151,137))
save('brickwalk',mix(base2,snow+rgb(paving(128,64,64)*.30),.65+.44*lay))
save('stone',rgb(rough*4+fine*13+m*8+paving(256,128)*.7,[236,232,224]),89)
save('concrete',rgb(rough*4+fine*14+m*6,[234,231,222]),90)
save('paving',rgb(rough*5+fine*14+m*7+slab,[221,218,209]),89)
grass=rgb(noise(60)*8+noise(430,256)*17+gr*20+rough*13,(87,99,64))
save('meadow',mix(grass,snow,.73+.35*lay+.11*m+.1*gr),89)
save('turf',mix(rgb(rough*3.7+gr*8,(172,200,159)),snow,.12+.19*lay+.14*gr),87)
save('asphalt',mix(rgb(gr*17+noise(220)*9+fb()*3,(85,86,87)),snow,.03+.17*lay+.10*gr),86)
save('redtrack',mix(rgb(gr*12+rough*3,(206,117,101)),snow,.13+.17*lay+.14*gr),89)
wood=2*noise(100,10)+noise(160,6)*4+noise(255,9)*4+np.sin((x+fb()*1.8)*math.pi/4)*3+noise(38,5)*5+fine*4+rough*1.5
save('wood',rgb(wood,(238,223,211)),89)
save('cedar',rgb(wood.T+paving(1024,64)*.8,(200,161,127)),90)
save('lake',rgb(noise(32,160)*4+noise(68,380)*7+noise(200,610)*5+noise(26,62)*6+rough*3,(199,224,224)),90)
# tiled roofs, glazed windows and wall surfaces
r=x%32;wh=dist(x,32)
wave=(np.cos(r/32*2*np.pi)*.32+.66)*23-20*(r<1)-5*(y%35<3)
save('tiled',rgb(wave+fine*4+rough*4,(67,75,84)))
save('roof',rgb(wave+fine*4+rough*4-15*np.clip((rough-1)*.78,0,2),(219,224,228)))
save('bricks',rgb(rough*3+fine*10+noise(180)*4-paving(64,32,32)*.36,[161,87,66]))
save('cotton',rgb(fine*8+rough*2+6*np.sin(x*np.pi/8)*np.sin(y*np.pi/6),(239,232,229)).astype('float32'))
save('stucco',rgb(rough*3+gr*13+(noise(40,5)*3)+paving(512,256)*.25,(246,241,233)))
# Trimming and thin window mullions visible in the middle distance
def pane(name,tint):
 w=512;h=512; y,x=np.mgrid[:h,:w]
 c=np.sin(x/w*math.pi)*.2+np.cos(y/h*math.pi)*.19+fb(3,w=w,h=h)*.035
 a=rgb(65*c+noise(18,5,w,h)*2,(0,0,0))+np.array(tint).reshape(1,1,3)
 edge=np.minimum(dist(x,128),dist(y,256))
 a*=1-.4*np.exp(-edge*.11)[:,:,None]
 a[edge<3]=[65,76,81]
 a[(x%128==3)|(y%256==3)]=[178,182,180]
 a[(x%128>76)&(x%128<94)]+=7
 a[(x%128>98)&(x%128<106)]+=6
 a[(y%256>180)&(y%256<219)]*=.88
 a[abs(y%256-65)<2]=[64,71,75]
 save(name,a,95)
pane('glass',(75,107,132));pane('skyglass',(76,127,156));pane('warmglass',(236,199,143))
# Wood lattice pattern with an octagonal motif 
def pattern(name,bg,fg):
 ss=512
 a=Image.new('RGB',(ss,ss),bg);d=ImageDraw.Draw(a)
 for i in range(-1,4):
  for j in range(-1,4):
   cx=i*256;cy=j*256
   for rad in [127,106,76,44,24]:
    d.polygon([(cx,cy-rad),(cx+rad,cy),(cx,cy+rad),(cx-rad,cy)],outline=fg,width=8 if rad!=44 else 14)
   for h1 in [-1,1]:
    for k in [-1,1]:
     d.line([(cx+h1*68,cy+k*68),(cx+h1*105,cy+k*68),(cx+h1*105,cy+k*111),(cx+h1*89,cy+k*111),(cx+h1*89,cy+k*90)],width=7,fill=fg)
 save(name,a,95)
pattern('screen','#70252e','#c45b4c');pattern('weave','#8d2323','#f0bb6d')
ping=glob('/System/Library/AssetsV2/com_apple_MobileAsset_Font*/*/AssetData/PingFang.ttc')[0]
song='/System/Library/Fonts/Supplemental/Songti.ttc'
def txt(a,text,region,font,ix,ink,track=0):
 x,y,w,h=region
 f=ImageFont.truetype(font,int(h*1.14),index=ix)
 tmp=Image.new('RGBA',(int((h*1.6+track)*len(text)+2*h),int(h*2.6)))
 d=ImageDraw.Draw(tmp)
 cu=h
 for ch in text:
  d.text((cu,h*1.2),ch,font=f,fill=ink,anchor='lm')
  cu+=f.getlength(ch)+track
 tmp=tmp.crop(tmp.getbbox());tmp=tmp.resize((int(w),int(h)),Image.Resampling.LANCZOS)
 a.paste(tmp,(x,y),tmp)
def sign(name,string,caption,bg,ink,w=1536,h=320,stroke=True):
 a=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(a)
 if stroke:
  d.rectangle((9,9,w-10,h-10),outline=ink,width=4)
  d.rectangle((18,18,w-19,h-19),outline=ink,width=1)
 txt(a,string,(int(.085*w),int(.144*h),int(.83*w),int(.51*h) if caption else int(.712*h)),song,0,ink,22)
 if caption:txt(a,caption,(int(.205*w),int(.747*h),int(.59*w),int(.12*h)),ping,7,ink,7)
 save(name,a,97)
sign('name','贵州民族大学','GUIZHOU MINZU UNIVERSITY','#69312a','#ffde9e',1536,388)
sign('siya','思雅图书馆','SIYA LIBRARY','#762836','#f8e5b7',1024,265,False)
sign('dong','栋青图书馆','DONGQING LIBRARY','#674740','#ffdb98',1024,265,False)
sign('history','校史馆','UNIVERSITY HISTORY MUSEUM','#ac3029','#fff6da',1024,345,False)
sign('field','贵州民族大学','GUIZHOU MINZU UNIVERSITY','#264d59','#f1f5e8',1536,305,False)
sign('bridge','风雨桥','','#562b22','#fae3ab',750,300)
sign('stoneSign','贵州民族大学','GUIZHOU MINZU UNIVERSITY','#d4cdbe','#8d2a24',1536,390,False)
sign('campusB','百川校区','BAICHUAN CAMPUS','#1e404a','#fff1cf',1024,306)
sign('campusG','贵山校区','GUISHAN CAMPUS','#1e404a','#fff1cf',1024,306)
a=Image.new('RGB',(2048,384),'#cf352c');d=ImageDraw.Draw(a)
for i,c in enumerate('我 民大'):
 if c!=' ':txt(a,c,(55+i*500,38,433,307),ping,11,'#fff5e9')
d.polygon([(768+215*math.sin(t)**3,179-11.3*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))) for t in np.arange(0,2*math.pi,.01)],fill='#fff5e9')
save('love',a,97)
# soft contact and animated footprints
for name in ['ao','glow','print']:
 s=256; yy,xx=np.mgrid[-1:1:complex(s),-1:1:complex(s)]
 alpha=np.maximum(0,1-xx*xx-yy*yy)
 if name=='ao':al=alpha**2*.94;col=(34,44,57)
 if name=='glow':al=alpha**3*.65;col=(255,202,116)
 if name=='print':
  al=(np.clip((1-(xx/.63)**2-((yy+.285)/.526)**2)*10,0,1)+np.clip((1-(xx/.61)**4-((yy-.56)/.277)**4)*8,0,1))*(.3+.65*(np.sin(yy*44+abs(xx)*3)>.34))
  col=(81,96,110)
 ar=np.zeros((s,s,4),np.uint8);ar[:,:,:3]=col;ar[:,:,3]=np.uint8(al*248);save(name,ar)
