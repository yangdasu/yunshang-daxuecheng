const fs=require('node:fs'), zlib=require('node:zlib'),api=require('./api.cjs')
const out='spatial/directions.json'
if(!fs.existsSync(out))fs.writeFileSync(out,'[]')
const {campus,Navigation,surfaceCost,gradeCost,access,ground,indexOf,coord,around,sites,posOf}=api("export * from './src/world.js';export * from './src/navigation.js';export * from './src/survey.js';export * from './src/sites.js'")
const nav=new Navigation(campus())
const {grid,width:W,height:H,step,x:X,z:Z}=access,N=grid.length
const weight=new Uint8Array(N),edges=new Uint8Array(N),heights=new Int16Array(N)
console.time('walkable area')
let n=0
for(let k=0;k<N;k++){
 if(!grid[k])continue
 const x=X+(k%W)*step,z=Z+Math.floor(k/W)*step,h=ground(x,z)
 if(!nav.test(x,z,.475,h))continue
 weight[k]=Math.round(10*surfaceCost(grid[k]))
 heights[k]=Math.round(h*100);n++
}
console.log(n,'available cells')
console.timeEnd('walkable area');console.time('edges')
for(let k=0;k<N;k++){
 if(!weight[k])continue
 const p=coord(k)
 for(let j=0;j<4;j++){
  const u=k+around[j]
  if(!weight[u]||Math.abs(heights[k]-heights[u])>(j%2?110:81))continue
  if(j%2&&(!weight[k+around[j-1]]||!weight[k+around[j+1]]))continue
  const q=coord(u)
  const dx=q.x-p.x,dz=q.z-p.z
  let safe=true
  for(let i=1;i<=4&&safe;i++){
   const x=p.x+dx*i/5,z=p.z+dz*i/5
   const h=ground(x,z)
   if(!nav.test(x,z,.45,h)||Math.abs(h*100-heights[k]-(heights[u]-heights[k])*i/5)>19)safe=false
  }
  if(!safe)continue
  edges[k]|=(1<<j);edges[u]|=(1<<(j+4))
 }
}
console.timeEnd('edges')
// Dial's integer buckets. Edge cost is bounded by 255 and every move has positive cost.
const buckets=Array.from({length:256},()=>[])
function solve(id){
 const dist=new Int32Array(N).fill(2147483647),code=new Uint8Array(N)
 const dest=posOf(id),k=indexOf(dest.x,dest.z)
 let at=0,num=0,visited=0
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++){
  const cell=k+y*W+x,p=coord(cell)
  if(!edges[cell]||!nav.segment(p,dest,.32))continue
  dist[cell]=Math.round(Math.hypot(dest.x-p.x,dest.z-p.z)*16)
  code[cell]=9;buckets[dist[cell]].push(cell);num++
 }
 while(num){
  while(!buckets[at&255].length)at++
  const i=buckets[at&255].pop();num--
  if(dist[i]!==at)continue
  visited++
  let e=edges[i]
  for(let j=0;e;j++,e>>=1){
   if(!(e&1))continue
   let d=i+around[j],w=weight[i]+weight[d],dh=Math.abs(heights[d]-heights[i])
   const length=j%2?Math.SQRT2:1
   const cost=Math.round(length*w+20/step*gradeCost(length*step,dh*.01))
   if(cost>=buckets.length)throw Error('Route edge exceeds bucket capacity')
   const v=at+cost
   if(v<dist[d]){
    dist[d]=v;code[d]=((j+4)&7)+1
    buckets[v&255].push(d);num++
   }
  }
 }
 const b=zlib.deflateSync(code,{level:9})
 console.log(sites[id].name,visited,b.length,sites.map(s=>dist[indexOf(...s.pose)]))
 if(visited<n*.86)console.warn('Check connections')
 if(process.env.DEBUG_MAP)fs.writeFileSync('tmp/grid'+id+'.raw',code)
 return b.toString('base64')
}
fs.writeFileSync(out,JSON.stringify(sites.map((_,i)=>solve(i))))
