"""Planar road surfaces, constrained terrain triangulation, cover and street furniture.
Outputs contain only geometry, no third-party imagery or maps."""
from school import *
import triangle as tri,struct,zlib,base64
from scipy.interpolate import RegularGridInterpolator
from PIL import ImageFilter
from scipy.spatial import cKDTree
from collections import Counter
import time
from math import ceil
from shapely.geometry import MultiLineString
out=P/'spatial'
def pack(b):return base64.b64encode(zlib.compress(b,9)).decode()
def output(name,q):
 (out/name).write_text(json.dumps(q,ensure_ascii=False,separators=(',',':'),allow_nan=False))
def merge(gg):return sh.union_all(gg,grid_size=.035)
def smooth(g,d=.12):
 return sh.buffer(sh.buffer(g,d,quad_segs=3),-d,quad_segs=3).simplify(.06)
def cleanup(g):
 return sh.set_precision(g,.04).simplify(.03)
def make_lanes(q):
 # Work out true curb-to-curb union *before* intersection marking.
 by=defaultdict(list)
 for d in q.lines:
  if d['k'] in ('bridge','highway')or d['t']!=0:continue
  k=d['k'];g=LineString(d['p']);cap=2 if '思雅路' in d['n'] and k=='boulevard' else 1
  by['walk' if k=='walk' else 'asphalt'].append(g.buffer(d['w']/2,quad_segs=4,cap_style=cap))
  if d['s']>0:by['walk'].append(g.buffer(d['w']/2+d['s'],quad_segs=4,cap_style=cap))
 for k,g in q.paint:by[k].append(g)
 # District strips are rendered on the same triangulation, outside of the
 # playable footprint and apart from campus road length totals.
 overlay=load(P/'survey/data/district.json')
 by['distant']=[LineString(p).buffer(w/2,cap_style=1,quad_segs=2)for w,p in overlay['roads']]
 for tag,ring in overlay['areas']:
  typ={'plaza':'yard','parking':'yard','sports':'arena','pitch':'pitchExt','stadium':'arena','water':'pondExt','court':'arena'}.get(tag)
  if typ:by[typ].append(geom(ring))
 by['yard'].extend(geom(poly).buffer(2.4,quad_segs=1)for uid,poly,n,c in overlay['buildings'] if len(poly[0])<27)
 # Partition the bridge approach paving before triangulation so the slab edge does not follow arbitrary mesh diagonals.
 by['gate']+=[LineString(d['p']).buffer(d['w']*.5,cap_style=2)for d in q.lines if d['n'] in ['风雨桥西引道','风雨桥东引道']]
 streets=smooth(merge(by['asphalt']),.95)
 by['asphalt']=[streets]
 # Drains and shoulders border motor roads. Curbs stop at mapped walks and paved crossings.
 rim=streets.buffer(.35,quad_segs=2).difference(streets)
 by['edge']=[rim]
 by['base']=[merge([q.groups[b['id']] for b in q.buildings if b['k']!='gateway']).buffer(.46,quad_segs=2)]
 for b in q.buildings:
  if b['k']=='gateway':
   x,z,a,w,d,_=b['b'][0]
   by['slab'].append(rotate(sh.box(x-w*.54,z-d*.51,x+w*.54,z+d*.51),a))
 return {k:cleanup(merge(v))for k,v in by.items()if v}
