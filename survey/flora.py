"""Derive vegetation density and reserve paving for walking. No pixels distributed."""
from school import *
from shapely.ops import unary_union
from bake import pack,output
from scipy.spatial import cKDTree
def public_space(q,land):
 # Bounds follow the campi, with a separate connection on the sidewalk. No running down the motorway.
 g=gis('G',Polygon(local([145,185,376,202,548,189,635,172,703,176,945,169,1160,152,1420,150,1442,315,1363,413,1338,661,1214,702,1090,844,897,838,854,934,623,948,497,951,205,946,37,872,56,685,93,396])))
 w=gis('W',Polygon(local([-36,-151,260,-155,492,-155,626,-121,740,-78,802,113,723,345,550,377,252,378,-32,383])))
 b=gis('B',Polygon(local([596,-37,793,33,1270,24,1444,44,1443,631,1338,721,1267,772,1172,786,968,650,805,571,626,492,489,399,511,102])))
 g=unary_union([g,w,b])
 edge=[LineString(d['p']).buffer(5)for d in q.lines if '思雅路西侧步道'==d['n']or '北侧路口过街'==d['n']]
 edge.append(gis('W',LineString([[-76,-157],[57,-151]])).buffer(8))
 g=g.union(unary_union(edge))
 # Keep the arterial road out of walking area, allow the two real grade-separated crossings.
 chute=unary_union([LineString(d['p']).buffer(15.35)for d in q.lines if '思雅路' in d['n'] and d['k']=='boulevard' and d['t']==0])
 chute=chute.union(gis('G',Polygon(local([624,224,689,225,688,317,684,366,662,509,616,509,631,343]))))
 for x,z,d in [(640,509,1),(613,747,-1)]:
  low=gis('G',rotate(sh.box(x-17,min(z-3*d,z+2.37*d),x+17,max(z-3*d,z+2.37*d)),6.2,origin=(x,z)))
  chute=chute.union(low)
 chute=chute.union(next(LineString(i['p'])for i in q.lines if i['n']=='思雅路南段').buffer(18.3,cap_style=2))
 g=g.difference(chute)
 # Narrow grade crossing at the north junction, anchored to the end of the western sidewalk.
 for d in q.lines:
  if d['n']=='北侧路口过街':g=g.union(LineString(d['p']).buffer(2.48))
 bridge=[LineString(d['p']).buffer(d['w']*.49,cap_style=1)for d in q.lines if d['k']=='bridge']
 g=g.difference(land['water'].buffer(.22)).union(unary_union(bridge))
 for name,rings in q.extras['structures']:
  if name in ['近悦廊','近悦湖木平台','临水台阶']:g=g.union(geom(rings).buffer(.05))
 g=g.difference(land['base'].buffer(-.24))
 return g
def gridmask(q,land):
 # Costs are relative. Grass is walkable but a path is preferred.
 st=1.35;X=np.arange(-925,1770,st);Z=np.arange(-1130,780,st)
 x,z=np.meshgrid(X,Z);g=public_space(q,land)
 cost=np.zeros(x.shape,dtype='uint8')
 def put(p,v):
  sh.prepare(p)
  cost[sh.intersects_xy(p,x,z)]=v
 put(g,6)
 free=cost>0
 for k in ['sport','court','hard','clay','parking','gravel','plaza','slab','walk','asphalt','promenade']:
  put(land[k],1 if k in ['plaza','walk','slab','promenade'] else 2)
 for d in q.lines:
  if d['k']=='bridge':put(LineString(d['p']).buffer(d['w']*.44),1)
 for name,rings in q.extras['structures']:
  if name in ['近悦廊','近悦湖木平台','临水台阶']:put(geom(rings),1)
 cost[~free]=0
 output('access.json',dict(x=X[0],z=Z[0],step=st,width=len(X),height=len(Z),bin=pack(cost.tobytes())))
 return g
