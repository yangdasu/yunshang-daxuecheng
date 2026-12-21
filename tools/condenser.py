"""Original tiled condenser grille for the Baichuan façades. No brand marks."""
from PIL import Image,ImageDraw
from math import sin,cos,pi
from pathlib import Path
im=Image.new('RGB',(768,512),'#d5d5c9')
d=ImageDraw.Draw(im)
def circle(r,fill=None,edge=None,w=1):
 d.ellipse((260-r,256-r,260+r,256+r),fill,edge,w)
circle(239,'#e5e4d8','#b0af9e',5)
circle(222,'#333936','#94998f',8)
for i in range(5):
 a=i*2*pi/5
 d.polygon([(260+r*cos(a+t),256+r*sin(a+t)) for t,r in [(0,30),(.03,120),(.18,200),(.51,206),(.81,192),(.92,156),(.52,92),(.46,26)]],'#696e69')
for i in range(16):
 t=i*pi/8
 d.line((260,256,260+222*cos(t),256+222*sin(t)),'#c5c7bb',5)
for r in range(48,222,13):circle(r,None,'#b9bcb2',4)
circle(55,'#cccfc4','#acb3a4',5)
d.line((519,0,519,512),'#9ea39e',4)
for i in range(6):
 y=286+19*i
 d.rounded_rectangle((565,y,709,y+10),4,'#838a83')
d.rounded_rectangle((554,57,723,129),9,'#eeede3','#bcbdb5',2)
d.rectangle((572,79,608,104),'#4a7b88')
for i in range(3): d.line((623,79+i*11,701-i*11,79+i*11),'#9da5a0',5)
for x in (14,499,748):
 for y in (14,497):d.ellipse((x-5,y-5,x+5,y+5),'#797d78')
im.resize((384,256),Image.Resampling.LANCZOS).save(Path('tex/condenser.jpg'),quality=92)
