import cv2
import numpy as np,random
from PIL import Image, ImageDraw
rng=np.random.default_rng(56)
random.seed(521)
N=1536
def cloud(n):
 q=rng.random((n,n)).astype('float32')
 t=np.arange(N,dtype='float32')*n/N
 u,v=np.meshgrid(t,t);return cv2.remap(q,u,v,cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
def mat(name,clr):
 c=cloud(12)+.48*cloud(30)+.32*cloud(200)
 t=cloud(57)
 d=cloud(94)
 sh=np.maximum(.25,.65+d*.27+np.roll(t,8,axis=0)*.35)
 mist=cloud(8)
 v=((np.roll(d,-4,axis=0)-np.roll(d,7,axis=1))*.55+d*.65+c*.4+mist*.33-1.21).clip(0,1)
 ar=(np.array(clr)*sh[:,:,None]*.91+v[:,:,None]*np.array([125,116,110]))+rng.normal(0,7,(N,N,1))
 Image.fromarray(np.uint8(ar.clip(0,255))).save('tex/'+name+'.jpg',quality=86)
mat('forest',[69,98,86])
c=cloud(3)*.12+cloud(6)*.332+cloud(11)*.22+cloud(30)*.165+cloud(68)*.149+cloud(172)*.137+cloud(320)*.075+cloud(670)*.085
# Pale winter lawns with a few patches of green
q=np.clip((c-.331)*3.34,.08,.98)
ar=np.array([96,112,82])*(1-q[:,:,None])+np.array([232,236,239])*q[:,:,None]+rng.normal(0,10,(N,N,1))
Image.fromarray(np.uint8(ar.clip(0,255))).save('tex/meadow.jpg',quality=85)