def get_heights(q):
 t=np.load(P/'survey/data/elevation.npz')
 origin=t['origin'];pix=t['spacing']
 h=t['posts'];mask=h<=0
 h=h[tuple(nd.distance_transform_edt(mask,return_distances=False,return_indices=True))]
 h=nd.gaussian_filter(h,.52)
 xx0,zz0,step=-1240,-1570,2
 X=np.arange(xx0,2390,step);Z=np.arange(zz0,1430,step)
 grid=np.zeros((len(Z),len(X)),dtype='float32')
 for i in range(0,len(Z),50):
  xx,zz=np.meshgrid(X,Z[i:i+50]);lon,lat=geo(xx,zz)
  u=(lon-origin[0])/pix[0]-.5;v=(origin[1]-lat)/pix[1]-.5
  grid[i:i+50]=nd.map_coordinates(h,[v,u],order=1,mode='nearest')-1180
 def sub(g,width):
  x0,z0,x1,z1=g.bounds
  sel=(slice(max(0,int((z0-zz0-width)/step)-2),int((z1-zz0+width)/step)+3),slice(max(0,int((x0-xx0-width)/step)-2),int((x1-xx0+width)/step)+3))
  x,z=np.meshgrid(X[sel[1]],Z[sel[0]])
  return sel,x,z
 def blend(g,elev,fall=8,beta=1):
  sel,x,z=sub(g,fall+3)
  sh.prepare(g);cover=sh.intersects_xy(g,x,z)
  if not cover.any():return
  dist=nd.distance_transform_edt(~cover)*step
  t=np.clip(1-dist/fall,0,1);t=t*t*(3-2*t)*beta
  a=grid[sel];a[:]=a+(elev-a)*t
 def plateau(c,p,h,d=15,b=1):
  blend(gis(c,box(p) if len(p)==4 else Polygon(local(p))),h,d,b)
 # The secondary masses receive foundations. The campus fitting below takes precedence.
 overlay=load(P/'survey/data/district.json')
 for uid,poly,n,c in overlay['buildings']:
  v=geom(poly);p=v.representative_point()
  refy=nd.map_coordinates(grid,[[(p.y-zz0)/step],[(p.x-xx0)/step]],order=1,mode='nearest')[0]
  blend(v,refy,8,.926)
 for typ,poly in overlay['areas']:
  if typ not in ('pitch','stadium','water','sports'):continue
  v=geom(poly);p=v.representative_point()
  y=nd.map_coordinates(grid,[[(p.y-zz0)/step],[(p.x-xx0)/step]],order=1,mode='nearest')[0]
  blend(v,y,12)
 # Coarse Copernicus surface predates much of the earthwork. Fit broad, sloping terraces.
 plateau('G',[120,225,379,210,485,256,484,416,277,460,111,436],5.6,54)
 plateau('G',[101,401,338,420,397,517,404,721,322,892,69,884,51,715,104,674],7.65,56)
 plateau('G',[224,734,604,740,842,802,842,916,570,961,229,925],9.8,52)
 plateau('G',[391,506,721,510,880,550,880,776,670,781,473,782,382,747],6.3,44)
 plateau('G',[715,251,896,261,944,328,947,409,890,486,698,436],3.7,49)
 plateau('G',[685,416,899,432,902,507,1059,521,1053,782,892,819,666,785],6.9,48)
 plateau('G',[690,800,1079,775,1102,813,834,899,679,917],9.6,45)
 plateau('G',[1111,457,1329,459,1327,629,1205,654,1134,683,1070,714,1053,545],7.1,47)
 plateau('G',[436,201,590,179,629,266,625,328,501,374,423,333],1.1,40)
 plateau('G',[617,277,717,282,731,319,619,337],0,60)
 plateau('G',[401,222,515,201,585,217,605,348,563,384,425,379],2,37,.8)
 plateau('B',[916,67,1308,57,1401,83,1392,465,1297,653,1042,704,937,611,1001,421,921,306],-26.28,40)
 plateau('B',[1032,436,1384,437,1357,649,1277,761,1053,707,922,625,959,552],-26.3,33)
 plateau('B',[722,383,927,374,948,532,923,593,807,561,690,484],-18.25,36)
 plateau('B',[809,62,913,82,917,353,834,332,830,220,792,186],-23.2,39)
 plateau('B',[1385,429,1440,686,1401,704,1378,621],-30,27)
 plateau('W',[-17,-100,203,-124,210,8,263,30,310,35,423,76,560,40,605,116,514,340,489,380,-20,379],-14.7,43,.97)
 plateau('W',[298,136,348,142,372,192,349,238,235,238,201,157],-7,26,.85)
 plateau('W',[384,188,476,198,475,253,399,252],-7,38,.85)
 # Fit a low longitudinal grade to streets away from intentionally stepped edges.
 def smooth_road(item,dist=10,power=.82):
  g=LineString(item['p']);l=g.length
  a=np.linspace(0,l,round(l/4)+1);p=sh.get_coordinates(sh.line_interpolate_point(g,a));h=nd.map_coordinates(grid,[(p[:,1]-zz0)/step,(p[:,0]-xx0)/step],order=1,mode='nearest')
  h=nd.gaussian_filter1d(h,max(.83,dist/6),mode='nearest')
  for _ in range(2):
   for j in range(1,len(h)):h[j]=np.clip(h[j],h[j-1]-.352,h[j-1]+.352)
   for j in range(len(h)-2,-1,-1):h[j]=np.clip(h[j],h[j+1]-.352,h[j+1]+.352)
  v=item['w']/2+item['s']
  return p,h,v
 def line_fade(p,h,r,d,beta=1):
  for j in range(0,len(p)-1,40):
   # Query the segment, with extra endpoints so that heights blend at tile boundaries.
   gg=LineString(p[j:j+41])
   sel,x,z=sub(gg,r+d+3);a=grid[sel]
   if a.size==0:continue
   points=np.c_[x.ravel(),z.ravel()]
   t=cKDTree(p).query(points,k=2)
   u=t[1][:,0];v=t[1][:,1];delta=p[v]-p[u]
   fac=np.clip(np.sum((points-p[u])*delta,axis=1)/(np.sum(delta**2,axis=1)+1e-12),0,1)
   heights=(h[u]+(h[v]-h[u])*fac).reshape(a.shape)
   dy=np.linalg.norm(points-p[u]-fac[:,None]*delta,axis=1).reshape(a.shape)
   t=np.clip(1-(dy-r)/d,0,1);a[:]+=(heights-a)*(t*t*(3-2*t))*beta
 for w,p in overlay['roads']:
  if LineString(p).length>16:
   line_fade(*smooth_road(dict(p=p,w=w,s=.5),22),8.5,.89)
 for d in q.lines:
  if d['k'] not in ('road','service','street','boulevard') or d['t']:continue
  if '思雅路' in d['n']:continue
  line_fade(*smooth_road(d,15),9,.95)
 for g,y,d,t in q.flat:blend(g,y,d,t)
 # Set both underpass ramps. G surface passes under the bridge at 7.4 m below deck.
 for d in q.lines:
  if '思雅路' not in d['n'] or d['k']!='boulevard' or d['t']:continue
  g=LineString(d['p']);p=sh.get_coordinates(sh.line_interpolate_point(g,np.arange(0,g.length+.5,2)))
  zz=((p-zones['G'][0])@zones['G'][1])[:,1]
  profile=np.interp(zz,[-1250,-770,-468,-110,35,182,300,410,509,745,915,1230,1900],[-16.2,-14.9,-15.6,-15.9,-15.8,-12,-7.8,-5,-2,1.65,9,12.7,22.3])
  line_fade(p,profile,18.5,10)
 # Keep the deck lands, central plaza, staircase and banks on coherent level platforms.
 plateau('G',[554,285,625,291,625,312,548,307],0,8)
 plateau('G',[688,295,744,298,740,315,688,318],0,9)
 plateau('G',[613,516,671,523,646,739,585,738],6.28,3)
 plateau('G',[398,597,549,597,553,770,415,770],6.35,7)
 plateau('G',[887,495,1065,504,1058,651,881,642],7,6)
 plateau('B',[1102,294,1199,294,1199,451,1102,451],-26.35,5)
 plateau('B',[1259,319,1346,376],-26.18,6)
 plateau('B',[802,406,918,578],-18.25,8)
 plateau('W',[-32,225,63,383],-15.6,6)
 # Taper the north foot crossing through the junction. Both carriageways share one surface.
 plateau('W',[-81,-159,-36,-153],-15.64,8)
 # The coarse DSM includes steep hills on the road. Fit a continuous grade along
 # each corridor, preserving local platform levels and the two tunnel mouths.
 plateau('G',[592,517,686,523,665,545,586,535],6.14,4)
 plateau('G',[596,736,648,740,667,759,586,755],8.6,3)
 plateau('G',[413,437,513,442,497,517,413,508],4.75,36)
 plateau('B',[730,296,820,308,828,395,730,405],-20.92,28,.86)
 plateau('W',[365,19,470,16,456,105,321,42],-13.94,26,.95)
 plateau('W',[266,-138,335,-149,340,-95,271,-89],-14.95,23)
 plateau('B',[810,181,878,184,887,292,818,293],-23.49,16)
 def get(points):
  return nd.map_coordinates(grid,[(points[:,1]-zz0)/step,(points[:,0]-xx0)/step],order=1,mode='nearest')
 profiles=[]
 for d in q.lines:
  if d['t'] or d['k']=='boulevard' and d['n'].startswith('思雅路'):continue
  line=LineString(d['p']);l=line.length
  a=np.linspace(0,l,round(l/2)+1)
  p=sh.get_coordinates(sh.line_interpolate_point(line,a))
  h=get(p)
  if d['n']=='贵山环路':
   top=(a>870)&(a<1110)
   h[top]=np.interp(a[top],[870,913,945,976,1010,1043,1110],[7.2,7.6,8.34,9.05,9.21,9.18,9.65])
   side=(a>=1440)&(a<1760)
   h[side]=np.interp(a[side],[1440,1460,1580,1670,1740,1760],[9.6,9.65,10.1,8.22,7.13,7.1])
   left=a<173;h[left]=np.interp(a[left],[0,15,140,173],[-11.93,-10.95,.92,1.45])
   right=a>2440
   h[right]=np.interp(a[right],[2440,2480,2580,2680,l],[23.4,21.3,13.3,7.6,6.1])
  if d['n']=='贵山中轴北路':h=np.interp(a,[0,180,245,290,l],[5.91,5.91,6.11,6.15,7.0])
  if d['n']=='风雨桥东引道':h=np.interp(a,[0,38,114,l],[0,0,3.55,6.1])
  if d['n']=='风雨桥西引道':h=np.interp(a,[0,92,143,l],[1.4,1.4,0,0])
  if d['n']=='思雅路西侧步道':h[:]=np.interp(a,[0,40,230,635],[-11.93,-12.86,-15.87,-15.7])
  if d['n']=='北侧路口过街':h=np.interp(a,[0,61,l],[-15.7,-15.64,-16.06])
  if d['n']=='南侧城市道路':h[-44:]=10.5
  if d['id']=='G013':h=np.interp(a,[0,60,195,285,l],[10.7,10.17,10.64,10.16,9.9])
  if d['n']=='南侧庭院路':
   h=np.interp(a,[0,182,237,261,296,l],[6.8,7.16,8.19,7.9,7.35,8.6])
  if d['id']=='G043':h=np.interp(a,[0,40,l],[2.31,3.64,5.9])
  sigma=5 if d['k']!='walk' else 3
  slope=(.135 if d['k']=='walk' else .089)*l/(len(a)-1)
  h=nd.gaussian_filter1d(h,sigma,mode='nearest')
  for _ in range(2):
   for j in range(1,len(h)):h[j]=min(h[j],h[j-1]+slope)
   for j in range(len(h)-2,-1,-1):h[j]=min(h[j],h[j+1]+slope)
   h=nd.gaussian_filter1d(h,2.1,mode='nearest')
  profiles.append((d,p,h))
 # Lower priority paths stop at roads and plazas.
 for d,p,h in sorted(profiles,key=lambda x:(x[0]['k']!='walk',x[0]['w'])):
  line_fade(p,h,d['w']/2+d['s']+.23,5.8 if d['k']=='walk' else 8.7,.985)
 # Main road retains its sunken profile through the campus.
 for d in q.lines:
  if '思雅路' not in d['n'] or d['k']!='boulevard' or d['t']:continue
  g=LineString(d['p']);p=sh.get_coordinates(sh.line_interpolate_point(g,np.linspace(0,g.length,round(g.length/2)+1)))
  zz=((p-zones['G'][0])@zones['G'][1])[:,1]
  profile=np.interp(zz,[-1250,-770,-468,-110,35,182,300,410,509,745,915,1230,1900],[-16.2,-14.9,-15.6,-15.9,-15.8,-12,-7.8,-5,-2,1.65,9,12.7,22.3])
  if '南段' in d['n']:
   profile=np.interp(zz,[745,915,964,1230,1900],[1.65,9,10.5,12.7,22.3])
  line_fade(p,profile,18.55,7.6)
 plateau('G',[595,519,678,523,669,547,592,542],6.1,4)
 plateau('G',[554,285,625,291,625,312,548,307],0,8)
 plateau('G',[688,295,744,298,740,315,688,318],0,8)
 # Do not sample a modern roof as the terrain under its own building.
 for b in q.buildings:
  if b['id'] in ('BD','G22','G23'):continue
  blend(q.groups[b['id']].buffer(.5),b['y'],4)
 for kind,g in q.paint:
  if kind=='water':
   y=5.73 if g.centroid.x<550 else -14.89 if g.centroid.x<950 else -27.85
   blend(g.buffer(2),y+.55,6)
 for trk in q.tracks:
  tx,ty,ang=trk['f'];u=rotate(LineString([(tx,ty-trk['l']/2),(tx,ty+trk['l']/2)]),ang)
  blend(u.buffer(trk['r']+trk['s']*trk['n']+2.75),trk['z'],5)
 return lambda points:nd.map_coordinates(grid,[(points[:,1]-zz0)/step,(points[:,0]-xx0)/step],order=1,mode='nearest')
