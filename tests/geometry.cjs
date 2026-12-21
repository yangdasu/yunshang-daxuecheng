const fs=require('node:fs'),assert=require('node:assert/strict')
const {campus}=require('../tools/api.cjs')("export * from './src/world.js'")
const city=campus()
let total={meshes:0,vertices:0,triangles:0},rows=[],bad=[],table={}
for(let o of city.scene.children){
 let row={layer:o.name,meshes:0,vertices:0,triangles:0}
 o.traverse(m=>{
  if(!m.isMesh)return
  let g=m.geometry
  for(let [key,attrib]of Object.entries(g.attributes)){
   if(attrib.array.some(v=>!Number.isFinite(v)))bad.push(m.name+' '+key)
   assert.equal(attrib.count,g.attributes.position.count)
  }
  if(g.index.array.some(i=>i>=g.attributes.position.count))bad.push(m.name+' index')
  row.meshes++;row.vertices+=g.attributes.position.count;row.triangles+=g.index.count/3
 })
 if(!row.meshes)continue
 for(let k of Object.keys(total))total[k]+=row[k]
 let key=o.name.slice(0,2)
 table[key]=(table[key]||0)+row.triangles
 rows.push(row)
}
console.log('all',total,'totals by group',table,'bad',bad,'colliders',city.bounds.length)
console.table(rows.sort((a,b)=>b.triangles-a.triangles).slice(0,13))
if(!fs.existsSync('build'))fs.mkdirSync('build')
fs.writeFileSync('build/geometry.json',JSON.stringify({total,colliders:city.bounds.length,bad,table,rows},null,2))
assert.equal(bad.length,0)
