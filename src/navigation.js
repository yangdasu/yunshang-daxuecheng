import {ground,sites} from './sites.js'
import {access,tileAt} from './survey.js'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import fields from '../spatial/directions.json'
export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x)),hypot=Math.hypot
const cell=12,{width:W,height:H,step:gridW,x:X,z:Z}=access
const none=[]
export const around=[1,W+1,W,W-1,-1,-W-1,-W,1-W]
export const posOf=i=>({x:sites[i].token[0],z:sites[i].token[1]})
export const coord=k=>({x:X+k%W*gridW,z:Z+Math.floor(k/W)*gridW})
export const indexOf=(x,z)=>Math.round((x-X)/gridW)+Math.round((z-Z)/gridW)*W
// Cost in equivalent metres. Use horizontal distance so diagonal links,
// straight shortcuts and the underlying route all price the same slope.
export const surfaceCost=tile=>tile===6?5.2:tile===2?1.2:1
export function gradeCost(run,rise){
 return Math.min(3.4*run,Math.max(0,Math.abs(rise)-.055*run)*10)
}
export function contains(o,x,z,r){
 const a=x-o.x,b=z-o.z
 return Math.abs(a*o.c+b*o.s)<o.u+r&&Math.abs(b*o.c-a*o.s)<o.v+r
}
export function getZone(x,z){
 let best=0,d=Infinity
 sites.forEach((s,i)=>{
  const n=Math.min(hypot(s.x-x,s.z-z),hypot(s.token[0]-x,s.token[1]-z),hypot(s.pose[0]-x,s.pose[1]-z))
  if(n<d){d=n;best=i}
 })
 return best
}
// Six reverse shortest-path trees are baked with the same oriented colliders and ground steps as walking.
// A tree is expanded on demand. Only the most recently selected destination uses memory.
export class Navigation{
 constructor(city){
  this.city=city;this.lookup=new Map()
  this.farRoofs=new Map()
  for(const o of city.airRoofs||[]){
   for(let i=Math.floor((o.minX-1)/cell);i<=Math.floor((o.maxX+1)/cell);i++)
    for(let j=Math.floor((o.minZ-1)/cell);j<=Math.floor((o.maxZ+1)/cell);j++){
     const k=i*2000+j
     if(!this.farRoofs.has(k))this.farRoofs.set(k,[])
     this.farRoofs.get(k).push(o)
    }
  }
  for(const o of city.bounds){
   const {x,z,w,d}=o
   for(let i=Math.floor((x-w*.5-1.5)/cell);i<=Math.floor((x+w*.5+1.5)/cell);i++)
    for(let j=Math.floor((z-d*.5-1.5)/cell);j<=Math.floor((z+d*.5+1.5)/cell);j++){
     let k=i*2000+j;if(!this.lookup.has(k))this.lookup.set(k,[]);this.lookup.get(k).push(o)
    }
  }
 }
 roofHeight(x,z){
  let h=-Infinity
  for(const o of this.farRoofs.get(Math.floor(x/cell)*2000+Math.floor(z/cell))||none){
   if(h>=o.h)continue
   let inside=false
   for(const ring of o.rings){
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
     const [a,b]=ring[i],[c,d]=ring[j]
     if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
    }
   }
   if(inside)h=o.h
  }
  return h
 }
 shapes(x,z){return this.lookup.get(Math.floor(x/cell)*2000+Math.floor(z/cell))||none}
 test(x,z,r=.28,y=ground(x,z)){
  if(!tileAt(x,z))return false
  for(let o of this.shapes(x,z))if(o.h>y+.165&&o.base<y+1.7&&contains(o,x,z,r))return false
  return true
 }
 step(pos,dx,dz){
  const len=hypot(dx,dz)
  if(!len)return 0
  const k=Math.max(1,Math.ceil(len/.132)),a=dx/k,b=dz/k
  let moved=0
  for(let i=0;i<k;i++){
   let x=pos.x,z=pos.z,old=ground(x,z)
   const allow=(u,v)=>{const h=ground(u,v);return Math.abs(h-old)<.283&&this.test(u,v,.28,h)}
   if(allow(x+a,z+b)){pos.x+=a;pos.z+=b}
   else if(a&&allow(x+a,z))pos.x+=a
   else if(b&&allow(x,z+b))pos.z+=b
   moved+=hypot(pos.x-x,pos.z-z)
  }
  return moved
 }
 camera(base,dir,distance){
  for(let i=.22;i<distance;i+=.128){
   let x=base.x+i*dir.x,z=base.z+i*dir.z,y=base.y+i*dir.y
   if(ground(x,z)>y-.205)return Math.max(.12,i-.12)
   for(const o of this.shapes(x,z))if(o.h>y-.116&&o.base<y+.08&&contains(o,x,z,.22))return Math.max(.12,i-.22)
  }
  return distance
 }
 segment(a,b,r=.365,maxCost=Infinity){
  const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz),n=Math.ceil(d/.128)
  if(!n)return true
  let prev=ground(a.x,a.z),cost=0,base=prev,from=0
  const stride=Math.max(1,Math.round(gridW*n/d))
  for(let k=1;k<=n;k++){
   let x=a.x+dx*k/n,z=a.z+dz*k/n,h=ground(x,z)
   if(Math.abs(prev-h)>.275||!this.test(x,z,r,h))return false
   if(maxCost<Infinity){
    const c=tileAt(x,z)
    cost+=surfaceCost(c)*d/n
    // Accumulate over roughly one grid cell, independent of step frequency.
    if(k-from>=stride||k===n){
     cost+=gradeCost((k-from)*d/n,h-base)
     base=h;from=k
    }
    if(cost>maxCost)return false
   }
   prev=h
  }
  return true
 }
 path(start,end){
  const range=hypot(start.x-end.x,start.z-end.z)
  if(range<95&&this.segment(start,end,.309,range*1.21+1.5))return [start,end]
  const id=sites.findIndex(o=>hypot(o.token[0]-end.x,o.token[1]-end.z)<.015)
  if(id<0||!fields[id])return this.segment(start,end,.285)?[start,end]:[]
  if(this.treeId!==id){
   this.treeId=id
   const raw=atob(fields[id]),arr=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)arr[i]=raw.charCodeAt(i)
   this.tree=unzlibSync(arr)
  }
  const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
  const grid=this.tree,k=indexOf(start.x,start.z)
  const nodes=[{x:start.x,z:start.z,cost:0}]
  let cur=-1
  for(let r=0;r<=15&&cur<0;r++){
   let best=Infinity
   for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    if(Math.max(Math.abs(i),Math.abs(j))!==r)continue
    const u=k+i+j*W
    if(!grid[u])continue
    const p=coord(u),d=dist(start,p)
    if(d<best&&this.segment(start,p,.28)){best=d;cur=u}
   }
  }
  if(cur<0)return []
  let lastHeight=ground(start.x,start.z),lastCost=surfaceCost(tileAt(start.x,start.z))
  function append(p){
   const last=nodes.at(-1),run=dist(p,last),h=ground(p.x,p.z),v=surfaceCost(tileAt(p.x,p.z))
   p.cost=last.cost+run*(lastCost+v)*.5+gradeCost(run,h-lastHeight)
   lastHeight=h;lastCost=v
   nodes.push(p)
  }
  for(let n=0;n<10000;n++){
   const direction=grid[cur]
   if(!direction)return []
   append(coord(cur))
   if(direction===9)break
   cur+=around[direction-1]
  }
  append({...end})
  const route=[nodes[0]]
  for(let i=0;i<nodes.length-1;){
   const a=nodes[i]
   let j=Math.min(i+42,nodes.length-1)
   while(j>i+1&&!this.segment(a,nodes[j],i?.344:.28,1.045*(nodes[j].cost-a.cost)+.95)){
    j-=Math.max(1,Math.floor((j-i)*.21))
   }
   if(j===i+1&&!this.segment(a,nodes[j],.28))return []
   route.push(nodes[j]);i=j
  }
  return route
 }
}
