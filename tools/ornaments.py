"""Custom enamel screens, frame patterns, pavilion edge ornaments and signs. All graphics authored here."""
import math
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
from glob import glob
import numpy as np
t=Path('tex');rng=np.random.default_rng(267)
def texture(name,im):
 a=np.array(im).astype(float);n=rng.normal(0,2.1,a.shape[:2])
 a+=n[:,:,None];Image.fromarray(a.clip(0,255).astype('uint8')).save(t/(name+'.jpg'),quality=94,subsampling=0)
w,h=768,1024
def block(bg,name,inner):
 im=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(im)
 for i in range(6):
  for j in range(10):
   x,y=i*128,j*h//10
   d.rectangle((x,y,x+128,y+h//10),fill=('#733440','#8f4554','#805060','#8f5359')[(i+j)%4])
 for x in range(0,w+1,24):
  d.line((x,0,x,h),fill='#451e2b',width=5)
  d.line((x+3,0,x+3,h),fill='#ca746f',width=2)
 for y in range(0,h+1,16):
  d.line((0,y,w,y),fill='#4f2534',width=3)
  d.line((0,y+2,w,y+2),fill='#bf6861',width=2)
 if inner:
  for i in range(0,w,256):
   for j in range(0,h,128):
    for xx,yy,q in [(1,3,'#2a1b29'),(-1,0,'#9e3949'),(-4,-3,'#cd675e')]:
     off=(i+xx,j+yy);line=18 if q!='#cd675e' else 4
     u,v=off
     for pts in [[(6,20),(6,108),(25,108),(25,27),(230,27),(230,107),(241,107),(241,21)],[(6,4),(247,4)],[(39,44),(214,44),(214,105),(39,105),(39,44)],[(61,69),(188,69)],[(0,122),(255,122)]]:
      d.line([(u+x,v+y)for x,y in pts],fill=q,width=line)
 else:
  for x in range(0,w,96):
   for y in range(0,h,64):
    d.rectangle((x+6,y+4,x+89,y+60),outline='#7c2132',width=4)
    d.line((x+14,y+5,x+14,y+44,x+79,y+44,x+79,y+5),fill='#b95c62',width=4)
 texture(name,im)
block('#481e2c','screen',True);block('#54232f','weave',False)
im=Image.new('RGB',(768,1024),'#260f19');d=ImageDraw.Draw(im)
for i in range(0,768,192):
 for j in range(0,1024,256):
  for a,c in [(0,'#642524'),(3,'#913c33'),(6,'#622321')]:
   d.rectangle((i+a,j+a,i+191-a,j+255-a),outline=c,width=3)
  for x in range(9,190,28):
   d.line((i+x,j+5,i+x,j+251),fill='#9b493b',width=8)
   d.line((i+x+4,j+5,i+x+4,j+251),fill='#c78552',width=3)
  for y in range(21,256,214):d.line((i,y+j,i+190,j+y),fill='#b45b41',width=9)
texture('mortise',im)
im=Image.new('RGB',(512,1024),'#ae302a')
d=ImageDraw.Draw(im)
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Songti.ttc',105)
for k,(s,x) in enumerate([('贵州民族大学',367),('校史馆',132)]):
 for j,ch in enumerate(s):d.text((x,195+119*j),ch,'#fae3b8',font,anchor='mm',stroke_width=1)
texture('gateGold',im)
im=Image.new('RGB',(1024,1024),'#e0dcd3');d=ImageDraw.Draw(im)
for j in range(8):
 for i in range(4):
  x=i*256;y=j*128;col=rng.choice(['#ced0cd','#deddd3','#d6d2c8','#cec9c2','#d6d4cd'])
  d.rectangle((x,y,x+255,y+127),fill=col)
  d.line((x,y,x+255,y),fill='#9d9893',width=2);d.line((x,y,x,y+127),fill='#999995',width=3)
  d.line((x+3,y+2,x+250,y+2),fill='#e3e4db',width=2)
texture('tilewall',im)
