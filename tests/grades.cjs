const fs=require('node:fs'),assert=require('node:assert/strict')
const {campus,Navigation,campusData,ground,surface,gradeCost,guishan}=require('../tools/api.cjs')("export * from './src/world.js';export * from './src/navigation.js';export * from './src/survey.js';export * from './src/sites.js'")
const nav=new Navigation(campus()),rows=[]
function profile(id,p,offset){
 // Offset the polyline before measuring distance. Offsetting samples after a
 // tight turn can turn a metre of chainage into several metres of pavement.
 if(offset)p=p.map(([x,z],i)=>{
  const [a,b]=p[Math.max(i-1,0)],[c,d]=p[Math.min(i+1,p.length-1)]
  const scale=offset/(Math.hypot(c-a,d-b)||1)
  return [x-(d-b)*scale,z+(c-a)*scale]
 })
 let s=0,next=0,last
 for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,d=Math.hypot(dx,dz)
  if(!d)continue
  for(;next<=s+d;next++){
   const u=x+(dx*(next-s))/d,v=z+(dz*(next-s))/d,h=ground(u,v)
   if(!nav.test(u,v,.28,h)){last=null;continue}
   // Bridge decks and steps are checked against their own geometry in entries.cjs.
   if(Math.abs(surface(u,v)+.024-h)>.001){last=null;continue}
   const g=last?(h-last.h)*100:null
   if(last)rows.push({id,offset,s:next,x:u,z:v,h,g:Math.abs(g),k:last.g==null?null:Math.abs(g-last.g)})
   last={g,h}
  }
  s+=d
 }
}
for(const l of campusData.lines){
 if(l.t||l.k==='highway')continue
 const off=Math.min(l.w*.31,3)
 for(const a of [0,-off,off])profile(l.id,l.p,a)
}
const axis=rows.filter(r=>!r.offset)
function stats(set){
 const a=set.map(x=>x.g).sort((a,b)=>a-b)
 return {samples:a.length,p99:a[Math.floor(.99*a.length)],peak:a.at(-1),over10:a.filter(g=>g>10).length}
}
console.table({axis:stats(axis),all:stats(rows)})
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(rows))
assert.ok(rows.length>103000&&axis.length>34000)
assert.ok(stats(rows).over10<30)
assert.ok(stats(rows).peak<12.1)
for(const id of ['B058','B192','B101']){
 const road=rows.filter(r=>r.id===id)
 assert.ok(road.length>40&&stats(road).peak<9,id)
}
const ring=axis.filter(r=>r.id==='G001').map(r=>r.h)
assert.ok(Math.max(...ring)-Math.min(...ring)>40,'Guishan relief')
const h=(u,v)=>surface(...guishan.p(u,v))
assert.ok(h(629,790)-h(608,790)>4,'Siya Road retaining wall')
assert.equal(gradeCost(1,.04),0)
assert.ok(gradeCost(1,.14)>gradeCost(1,.08))
assert.ok(Math.abs(gradeCost(Math.SQRT2,-.1*Math.SQRT2)/Math.SQRT2-gradeCost(1,.1))<1e-6)
console.log('PASS road profiles, relief and routing costs')
