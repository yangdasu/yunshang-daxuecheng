"""Tileable stone, fired brick, roof and asphalt surfaces. No image inputs."""
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image

out=Path('tex')
rng=np.random.default_rng(11574)
n=1024
y,x=np.mgrid[:n,:n]
def noise(s):
 a=gaussian_filter(rng.normal(size=x.shape),s,mode='wrap')
 return a/a.std()
def save(name,color,light,quality=90):
 rgb=np.clip(np.array(color)+light[:,:,None],0,255)
 im=Image.fromarray(rgb.astype(np.uint8))
 im.save(out/name,quality=quality,optimize=True,method=6)

grain=noise(.43)
silt=noise(1.23)
cloud=noise(18)
veins=noise(6)
def modules(w,h,stagger):
 u=x+w//2*(y//h%2) if stagger else x
 a=u%w;b=y%h
 d=np.minimum(np.minimum(a,w-a),np.minimum(b,h-b))
 variation=rng.normal(0,1,(n//h,n//w))[y//h,u//w%(n//w)]
 return a,b,d,variation

# Long buff blocks, bevel and speckled natural inclusions.
for name,w,h,stagger,col,amount in [
 ('stone.jpg',256,128,False,[234,231,222],.68),
 ('flagstone.webp',128,64,True,[199,197,190],1),
 ('brickpath.webp',64,32,True,[173,149,133],.82)]:
 a,b,d,variation=modules(w,h,stagger)
 light=grain*8+silt*4+veins*2.6+cloud*3.1+variation*6-29*(silt<-2.03)
 light+=amount*(-81*(d==0)-23*(d==1)+19*((a==2)|(b==2))-14*((a==w-2)|(b==h-2)))
 save(name,col,light)
a,b,d,tone=modules(64,32,True)
light=grain*6.8+silt*3.4+veins*2.8+cloud*3+tone*9
light+=39*(d==0)+13*(d==1)-22*((a==2)|(b==2))+7*((a==62)|(b==30))
save('bricks.jpg',[167,88,67],light,92)
# Subtle aggregate variations, pale stones, embedded dark inclusions.
chips=noise(.91)
light=grain*10+chips*5+silt*3.8+veins*2.5+cloud*3+noise(52)*2.66
light+=38*(chips>1.63)+20*(grain>1.82)-31*(silt< -1.85)-14*(grain< -1.59)
save('aggregate.webp',[104,105,105],light,90)
# Interlocking curved pans. Across the grain each course overlaps the last.
for name,color in [('tiled.jpg',[89,96,102]),('terraTile.jpg',[180,85,61])]:
 a,b,d,tone=modules(32,64,False)
 phase=a*(2*np.pi/32)
 pan=11*np.cos(phase)+6*np.cos(2*phase-1.1)+4*np.sin(phase)
 overlap=12*(b/64-.5)-27*np.exp(-b/4)+15*(b==62)-12*(b==63)
 light=grain*4.1+silt*3.2+cloud*4+veins*2.1+tone*6.2+pan+overlap
 save(name,color,light,92)
