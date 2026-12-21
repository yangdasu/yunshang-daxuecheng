const {groundShade}=require('./horizon.cjs')
// Tree crowns attenuate diffuse light across adjacent ground triangles.
// Bake only a broad, direction-free falloff, not a fixed solar shadow.
const fs=require('node:fs'),zlib=require('node:zlib')
const {campus,plane}=require('./api.cjs')("export * from './src/world.js';export * from './src/survey.js'")
const {V,pts}=plane,city=campus(false)
const weights=new Float32Array(V),bins=new Map(),cell=(x,z)=>Math.floor(x/12)*10000+Math.floor(z/12)
for(let i=0;i<V;i++){
 const k=cell(pts[i]*.01,pts[i+2*V]*.01)
 if(!bins.has(k))bins.set(k,[])
 bins.get(k).push(i)
}
function shade(x,z,r,amount){
 const k=cell(x,z)
 for(let d=-1;d<=1;d++)for(let e=-1;e<=1;e++){
  for(const i of bins.get(k+d*10000+e)||[]){
   const u=x-pts[i]*.01,v=z-pts[i+2*V]*.01,t=1-(u*u+v*v)/(r*r)
   if(t>0)weights[i]+=t*t*amount
  }
 }
}
for(const [x,z,h,type] of city.plants)shade(x,z,Math.min(11.5,h*.84),type==='needles'?.19:.32)
for(const o of city.bounds)if(['长椅','花坛','岸边石柱','挑臂路灯','庭灯','灯杆','路灯','校名石'].includes(o.kind))
 shade(o.x,o.z,Math.min(5,1.5+Math.max(o.w,o.d)*.47),.21)
const bytes=Buffer.alloc(V)
for(let i=0;i<V;i++)bytes[i]=Math.round(255*(1-(1-Math.min(.38,weights[i]))*(1-groundShade(i))))
const data=zlib.deflateSync(bytes,{level:9}).toString('base64')
fs.writeFileSync('spatial/verge-shade.json',JSON.stringify({v:V,data}))
console.log('Affected vertices',bytes.filter(n=>n>0).length,'data',data.length)
