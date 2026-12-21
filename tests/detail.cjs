const assert=require('node:assert/strict'),fs=require('node:fs')
const links=require('../spatial/approaches.json')
const {campus,Navigation,campusData,ground,surface,access}=require('../tools/api.cjs')("export * from './src/world.js';export * from './src/survey.js';export * from './src/navigation.js'")
const town=campus(),nav=new Navigation(town)
let runs=0,length=0
for(const {e,t,slope,half} of links){
 assert.ok(town.entries.some(q=>q.id===e.id&&Math.hypot(q.x-e.x,q.z-e.z)<.001),'Stale door '+e.id)
 const at=(d,s)=>{
  const v=s+slope*Math.max(0,d-1.6)
  return {x:e.x+e.dx*d-e.dz*v,z:e.z+e.dz*d+e.dx*v}
 }
 const end=at(t,0)
 assert.ok(['edge','walk','hard','slab','plaza','promenade','asphalt','parking'].includes(surface(end.x,end.z,true)))
 length+=1.6+(t-1.6)*Math.hypot(1,slope)
 for(const sign of [-1,1])for(const offset of [0,half-.25,.25-half]){
  const count=Math.ceil(t/.11),pos=at(sign===1?.62:t,offset)
  for(let j=1;j<=count;j++){
   const goal=at(.62+(t-.62)*(sign===1?j/count:1-j/count),offset)
   const old=ground(pos.x,pos.z)
   nav.step(pos,goal.x-pos.x,goal.z-pos.z)
   assert.ok(Math.hypot(pos.x-goal.x,pos.z-goal.z)<.001,e.id+' blocked at '+j)
   assert.ok(Math.abs(ground(pos.x,pos.z)-old)<.065,e.id+' grade')
  }
  runs++
 }
}
const raw=require('node:zlib').inflateSync(Buffer.from(access.bin,'base64'))
let changed=0
for(let i=0;i<raw.length;i++)if(raw[i]!==access.grid[i]){
 assert.equal(raw[i],6);assert.equal(access.grid[i],1);changed++
}
assert.ok(changed>180&&links.length>=27)
const names={GS:'02 思雅图书馆',BD:'06 栋青图书馆',BM:'04 校史馆'}
const layers=town.scene.children
const buildings=campusData.build.map(d=>{
 const prefix=names[d.id]||(d.c==='贵山'?'07 ':'08 ')+d.id+' · '
 const groups=layers.filter(g=>g.name.startsWith(prefix))
 const triangles=groups.flatMap(g=>g.children).reduce((s,m)=>s+m.geometry.index.count/3,0)
 assert.ok(triangles>100,d.id+' missing')
 return {id:d.id,triangles}
})
const roads=campusData.lines.map(d=>{
 const land=new Set()
 for(let i=1;i<d.p.length;i++){
  const [x,z]=d.p[i-1],[u,v]=d.p[i],n=Math.ceil(Math.hypot(x-u,z-v)/2)
  for(let j=0;j<n;j++){
   const a=x+(u-x)*j/n,b=z+(v-z)*j/n
   assert.ok(Number.isFinite(ground(a,b)),d.id)
   land.add(surface(a,b,true))
  }
 }
 if(d.t)assert.ok(layers.some(g=>g.name.includes(d.n.replace('思雅路下穿段','地下段').replace('近悦湖木桥','木桥').replace('砚湖折桥','折桥'))),d.id)
 if(!d.t)assert.ok([...land].some(m=>['walk','asphalt','slab','gate','hard','edge','parking','promenade'].includes(m)),d.id+' no pavement')
 return {id:d.id,type:d.k,land:[...land]}
})
assert.equal(buildings.length,74)
assert.equal(roads.length,227)
assert.ok(town.mat.has('edging')&&town.mat.has('bayglass'))
fs.mkdirSync('build',{recursive:true})
fs.writeFileSync('build/detail.json',JSON.stringify({buildings,roads,length,runs,changed},null,2))
console.log('PASS',buildings.length,'建筑条目',roads.length,'道路记录',links.length,'门前步道',Math.round(length),'米',runs,'通行检查',changed,'铺装网格')
