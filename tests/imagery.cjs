const fs=require('node:fs'),assert=require('node:assert/strict')
const {campus,Navigation,campusData,surface,ground,crossings}=require('../tools/api.cjs')("export * from './src/world.js';export * from './src/survey.js';export * from './src/navigation.js';export * from './src/crossings.js'")
const town=campus(),nav=new Navigation(town)
const groups=town.scene.children,lights=require('../spatial/skylight.json')
assert.equal(town.exposed.size,Object.keys(lights.index).length,'rebake skylight')
const signs={GS:'02 思雅图书馆',BD:'06 栋青图书馆',BM:'04 校史馆'}
for(const d of campusData.build){
 const prefix=signs[d.id]||(d.c==='贵山'?'07 ':'08 ')+d.id+' · '
 const lit=groups.filter(g=>g.name.startsWith(prefix)).flatMap(g=>g.children).filter(m=>town.exposed.has(m))
 assert.ok(lit.length,d.id)
}
const trees=require('../spatial/verges.json')
for(const [x,z,h,id]of trees){
 assert.ok(campusData.lines.some(r=>r.id===id))
 assert.ok(['meadow','lawn','island'].includes(surface(x,z,true)))
 assert.ok(h>4&&h<11)
 assert.ok(nav.shapes(x,z).some(o=>o.kind==='树干'&&Math.hypot(o.x-x,o.z-z)<.01))
}
assert.equal(crossings.length,29)
let runs=0
const report=[]
for(const {id,f,station,w}of crossings){
 const bad=[]
 for(const dx of [-1.42,0,1.42])for(const sign of [-1,1]){
  const offset=w*.5-.28
  const [x,z]=f.p(dx,-sign*offset)
  const p={x,z}
  for(let i=1;i<=90;i++){
   const [a,b]=f.p(dx,sign*(i/45-1)*offset)
   assert.equal(surface(a,b,true),'asphalt',id+' surface')
   const h=ground(p.x,p.z)
   nav.step(p,a-p.x,b-p.z)
   if(Math.hypot(a-p.x,b-p.z)>.002||Math.abs(h-ground(a,b))>.081){
    bad.push([dx,sign,a,b]);break
   }
  }
  runs++
 }
 report.push({id,station,w,bad})
}
fs.mkdirSync('build',{recursive:true})
fs.writeFileSync('build/crossings.json',JSON.stringify(report,null,2))
assert.deepEqual(report.filter(q=>q.bad.length),[])
console.log('PASS',town.exposed.size,'受光网格',trees.length,'路侧树',crossings.length,'校内横道',runs,'双向通行测试')
