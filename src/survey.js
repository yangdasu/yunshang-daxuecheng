import links from '../spatial/approaches.json'
import land from '../spatial/land.json'
import hills from '../spatial/hills.json'
import data from '../spatial/campus.json'
import raster from '../spatial/access.json'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
const unpack=v=>unzlibSync(Uint8Array.from(atob(v),x=>x.charCodeAt(0)))
const {v:V,t:T}=land,raw=unpack(land.bin)
export const plane={pts:new Int32Array(raw.buffer,raw.byteOffset,V*3),faces:new Uint32Array(raw.buffer,raw.byteOffset+12*V,T*3),shade:raw.subarray(12*(V+T),12*(V+T)+V),ix:raw.subarray(12*(V+T)+V),V,T,mats:land.mat}
const ridgeData=unpack(hills.bin)
export const ridges={
 vertices:new Int32Array(ridgeData.buffer,ridgeData.byteOffset,3*hills.v),
 triangles:new Uint16Array(ridgeData.buffer,ridgeData.byteOffset+12*hills.v,3*hills.faces),
 count:hills.v,joined:hills.joined
}
export const campusData=data, dossier=data.sites, access={...raster,grid:unpack(raster.bin)}
const doorCells=new Map()
for(const {e,t,half,slope} of links){
 // Reprice grass cells with centres inside the path. Never open blocked cells.
 const {width,step,grid}=access
 const i=Math.round((e.x-access.x)/step),j=Math.round((e.z-access.z)/step)
 const r=Math.ceil((t*1.15+half)/step)+1
 for(let a=i-r;a<=i+r;a++)for(let c=j-r;c<=j+r;c++){
  const k=a+c*width
  if(!grid[k]&&Math.abs(i-a)<=2&&Math.abs(j-c)<=2){
   if(!doorCells.has(k))doorCells.set(k,[])
   doorCells.get(k).push(e)
  }
  if(grid[k]!==6)continue
  const x=access.x+a*step-e.x,z=access.z+c*step-e.z
  const d=x*e.dx+z*e.dz
  if(d>=.19&&d<=t&&Math.abs(z*e.dx-x*e.dz-slope*Math.max(0,d-1.6))<=half)grid[k]=1
 }
}
const deg=Math.PI/180
export function localFrame(set,twist=0) {
 const [x,z,theta,y=0]=set,a=(theta+twist)*deg,c=Math.cos(a),s=Math.sin(a)
 return {x,z,y,a,c,s,
  p:(u=0,v=0)=>[x+u*c-v*s,z+u*s+v*c],
  v:(u,h,v)=>[x+u*c-v*s,h+y,z+u*s+v*c],
  local:(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s],
  apply:(b,u=0,v=0,h=0)=>b.frameAt(x+u*c-v*s,y+h,z+u*s+v*c,-a)}
}
export const bridgeSite=localFrame(dossier.bridge,90),siyaSite=localFrame(dossier.siya,90),
 dongSite=localFrame(dossier.dong,180),museumSite=localFrame(dossier.museum),woodSite=localFrame(dossier.wood),
 guishan=localFrame(dossier.project.zones.G),baichuan=localFrame(dossier.project.zones.B),west=localFrame(dossier.project.zones.W)
