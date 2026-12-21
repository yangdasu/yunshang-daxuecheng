"""Prepare the editable, ancillary urban context once from the local district layers.
Only the simplified neighbourhood vectors and candidate planting locations are packaged.
It is deliberately kept out of the campus building schedule and route solver.
"""
from school import *
import shapely as sh
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
base=P/'survey/data';base.mkdir(exist_ok=True)
extent=sh.box(-1162,-1502,2302,1262)
def reduce_terrain():
 # Rebase a small selection of elevation posts, preserving native spacing.
 t=Image.open(R/'04_Terrain/Copernicus_DSM_30m.tif')
 tag=t.tag_v2;origin=tag[33922][3:5];pix=tag[33550][:2]
 x,y=geo(np.array([-1410,2550]),np.array([-1750,1590]))
 L=max(0,math.floor((x[0]-origin[0])/pix[0])-4)
 Rr=min(t.width,math.ceil((x[1]-origin[0])/pix[0])+4)
 U=max(0,math.floor((origin[1]-y[0])/pix[1])-4)
 B=min(t.height,math.ceil((origin[1]-y[1])/pix[1])+4)
 np.savez_compressed(base/'elevation.npz',posts=np.asarray(t)[U:B,L:Rr].copy(),origin=[origin[0]+L*pix[0],origin[1]-U*pix[1]],spacing=pix)
 config=dict(reference=ref,origin=o,proj=proj)
 save(base/'system.json',config)
def gather(q):
 linears=[LineString(d['p']).buffer(d['w']/2+d['s']+1.15,quad_segs=2)for d in q.lines]
 exclude=unary_union(list(q.groups.values())+linears+[v for k,v in q.paint if k in ['sport','court','water']])
 sh.prepare(exclude)
 blocks=[];resolved=[]
 for r in readgeo(D/'buildings.geojson'):
  g=r['g']
  if r['school_hint']=='03' or g.area<112 or not extent.contains(g):continue
  if sh.intersects(exclude,g):continue
  if r['usedata'] in ('demolished','removed'):continue
  for t in rows(g):
   if t.area<106 or not t.is_valid:continue
   if any(b.intersection(t).area>23 for b in resolved if b.intersects(t)):continue
   t=t.simplify(1.25)
   k=sh.orient_polygons(t)
   # No per-storey claim for distant masses.
   w,d=sorted([r['wid_m'],r['len_m']])
   n=2 if t.area<324 else 4 if t.area<870 else 5 if t.area<1390 else 6
   if t.area>3100 and d/w<1.74:n=4
   if r['usedata']=='sports':n=2
   blocks.append([r['id'],ring(k),n,r['school_hint']]);resolved.append(k)
 areas=[]
 for r in readgeo(D/'areas.geojson')+readgeo(D/'water.geojson'):
  g=r['g']
  if r['kind'] not in ['water','plaza','parking','court','pitch','stadium','sports']:continue
  if not extent.contains(g) or g.area<655 or sh.intersects(exclude,g)or r['id'].startswith('Dminzu-'):continue
  if any(t.intersection(g).area>40 for t in resolved if t.intersects(g)):continue
  for t in rows(g):
   if t.area<100:continue
   areas.append([r['kind'],ring(t.simplify(1.08))])
 district=sh.union_all([r['g']for r in readgeo(D/'campuses.geojson')if r['school_id']=='03'])
 avoid=unary_union([district.buffer(3),*resolved]).buffer(1.38,quad_segs=2)
 sh.prepare(avoid)
 routes=[]
 arterial=unary_union([LineString(d['p']).buffer(d['w']/2+4) for d in q.lines if d['k']in ('highway','boulevard')])
 for r in readgeo(R/'05_Roads/roads.geojson'):
  g=r['g'];key=r['kind']
  if key in ['primary','motorway','secondary','path','walk','footway']or not extent.intersects(g)or r['id'].startswith('Lminzu-'):continue
  if '1051811806' in r['id']:continue
  w={'road':7.36,'motorway_link':7.8,'residential':6.48,'service':5.26,'tertiary':8.8,'unclassified':5.11}.get(key,5.45)
  g=g.intersection(extent).difference(avoid)
  if key!='motorway_link':g=g.difference(arterial.buffer(-min(w*.38,2.9)))
  for u in sh.get_parts(g):
   if u.geom_type!='LineString' or u.length<21.5:continue
   routes.append([w,rr(*np.array(u.simplify(.78).coords))])
 target=base/'district.json'
 target.write_text(json.dumps(dict(buildings=blocks,areas=areas,roads=routes),ensure_ascii=False,separators=(',',':')))
 print('surroundings',len(blocks),len(areas),len(routes),target.stat().st_size)
def crown_candidates():
 # Only class membership sampled for trees is retained. No tile colours or source mosaics.
 img,left,step=sat()
 def score(pt):
  x,y=toMerc(*pt.T)
  u=np.rint((x-left[0])/step).astype(int);v=np.rint((left[1]-y)/step).astype(int)
  c=np.zeros((len(u),3))
  for i in [-4,0,4]:
   for j in [-4,0,4]:
    c+=img[np.clip(v+j,0,len(img)-1),np.clip(u+i,0,img.shape[1]-1)]
  r,g,b=(c/9).T
  return ((g-1.03*r>0)&(g-b>4)&(g<126))|((g-r>.3)&(g<64)&(g-b>5))
 rng=np.random.default_rng(6574)
 x,z=np.meshgrid(np.arange(-1152,2299,7.3),np.arange(-1493,1253,7.3))
 pts=np.c_[x.ravel(),z.ravel()]+rng.uniform(-3.62,3.62,(x.size,2))
 good=pts[score(pts)]
 # Store integer decimetres to reproduce the same spatial inventory on a second machine.
 np.savez_compressed(base/'canopy.npz',points=np.round(good*10).astype('int16'))
 print('tree candidates',len(good))
if __name__=='__main__':
 q=plan();reduce_terrain();gather(q);crown_candidates()
