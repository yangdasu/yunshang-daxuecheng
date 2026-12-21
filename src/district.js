import * as T from 'three'
import {surface} from './survey.js'
import context from '../spatial/district.json'
// Ancillary masses use their own editable layer and have no influence on route planning.
// Retain the full outline including its courtyards, and set each volume on the fitted terrain.
function roofPlate(b,rings,y,color,material){
 const parts=rings.map(row=>row.map(([x,z])=>new T.Vector2(x,z)))
 const triangles=T.ShapeUtils.triangulateShape(parts[0],parts.slice(1)),pts=parts.flat()
 const buf=b.batch(material),col=new T.Color(color),start=buf.pos.length/3
 for(let p of pts){
  buf.pos.push(p.x,y,p.y);buf.uv.push(p.x/6,p.y/6)
  buf.norm.push(0,1,0);buf.col.push(col.r,col.g,col.b)
 }
 for(let [a,c,d]of triangles)buf.idx.push(start+a,start+d,start+c)
}
export function district(b){
 b.airRoofs=[]
 const cells=new Map()
 for(let item of context.buildings){
  const [x,z]=item[1][0][0],k=32*Math.floor(x/490)+Math.floor(z/490)
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push(item)
 }
 let cluster=0
 const walls=['#fffdf7','#efe0d5','#ebe0ce','#efd2c1','#d3d6d7']
 for(let list of cells.values()){
  b.zone('16 校园外围｜街区 '+(++cluster))
  for(const [id,rings,n,campus]of list){
   const code=parseInt(id.slice(-5),16)||0
   const ys=rings[0].map(p=>surface(...p)),base=[...ys].sort((a,c)=>a-c)[ys.length>>1]
   const h=base+n*3.62+1.1,foot=Math.min(base-1,Math.min(...ys)-1.4)
   // Flight collision follows the roof footprint and excludes courtyards.
   const xx=rings[0].map(p=>p[0]),zz=rings[0].map(p=>p[1])
   b.airRoofs.push({rings,h:h+.54,minX:Math.min(...xx),maxX:Math.max(...xx),minZ:Math.min(...zz),maxZ:Math.max(...zz)})
   const shade=walls[(code*7)%walls.length],pitch=campus==='02'||campus==='08'||campus==='07'
   for(let ring of rings)for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length]
    const length=Math.hypot(X-x,Z-z)
    if(length<.02)continue
    const count=Math.max(1,Math.round(length/3.93))
    if(!Number.isFinite(count))continue
    b.quad([X,base,Z],[x,base,z],[x,h,z],[X,h,Z],shade,'farFace',[0,0,count/8,0,count/8,n/4,0,n/4],false,null,.21)
    b.quad([X,foot,Z],[x,foot,z],[x,base,z],[X,base,Z],'#958675','concrete')
    b.quad([X,h,Z],[x,h,z],[x,h+.54,z],[X,h+.54,Z],'#e9e0cb','concrete')
    const u=(Z-z)*.19/length,v=(x-X)*.19/length
    b.quad([X+u,h+.55,Z+v],[x+u,h+.55,z+v],[x-u,h+.55,z-v],[X-u,h+.55,Z-v],'#e1dbce','stone',null,true)
    b.quad([X+u,h+.35,Z+v],[x+u,h+.35,z+v],[x+u,h+.55,z+v],[X+u,h+.55,Z+v],'#b9af9c','stone',null,true)
   }
   roofPlate(b,rings,h+.535,pitch?'#dbaa97':'#e2e3dc',pitch?'terra':'roof')
  }
 }
}
