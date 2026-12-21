const {neighbourhood}=require('./horizon.cjs')
// Bake diffuse sky occlusion in metric space. Each building has its own
// orthographic depth maps. No direct sun, so the shadows still move at runtime.
const fs=require('node:fs'),zlib=require('node:zlib')
const output='spatial/skylight.json'
if(!fs.existsSync(output))fs.writeFileSync(output,JSON.stringify({index:{},groups:[],data:zlib.deflateSync(Buffer.alloc(0)).toString('base64')}))
const {campus,keyFor}=require('./api.cjs')("export * from './src/world.js';export * from './src/skylight.js'")
const town=campus(false),index={},groups=[],chunks=[]
let offset=0
function bake(group){
 const meshes=group.children.filter(m=>!['ao','glow','snow','tilesSnow','light','leaf','winter','blossom','needles','netting'].includes(m.material.name))
 if(!meshes.length)return
 const n=meshes.reduce((s,m)=>s+m.geometry.attributes.position.count,0)
 const p=new Float32Array(3*n),norm=new Float32Array(3*n),x=new Float32Array(n),y=x.slice(),z=x.slice()
 const weight=x.slice(),covered=x.slice()
 let k=0
 for(const m of meshes){
  const a=m.geometry.attributes
  p.set(a.position.array,k*3);norm.set(a.normal.array,k*3);k+=a.position.count
 }
 const directions=24
 for(let d=0;d<directions;d++){
  const ang=d*2.39996323,c=Math.cos(ang),s=Math.sin(ang)
  const H=(d+.5)/directions,R=Math.sqrt(1-H*H)
  let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity
  for(let i=0,j=0;i<n;i++,j+=3){
   const a=p[j]*c+p[j+2]*s
   x[i]=p[j+2]*c-p[j]*s;y[i]=p[j+1]*R-a*H;z[i]=a*R+p[j+1]*H
   left=Math.min(left,x[i]);right=Math.max(right,x[i]);top=Math.max(top,y[i]);bottom=Math.min(bottom,y[i])
  }
  const scale=Math.min(9,1620/Math.max(right-left,top-bottom,.01))
  const w=Math.ceil((right-left)*scale)+4,h=Math.ceil((top-bottom)*scale)+4
  const depth=new Float32Array(w*h).fill(-Infinity)
  for(let i=0;i<n;i++){x[i]=(x[i]-left)*scale+1.51;y[i]=(y[i]-bottom)*scale+1.51}
  let base=0
  for(const m of meshes){
   const ix=m.geometry.index.array
   for(let j=0;j<ix.length;j+=3){
    const a=base+ix[j],b=base+ix[j+1],t=base+ix[j+2]
    const u=x[b]-x[a],v=y[b]-y[a],r=x[t]-x[a],q=y[t]-y[a],det=u*q-v*r
    if(Math.abs(det)<.01)continue
    const x0=Math.ceil(Math.min(x[a],x[b],x[t])),x1=Math.floor(Math.max(x[a],x[b],x[t]))
    const y0=Math.ceil(Math.min(y[a],y[b],y[t])),y1=Math.floor(Math.max(y[a],y[b],y[t]))
    for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
     const A=((px-x[a])*q-(py-y[a])*r)/det,B=(u*(py-y[a])-v*(px-x[a]))/det
     if(A<0||B<0||A+B>1)continue
     const h=z[a]+A*(z[b]-z[a])+B*(z[t]-z[a]),l=py*w+px
     if(h>depth[l])depth[l]=h
    }
   }
   base+=m.geometry.attributes.position.count
  }
  for(let i=0,j=0;i<n;i++,j+=3){
   const dot=(norm[j]*c+norm[j+2]*s)*R+norm[j+1]*H
   if(dot<.075)continue
   weight[i]+=dot
   const dz=depth[Math.round(y[i])*w+Math.round(x[i])]-z[i]
   if(dz>.063+.74/(dot*scale))covered[i]+=dot*(.55+.45/(1+dz*.12))
  }
 }
 const bytes=Buffer.alloc(n),ambient=neighbourhood(group.name)
 for(let i=0;i<n;i++){
  const obstruction=weight[i]>.1?covered[i]/weight[i]:.61
  const local=Math.round(17*Math.min(1,obstruction))*7
  const neighbour=ambient(p[i*3],p[i*3+1],p[i*3+2])
  bytes[i]=Math.round(local+neighbour*(1-local/255))
 }
 groups.push(group.name)
 for(const m of meshes){
  const key=keyFor(m)
  if(index[key]!=null)throw Error('duplicate mesh '+key)
  index[key]=offset;offset+=m.geometry.attributes.position.count
 }
 chunks.push(bytes)
}
for(const g of town.scene.children)if(/^(0[124678] |1[23] .*看台|03 .*看台)/.test(g.name))bake(g)
const data=zlib.deflateSync(Buffer.concat(chunks),{level:9}).toString('base64')
fs.writeFileSync(output,JSON.stringify({groups,index,data}))
console.log(groups.length,'groups',Object.keys(index).length,'meshes',offset,'vertices',data.length,'encoded bytes')
