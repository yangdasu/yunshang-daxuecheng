const assert=require('node:assert/strict')
const {campus,campusData,axisPaving,axisGardens,surface,plane,localFrame}=require('../tools/api.cjs')(
 "export * from './src/world.js'; export * from './src/survey.js'; export * from './src/axis.js'")
let length=0,checks=0,sag=0
const inspect={
 zone(){},
 quad(a,b,c,d,col,mat){
  const dx=b[0]-a[0],dz=b[2]-a[2]
  assert.ok(dz*(d[0]-a[0])-dx*(d[2]-a[2])>0,'paving winding')
  if(mat==='brickwalk')length+=Math.hypot(dx,dz)
  for(const u of [0,.5,1])for(const v of [0,.5,1]){
   const [x,y,z]=a.map((q,i)=>(q*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v)
   assert.equal(surface(x,z,true),'walk','pavers outside the footpath')
   const error=Math.abs(y-.023-surface(x,z))
   sag=Math.max(sag,error)
   assert.ok(error<.022,'paving below ground')
   checks++
  }
 }
}
axisPaving(inspect)
assert.ok(length>1650&&length<1918)
axisGardens({zone(){},card(){},quad(...args){
 for(const [x,,z]of args.slice(0,4))assert.ok(['lawn','plaza'].includes(surface(x,z,true)))
}})
const shade=require('../spatial/verge-shade.json')
const bytes=require('node:zlib').inflateSync(Buffer.from(shade.data,'base64'))
assert.equal(bytes.length,plane.V)
assert.ok(bytes.filter(v=>v>0).length>40000)
const city=campus(),groups=city.scene.children
let towers=0
for(const d of campusData.build){
 const prefix=({GS:'02 思雅图书馆',BD:'06 栋青图书馆',BM:'04 校史馆'})[d.id]||(d.c==='贵山'?'07 ':'08 ')+d.id+' · '
 const meshes=groups.filter(g=>g.name.startsWith(prefix)).flatMap(g=>g.children)
 assert.ok(meshes.some(m=>['stone','roof','terra','bricks'].includes(m.material.name)),d.id)
 if(d.k!=='high')continue
 const f=localFrame(d.b[0])
 const points=meshes.find(m=>m.material.name==='roof').geometry.attributes.position
 const peaks=new Set()
 for(let i=0;i<points.count;i++){
  const [u,v]=f.local(points.getX(i),points.getZ(i))
  assert.ok(Math.abs(u)<11&&Math.abs(v)<31)
  if(points.getY(i)>d.y+d.h+6.97)peaks.add(Math.sign(v))
 }
 assert.deepEqual([...peaks].sort(),[-1,1],d.id)
 towers++
}
assert.equal(towers,2)
console.log({length,checks,sag,towers})
console.log('PASS',campusData.build.length,'组建筑材质、双塔顶、地表遮蔽与中轴铺装')
