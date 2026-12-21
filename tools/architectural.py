"""Draw curtain-wall modules and limestone courses for the two library entrances."""
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
import numpy as np
t=Path('tex')
t.mkdir(exist_ok=True)
rng=np.random.default_rng(73)
def pack(im,name,grain=1.8):
 a=np.array(im,dtype=float)
 a+=rng.normal(0,grain,a.shape[:2])[:,:,None]
 Image.fromarray(np.uint8(np.clip(a,0,255))).save(t/(name+'.jpg'),quality=93,subsampling=0)
def panels(name,main,tiles,block):
 w,h=1536,1024
 im=Image.new('RGB',(w,h),main)
 d=ImageDraw.Draw(im)
 dx,dy=w//tiles[0],h//tiles[1]
 for x in range(0,w,dx):
  for y in range(0,h,dy):
   col=np.array(main)+rng.integers(-6,6)
   d.rectangle((x,y,x+dx-1,y+dy-1),tuple(col))
   d.line((x,y+1,x+dx,y+1),tuple(col-65),width=3)
   d.line((x+1,y,x+1,y+dy),tuple(col-55),width=3)
   d.line((x+3,y+3,x+dx-1,y+3),tuple(np.minimum(col+15,255)),width=2)
   d.line((x+3,y+3,x+3,y+dy-1),tuple(np.minimum(col+12,255)),width=2)
 a=np.asarray(im).astype(float)
 noise=rng.uniform(0,1,(64,96))
 n=np.array(Image.fromarray(np.float32(noise)).resize((w,h),Image.Resampling.BILINEAR))
 a+=block*(n[:,:,None]-.5)
 pack(Image.fromarray(np.clip(a,0,255).astype('uint8')),name,1.8)
panels('limestone',(244,242,236),(8,8),7)
panels('sandstone',(240,221,212),(8,8),10)
def glazing():
 # Draw four adjoining bays on two storeys, with venetian blinds,
 # suspended ceilings, dark slotted vents and bounced sky.
 w,h=1280,1120
 im=Image.new('RGB',(w,h));d=ImageDraw.Draw(im)
 for f in range(2):
  y=f*560
  for i in range(4):
   x=i*320
   for j in [0,1]:
    u=x+j*160
    shade=rng.uniform(.84,1.15)
    for k in range(560):
     v=k/560
     pr=shade*(.69+.39*np.sin(np.pi*(.19+v*.8))+.26*np.cos(v*8.48))
     if k<78:pr*=.70
     if k>482:pr*=.725
     d.line((u,y+k,u+160,y+k),tuple(np.uint8([pr*64,pr*100,pr*135])))
    d.rectangle((u+6,y+162,u+154,y+260),rng.choice(['#23384d','#294465','#527c9d','#30536c','#497193']))
    if (f+i+j)%4==1:
     d.rectangle((u+8,y+168,u+152,y+254),'#11293e')
     d.line((u+8,y+170,u+152,y+170),'#7491a1',width=4)
    d.rectangle((u+4,y+76,u+10,y+481),'#2c4d6c')
    d.line((u+151,y+80,u+151,y+479),'#7696ac',width=5)
    for k in range(83,468,4):d.line((u+12,y+k,u+148,y+k),'#557995' if k<143 else '#42617f',width=1)
    if (i+f+j)%3==0:
     for k in range(45):d.line((u+15+3*k,y+281,u+15+3*k,y+473),(85+k//3,109+k//3,136+k//3),width=2)
    for k in [78,158,263,481]:
     d.rectangle((u,y+k,u+159,y+k+6),'#354d5c')
     d.line((u,y+k+1,u+159,y+k+1),'#88a7ba',width=2)
    d.line((u,y,u,y+559),'#30445a',width=10)
    d.line((u+3,y,u+3,y+559),'#b6c3cd',width=3)
   d.rectangle((x,y,x+319,y+11),'#9e9a98')
   d.rectangle((x,y+12,x+319,y+19),'#514f56')
 a=np.asarray(im).astype(float)
 xx=np.linspace(0,2*np.pi,w,endpoint=False)[None,:]
 yy=np.arange(h)[:,None]/560.
 glint=(np.sin(xx*2-yy*1.25)+1)*.047+np.maximum(np.sin(xx*5+yy*.89-1),0)*.047
 a+=glint[:,:,None]*np.array([152,180,213])
 pack(Image.fromarray(np.uint8(np.clip(a,0,255))),'atriumglass',1.8)
glazing()
def pavement():
 # One repeated 9.6 metre square with double edging and inset panels.
 rng=np.random.default_rng(404)
 n=1536;b=96
 base=np.zeros((n,n,3),float)
 for j in range(16):
  for i in range(16):
   k=0 if i==0 or j==0 else (1 if i%8==0 or j%8==0 else (3 if i in [1,15]or j in[1,15] else 2))
   x,y=i*b,j*b
   stone=np.array([[148,151,153],[182,183,182],[218,219,217],[234,233,226]][k])+rng.integers(-6,6)
   base[y:y+b,x:x+b]=stone
   base[y:y+2,x:x+b]-=56;base[y:y+b,x:x+2]-=57
   base[y+2:y+3,x:x+b]+=14;base[y:y+b,x+2:x+3]+=13
 for i in [0,1,15]:
  x=i*b+(84 if i<15 else 12)
  base[:,x:x+3]*=.8;base[x:x+3,:]*=.8
 sp=rng.normal(0,1,(n,n,1))
 shade=np.asarray(Image.fromarray(rng.standard_normal((136,136)).astype('float32')).resize((n,n),Image.Resampling.BICUBIC))
 a=np.clip(base+sp*6+shade[:,:,None]*2,0,255)
 pack(Image.fromarray(np.uint8(a)),'promenade',.45)
 noise=np.asarray(Image.fromarray(rng.normal(0,1,(19,19)).astype('float32')).resize((n,n),Image.Resampling.BICUBIC))
 weight=np.clip(.701+.22*noise+.039*shade+.045*sp[:,:,0],0,1)[:,:,None]
 a=weight*(np.array([240,244,249])+sp*2.)+(1-weight)*a
 pack(Image.fromarray(np.uint8(a.clip(0,255))),'frostpavement',.64)
pavement()