export const fields=data.track.map(t=>localFrame([...t.f,t.z]))
// Both the mesh and foot placement use the same local L-shaped footprint.
export const bendSite=localFrame(dossier.bend)
export const [, , , , northArm,eastArm,bendWidth]=dossier.bend
export const bendHalf=bendWidth/2
function onBend(x,z){
 if(Math.abs(x-bendSite.x)>northArm+bendWidth||Math.abs(z-bendSite.z)>northArm+bendWidth)return false
 const [u,v]=bendSite.local(x,z)
 return (Math.abs(u)<=bendHalf&&v>=-northArm&&v<=bendHalf)||
        (Math.abs(v)<=bendHalf&&u>=0&&u<=eastArm)
}
// Local frames follow the imagery. Walking, collision and rendering use the
// same bounds in metres. Heights and tread counts are photographic estimates.
export const gallery=localFrame(dossier.gallery),pier=localFrame(dossier.pier),seatSteps=localFrame(dossier.seatSteps)
export const shoreDecks=[
 {frame:gallery,half:6.86,back:2.96,front:2.96,height:.065},
 {frame:pier,half:3.2,back:6.89,front:6.89,height:.065},
 {frame:seatSteps,half:7.83,back:2.505,front:4.175,height:.075,top:.125,count:6,rise:.12}
]
export function shoreFloor(x,z){
 for(const d of shoreDecks){
  const f=d.frame
  if(Math.abs(x-f.x)>11||Math.abs(z-f.z)>11)continue
  const [u,v]=f.local(x,z)
  if(Math.abs(u)>d.half||v< -d.back||v>d.front)continue
  const steps=d.count&&v>d.top?Math.min(d.count,Math.ceil((v-d.top)*d.count/(d.front-d.top))):0
  return f.y+d.height-(steps?steps*d.rise:0)
 }
 return null
}
// Spatially index the exact triangles drawn by WebGL. Continuous barycentric ground, even at curved curbs.
const {pts:P,faces:F}=plane
const dim=246,inv=1/15,bins=new Array(dim*198),cell=(x,z)=>Math.floor((z+1540)*inv)*dim+Math.floor((x+1200)*inv)
for(let i=0;i<3*T;i+=3){
 let a=F[i],b=F[i+1],c=F[i+2],u=Math.min(P[a],P[b],P[c])*.01,v=Math.max(P[a],P[b],P[c])*.01
 a+=2*V;b+=2*V;c+=2*V
 let m=cell(u,Math.min(P[a],P[b],P[c])*.01),n=cell(v,Math.max(P[a],P[b],P[c])*.01)
 const w=(n-m)%dim
 for(let j=m;j<=n;j+=dim)for(let k=j;k<=j+w;k++)(bins[k]??=[]).push(i)
}
function portalHeight(x,z){
 const [u,v]=guishan.local(x,z)
 for(const [i,j,e]of [[640,509,-2],[613,747,1.65]]){
  if(Math.abs(u-i)<21&&Math.abs(v-j)<5)return e+(v-j)*.0154
 }
 return -8
}
export function surface(x,z,material=false){
 const pack=bins[cell(x,z)];if(!pack)return material?null:portalHeight(x,z)
 for(let j=0;j<pack.length;j++){
  const i=pack[j],a=F[i],b=F[i+1],c=F[i+2]
  const ux=P[b]-P[a],uz=P[b+2*V]-P[a+2*V],vx=P[c]-P[a],vz=P[c+2*V]-P[a+2*V],dx=x*100-P[a],dz=z*100-P[a+2*V]
  const det=ux*vz-uz*vx,t=(dx*vz-dz*vx)/det
  if(t<-.000015||t>1.000015)continue
  const r=(ux*dz-uz*dx)/det
  if(r>=-.000015&&r+t<=1.000015)return material?plane.mats[plane.ix[i/3]]:(P[a+V]+(P[b+V]-P[a+V])*t+(P[c+V]-P[a+V])*r)*.01
 }
 return material?null:portalHeight(x,z)
}
export function tileAt(x,z){
 let i=Math.round((x-raster.x)/raster.step),j=Math.round((z-raster.z)/raster.step)
 const val=i>=0&&i<raster.width&&j>=0&&j<raster.height?access.grid[i+j*raster.width]:0
 // Cells at the edge of the lake can cover water as well as dry decking.
 if(x>1280&&x<1464&&z> -172&&z< -31){
  if(shoreFloor(x,z)!==null)return 1
  const [u,v]=woodSite.local(x,z)
  if(Math.abs(u)<=woodEdge&&Math.abs(v)<=woodFoot)return 1
  if(val&&surface(x,z)<-27.56)return 0
 }
 if(val)return val
 // A 1.35 m cell may straddle the facade at a door mat. Resolve just
 // the exterior strip against the actual wall plane and paving footprint.
 const doors=doorCells.get(i+j*access.width)
 if(doors)for(const e of doors){
  const u=x-e.x,v=z-e.z,d=u*e.dx+v*e.dz
  if(d>=.58&&d<=1.46&&Math.abs(v*e.dx-u*e.dz)<=1.08&&surface(x,z,true)==='meadow')return 1
 }
 if(onBend(x,z))return 1
 // A 1.35 m navigation cell can straddle the lake and the deck or a
 // doorway and its exterior landing. Use the actual surfaces in these cells.
 if(Math.abs(x-woodSite.x)<23&&Math.abs(z-woodSite.z)<32){
  const [u,v]=woodSite.local(x,z)
  if(Math.abs(u)<2.39&&Math.abs(v)<woodFoot)return 1
 }
 if(Math.abs(x-museumSite.x)<34&&Math.abs(z-museumSite.z)<34){
  const [u,v]=museumSite.local(x,z)
  if(Math.abs(u)<9.97&&v>25.35&&v<32)return 1
 }
 for(const {f,half,v,kind,n}of otherEntries){
  if(Math.abs(x-f.x)>66||Math.abs(z-f.z)>66)continue
  const [u,w]=f.local(x,z)
  if(Math.abs(u)<half-.14&&w<v&&w>(kind==='湖侧'?36.72:n===9?51.65:34.92))return 1
 }
 return 0
}
// One bridge profile for the visible timber deck, the two ramps and foot placement.
export const woodEdge=2.66,woodEnd=29.13,woodFoot=33.35
export function rampY(u,v){
 const t=(Math.abs(v)-woodEnd)/(woodFoot-woodEnd)
 if(t<=0)return woodSite.y+.146
 const end=surface(...woodSite.p(u,Math.sign(v)*woodFoot))+.008
 return (1-t)*(woodSite.y+.146)+t*end
}
// The centre stairs return around both ends of the top landing. Each
// rectangular tread is also used for modelling in quads.js. Photo estimates.
export const teachingPorches=data.build.filter(d=>d.court).map(d=>{
 const f=localFrame(d.court),depth=d.court[5]+1.65
 const width=(d.court[4]-9.74+6.91)*.282-.96
 // B08 has a shallow canopy. Extend the landing past its outer columns.
 const front=Math.max(5.14,depth+.78)
 const treads=[0,1,2].map(i=>({half:width-.38*i,front:front-.38*i,y:.024+.115*i}))
 return {id:d.id,f,treads}
})
export function ground(x,z){
 for(const {f,treads} of teachingPorches){
  if(Math.abs(x-f.x)>9||Math.abs(z-f.z)>9)continue
  const [u,v]=f.local(x,z)
  if(v<0)continue
  for(let i=treads.length-1;i>=0;i--){
   const t=treads[i]
   if(Math.abs(u)<=t.half&&v<=t.front)return f.y+t.y+.024
  }
 }
 if(onBend(x,z))return bendSite.y+.024
 if(x>1300&&x<1390&&z> -112&&z< -40){
  const y=shoreFloor(x,z)
  if(y!==null)return y+.024
 }
 // Bridge decks and stairways are a second level separate from the road and shoreline.
 if(Math.abs(x-bridgeSite.x)<45&&Math.abs(z-bridgeSite.z)<36){
  let [u,v]=bridgeSite.local(x,z)
  if(Math.abs(u)<8.82&&Math.abs(v)<33.35)return .049
 }
 if(Math.abs(x-woodSite.x)<23&&Math.abs(z-woodSite.z)<32){
  let [u,v]=woodSite.local(x,z)
  if(Math.abs(u)<=woodEdge&&Math.abs(v)<woodFoot)return rampY(u,v)+.014
 }
 for(const [o,half,front,top,n,h,back,rise=0] of stairs){
  if(Math.abs(x-o.x)>118||Math.abs(z-o.z)>118)continue
  let [u,v]=o.local(x,z)
  if(Math.abs(u)<=half&&v<front&&v>=back){
   return o.y+rise+Math.min(n,Math.ceil((front-v)/((front-top)/n)))*h+.024
  }
 }
 return surface(x,z)+.024
}
export const forecourt=[
 [siyaSite,42,89.4,87.96,4,.1125,81.65,0],
 [siyaSite,42,81.65,80.21,4,.1125,73.4,.45],
 [siyaSite,42,73.4,71.96,4,.1125,52,.90]
]
// The white characters belong only on the lower three flights at Dongqing.
export const redCourt=[
 [dongSite,43,83.00,80.12,8,.15,79.39,0],
 [dongSite,43,79.39,76.51,8,.15,75.78,1.2],
 [dongSite,43,75.78,73.26,7,.15,72.53,2.4],
 [dongSite,43,72.53,70.73,5,.15,28,3.45]
]
// The 2026 floor guides show three secondary external approaches
// at Dongqing and two at Siya. Only the external approaches and their stair profiles are modelled.
export const otherEntries=[
 {f:localFrame(dossier.dong),half:12.1,v:46.76,landing:38.11,start:-.70,h:4.2,n:30,back:32.9,kind:'湖侧'},
 ...[-1,1].map(k=>({f:localFrame(dossier.dong,180-k*90),half:7.68,v:43.92,landing:35.72,start:0,h:4.2,n:26,back:32,kind:k<0?'东':'西'})),
 ...[-1,1].map(k=>({f:localFrame(dossier.siya,90-k*90),half:9.59,v:57.9,landing:54.66,start:0,h:1.35,n:9,back:49,kind:k<0?'北':'南'}))
]
export function splitSteps(e){
 const {f,half,v,landing,start,h,n,back}=e
 if(n<12)return [[f,half,v,landing,n,(h-start)/n,back,start]]
 const mid=(v+landing)*.5
 return [[f,half,v,mid+.414,n/2,(h-start)/n,mid-.414,start],
         [f,half,mid-.414,landing,n/2,(h-start)/n,back,(start+h)*.5]]
}
export const stairs=[
 ...otherEntries.flatMap(splitSteps),
 ...forecourt,...redCourt,
 [museumSite,10,32,29.6,6,.125,19]
]
export function indoor(p){
 const [u,v]=siyaSite.local(p.x,p.z);return Math.abs(u)<12.5&&v>=59.7&&v<77.7
}
export function inBridge(x,z,r=0){
 const [u,v]=bridgeSite.local(x,z)
 return Math.abs(u)<8.54-r&&Math.abs(v)<33.63
}
