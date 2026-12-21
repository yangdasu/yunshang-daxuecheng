// Rebuild the inferred entrance paths from the current facade geometry.
// Use the original access raster. A new path may reprice grass but never
// make an unwalkable cell accessible.
const fs=require('node:fs')
const output='spatial/approaches.json'
if(!fs.existsSync(output))fs.writeFileSync(output,'[]')
const {campus,Navigation,surface,access}=require('./api.cjs')("export * from './src/world.js';export * from './src/navigation.js';export * from './src/survey.js'")
// Require the initial probes to be reachable on the source grid even
// when a previous build has already fitted detailed threshold geometry.
const open=(x,z)=>access.grid[Math.round((x-access.x)/access.step)+access.width*Math.round((z-access.z)/access.step)]
const verge=new Set(['lawn','meadow','gravel'])
const street=new Set(['edge','walk','hard','slab','plaza','promenade','asphalt','parking'])
const positions=(e,t,s)=>[e.x+e.dx*t-e.dz*s,e.z+e.dz*t+e.dx*s]
function link(nav,e,slope){
 const half=1.08
 const p=(t,s=0)=>positions(e,t,s+slope*Math.max(0,t-1.6))
 let t=.6,prev=surface(...p(t))
 if(Math.abs(prev-e.y)>.14||!verge.has(surface(...p(t),true)))return null
 for(;t<=24;t+=.3){
  const point=p(t),h=surface(...point)
  if(Math.abs(h-prev)>.043)return null
  prev=h
  const kind=surface(...point,true)
  if(street.has(kind)){
   if(t<2.1||!nav.test(...point,.38))return null
   // Check a body-width margin all the way to the mouth. A navigation
   // cell can straddle a door jamb or a tree pit near the edge of the path.
   for(const s of [-.88,0,.88]){
    const at=k=>{const [x,z]=p(k,s);return {x,z}}
    if(!open(...p(.62,s))||!nav.test(...p(.62,s))||!nav.segment(at(.62),at(1.6),.28)||!nav.segment(at(1.6),at(t),.28))return null
   }
   return {e,t,slope,half,p}
  }
  if(!verge.has(kind))return null
  for(const s of [-half,0,half]){
   const a=p(t,s),cover=surface(...a,true)
   if((!verge.has(cover)&&!street.has(cover))||Math.abs(surface(...a)-h)>.16||
      !open(...a)||!nav.test(...a,Math.min(.56,t-.18)))return null
  }
 }
 return null
}
const b=campus(),nav=new Navigation(b),taken=[],paths=[]
for(const e of b.entries){
 for(const slope of [0,.24,-.24,.45,-.45]){
  const path=link(nav,e,slope)
  if(!path)continue
  const mid=path.p(path.t*.5)
  if(taken.some(([x,z])=>Math.hypot(x-mid[0],z-mid[1])<2.25))break
  taken.push(mid)
  paths.push({e,t:+path.t.toFixed(2),slope,half:path.half})
  break
 }
}
fs.writeFileSync(output,JSON.stringify(paths))
console.log('连接步道',paths.length)