def terrain(q,land,heights):
 # Build a single constrained Delaunay surface. Asphalt, sidewalk, grass and plots share all their junction vertices.
 extent=sh.box(-1170,-1510,2310,1270)
 used=sh.Polygon()
 layers=[]
 for name in ('water','base','gate','island','promenade','asphalt','edge','walk','sport','court','lawn','gravel','parking','clay','plaza','slab','hard','pondExt','pitchExt','arena','distant','yard'):
  if name not in land:continue
  x=cleanup(land[name].intersection(extent).difference(used))
  if x.is_empty:continue
  layers.append((name,x));used=cleanup(used.union(x))
 # Resolve the vertical change above each portal in the headwall, keeping the cross street level.
 cuts=[];holes=[]
 for x,z,d in [(640,509,1),(613,747,-1)]:
  hole=gis('G',rotate(sh.box(x-15.23,min(z+1.67*d,z+.06*d),x+15.23,max(z+1.67*d,z+.06*d)),6.2,origin=(x,z)))
  holes.append(hole);cuts.append(hole.boundary)
  for side in [.06,1.67]:
   cuts.append(gis('G',rotate(LineString([(x-22,z+side*d),(x+22,z+side*d)]),6.2,origin=(x,z))))
 # Add breaklines along both lips of the open cut. The upper service lanes
 # and the sunken through-road never share elevation vertices at the sides.
 south=next(d for d in q.lines if d['n']=='思雅路南段')
 Y=gis('G',LineString(south['p']),True)
 X=np.array(Y.coords)
 X=X[np.argsort(X[:,1])]
 for sg in (-1,1):
  for k in (15.35,16.25,17.78,19.5,23.5):
   lengths=np.linspace(744.8,929,48)
   top=np.interp(lengths,X[:,1],X[:,0])
   path=gis('G',LineString(np.c_[top+k*sg,lengths]))
   cuts.append(path)
 # Breaklines let the upper walk meet the shore without a dip in the middle
 # of the landing. Do not modify the lake elevation or the water polygon.
 for key,runs in [('seatSteps',[(-9.6,-1.9,5,-1.9),(-9.6,-.48,5,-.48),(-8.3,.4,5,.4),(-8,2.8,6,2.8)]),
                  ('pier',[(-8.6,-1.2,3.8,-1.2),(-8.6,.8,3.8,.8)]),
                  ('gallery',[(-5.6,1.7,7.4,1.7)])]:
  x,z,t,y=q.extras[key]
  for a,b,c,d in runs:
   cuts.append(LineString(np.array([[a,b],[c,d]])@rot(t).T+[x,z]))
 features=sh.union_all([extent.boundary]+cuts+[sh.boundary(g)for name,g in layers],grid_size=.04)
 # Only intimate surfaces in the two campuses need fully subdivided curbs.
 features=sh.segmentize(features,6.8)
 coords,pc=sh.get_coordinates(sh.get_parts(features),return_index=True)
 # Ground sampling around campus, sparse on distant ridges
 coords=coords.round(3)
 aa=np.where(pc[:-1]==pc[1:])[0]
 sites=sh.union_all([gis('G',sh.box(19,115,1390,956)),gis('B',sh.box(610,1,1480,760)),gis('W',sh.box(-80,-181,665,446))])
 z,x=np.mgrid[-1495:1250:12,-1146:2300:12];x=x.ravel();z=z.ravel()
 mask=sh.intersects_xy(sites,x,z)|((x%48==6)&((z+1495)%48==0))
 points=np.c_[x[mask],z[mask]].astype(float)
 mask=sh.intersects_xy(extent.buffer(-.7),points[:,0],points[:,1])
 points=points[mask]
 rng=np.random.default_rng(72)
 points+=rng.random(points.shape)*.41
 mid=np.vstack([sh.get_coordinates(sh.segmentize(LineString(d['p']),4.8))for d in q.lines if not d['t']])
 mid=mid[sh.intersects_xy(extent.buffer(-1),*mid.T)]
 mid=mid[cKDTree(coords).query(mid)[0]>.5]
 pts,ind=np.unique(np.vstack([coords,points,mid]),axis=0,return_inverse=True)
 edges=np.sort(np.c_[ind[aa],ind[aa+1]],axis=1)
 edges=np.unique(edges[edges[:,0]!=edges[:,1]],axis=0)
 print('terrain constraints',len(pts),len(edges),flush=True)
 t=tri.triangulate({'vertices':pts,'segments':edges},'pQ')
 pts=t['vertices'];ff=t['triangles'];center=pts[ff].mean(1)
 mat=['meadow'];ix=np.zeros(len(center),'uint8')
 for i,(key,g)in enumerate(layers):
  mat.append(key);sh.prepare(g);a=sh.intersects_xy(g,center[:,0],center[:,1]);ix[a]=i+1
 # deform water as its own overlay, constrain the boundary heights
 elev=heights(pts)
 localG=(pts-zones['G'][0])@zones['G'][1]
 for x,z,d,portal,plaza in [(640,509,1,-2,6.1),(613,747,-1,1.65,9.21)]:
  p=(localG-[x,z])@rot(6.2)
  u=np.abs(p[:,0]);v=p[:,1]*d
  smooth=lambda a: np.clip(a,0,1)**2*(3-2*np.clip(a,0,1))
  profile=portal+.032*v*d
  wall=profile+(plaza-profile)*smooth((v-.06)/1.61)
  side=smooth((31-u)/9)*smooth((v+17)/12)*smooth((27-v)/15)
  side=np.where(v<0,side*smooth((24-u)/6),side)
  elev+=(wall-elev)*side
 # At the south portal the side road stays on the plaza grade. The sharp
 # strip connecting the two elevations is covered by a concrete retaining wall.
 sx=localG[:,0];sz=localG[:,1];offset=np.abs(sx-np.interp(sz,X[:,1],X[:,0]))
 v=((localG-[613,747])@rot(6.2))[:,1]
 upper=np.interp(sz,[724,739,747,813,901,935],[8.1,9.10,9.21,9.23,10.03,10.5])
 lower=np.interp(sz,[745,915,964],[1.65,9,10.5])
 target=lower+(upper-lower)*smooth((offset-16.29)/1.45)
 cut=smooth((v+1.68)/1.63)*smooth((30.8-offset)/5.9)*smooth((931-sz)/17)
 elev+=(target-elev)*cut
 side=smooth((offset-15.87)/2.05)*smooth((38-offset)/10)*smooth((sz-724)/10)*smooth((936-sz)/27)
 elev+=(upper-elev)*side
 # The roofed deck is above this carriageway. The ends of the concrete deck meet the access paving.
 b=np.array(q.extras['bridge'])
 uv=(pts-b[:2])@rot(b[2]+90)
 end=(np.abs(uv[:,1])>30.6)&(np.abs(uv[:,1])<40)&(np.abs(uv[:,0])<9.4)
 elev[end]=0
 # Consistent track platforms and the front paving of both libraries.
 for trk in q.tracks:
  tx,ty,ang=trk['f']
  p=(pts-[tx,ty])@rot(ang)
  side=np.hypot(p[:,0],np.maximum(0,np.abs(p[:,1])-trk['l']*.5))
  elev[side<trk['r']+trk['s']*trk['n']+1]=trk['z']
 for name,turn,limits in [('siya',90,(45,52,87)),('dong',180,(43,30,87)),('museum',0,(11,20,33))]:
  x,z,a,h=q.extras[name];uv=(pts-[x,z])@rot(a+turn)
  w,lower,upper=limits;mask=(np.abs(uv[:,0])<=w)&(uv[:,1]>lower)&(uv[:,1]<upper)
  elev[mask]=h
 # Smooth crossings at adjacent independently fitted streets with consistent long slopes.
 for k,x,z,r,h in [('G',1133,708,13,7.32),('B',926,625,38,-22.16),('B',972,513,18,-22.91)]:
  u=(pts-zones[k][0])@zones[k][1]
  side=smooth(2-np.hypot(u[:,0]-x,u[:,1]-z)/r)
  elev+=(h-elev)*side
 # Centre the grade on the visible entry lanes, leaving both footways
 # and the small gate structures on the same slope as the traffic.
 u,v=((pts-zones['B'][0])@zones['B'][1]).T
 blend=smooth((46-np.abs(u-1286))/24)*smooth((v-18)/15)*smooth((97-v)/14)
 target=np.interp(v,[20,35,45,54,64,73,83,95],[-31.69,-31.43,-30.76,-30.23,-29.35,-28.53,-27.64,-26.67])
 elev+=(target-.007*(u-1286)-elev)*blend
 blend=smooth((36-np.abs(v-430.2))/17)*smooth((u-1385)/28)*smooth((1469-u)/15)
 target=np.interp(u,[1385,1405,1424,1438,1458,1475],[-29.59,-31.39,-33.04,-34.05,-35.78,-36.11])
 elev+=(target+.003*(v-430.2)-elev)*blend
 # Shape each side of the two elevated crossings and the observation decks
 # to meet the timber. Interior water vertices remain at the fixed water level.
 def approach(name,x0,x1,z0,z1,y,fade):
  X,Z,theta=q.extras[name][:3]
  x,z=((pts-[X,Z])@rot(theta)).T
  dist=np.maximum.reduce([x0-x,x-x1,z0-z,z-z1])
  elev[:]+=(y-elev)*smooth(1-dist/fade)
 approach('bend',-3.16,3.16,-28.59,-21.8,-14.14,3.71)
 approach('bend',12,17.11,-3.4,3.4,-14.14,4.05)
 approach('gallery',-8.25,8.25,-3.62,4.6,-27.04,4.8)
 approach('pier',-5.32,4.28,-4,9.85,-27.07,4.2)
 approach('seatSteps',-9.39,9.39,-5.8,2.86,-27.06,4.15)
 approach('wood',-4.2,4.2,29.6,35,-27.06,3.54)
 for i in np.unique(ff[ix==mat.index('water')]):
  elev[i]=-27.85 if pts[i,0]>950 else -14.89 if pts[i,0]>550 else 5.73
 from soften import smooth_roads
 elev=smooth_roads(pts,ff,mat,ix,elev,q)
 # Seat the terrain under the timber risers. Keep the upper landing
 # continuous with the western approach, with no surface above a tread.
 x,z,t,y=q.extras['seatSteps']
 u,v=((pts-[x,z])@rot(t)).T
 near=(np.abs(u)<8.42)&(v>-.68)&(v<4.62)
 elev[near]=np.minimum(elev[near],np.maximum(-27.85,y-.045-.193*(v[near]+.68)))
 # Fit the skirt of each foundation to its pad and protect continuous
 # carriageways. The storey reference of BD is 4.20 m above its plinth.
 protected=np.zeros(len(pts),bool)
 protected[np.unique(ff[np.isin(ix,[mat.index(k)for k in ('water','sport','edge','walk','asphalt','gate')])])]=True
 for b in q.buildings:
  if b['id'] in ('BD','G22','G23','GS','BM'):continue
  g=q.groups[b['id']]
  x,z,X,Z=g.bounds
  pick=np.flatnonzero((pts[:,0]>x-5)&(pts[:,0]<X+5)&(pts[:,1]>z-5)&(pts[:,1]<Z+5)&~protected)
  dist=sh.distance(g,sh.points(pts[pick]))
  elev[pick]+=(b['y']-elev[pick])*smooth((4.75-dist)/3.71)
 # Preserve the wooded knoll immediately west of the inlet, distinct in
 # the university's aerial view. Only vertices off constructed surfaces
 # rise, so the new shoulder cannot kink a pavement or the bank.
 bgrid=(pts-zones['B'][0])@zones['B'][1]
 east,north=bgrid.T
 r=np.hypot((east-1049-.205*(north-471))/33.4,(north-471)/39.4)
 mound=11.4*(smooth(1.09-r)*.71+smooth(1.14-r*.85)*.29)
 mound*=smooth((1072-east)/7.8)*smooth((north-432)/7.3)
 stable=np.unique(ff[~np.isin(ix,[mat.index(z) for z in ['meadow','lawn','gravel']])])
 mound[stable]=0
 elev+=mound
 # Keep the paired open colonnades on the upper grade of the south approach.
 for b in q.buildings:
  if b['k']!='gateway':continue
  x,z,a,w,d,_=b['b'][0]
  u,v=np.abs((pts-[x,z])@rot(a)).T
  # Extend a smooth grade to the vehicle apron without lowering the ramp
  # into the trench. The ramp and the upper sidewalk are on different levels.
  localGate=(pts-[x,z])@rot(a)
  sign=1 if b['id']=='G23' else -1
  offset=localGate[:,0]*sign
  inside=smooth((31.8-offset)/22.2)
  outside=smooth((15.44+offset)/4.66)
  coef=inside*outside*smooth((d*.5+9-v)/8)
  elev+=(b['y']-elev)*coef
 # The tunnel runs under the plaza. Only its two portals are open at the surface.
 mask=np.ones(len(ff),dtype=bool)
 for hole in holes:mask&=~sh.intersects_xy(hole,*center.T)
 ff=ff[mask];ix=ix[mask];center=center[mask]
 # Vertex darkening follows the roof outlines. This supports readable façades under overcast light.
 shade=np.ones(len(pts))
 footprints=land['base'];allplants=land['lawn']
 for width,ch in [(7,.956),(3,.855),(1.25,.74),(.15,.58)]:
  g=footprints.buffer(width,quad_segs=3);sh.prepare(g)
  shade[sh.intersects_xy(g,pts[:,0],pts[:,1])]=ch
 # A coarse forest-density field gives the hills a darker base under tree clusters.
 cand=np.load(P/'survey/data/canopy.npz')['points'].astype(float)*.1
 den=np.histogram2d(cand[:,0],cand[:,1],bins=(348,278),range=[[-1170,2310],[-1510,1270]])[0]
 den=nd.gaussian_filter(den,1.21)
 dc=nd.map_coordinates(den,[(pts[:,0]+1170)/10-.5,(pts[:,1]+1510)/10-.5],order=1,mode='nearest')
 green=np.unique(ff[ix==0])
 shade[green]*=1-.46*np.clip((dc[green]-.25)/1.35,0,1)
 # Precompute a stable height, edge-distance and style index for every triangle.
 # Pre-quantize positions in cm. Cull near-zero slivers after rounding.
 xyz=np.c_[pts[:,0],elev,pts[:,1]].round(2)
 a,b,c=pts[ff[:,0]].round(2),pts[ff[:,1]].round(2),pts[ff[:,2]].round(2)
 mask=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0])>.0001
 ff=ff[mask][:,[0,2,1]];ix=ix[mask]
 raw=b''.join([np.rint(xyz.T*100).astype('<i4').tobytes(),ff.astype('<u4').tobytes(),np.round(shade*255).astype('uint8').tobytes(),ix.tobytes()])
 print('Terrain',len(xyz),len(ff),mat,'raw',len(raw),flush=True)
 output('land.json',dict(v=len(xyz),t=len(ff),mat=mat,bin=pack(raw)))
 return dict(xyz=xyz,faces=ff,idx=ix)
