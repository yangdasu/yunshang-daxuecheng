"""Stitch the fine site boundary to a context mesh sampled from the regional DSM."""
import numpy as np,triangle as tr
from scipy.ndimage import map_coordinates
from ref import P
def ridges(mesh):
 plan=np.array(mesh['xyz'])
 xmin,xmax,zmin,zmax=-1170.,2310.,-1510.,1270.
 x,_,z=plan.T
 outer=(x==xmin)|(x==xmax)|(z==zmin)|(z==zmax)
 edge=plan[outer]
 centre=[(xmin+xmax)/2,(zmin+zmax)/2]
 edge=edge[np.argsort(np.arctan2(edge[:,2]-centre[1],edge[:,0]-centre[0]))]
 xy=edge[:,[0,2]]
 first=np.arange(len(edge),dtype='int32')
 segments=np.c_[first,np.roll(first,-1)]
 # Polar rings sample ridges more evenly than a coarse grid at the skyline.
 # Their rays are denser than the 60 m source near the campus.
 groups=[xy]
 d=0
 while d<8650:
  d+=min(236,54+d*.037)
  n=416
  ang=np.arange(n)*np.pi*2/n
  v=np.stack([np.cos(ang),np.sin(ang)],axis=1)
  r=1/np.max(np.abs(v/np.array([1740.,1390.])),axis=1)
  groups.append(centre+v*(r+d)[:,None])
 pts=np.vstack(groups)
 last=np.arange(len(pts)-n,len(pts),dtype='int32')
 seg=np.vstack([segments,np.c_[last,np.roll(last,-1)]])
 t=tr.triangulate(dict(vertices=pts,segments=seg,holes=[centre]),'pQ')
 xz=t['vertices']
 grid=np.load(P/'survey/data/ridges.npz')
 u,v=(xz-[grid['x0'],grid['z0']]).T/grid['step']
 assert min(u.min(),v.min())>=0 and u.max()<grid['dm'].shape[1]-1 and v.max()<grid['dm'].shape[0]-1
 y=map_coordinates(grid['dm'].astype(float),[v,u],order=1)*.1
 y[:len(xy)]=edge[:,1]
 # Near the site, interpolate the residual between DSM and fitted terrain.
 orig=map_coordinates(grid['dm'].astype(float),[v[:len(xy)],u[:len(xy)]],order=1)*.1
 from scipy.spatial import cKDTree
 d0,ix=cKDTree(xy).query(xz[len(xy):])
 y[len(xy):]+=(edge[ix,1]-orig[ix])*np.exp(-(d0/106.)**2)
 xyz=np.rint(np.c_[xz[:,0],y,xz[:,1]]*100).astype('<i4')
 assert len(xyz)<65536
 tri=t['triangles'][:,[0,2,1]].astype('<u2')
 assert np.array_equal(xyz[:len(edge)],np.rint(edge*100))
 print('Context terrain',len(edge),'seam vertices',len(xyz),'posts',len(tri),'faces')
 return len(edge),xyz,tri
