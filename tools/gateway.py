"""Original gate typography and carved timber screens drawn from geometric motifs."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import numpy as np
import glob,os,math
tex=Path('tex')
f=os.environ.get('HAN_FONT') or next(iter(glob.glob('/System/Library/AssetsV2/*Font*/*/AssetData/Kaiti.ttc')),'/System/Library/Fonts/Supplemental/Songti.ttc')
font=ImageFont.truetype(f,238)
rng=np.random.default_rng(104)
x,y=np.meshgrid(np.arange(2048),np.arange(360))
grain=rng.normal(0,2,(360,2048))+np.sin(y/65)*3.3
im=Image.fromarray(np.clip(np.array([240,231,209])[None,None,:]+grain[:,:,None],0,255).astype('uint8'))
p=ImageDraw.Draw(im)
red='#a03631'
for i in range(2):
 p.rectangle((8+i*11,8+i*11,2039-i*11,351-i*11),outline='#aa7251',width=4)
for i,c in enumerate('贵州民族大学'):
 for j,col in [(6,'#d5baa4'),(0,'#2e2420')]:
  p.text((492+275*i,169+j),c,col,font,anchor='mm',stroke_width=3)
# Same bridge emblem as the in-game wordmark. It is a stylized badge.
for r in [142,133,104]:
 p.ellipse((194-r,180-r,194+r,180+r),outline=red,width=5)
for i in range(42):
 a=i*math.tau/42;x=194+119*math.cos(a);y=180+119*math.sin(a)
 p.ellipse((x-4,y-4,x+4,y+4),fill=red)
for i in range(3):
 a=50+18*i;h=127+i*35
 p.polygon([(194-a,h-15),(194-a*.45,h-8),(194,h-22),(194+a*.45,h-8),(194+a,h-15),(194+a-16,h+4),(194-a+16,h+4)],fill=red)
 p.rectangle((194-a*.48,h-11,194+a*.48,h+17),outline=red,width=9)
p.line((133,231,254,231),fill=red,width=9)
p.arc((135,211,252,267),0,180,fill=red,width=7)
im.save(tex/'gatePlaque.webp',quality=97,method=5)
im=Image.new('RGB',(512,512),'#512823')
p=ImageDraw.Draw(im)
for i in range(0,513,16):
 p.line((i,0,i,512),fill='#863f31',width=4)
for i in range(0,513,256):
 for j in range(0,513,256):
  for x,y in [(i,j),(i-128,j-128)]:
   for w in [109,88,35]:
    path=[(x,y-w),(x+w,y),(x,y+w),(x-w,y),(x,y-w)]
    p.line([(a+5,b+4)for a,b in path],fill='#361e20',width=13)
    p.line(path,fill='#b0614b',width=9,joint='curve')
   p.rectangle((x-13,y-13,x+13,y+13),fill='#c07456')
im.resize((384,384),Image.Resampling.LANCZOS).save(tex/'gateLattice.webp',quality=95)