def spine(q,land,h):
 # Uphill expressway deck. Do not interrupt footway below it.
 line=next(d for d in q.lines if d['k']=='highway')
 p=np.asarray(line['p'])
 base=h(p)
 for i in [-10,10]:
  v=np.gradient(p,axis=0);t=v[:,::-1]*[1,-1]/np.linalg.norm(v,axis=1)[:,None]
  base=np.maximum(base,h(p+t*i))
 y=np.maximum(nd.gaussian_filter1d(base,4)+3.3,nd.maximum_filter1d(base,size=5)+.8)
 u=(p-zones['G'][0])@zones['G'][1]
 y=np.maximum(y,np.interp(u[:,0],[-200,360,590,666,781,980,1411,2000],[5,-2,-3.2,-3,-6,-8,-10,-9]))
 for _ in range(2):
  for i in range(1,len(y)):y[i]=max(y[i],y[i-1]-.18)
  for i in range(len(y)-2,-1,-1):y[i]=max(y[i],y[i+1]-.18)
 line['alt']=np.round(nd.gaussian_filter1d(y,1.7),2).tolist()
def export_layers(q,land):
 # WGS84 longitude latitude, no raw basemap
 features=[]
 for d in q.buildings:
  g=q.groups[d['id']]
  features.append((g,{k:v for k,v in d.items()if k not in ['b','p','levels']}|{'area':round(g.area,2),'parts':len(d['b']),'layer':'building'}))
  for i,part in enumerate(d['b']):
   x,z,angle,w,t,n=part
   wing=rotate(sh.box(x-w/2,z-t/2,x+w/2,z+t/2),angle)
   features.append((wing,{'layer':'wing','id':d['id']+'/'+str(i+1),'parent':d['id'],'n':n,'w':w,'d':t,'angle':angle,'q':d['q'],'h':round(d['h']*n/d['n'],2)}))
 for d in q.lines:
  g=LineString(d['p'])
  features.append((g,{k:v for k,v in d.items()if k not in ['alt','p']}|{'length':round(g.length,2),'layer':'road'}))
 for i,(name,no,x,z,r,fx,fz,kind) in enumerate(q.extras['named']):
  features.append((Point(x,z),dict(layer='site',name=name,planNo=no,kind=kind,id='P%02d'%(i+1),radius=r)))
 for t in q.tracks:
  x,z,turn=t['f']
  shape=rotate(LineString([[x,z-t['l']/2],[x,z+t['l']/2]]).buffer(t['r']+t['n']*t['s'],quad_segs=36),turn)
  features.append((shape,dict(layer='track',id=t['id'],lanes=t['n'],lane_width=t['s'],inner_radius=t['r'],straight=t['l'])))
 for i,(name,rings) in enumerate(q.extras['structures']):
  features.append((geom(rings),dict(layer='structure',id='S%02d'%(i+1),name=name,q='C',area=round(geom(rings).area,2))))
 for typ,g in q.paint:features.append((g,{'layer':'cover','surface':typ}))
 for key in ['asphalt','walk']:
  features.append((land[key],dict(layer='paving',surface=key,area=round(land[key].area,2))))
 output('survey.geojson',dict(type='FeatureCollection',features=[dict(type='Feature',properties=meta,geometry=sh.geometry.mapping(sh.transform(g,geo,interleaved=False)))for g,meta in features]))
def run():
 t=time.monotonic();q=plan();land=make_lanes(q);print('land',len(land))
 h=get_heights(q);print('elev',time.monotonic()-t,flush=True)
 spine(q,land,h);mesh=terrain(q,land,h)
 from ridges import ridges
 joined,posts,faces=ridges(mesh)
 output('hills.json',dict(v=len(posts),faces=len(faces),joined=joined,bin=pack(posts.tobytes()+faces.tobytes())))
 q.extras['water']=[ring(g)for kind,g in q.paint if kind=='water']
 q.extras['waterHeights']=[5.73 if g.centroid.x<550 else -14.89 if g.centroid.x<950 else -27.85 for kind,g in q.paint if kind=='water']
 export_layers(q,land)
 from flora import plant
 plant(q,land,h)
 # All data required by the browser is precomputed and independent of the imagery.
 output('district.json',load(P/'survey/data/district.json'))
 output('campus.json',dict(sites=q.extras,build=q.buildings,lines=q.lines,trees=q.trees,objects=q.objects,track=q.tracks,areas=[(k,ring(g))for k,g in q.paint if g.geom_type=='Polygon']))
 print('baked',time.monotonic()-t,flush=True)
if __name__=='__main__':run()
