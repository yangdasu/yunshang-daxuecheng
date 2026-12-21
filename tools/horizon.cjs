// Low-frequency diffuse enclosure from adjacent wings and neighbouring
// buildings. Rasterise the metric footprint once. Exclude the source group
// when sampling an elevation, which already has detailed local sky shading.
const {campusData,plane,localFrame}=require('./api.cjs')("export * from './src/survey.js'")
const width=3200,depth=2000,left=-1000,top=-1200
const heights=new Float32Array(width*depth).fill(-Infinity),owner=new Uint8Array(width*depth)
const names=[]
for(const [i,d] of campusData.build.entries()){
 names.push(({GS:'02 思雅图书馆',BD:'06 栋青图书馆',BM:'04 校史馆'})[d.id]||
  (d.c==='贵山'?'07 ':'08 ')+d.id+' · ')
 for(const [x,z,angle,w,l,n] of d.b){
  const f=localFrame([x,z,angle]),r=Math.ceil(Math.hypot(w,l)*.5)
  const y=d.y+d.h*n/d.n
  for(let a=Math.floor(x)-r;a<=x+r;a++)for(let b=Math.floor(z)-r;b<=z+r;b++){
   const [u,v]=f.local(a+.5,b+.5)
   if(Math.abs(u)>w*.5||Math.abs(v)>l*.5)continue
   const k=(b-top)*width+a-left
   if(y>heights[k]){owner[k]=i+1;heights[k]=y}
  }
 }
}
// Sample at increasing distance, blending the solid angle of the obstruction
// with its distance falloff. No sun direction is encoded in the data.
const offsets=Array.from({length:20},(_,i)=>{
 const a=i*Math.PI/10
 return [1.5,3,5,8,12,17,23,30,38,48,60,73].map(r=>[
  Math.round(r*Math.cos(a))+width*Math.round(r*Math.sin(a)),r,1-r/82])
})
function sky(x,y,z,id=0){
 if(x<left+76||x>left+width-77||z<top+76||z>top+depth-77)return 0
 const base=(Math.floor(z)-top)*width+Math.floor(x)-left
 let total=0
 for(const dir of offsets){
  let peak=0
  for(let i=0;i<dir.length;i++){
   const a=dir[i],k=base+a[0],h=heights[k]-y
   if(h<=0||owner[k]===id)continue
   peak=Math.max(peak,h*h/(h*h+a[1]*a[1])*a[2])
  }
  total+=peak
 }
 return total/offsets.length
}
function neighbourhood(name){
 const id=names.findIndex(prefix=>name.startsWith(prefix))+1
 const cache=new Map()
 return (x,y,z)=>{
  const a=Math.floor(x),b=Math.floor(z),h=Math.floor(y/2)
  const key=((b-top)*width+a-left)*512+h
  if(!cache.has(key))cache.set(key,Math.round(76*sky(a+.5,h*2+1,b+.5,id)))
  return cache.get(key)
 }
}
function groundShade(i){
 const {V,pts}=plane
 return .47*sky(pts[i]*.01,pts[i+V]*.01+.25,pts[i+2*V]*.01)
}
module.exports={neighbourhood,groundShade}
