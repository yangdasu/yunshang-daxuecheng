"""Create non-winter asphalt, granite stairs and warm/cold ground textures from periodic noise."""
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image,ImageDraw
from pathlib import Path
path=Path('tex')
n=1024
r=np.random.default_rng(511349);y,x=np.mgrid[:n,:n]
def noise(s):
 q=gaussian_filter(r.standard_normal((n,n)),s,mode='wrap')
 return q/np.std(q)
def rgb(v,base):
 return np.asarray(base)[None,None,:]+v[:,:,None]
def save(name,ar,quality=85):
 a=Image.fromarray(np.uint8(np.clip(ar,0,255)))
 a.save(path/(name+'.webp'),quality=quality,method=6)
grain=noise(.28)
m=noise(.93);dust=noise(2.45)
course=noise(18)
rock=noise(49)
t=noise(6)
paved=rgb(grain*10.4+m*5+dust*2.8+t*1.56+rock*1.95+course*1.12,(101,104,106))
paved+=(grain>1.61)[:,:,None]*13.1
paved-=(grain< -1.92)[:,:,None]*15
save('grains',paved,89)
slush=np.clip((noise(13)*.21+rock*.23+course*.11+grain*.09+.32),.04,.97)[:,:,None]
save('snowRoad',paved*(1-slush)+rgb(grain*5.6+m*2.4,(212,217,223))*slush)
def seam(grid,step):return np.minimum(grid%step,step-grid%step)
slabs=r.normal(0,3,(16,8))[y//64,x//128]
dist=np.minimum(seam(x,128),seam(y,64))
color=grain*12.5+m*5.2+rock*2.9+slabs-61*np.clip(1-dist*.58,0,1)-14*(dist<3)+9*(dist==2)
save('piazza',rgb(color,(198,199,195)),88)
save('rubble',rgb(grain*8.7+m*11+t*8+course*4,(124,136,98)))
save('pitch',rgb(grain*10.5+m*7+dust*4+course*3,(225,229,214)))
a=Image.new('RGBA',(256,256),(0,0,0,0));d=ImageDraw.Draw(a)
for x0 in range(-256,512,16):
 for s in [-1,1]:d.line((x0,0,x0+256*s,256),fill='#25473c',width=1)
a.save(path/'netting.png')
