import * as T from 'three';
export const TAU=Math.PI*2,pi=Math.PI,sn=Math.sin,cs=Math.cos;
let seed=9421
export const rnd=(lo=0,hi=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return lo+(hi-lo)*seed/4294967296}
export const mats={promenade:[9.6],plain:[0],metal:[0],light:[0],glass:[6,3.55],skyglass:[6,3.7],warmglass:[6,3.7],snow:[5],wood:[3,6],cotton:[.6],terra:[5.1,5],roof:[5.1,5],tiled:[5.1,5],concrete:[4],stone:[3.6],paving:[5.4],stucco:[6],bricks:[4],cedar:[5],brickwalk:[4],snowplaza:[7],walk:[6.5],meadow:[27.45],grains:[9],rubble:[9],snowRoad:[12],piazza:[5],netting:[2,2],tilewall:[4.56,4.5],limestone:[8.8,4.65],sandstone:[8.36,4.08],atriumglass:[7.56,8.23],goldenTile:[3.9,4.4],mortise:[6.3,2.55],woodcap:[5],pitch:[12],shine:[6,3.55],forest:[53],turf:[7],asphalt:[9],redtrack:[6],lake:[7],screen:[2],weave:[1.3],leaf:[0],winter:[0],needles:[0],glow:[0],ao:[0]};
export const foliage=['leaf','winter','needles','blossom'];
const colorCache=new Map(),indexMap=new Map();
const color=(s)=>{if(!colorCache.has(s))colorCache.set(s,new T.Color(s));return colorCache.get(s)}
const v=new T.Vector3(),n=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion(),m4=new T.Matrix4(),norm=new T.Matrix3(),temp=new T.Vector3();
let counter=0
export class City{
 constructor(){
  seed=9421
  this.scene=new T.Group();this.scene.name='贵州民族大学';
  this.surfaces=[];this.bounds=[];this.entries=[];this.landmarks=[];this.roads=[];this.plants=[];this.lamps=[];this.stairs=[];this.skyline=[];
  this.mat=new Map();this.active=null;this.data=new Map();this.geo=new Map();this.frame=new T.Matrix4();this.custom=false
  this.root=new T.Matrix4();this.zone('场地')
 }
 zone(name){
  this.flush()
  this.active=new T.Group();this.active.name=name;this.scene.add(this.active);
  this.frame.copy(this.root);this.custom=!this.root.equals(new T.Matrix4());return this
 }
 material(id){
  if(!this.mat.has(id)){let a=new T.MeshLambertMaterial({vertexColors:true});a.name=id;this.mat.set(id,a)}
  return this.mat.get(id)
 }
 batch(s){
  if(!this.data.has(s))this.data.set(s,{pos:[],norm:[],uv:[],col:[],idx:[]})
  return this.data.get(s)
 }
 flush(){
  for(const [key,b] of this.data){
   if(!b.idx.length)continue;const g=new T.BufferGeometry();
   for(const [name,arr,k] of [['position',b.pos,3],['normal',b.norm,3],['uv',b.uv,2],['color',b.col,3]]){
    g.setAttribute(name,new T.Float32BufferAttribute(arr,k))
   }
   g.setIndex(b.idx);g.computeBoundingSphere();
   let m=new T.Mesh(g,this.material(key));m.name=this.active.name+' · '+key
   m.castShadow=!['ao','glow','edging','lake','meadow','asphalt','snowplaza','turf','redtrack','walk','brickwalk'].includes(key)
   m.receiveShadow=!['ao','glow'].includes(key)
   this.active.add(m);counter+=b.idx.length/3
  }
  this.data.clear()
 }
 origin(o,sx=1,sy=1,sz=1){
  this.root.identity()
  if(o)this.root.makeRotationY(-o.a).scale(new T.Vector3(sx,sy,sz)).setPosition(o.x,o.y,o.z)
  this.frame.copy(this.root);this.custom=!!o;return this
 }
 worldLamp(x,y,z,size,type){const p=this.place(x,y,z);this.lamps.push([p.x,p.y,p.z,size,type])}
 frameAt(x,y,z,ang=0){
  this.frame.makeRotationY(ang);this.frame.setPosition(x,y,z);this.frame.premultiply(this.root);this.custom=true;return this
 }
 place(x,y,z){return new T.Vector3(x,y,z).applyMatrix4(this.frame)}
 rect(x,z,a,d,kind='建筑',h=25,py=-1){
  let pt=this.place(x,0,z),el=this.frame.elements,ax=Math.abs(el[0])*a+Math.abs(el[8])*d,bz=Math.abs(el[2])*a+Math.abs(el[10])*d;
  let sx=Math.hypot(el[0],el[2]),sz=Math.hypot(el[8],el[10])
  this.bounds.push({x:pt.x,z:pt.z,w:ax,d:bz,h:h*el[5]+pt.y,base:py*el[5]+pt.y,kind,u:a*sx*.5,v:d*sz*.5,c:el[0]/sx,s:el[2]/sx})
 }
 // Vertices are ordered from the lower left when looking at the visible face.
 quad(a,b,c,d,col='#fff',id='plain',uv=null,sides=false,customN=null,shade=0){
  let bt=this.batch(id),p=bt.pos.length/3,co=color(col),sz=mats[id]||[0]
  n.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  w.set(d[0]-a[0],d[1]-a[1],d[2]-a[2])
  if(!uv){let u=sz[0]?n.length()/sz[0]:1,tt=sz[0]?w.length()/(sz[1]||sz[0]):1;uv=[0,0,u,0,u,tt,0,tt]}
  if(customN)n.fromArray(customN)
  else n.cross(w).normalize()
  if(n.lengthSq()<.1){n.fromArray(c).sub(v.fromArray(a)).cross(w).normalize();if(n.lengthSq()<.1)n.set(0,1,0)}
  if(this.custom)n.transformDirection(this.frame)
  let i=0;for(let P of [a,b,c,d]){
   v.fromArray(P);if(this.custom)v.applyMatrix4(this.frame)
   bt.pos.push(v.x,v.y,v.z);bt.norm.push(n.x,n.y,n.z)
   let f=i<2?1-shade:1;bt.col.push(co.r*f,co.g*f,co.b*f);i++
  }
  bt.uv.push(...uv);bt.idx.push(p,p+1,p+2,p,p+2,p+3)
  if(sides)bt.idx.push(p+2,p+1,p,p+3,p+2,p)
 }
 plane(x,y,z,a,d,c='#ffffff',s='plain',ang=0,uv=null){
  const X=cs(ang)*a/2,Z=-sn(ang)*a/2,XZ=sn(ang)*d/2,ZZ=cs(ang)*d/2
  this.quad([x-X+XZ,y,z-Z+ZZ],[x+X+XZ,y,z+Z+ZZ],[x+X-XZ,y,z+Z-ZZ],[x-X-XZ,y,z-Z-ZZ],c,s,uv)
 }
 front(x,y,z,a,h,c='#ffffff',s='plain',ang=0,uv=null,shade=0){
  const X=cs(ang)*a*.5,Z=-sn(ang)*a*.5,l=y-h/2,u=y+h/2
  this.quad([x-X,l,z-Z],[x+X,l,z+Z],[x+X,u,z+Z],[x-X,u,z-Z],c,s,uv,false,null,shade)
 }
 ao(x,y,z,w,d,f=.7,ang=0){this.plane(x,y+.006,z,w,d,new T.Color(f,f,f),'ao',ang)}
 card(x,y,z,a,h,ang,s,tip=.15,co='#ffffff'){
  const X=cs(ang)*a*.5,Z=-sn(ang)*a*.5,l=y,u=y+h,dx=sn(ang)*h*tip,dz=cs(ang)*h*tip;
  this.quad([x-X,l,z-Z],[x+X,l,z+Z],[x+X+dx,u,z+Z+dz],[x-X+dx,u,z-Z+dz],co,s,null,false,[sn(ang)*.29,.85,cs(ang)*.29],.34)
 }
 // solid box, per-face UVs in metres
 box(x,y,z,a,h,d,c='#fff',s='plain',yaw=0,tilt=0,roll=0,shade=.065){
  if(yaw||tilt||roll){
   q.setFromEuler(new T.Euler(tilt,yaw,roll,'YXZ'));m4.compose(v.set(x,y,z),q,w.set(a,h,d));
   return this.prim('box',m4,c,s,8,[a,h,d],shade)
  }
  let x0=x-a/2,x1=x+a/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2
  const A=[x0,y0,z1],B=[x1,y0,z1],C=[x1,y1,z1],D=[x0,y1,z1],E=[x1,y0,z0],F=[x0,y0,z0],G=[x0,y1,z0],H=[x1,y1,z0]
  this.quad(A,B,C,D,c,s,null,false,null,shade)
  this.quad(E,F,G,H,c,s,null,false,null,shade)
  this.quad(B,E,H,C,c,s,null,false,null,shade)
  this.quad(F,A,D,G,c,s,null,false,null,shade)
  this.quad(D,C,H,G,c,s)
  this.quad(F,E,B,A,c,s)
 }
 prim(kind,mat,co,tex,seg,dimensions,shade=.03,fac=1){
  const name=kind+'_'+seg+'_'+fac.toFixed(2)
  if(!this.geo.has(name)){
   let g=kind==='ball'?new T.SphereGeometry(1,seg,Math.max(4,Math.floor(seg*.63))):kind==='box'?new T.BoxGeometry(1,1,1):new T.CylinderGeometry(fac,1,1,seg,1)
   this.geo.set(name,g)
  }
  const g=this.geo.get(name),p=g.attributes.position,u=g.attributes.uv,f=g.attributes.normal,bt=this.batch(tex),off=bt.pos.length/3,clr=color(co)
  let sz=mats[tex]||[0],uu=sz[0]?((kind==='cyl'?Math.PI:1)*dimensions[0])/sz[0]:1,vv=sz[0]?dimensions[1]/(sz[1]||sz[0]):1
  if(this.custom)mat.premultiply(this.frame)
  norm.getNormalMatrix(mat)
  for(let j=0;j<p.count;j++){
   n.fromBufferAttribute(f,j).applyMatrix3(norm).normalize()
   v.fromBufferAttribute(p,j);let sh=(kind==='ball'?v.y*.5+.5:v.y+.5)*shade+1-shade
   v.applyMatrix4(mat)
   bt.pos.push(v.x,v.y,v.z);bt.norm.push(n.x,n.y,n.z)
   bt.uv.push(u.getX(j)*uu,u.getY(j)*vv);bt.col.push(clr.r*sh,clr.g*sh,clr.b*sh)
  }
  for(let i of g.index.array)bt.idx.push(off+i)
 }
 ball(x,y,z,r,h,d,c,s='plain',seg=9){
  m4.makeScale(r,h,d);m4.setPosition(x,y,z);this.prim('ball',m4,c,s,seg,[2*r,2*h,2*d],.20)
 }
 pole(x,y,z,r,h,c,s='plain',r2=r,seg=10){
  m4.makeScale(r,h,r);m4.setPosition(x,y,z)
  this.prim('cyl',m4,c,s,seg,[r*2,h,r*2],.14,r2/r)
 }
 rod(a,b,r,c,s='plain',r2=r,seg=8,square=false){
  temp.fromArray(b).sub(v.fromArray(a));let L=temp.length();if(L<.00001)return
  q.setFromUnitVectors(n.set(0,1,0),temp.normalize())
  m4.compose(v.lerp(w.fromArray(b),.5),q,n.set(r,L,r))
  this.prim(square?'box':'cyl',m4,c,s,seg,[r*2,L,r*2],.05,r2/r)
 }
 bar(a,b,r,c,s='plain'){this.rod(a,b,r,c,s,r,8,true)}
 end(){this.flush();return this}
}
