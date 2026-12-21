"""Small repeating façade atlas for distant simplified university district buildings."""
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
import numpy as np
from random import Random
from math import sin
r=Random(9872)
W=1024;H=512
im=Image.new('RGB',(W,H),'#ebdfcd')
d=ImageDraw.Draw(im)
def grad(r,g,b,a):
 return tuple(max(0,min(255,round(v*a)))for v in [r,g,b])
for j in range(4):
 z=j*128
 for x,base in [(0,(202,190,169))]:
  for i in range(17):d.line((x,z+i,x+W,z+i),fill=grad(*base,.87+.009*i))
 for i in range(8):
  x=i*128
  d.rectangle((x+16,z+27,x+113,z+106),fill='#867870')
  d.rectangle((x+19,z+30,x+110,z+102),fill='#c6c2b7')
  for k in range(3):
   X=x+22+k*29;f=r.uniform(.81,1.17)
   tone=r.choice([(94,119,135),(109,135,154),(80,102,118),(119,135,146),(79,97,119)])
   for t in range(70):d.line((X,z+31+t,X+25,z+31+t),fill=grad(*tone,f*(.9+sin(t/66*3.14159)*.24)))
   d.line((X,z+49,X+26,z+49),fill='#b2bbc0',width=3)
  d.rectangle((x+14,z+104,x+116,z+109),fill='#b2a498')
  d.rectangle((x+14,z+109,x+116,z+111),fill='#fdf0df')
  if i%3==1:d.rectangle((x,z,x+5,z+127),fill='#dad2c1')
 d.rectangle((0,z+120,W,z+122),fill='#af9986')
 d.line((0,z+124,W,z+124),fill='#fffcf1',width=2)
im.filter(ImageFilter.GaussianBlur(.44)).save('tex/farFace.webp',quality=88)
