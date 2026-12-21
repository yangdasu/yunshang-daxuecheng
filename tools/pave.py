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
def paving(n,p,off=0):
 dx=dist(x+np.floor(y/p)*off,n);dy=dist(y,p)
 seam=np.minimum(dx,dy)
 var=rng.normal(0,4.2,(1024//p,1024//n))
 tiles=var[(y//p)%len(var),((x+np.floor(y/p)*off)//n).astype(int)%var.shape[1]]
 return tiles-64*np.clip(1.35-seam*.86,0,1)-10*np.exp(-seam*.7)+7*(seam==2)
slab=paving(128,128)
base=rgb(rough*6+gr*13+m*8+slab,(191,191,184))

def road(id,v):
 im=Image.fromarray(np.clip(v,0,255).astype('uint8'))
 im.save('tex/'+id+'.webp',quality=78,method=6)
road('plaza',base)
road('brickpath',rgb(rough*3+fine*12+m*6+paving(128,64,64),(169,150,134)))
road('lawn',rgb(noise(60)*8+noise(430,256)*17+gr*14+rough*9,(116,143,75)))
road('track',rgb(gr*12+rough*3,(181,82,69)))
