"""Procedural window bays and seamless paving. No photographic inputs."""
import numpy as np
from PIL import Image,ImageDraw
from pathlib import Path
from scipy.ndimage import gaussian_filter
out=Path('tex')
rng=np.random.default_rng(42745)
def image(a):
 return Image.fromarray(np.uint8(np.clip(a,0,255)))
def noise(n,s):
 a=gaussian_filter(rng.normal(size=(n,n)),s,mode='wrap')
 return a/a.std()

# 4x4 atlas. Rows separate residential sliding lights, lab casements,
# high clerestories and utilitarian units. Each pane has its own reflection.
def glazing():
 n=384
 sheet=Image.new('RGB',(n*4,n*4))
 y,x=np.mgrid[0:n,0:n]
 for kind in range(4):
  for variant in range(4):
   bars=[[0,192,384],[0,94,290,384],[0,96,192,288,384],[0,128,256,384]][kind]
   lintel=[94,84,107,112][kind]
   v=y/n
   a=np.empty((n,n,3))
   sky=(.8+.23*np.cos(v*3.3)+.09*np.cos(x/80+variant)+.08*noise(n,21))
   a[:]=sky[:,:,None]*[77,110,138]
   # Reflected tree line, deep interior, ceiling strips and window blinds.
   ridge=.67+np.sin(x/62+kind)*.055+.026*noise(n,12)+.013*noise(n,3)
   a[v>ridge]*=[.75,.83,.79]
   a[v>.89]*=1.13
   a[y<lintel]*=1.13
   for j,(lo,hi) in enumerate(zip(bars,bars[1:])):
    a[:,lo:hi]*=rng.uniform(.88,1.085)
    if kind==0:
     width=[.12,.34,.74,.06][(variant+j)%4]
     curtain=(x>lo)&(x<hi)&(y>lintel)&(y<n-16)&((x-lo<(hi-lo)*width*(1-.15*v)) if j==0 else (hi-x<(hi-lo)*width*(1-.15*v)))
     folds=16*np.sin(x*.45+v)+5*np.cos(x*.935+v)+4*np.sin(x*.153)
     a[curtain]=a[curtain]*.44+np.array([91,86,78])+folds[curtain,None]
    elif (j+variant)%4!=0:
     bottom=lintel+[116,36,170,11][(variant+kind)%4]
     inside=(x>lo+4)&(x<hi-4)&(y>lintel)&(y<bottom)
     a[inside]=a[inside]*.72+[39,43,44]+(y[inside,None]%7)*3.9
    if (variant+j)%3==1:
     a[lintel+42:lintel+46,lo+19:hi-21]+=[37,32,26]
   a*=np.minimum(1,.58+np.minimum(x,y)*.013)[:,:,None]
   a+=rng.normal(size=(n,n,1))*1.65
   tile=image(a)
   d=ImageDraw.Draw(tile)
   trim=['#a8afb0','#adb4af','#667782','#949e9e'][kind]
   def frame(x0,y0,x1,y1):
    d.rectangle((x0-2,y0-2,x1+3,y1+3),'#233443')
    d.rectangle((x0,y0,x1,y1),'#48545a')
    d.rectangle((x0+1,y0+1,x1-2,y1-2),trim)
    d.line((x0,y0,x1,y0),'#d8dfde',2)
   for k in [5,lintel,n-6]:frame(0,k-5,n,k+5)
   for k in bars:frame(k-5,0,k+5,n)
   if kind in [0,1,3]:
    for k in [bars[1]-13,bars[-2]+12]:
     d.rectangle((k-2,226,k+2,252),'#354249')
     d.rectangle((k-1,227,k+1,248),'#b6bab8')
   d.rectangle((0,0,n-1,n-1),outline='#314047',width=4)
   sheet.paste(tile,(variant*n,kind*n))
 sheet.save(out/'bayglass.webp',quality=92,method=6)

def paving():
 n=1024;y,x=np.mgrid[0:n,0:n]
 grit=noise(n,.35);silt=noise(n,2);patch=noise(n,14);broad=noise(n,58)
 def seam(v,m):return np.minimum(v%m,m-v%m)
 # Staggered sawn granite with a bevel, open joints and scattered inclusions.
 xx=(x+64*(y//64%2))%n
 d=np.minimum(seam(xx,128),seam(y,64))
 grain=grit*12+silt*3.3+patch*2.6+broad*3.4
 tone=rng.normal(0,5.4,(16,8))[y//64,xx//128]
 bevel=np.where((xx%128==2)|(y%64==2),14,0)-np.where((xx%128==126)|(y%64==62),12,0)
 a=grain+tone+bevel-81*(d==0)-23*(d==1)-29*(grit< -1.76)+16*(grit>1.37)
 image(a[:,:,None]+[196,196,190]).save(out/'flagstone.webp',quality=88,method=6)
 # Long kerb blocks, recessed longitudinal joint and two contrasting courses.
 a=grain+8*rng.normal(size=(8,1))[x//128,0]-65*(seam(x,128)<2)+18*(x%128==3)
 a-=62*(y<41)+38*(y>966)+50*(np.abs(y-279)<16)+14*(y>280)
 a+=21*((y>302)&(y<334))
 image(a[:,:,None]+[210,206,195]).resize((n,128),Image.Resampling.LANCZOS).save(out/'edging.webp',quality=94,method=6)
 # Mixed aggregate with dark pores and subtle changes in binder colour.
 mat=grit*11+noise(n,.82)*6+silt*3.4+patch*2.9+broad*3.1
 mat+=24*(grit>1.48)-20*(silt< -1.83)+9*(noise(n,6)>1.76)
 image(mat[:,:,None]+[97,101,104]).save(out/'aggregate.webp',quality=89,method=6)
if __name__=='__main__':
 glazing();paving()
