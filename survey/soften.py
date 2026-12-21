"""Compute bounded-grade envelopes on the graph of shared road triangles.
The centreline profile alone is insufficient at junctions of separately graded ways.
Maintain stairs, level footings, the two bridge decks, and portal levels separately.
"""
import numpy as np
from heapq import heapify, heappush, heappop
from ref import rot,zones
from scipy.spatial import cKDTree

PAVING=('gate','edge','asphalt','walk','promenade','plaza','slab','hard','island')

def fit_grade(pts,height,free,samples):
 # Weighted local tangent planes remove kinks without eroding a uniform incline.
 # Thin out densely segmented curbs by weighting each 2 m bin equally.
 xy=pts[samples]
 _,cell,count=np.unique(np.floor(xy/2),axis=0,return_inverse=True,return_counts=True)
 density=1/count[cell.ravel()]
 tree=cKDTree(xy)
 target=height.copy()
 for batch in np.array_split(free,1+len(free)//4096):
  if not len(batch):continue
  dist,i=tree.query(pts[batch],k=240,distance_upper_bound=14)
  i[~np.isfinite(dist)]=0
  dh=height[samples[i]]-height[batch,None]
  # Reject adjacent levels at walls and bridges.
  w=density[i]*np.exp(-.5*(dist/5.4)**2)*(np.abs(dh)<.25+.14*dist)
  xz=xy[i]-pts[batch,None]
  A=np.concatenate((np.ones_like(w[:,:,None]),xz),axis=2)
  B=A.transpose(0,2,1)*w[:,None,:]
  gram=B@A
  gram[:,1,1]+=.01
  gram[:,2,2]+=.01
  diff=np.linalg.solve(gram,B@dh[:,:,None])[:,0,0]
  target[batch]+=.9*diff
 return target

def smooth_roads(pts,ff,mat,ix,height,q):
 take=np.isin(ix,[mat.index(k)for k in PAVING])
 f=ff[take]
 e=np.vstack((f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]))
 e=np.unique(np.sort(e,axis=1),axis=0)
 # Do not connect vertical surfaces at either end of the underground road.
 g=(pts-zones['G'][0])@zones['G'][1]
 abb=np.zeros(len(pts),bool)
 fixed=np.zeros(len(pts),bool)
 for x,z,d in [(640,509,1),(613,747,-1)]:
  uv=(g-[x,z])@rot(6.2);u=np.abs(uv[:,0]);v=uv[:,1]*d
  abb|=(u<27)&(v>-6)&(v<4)
  fixed|=(u<20)&(v>-12)&(v<6)
  if d<0:
   # Sidewalks above both retaining walls must not be smoothed into the trench.
   line=next(d for d in q.lines if d['n']=='思雅路南段')
   col=(np.asarray(line['p'])-zones['G'][0])@zones['G'][1]
   delta=np.abs(g[:,0]-np.interp(g[:,1],col[:,1],col[:,0]))
   barrier=(g[:,1]>743)&(g[:,1]<919)&(delta>15.04)&(delta<19.1)
   abb|=barrier;fixed|=barrier
 for key,angle,lim in [('siya',90,(45,52,87)),('dong',180,(43,30,87)),('museum',0,(11,20,33)),('bridge',90,(10,-41,41))]:
  x,z,t,h=q.extras[key];u,v=((pts-[x,z])@rot(t+angle)).T
  fixed|=(np.abs(u)<=lim[0])&(v>lim[1])&(v<lim[2])
 fixed[np.unique(ff[np.isin(ix,[mat.index(k)for k in ['base','sport','water']])])]=True
 # Seat the first riser on each Dongqing landing. The lakeside stair
 # starts 70 cm below the two side entrances (src/survey.js, otherEntries).
 x,z,t,h=q.extras['dong']
 for angle,width,front,dy in [(0,12.1,46.76,-.70),(90,7.68,43.92,0),(-90,7.68,43.92,0)]:
  u,v=((pts-[x,z])@rot(t+angle)).T
  landing=(np.abs(u)<width+2)&(np.abs(v-front)<4.8)&~fixed
  height[landing]=h+dy
  fixed|=landing
 # Keep the terrain underneath timber decks below the walking surface.
 for key,w,lo,hi in [('pier',4.5,-7.5,7.6),('gallery',7.3,-3.5,3.6),('seatSteps',11.4,-3.6,4.7)]:
  x,z,t,h=q.extras[key];u,v=((pts-[x,z])@rot(t)).T
  fixed|=(np.abs(u)<=w)&(v>lo)&(v<hi)
 # A quay or a bank can drop to water within a single triangle.
 # The adjacent path must not slope down to the waterline.
 abb[np.unique(ff[ix==mat.index('water')])]=True
 r=np.unique(e)
 e=e[~abb[e].any(1)]
 lengths=np.linalg.norm(pts[e[:,1]]-pts[e[:,0]],axis=1)
 graph=[[]for _ in range(len(pts))]
 for (a,b),dt in zip(e.tolist(),(lengths*.079+.00005).tolist()):
  graph[a].append((b,dt));graph[b].append((a,dt))
 def bound(h):
  val=h.tolist()
  heap=[(val[i],i)for i in r.tolist()]
  heapify(heap)
  while heap:
   v,i=heappop(heap)
   if val[i]<v:continue
   for j,l in graph[i]:
    z=v+l
    if z<val[j]:
     val[j]=z;heappush(heap,(z,j))
  return np.array(val)
 original=height.copy()
 for i in range(4):
  low=bound(height);high=-bound(-height)
  height[r]=(low[r]+high[r])*.5
  height[fixed]=original[fixed]
 samples=r[~abb[r]]
 free=samples[~fixed[samples]]
 for _ in range(2):
  height=fit_grade(pts,height,free,samples)
 # Reimpose the edge bounds after fitting near unevenly spaced constraints.
 for _ in range(2):
  low=bound(height);high=-bound(-height)
  height[free]=(low[free]+high[free])*.5
 # An oblique path across a long, thin triangle can be steeper
 # than any single edge. Blend the residual into the surrounding grade.
 residual=fit_grade(pts,height,free,samples)
 height[free]+=.8*np.clip(residual[free]-height[free],-.14,.14)
 # Feather the first few metres of grass beyond the curb. A navigation
 # cell can cover both surfaces. Exclude steep banks and retaining walls.
 shoulder=np.zeros(len(pts),bool)
 shoulder[ff[np.isin(ix,[mat.index(k) for k in ('meadow','lawn')])]]=True
 shoulder[r]=False
 edge=np.flatnonzero(shoulder&~fixed&~abb)
 dist,nearest=cKDTree(pts[samples]).query(pts[edge])
 rise=height[edge]-height[samples[nearest]]
 near=(dist<5)&(np.abs(rise)<.42+.16*dist)
 fade=np.clip((5-dist[near])/3,0,1)
 height[edge[near]]-=fade*rise[near]
 print('combined road grade',len(e),'links, median and max change',np.round(np.percentile(np.abs(height[r]-original[r]),[50,95,100]),3),flush=True)
 return height
