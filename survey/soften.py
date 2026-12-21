"""Compute bounded-grade envelopes on the graph of shared road triangles.
The centreline profile alone is insufficient at junctions of separately graded ways.
Maintain stairs, level footings, the two bridge decks, and portal levels separately.
"""
import numpy as np
from heapq import heapify, heappush, heappop
from ref import rot,zones
def smooth_roads(pts,ff,mat,ix,height,q):
 take=np.isin(ix,[mat.index(k)for k in ('gate','edge','asphalt','walk')])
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
 r=np.unique(e)
 e=e[~abb[e].any(1)]
 lengths=np.linalg.norm(pts[e[:,1]]-pts[e[:,0]],axis=1)
 graph=[[]for _ in range(len(pts))]
 for (a,b),dt in zip(e.tolist(),(lengths*.096+.00005).tolist()):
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
 # Reduce the change in the longitudinal grade on consecutive short spans.
 a,b=e.T;w=np.clip(1./np.maximum(.05,lengths),.06,5)
 def sumv(h):return np.bincount(a,weights=h[b]*w,minlength=len(h))+np.bincount(b,weights=h[a]*w,minlength=len(h))
 weight=sumv(np.ones(len(pts)))
 for i in range(3):
  height[:]+=(sumv(height)-height*weight)/np.maximum(weight,1.e-5)*.21
  height[fixed]=original[fixed]
 print('combined road grade',len(e),'links, median and max change',np.round(np.percentile(np.abs(height[r]-original[r]),[50,95,100]),3),flush=True)
 return height
