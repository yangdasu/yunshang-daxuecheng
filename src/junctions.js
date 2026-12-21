// Spatial index of at-grade carriageways. Bridges, tunnels and pedestrian
// paths have separate surfaces and should not interrupt a road underneath.
import {campusData,surface} from './survey.js'
import {nearCrossing} from './crossings.js'
const cells=new Map(),cell=32
const key=(i,j)=>i*65536+j
for(const road of campusData.lines){
 if(road.t||road.k==='walk')continue
 const {p,w}=road,r=w/2+3
 for(let k=1;k<p.length;k++){
  const [x,z]=p[k-1],[u,v]=p[k],dx=u-x,dz=v-z,l2=dx*dx+dz*dz
  if(!l2)continue
  const piece={road,x,z,dx,dz,l2}
  for(let i=Math.floor((Math.min(x,u)-r)/cell);i<=Math.floor((Math.max(x,u)+r)/cell);i++)
   for(let j=Math.floor((Math.min(z,v)-r)/cell);j<=Math.floor((Math.max(z,v)+r)/cell);j++){
    const id=key(i,j)
    if(!cells.has(id))cells.set(id,[])
    cells.get(id).push(piece)
   }
 }
}
export function clearOfJunction(owner,[u,v],margin){
 const pieces=cells.get(key(Math.floor(u/cell),Math.floor(v/cell)))
 if(!pieces)return true
 for(const {road,x,z,dx,dz,l2} of pieces){
  if(road===owner)continue
  const t=Math.min(1,Math.max(0,((u-x)*dx+(v-z)*dz)/l2))
  if((x+dx*t-u)**2+(z+dz*t-v)**2<(road.w/2+margin)**2)return false
 }
 return true
}
// Check both sides and the intervening pavement. Test each short interval
// against the carriageway plus half its length to protect the entire stroke.
export function laneDashes(d,len,pt){
 const result=[]
 if(d.t||!['road','street'].includes(d.k)||d.w<=7.25)return result
 for(let i=4;i*4.1+4.1<len-11;i+=2){
  const start=i*4.1
  if(d.n==='北门内环路'&&start<54)continue
  const points=[]
  for(let j=0;j<=8;j++){
   const s=start+4.1*j/8,p=pt(s)
   if(!clearOfJunction(d,p,1.65)||nearCrossing(...p,3.69))break
   if(![-.071,0,.071].every(off=>surface(...pt(s,off),true)==='asphalt'))break
   points.push(p)
  }
  if(points.length===9)result.push(points)
 }
 return result
}