def plant(q,land,h):
 from collections import defaultdict
 from scipy.ndimage import gaussian_filter
 rng=np.random.default_rng(132)
 valid=gridmask(q,land)
 aprons=[gis('B',sh.box(*rect))for rect in [(1273,31,1301,81),(1418,404,1458,451)]]
 banned=[*aprons,*[geom(t).buffer(1.75)for _,t in q.extras['structures']],land['water'].buffer(1.1),land['asphalt'].buffer(1.1),land['walk'].buffer(.12),land['base'].buffer(4.35),land['sport'].buffer(2.8),land['court'].buffer(2),land['parking'],land['edge']]
 for k in ['distant','yard','arena','pitchExt','pondExt']:
  if k in land:banned.append(land[k].buffer(1.23,quad_segs=2))
 for d in q.lines:
  if d['k'] in ['highway','bridge']:banned.append(LineString(d['p']).buffer(d['w']*.5+4))
 for tr in q.tracks:
  x,z,t=tr['f'];banned.append(rotate(sh.box(x-100,z-76,x+38,z+76),t,origin=(x,z)))
 for c,rect in [('G',(852,544,945,605)),('G',(601,287,720,321)),('G',(714,528,880,591)),('B',(1110,311,1188,427)),('B',(1270,308,1341,409)),('B',(1086,471,1122,532)),('B',(1087,372,1222,466)),('G',(1140,570,1204,588)),('G',(563,734,662,809))]:
  banned.append(gis(c,box(rect)))
 avoid=unary_union(banned)
 sh.prepare(avoid)
 types={'avenue':['leaf','winter','leaf','needles','bud'],'bud':['blossom','blossom','winter']}
 trees=[]
 accepted=defaultdict(list)
 def place(x,z,y,k,detail,rad):
  i,j=round(x/9),round(z/9)
  for n in range(i-1,i+2):
   for m in range(j-1,j+2):
    if any((xx-x)**2+(zz-z)**2<(.53*(rad+r))**2 for xx,zz,r in accepted[(n,m)]):return
  trees.append([round(float(x),1),round(float(z),1),round(float(y),2),str(k),detail])
  accepted[i,j].append((x,z,rad))
 for x,z,ht,k in q.trees:
  if sh.intersects_xy(avoid,x,z):continue
  k=str(rng.choice(types[k]));k='blossom' if k=='bud' else k
  place(x,z,ht*rng.uniform(.83,1.14),k,1,4.9)
 # Crown texture and tree height are artistic. Aggregate distribution tied to observed vegetated area.
 reg=sh.union_all([gis('G',sh.box(-12,80,1500,987)),gis('W',sh.box(-68,-185,687,393)),gis('B',sh.box(632,-47,1483,812))])
 for k,area in land.items():
  if k in ['plaza','hard','slab','clay','court','gravel','promenade']:banned.append(area.buffer(1))
 avoid=unary_union(banned);sh.prepare(avoid)
 canopy=reg.buffer(125)
 sh.prepare(reg);sh.prepare(canopy)
 pts=np.load(P/'survey/data/canopy.npz')['points'].astype(float)*.1
 pts=pts[~sh.intersects_xy(avoid,*pts.T)]
 isInside=sh.intersects_xy(reg,*pts.T)
 near=sh.intersects_xy(canopy,*pts.T)
 # Trees outside the play area are recorded as lower-detail forest clusters.
 for (x,z),ok,nr in zip(pts,isInside,near):
  if not ok and rng.random()>(.77 if nr else .32):continue
  kind=rng.choice(['leaf','blossom','needles','winter'],p=[.446,.048,.337,.169])
  place(x,z,rng.uniform(6.2,13.2) if ok else rng.uniform(9.25,19.65),kind,0 if nr else -1,5.6 if ok else 9.9)
 print('tree count',len(trees),'avenue',sum(r[-1]==1 for r in trees),'forest',sum(r[-1]<0 for r in trees),flush=True)
 q.trees=trees
 # Principally paired path lighting. Keep lamps away from carriageways, field markings and bridge.
 avoid=unary_union([*aprons,land['base'].buffer(.75),land['water'],land['sport'].buffer(.6),land['asphalt'].buffer(.4),land['court']])
 sh.prepare(avoid)
 placed=defaultdict(list)
 for d in q.lines:
  if d['k'] not in ['road','street','boulevard','service']or d['t'] or '风雨桥' in d['n']:continue
  hgt=9.1 if d['k']=='boulevard' else 5.4
  line=LineString(d['p'])
  for j,a in enumerate(np.arange(13,line.length-2,37 if hgt>8 else 28)):
   p=np.array(line.interpolate(a).coords[0]);v=np.array(line.interpolate(a+1).coords[0])-p;v/=max(.01,np.linalg.norm(v))
   f=(-1 if j%2 else 1)
   x,z=p+f*np.array([-v[1],v[0]])*(d['w']/2+max(.78,d['s']-.37))
   if sh.intersects_xy(avoid,x,z):continue
   t=round(x/12),round(z/12)
   if placed[t]:continue
   placed[t].append((x,z));q.objects.append(['lamp',round(float(x),1),round(float(z),1),round(float(np.degrees(np.arctan2(v[1],v[0])))+(180 if f==1 else 0),1),hgt])
if __name__=='__main__':
 from bake import run
 run()
