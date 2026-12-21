const fs=require('node:fs'),assert=require('node:assert/strict')
const {campus,walking,Navigation,sites,tileAt,ground,posOf,guishan,west}=require('../tools/api.cjs')("export * from './src/world.js';export * from './src/navigation.js';export * from './src/survey.js';export * from './src/sites.js';export * from './src/walking.js'")
let c=campus(),nav=new Navigation(c),s={picked:new Set(),target:-1,season:0},p={}
const nop=()=>{},actor={root:{position:{set:nop},rotation:{set:nop}}}
const walker=walking(s,p,nav,actor,{plot:nop,step:nop},{step:nop},{sync:nop,toast:nop,sinceLook:()=>6})
let results=[],tracks={}
for(let i=0;i<6;i++)for(let j=0;j<6;j++){
 const start=performance.now()
 walker.go(i);walker.guide(j,0)
 const searchMs=performance.now()-start,len=s.route.length
 const path=s.route.map(v=>[+v.x.toFixed(2),+v.z.toFixed(2)])
 tracks[i+'-'+j]=path
 let d=0,grass=0,t=0,climb=0,ok=0
 if(s.target===j){
  s.auto=true
  const dt=[.03,.094,.0166,.055][(i+j)%4]
  let h=ground(p.x,p.z)
  for(;s.auto&&t<950;t+=dt){
   const m=walker.step(dt,t,{x:0,z:0,fast:false})
   if(!nav.test(p.x,p.z))throw Error('collision')
   d+=m;grass+=tileAt(p.x,p.z)===6?m:0
   const y=ground(p.x,p.z);climb=Math.max(climb,Math.abs(y-h));h=y
  }
  ok=s.near===j&&s.target===-1
 }
 const out={from:i+1,to:j+1,len,search:Math.round(searchMs*100)/100,walked:Math.round(d),grass:Math.round(grass),maxStep:+climb.toFixed(2),seconds:Math.round(t),ok:!!ok}
 if(!ok){out.fault=[p.x,p.z];out.near=s.near}
 results.push(out)
}
console.table(results)
fs.mkdirSync('build',{recursive:true})
fs.writeFileSync('build/navigation.json',JSON.stringify(results,null,2));fs.writeFileSync('build/paths-xy.json',JSON.stringify(tracks))
assert.equal(results.filter(v=>!v.ok).length,0)
