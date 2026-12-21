import random,math,os
from PIL import Image,ImageDraw,ImageFilter
from math import sin,cos,pi
import numpy as np
random.seed(124);R=random.uniform
def color(base,v):return tuple(max(0,min(255,int(i*v))) for i in base)+(255,)
def shade(a,b,v):return tuple(max(0,min(255,int(i*(1-v)+j*v))) for i,j in zip(a,b))+(255,)
def bush(typ, palette, tag, bloom=False):
 w=1024
 a=Image.new('RGBA',(w,w))
 d=ImageDraw.Draw(a)
 def leaf(x,y,t,h,z,col):
  end=(x+cos(t)*h,y+sin(t)*h)
  b=(cos(t)*.43*h,sin(t)*.43*h)
  p=(cos(t+pi*.5)*z,sin(t+pi*.5)*z)
  d.polygon([(x,y),(x+b[0]+p[0],y+b[1]+p[1]),end,(x+b[0]-p[0],y+b[1]-p[1])],fill=col)
 centers=[]
 def branch(x,y,t,L,r,count,light=1):
  v=R(-.22,.22)
  z=x+cos(t)*L;u=y+sin(t)*L
  m=((x+z)*.5+L*v,(y+u)*.5+L*v)
  d.line([(x,y),m,(z,u)],fill=color([79,66,60],R(.79,1.4)),width=int(max(1,r)))
  if r>5:d.line([(x,y-2),m,(z,u)],fill=color([177,168,147],R(.7,1.2)),width=int(max(1,r*.23)))
  if count==0:
   centers.append([z,u,t,light]);return
  for j in range(random.randint(2,4)):
   ang=t+R(-.88,.88)
   if count>2:ang=.7*ang-.3*pi/2
   if z<157 or z>867:ang=-pi*.5+(512-z)/680
   if u<112:ang=R(-.15,.15)+(pi if z>512 else 0)
   branch(z,u,ang,L*R(.5,.86),r*.64,count-1,light*R(.9,1.08))
 if typ=='needles':
  for j in range(9):
   branch(512+R(-60,60),980+R(-100,20),R(-2.78,-.36),R(130,260),R(9,22),4)
 elif typ=='winter':
  for j in range(6):branch(489+R(-60,60),991,R(-2.4,-.74),R(211,263),R(8,19),5)
 else:
  for j in range(6):branch(512+R(-70,70),956,R(-2.5,-.64),R(184,260),R(11,23),4)
 # layer irregular flakes over grouped, shaded leaves
 for xx,yy,tt,light in sorted(centers,key=lambda r:-random.random()):
  t=R(.6,1.2)
  n=R(0,1)
  if typ=='winter' and n<.52:continue
  frost=bloom and R(0,1)<(1-yy/1090)*.98
  isPine=typ=='needles'
  for j in range(25 if typ!='winter' else 19):
   ang=R(-pi,0.26)
   len0=R(29,74) if isPine else R(18,55)
   x0=xx+R(-35,35);y0=yy+R(-34,34)
   if isPine:x0=xx+R(-22,22);y0=yy+R(-21,21)
   col=color(palette,t*R(.61,1.72)*light)
   leaf(x0,y0,ang,len0,R(2,5) if isPine else R(6,14),col)
  if frost:
   for i in range(22 if typ!='winter' else 17):
    ang=R(-pi,.22)
    col=shade((203,72,114),(255,227,219),R(.25,1)*(1-yy/1800)+.13)
    leaf(xx+R(-41,41),yy+R(-62,4),ang,R(14,49),R(4,12),col)
 # fade out cropped contours
 ar=np.array(a)
 u,v=np.meshgrid(np.arange(w),np.arange(w));k=np.minimum.reduce([u,v,1023-u,1023-v])
 ar[:,:,3]=np.uint8(ar[:,:,3]*np.clip(k/32,0,1))
 im=Image.fromarray(ar).resize((512,512),Image.Resampling.LANCZOS)
 im.save('tex/'+tag+'.webp',quality=88,method=6)
 s=Image.new('RGB',(360,360),'#adbace');b=im.resize((360,360));s.paste(b,(0,0),b);s.save('build/'+tag+'.jpg',quality=94)

bush('leaf',[65,105,59],'newleaf')
bush('needles',[42,83,57],'fir')
bush('winter',[72,112,52],'bud')
bush('winter',[174,88,31],'maple')
bush('leaf',[142,115,49],'ginkgo')
bush('winter',[160,80,80],'bloom',True)
