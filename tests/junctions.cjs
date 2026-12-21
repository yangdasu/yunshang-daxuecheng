const assert=require('node:assert/strict')
const {campusData,course,laneDashes,surface,crossings}=require('../tools/api.cjs')(
 "export * from './src/land.js';export * from './src/survey.js';export * from './src/junctions.js';export * from './src/crossings.js'")
const roads=campusData.lines.filter(d=>!d.t&&d.k!=='walk')
let total=0,checks=0,marked=0,minClearance=Infinity,maxSag=0
// Independent scan without using the production spatial index.
function clearance(d,x,z){
 let best=Infinity
 for(const o of roads){
  if(d===o)continue
  for(let k=1;k<o.p.length;k++){
   const [a,b]=o.p[k-1],[u,v]=o.p[k],dx=u-a,dz=v-b
   if(x<Math.min(a,u)-20||x>Math.max(a,u)+20||z<Math.min(b,v)-20||z>Math.max(b,v)+20)continue
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   best=Math.min(best,Math.hypot(x-a-t*dx,z-b-t*dz)-o.w*.5)
  }
 }
 return best
}
for(const d of roads){
 const strokes=laneDashes(d,...course(d.p))
 if(!['road','street'].includes(d.k)||d.w<=7.25){
  assert.equal(strokes.length,0,d.id)
  continue
 }
 marked++
 assert.ok(strokes.length>10,d.id)
 total+=strokes.length
 for(const line of strokes){
  let length=0
  for(let j=1;j<line.length;j++){
   const [a,b]=line[j-1],[u,v]=line[j],dx=u-a,dz=v-b,l=Math.hypot(dx,dz)
   length+=l
   assert.ok(l>0&&l<=.52,d.id)
   for(const off of [-.0545,.0545]){
    const x=a-dz*off/l,z=b+dx*off/l
    const start=surface(x,z),end=surface(x+dx,z+dz)
    for(const t of [0,.5,1]){
     const X=x+dx*t,Z=z+dz*t
     assert.equal(surface(X,Z,true),'asphalt',d.id)
     minClearance=Math.min(minClearance,clearance(d,X,Z))
     maxSag=Math.max(maxSag,Math.abs(surface(X,Z)-(start+(end-start)*t)))
     for(const {f,w} of crossings){
      const [s,r]=f.local(X,Z)
      assert.ok(Math.abs(s)>3.32||Math.abs(r)>w*.5,d.id)
     }
     checks++
    }
   }
  }
  assert.ok(length>4&&length<4.101,d.id)
 }
}
console.log({marked,total,checks,minClearance,maxSag})
assert.equal(marked,13)
assert.ok(total>850&&minClearance>=1.3&&maxSag<.025)
console.log('PASS',marked,'条道路',total,'段虚线',checks,'次路面检查')
