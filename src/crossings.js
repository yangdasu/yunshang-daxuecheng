// Stations measured along model centre lines. The western group follows
// visible transverse bands on World Imagery. Other crossings re-use the
// previous walking anchors, projected onto the corresponding carriageway.
import {campusData,guishan as G,baichuan as B,localFrame,surface} from './survey.js'
const western={W112:[228,255,300,378,531],W114:[20,107],W111:[231],B143:[12]}
const anchors=[
 [G,'G001',416,280],[G,'G001',410,516],[G,'G017',683,574],[G,'G017',884,569],
 [G,'G020',482,587],[G,'G019',431,504],[G,'G020',724,596],[G,'G019',737,526],
 [G,'G017',673,739],[G,'G001',799,805],[G,'G001',703,802],
 [B,'B060',1149,207],[B,'B061',1149,311],[B,'B063',1277,398],[B,'B062',1024,386],
 [B,'B063',1268,469],[B,'B061',962,311],[B,'B061',1252,310],[B,'B064',1302,431],
 [B,'B060',931,206]
]
export function crossingFrames(){
 const rows=[]
 for(const road of campusData.lines){
  const {id,p,w}=road
  const hints=anchors.filter(a=>a[1]===id).map(([f,_,x,z])=>({xy:f.p(x,z),best:Infinity}))
  if(!hints.length&&!western[id])continue
  let length=0
  const parts=[]
  for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],u=p[i][0]-x,v=p[i][1]-z,l=Math.hypot(u,v)
   if(l<.0001)continue
   const c=u/l,s=v/l
   for(const a of hints){
    const dx=a.xy[0]-x,dz=a.xy[1]-z,t=Math.min(l,Math.max(0,c*dx+s*dz))
    const dist=Math.hypot(dx-t*c,dz-t*s)
    if(dist<a.best){a.station=length+t;a.best=dist}
   }
   parts.push({x,z,c,s,start:length,end:length+l})
   length+=l
  }
  for(const station of western[id]||hints.map(a=>a.station)){
   const part=parts.find(q=>q.end>=station)
   if(!part||station<2.1||length-station<2.1)continue
   const {x,z,c,s,start}=part
   const f=localFrame([x+c*(station-start),z+s*(station-start),Math.atan2(s,c)*180/Math.PI])
   rows.push({id,station,w,f})
  }
 }
 return rows
}
export const crossings=crossingFrames()
export function nearCrossing(x,z,r){
 for(const {f,w}of crossings){
  if(Math.abs(f.x-x)>10||Math.abs(f.z-z)>10)continue
  const [u,v]=f.local(x,z)
  if(Math.abs(u)<r&&Math.abs(v)<w/2+.31)return true
 }
 return false
}
export function paintCrossings(b){
 b.zone('10 双校区｜校内人行横道与停止线')
 const road=(x,z)=>surface(x,z,true)==='asphalt'
 for(const {w,f}of crossings){
  const count=Math.floor((w-.16)/.78),step=(w-.38)/count
  const point=(x,z)=>{
   const p=f.p(x,z)
   return [p[0],surface(...p)+.036,p[1]]
  }
  function stripe(x,z,l,d,shade){
   const nx=Math.ceil(l/.72),nz=Math.ceil(d/.72)
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const u=x+l*(i/nx-.5),v=z+d*(j/nz-.5),a=u+l/nx,c=v+d/nz
    const corners=[point(u,c),point(a,c),point(a,v),point(u,v)]
    if(corners.every(([x,_,z])=>road(x,z)))b.quad(...corners,shade,'plain',null,false,[0,1,0])
   }
  }
  for(let j=0;j<count;j++)stripe(0,(j+.5-count/2)*step,3.82,step*.57,j%3?'#eae7dc':'#e3dfd4')
  for(const s of [-1,1])stripe(-s*3.14,s*w*.248,.241,w*.434,'#eeeadd')
 }
}
