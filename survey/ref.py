from pathlib import Path
from PIL import Image, ImageDraw,ImageFont
import numpy as np, json,math,sys,pyproj,shapely as sh
from shapely.geometry import shape,Polygon
from shapely.affinity import affine_transform
from scipy.ndimage import affine_transform as remap
from functools import lru_cache
P=Path(__file__).resolve().parents[1];R=P.parents[1];D=R/'03_GIS_Data';L=P/'tmp'; W=R/'work/stage1'
def load(p):return json.loads(p.read_text())
def save(p,data):p.write_text(json.dumps(data,ensure_ascii=False,indent=2))
base=P/'survey'/'data'
ref=load(base/'system.json')['reference']
def tr(o,t):return pyproj.Transformer.from_crs(o,t,always_xy=True).transform
def uv(u,v):return ref['x']+(u-800)*4.4032,ref['y']-(v-600)*4.4032
ll=tr(3857,4326)
def mxy(x,y):return uv(278+x/4,628+y/4)
o=ll(*mxy(700,610))
proj=f'+proj=aeqd +lat_0={o[1]:.11f} +lon_0={o[0]:.11f} +ellps=WGS84 +units=m +no_defs'
meter=tr(4326,proj);wgs=tr(proj,4326);merc=tr(proj,3857)
def ll2world(x,y):
 a,b=meter(x,y);return a,-b
def geo(x,z):return wgs(x,-z)
def toMerc(x,z):return merc(x,-z)
def rot(a):
 c=math.cos(math.radians(a));s=math.sin(math.radians(a));return np.array([[c,-s],[s,c]])
# Zones use true metre-grid offsets turned to campus baselines
def zone(x,y,trn,s,t):
 m=rot(trn)
 a=np.array(ll2world(*ll(*mxy(x,y))))-m@np.array([s,t])
 return a,m
zones={'G':zone(700,610,25.0,650,536),'B':zone(2077,710,-.4,1150,710),'W':zone(1290,460,23.5,386,460),'E':zone(700,610,0,700,610),'Z':(np.zeros(2),rot(0))}
def world(code,x,y):
 a,m=zones[code];return a+m@np.array([x,y])
def loc(code,x,z):
 a,m=zones[code];return m.T@(np.array([x,z])-a)
def gis(code,g,inv=False):
 a,m=zones[code]
 if inv:m=m.T;a=-m@a
 return affine_transform(g,[*m.flatten(),*a])
def readgeo(fn):
 return [dict(f['properties'],g=sh.transform(shape(f['geometry']),ll2world,interleaved=False)) for f in load(fn)['features']]
@lru_cache(3)
def sat(tag=''):
 if tag:
  dat=load(P/'inputs'/f'{tag}.json')
  return np.asarray(Image.open(P/'inputs'/f'{tag}.jpg')),np.array([dat['left'],dat['top']]),dat['step']
 d=load(D/'sources/campus00.json')
 return np.load(W/'reference.npy',mmap_mode='r')[:,:,::-1],np.array([d['x']-d['w']*.5*d['px'],d['y']+d['h']*.5*d['px']]),d['px']
def sample(code,x,y,w,h,k=1,grid=0,tag=''):
 img,left,step=sat(tag)
 def coord(u,v):return (np.array(toMerc(*world(code,x+u/k,y+v/k)))-left)/[step,-step]
 ww,hh=round(w*k),round(h*k)
 a=coord(0,0);m=np.array([(coord(ww,0)-a)/ww,(coord(0,hh)-a)/hh]).T
 off=a+m@np.array([.5,.5])-.5
 # Restrict working set
 mn=np.maximum(0,np.floor(np.array([coord(i,j)for i in [0,ww]for j in [0,hh]]).min(0)-4)).astype(int)
 mx=np.ceil(np.array([coord(i,j)for i in [0,ww]for j in [0,hh]]).max(0)+4).astype(int)
 part=img[mn[1]:mx[1],mn[0]:mx[0]]
 t=Image.fromarray(np.dstack([remap(part[:,:,i],m[::-1,::-1],(off-mn)[::-1],output_shape=(hh,ww),order=1)for i in range(3)]))
 if grid:
  d=ImageDraw.Draw(t,'RGBA')
  f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',13)
  for j in range(2):
   x0,size,oth=(x,w,hh) if not j else (y,h,ww)
   for i in range(math.ceil(x0/grid)*grid,x0+size,grid):
    r=(i-x0)*k
    d.line((r,0,r,oth) if not j else (0,r,oth,r),fill=(255,235,125,125 if i%(grid*2)==0 else 70))
    if grid*k>54 or i%(grid*2)==0:
     for v in range(0,oth,400):
      d.text((r+1,v+1) if not j else (v+1,r+1),str(i),font=f,fill='#ffffad',stroke_width=1,stroke_fill='black')
 return t
if __name__=='__main__':
 if sys.argv[1]=='init':
  print('origin',o);print('zones',zones)
  for r in readgeo(D/'campuses.geojson'):
   if r['id'].startswith('C03'):
    code=r['id'][-1];g=gis(code,r['g'],True);print(code,g.bounds,[(round(x),round(y))for x,y in g.simplify(10).exterior.coords])
    for d in readgeo(D/'imagery_dates.geojson'):
     if d['g'].intersects(r['g']): print(d['src_date'],d['src_res_m'],d['src_accuracy_m'],round(d['g'].intersection(r['g']).area))
  for t,c,b in [('G','G',(0,0,1400,1050)),('B','B',(0,0,1500,1170)),('W','W',(-80,0,960,880)),('E','E',(0,-195,2370,1330))]:
   sample(c,*b,1,50).save(L/f'{t}.jpg',quality=96)
 else:
  name,c,x,y,w,h,k,g,*extra=sys.argv[1:];sample(c,*map(int,(x,y,w,h)),float(k),int(g),*extra).save(L/(name+'.jpg'),quality=97)
