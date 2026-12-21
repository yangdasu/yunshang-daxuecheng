// Collect accessible exterior viewpoints, not presumed surveyed door positions.
// Offline preprocessing keeps the runtime lookup cheap even on mobile devices.
const api=require('./api.cjs'),fs=require('node:fs'),assert=require('node:assert/strict')
const {campus,Navigation,tileAt,localFrame,indexOf,coord,campusData,ground,sites,bridgeSite,woodSite,siyaSite,dongSite,museumSite,guishan:G,baichuan:B}=api("export * from './src/world.js';export * from './src/navigation.js';export * from './src/survey.js';export * from './src/sites.js'")
const tree=require('node:zlib').inflateSync(Buffer.from(require('../spatial/directions.json')[0],'base64'))
const nav=new Navigation(campus()),data={},info=[]
const {hypot,atan2,max,min,sin,cos,PI}=Math
function center(p){let x=0,z=0;for(const t of p){x+=t[0];z+=t[1]}return [x/p.length,z/p.length]}
function landing(a,b,up=.048){return [...a,atan2(b[0]-a[0],a[1]-b[1]),up]}
function ft(f,u,w,a=0,b=0,up=.055){return landing(f.p(u,w),f.p(a,b),up)}
const primary={
 // Keep the walk between Shangzhi and Shangxin off the carriageway.
 B093b:ft(B,1240,257.24,1318,257.67,.084),
 B090b:ft(B,1244,161,1210,161,.135),B091a:ft(B,1314,155.21,1347,155.54,.137),
 GS:ft(siyaSite,4,136,0,55,.106),BM:ft(museumSite,-7.6,57,0,23,.116),
 BD:ft(dongSite,2.9,139,0,33,.144),G015:ft(bridgeSite,.3,54,0,-8,.035),
 B104:ft(woodSite,-.36,22,1,-30,.053),G14:ft(G,769,603,769,636,.147),
 G13:ft(G,783,542,783,503,.132),G15:ft(G,677,761,724,760,.144),
 B01:ft(B,846,216.1,848,164,.121),B10:ft(B,842.14,236,846.91,296,.193)
}
// Face the teaching porticos across the square, keeping the main approach clear.
for(const d of campusData.build.filter(d=>d.court)){
 const f=localFrame(d.court)
 const xy=(u,v)=>{const [x,z]=f.p(u,v);return {x,z}}
 for(const v of [22,19,16,14,12,11,10]){
  const pt=ft(f,0,v,0,0,.185)
  if(!validate(pt)||clearView(pt)<4.7)continue
  if(![-3.56,-1.78,0,1.78,3.56].every(u=>nav.segment(xy(u,1.24),xy(u,v),.48)))continue
  if(![-1.8,-.9,0,.9,1.8].every(u=>nav.segment(xy(u,v),xy(u,v+5.4),.52)))continue
  primary[d.id]=pt
  break
 }
}
for(const id of ['G22','G23']){
 const q=campusData.build.find(o=>o.id===id)
 const f=localFrame([...q.b[0].slice(0,3),q.y],id==='G23'?90:-90)
 primary[id]=ft(f,0,11.32,0,0,.205)
 primary[id==='G23'?'G179':'G181']=ft(f,3.03,-13,0,0,.09)
}
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
function validate(p){
 const [x,z,yaw]=p
 if(!nav.test(x,z,.48))return false
 const pt={x,z}
 if(!tree[indexOf(x,z)]||!nav.segment(pt,coord(indexOf(x,z)),.32))return false
 const dx=sin(yaw),dz=-cos(yaw)
 const test=(r,t)=>nav.segment(pt,{x:x+dx*r-dz*t,z:z+dz*r+dx*t},.33)
 return test(1.3,0)&&test(-.98,0)&&(test(0,1)||test(0,-1))
}
function clearView(p){
 const [x,z,yaw,pitch]=p,base={x,y:ground(x,z)+1.54,z}
 const dir={x:-Math.sin(yaw),z:Math.cos(yaw),y:-pitch*.85}
 return nav.camera(base,dir,5.16)
}
function save(e,p,how){
 let a=p.map(v=>+v.toFixed(6));assert(validate(a),e.id)
 data[e.id]=a;info.push([e.id,e.name||e.n,how,tileAt(a[0],a[1]),+ground(...a).toFixed(2)])
}
function locateBuilding(b){
 const ls=[],outer=b.p.flatMap(row=>row[0]),mid=center(outer)
 for(const [ring]of b.p){
  for(let j=0;j<ring.length;j++){
   const r=ring[j],s=ring[(j+1)%ring.length],dx=s[0]-r[0],dz=s[1]-r[1],L=hypot(dx,dz)
   if(L<2.91)continue
   const ux=dz/L,uz=-dx/L
   // The outer ring follows the positive orientation in plan x,z.
   for(let t of [.5,.365,.635,.24,.76,.12,.88]){
    const x=r[0]+t*dx,z=r[1]+t*dz
    const tx=x+ux*1.26,tz=z+uz*1.26
    const ideal=min(32,9+b.h*.91)
    for(let d of [ideal,18,27,15,11,8,5.2,37,44,3.8]){
     const q=[x+ux*d,z+uz*d],tile=tileAt(...q)
     if(!tile)continue
     const score=(tile===6?14:tile===2?1.6:0)+Math.abs(d-ideal)*.63+Math.abs(t-.5)*14-min(L,79)*.11-dist(q,mid)*.015
     ls.push({q:landing(q,[x,z],min(.166,.062+b.h/((d+6)*18))),score,tx,tz,d})
    }
   }
  }
 }
 ls.sort((a,b)=>a.score-b.score)
 let backup
 for(const {q,tx,tz}of ls){
  if(!validate(q)||clearView(q)<4.54)continue
  const [x,z]=q
  if(!backup)backup=q
  if(!nav.segment({x,z},{x:tx,z:tz},.12))continue
  return save(b,q,'立面')
 }
 if(backup)return save(b,backup,'外围')
 throw Error('No building ground '+b.id)
}
function locateLine(r){
 const lines=[]
 let len=0
 for(let i=1;i<r.p.length;i++){
  const a=r.p[i-1],b=r.p[i],d=dist(a,b)
  if(d<.01)continue
  lines.push([a,(b[0]-a[0])/d,(b[1]-a[1])/d,len,d]);len+=d
 }
 for(let allowGrass of [false,true]){
  for(let i=0;i<51;i++){
   const f=.5+(i%2?-1:1)*Math.ceil(i/2)*.0194
   const [a,ux,uz,base]=lines.find(row=>row[3]+row[4]+.001>=f*len)
   for(let k of r.s?[1,-1,0]:[0,1,-1]){
    const dr=k*(r.w*.5+(r.s||1.05)*.5)
    const x=a[0]+ux*(f*len-base)-uz*dr,z=a[1]+uz*(f*len-base)+ux*dr
    if(!tileAt(x,z)||(!allowGrass&&tileAt(x,z)===6))continue
    for(let side of [1,-1]){
     const q=[x,z,atan2(ux*side,-uz*side),-.076]
     if(validate(q))return save(r,q,k?'路侧':'路面')
    }
   }
  }
 }
 console.log('无可达地面',r.id,r.n)
}
for(const item of [...campusData.build,...campusData.lines]){
 if(['highway','boulevard'].includes(item.k))continue
 let p=primary[item.id]
 if(p&&validate(p)){save(item,p,'指定机位');continue}
 if(p)console.warn('调整',item.id)
 if(item.b)locateBuilding(item)
 else locateLine(item)
}
for(const [i,[name,no,x,z,width,u,v,kind]]of campusData.sites.named.entries()){
 const e={id:'P'+String(i+1).padStart(2,'0'),name}
 if(kind==='校门'){
  // Approach via the open lane, looking past the staffed booth.
  const north=e.id==='P06',f=localFrame(north?campusData.sites.northGate:campusData.sites.eastGate)
  const entry=north?ft(f,-4.8,27,-4.8,0,.112):ft(f,0,9.22,0,0,.134)
  save(e,entry,'校门外侧');continue
 }
 // Look diagonally down the open treads. The generic centre-facing
 // camera otherwise starts directly behind the crown of a planter.
 if(name==='临水台阶'){
  const entry=ft(localFrame(campusData.sites.seatSteps),-3.56,1.73,4.52,3.43,-.194)
  if(validate(entry)){save(e,entry,'景点');continue}
 }
 const candidates=[]
 for(let r=0;r<22;r+=1){
  for(let j=0;j<(r?24:1);j++){
   let pt=[u+r*Math.cos(PI*j/12),v+r*Math.sin(PI*j/12)]
   const p=landing(pt,[x,z],-.044)
   if(!tileAt(...pt)||!validate(p))continue
   const cost=r+(tileAt(...pt)===6?9:0)+(clearView(p)<4.16?8:0)
   candidates.push([cost,p])
  }
  if(candidates.some(c=>c[0]<r))break
 }
 candidates.sort((a,b)=>a[0]-b[0])
 if(candidates.length)save(e,candidates[0][1],'景点')
 else throw Error('No site '+e.name)
}
const counts={}
for(let row of info)counts[row[2]]=(counts[row[2]]||0)+1
fs.mkdirSync('build',{recursive:true})
fs.writeFileSync('spatial/spots.json',JSON.stringify(data))
fs.writeFileSync('build/spots.json',JSON.stringify(info))
console.log('可达地面',info.length,'处',counts)
