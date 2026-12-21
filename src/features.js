// Survey catalogue. Values are computed in the same local metre frame as the mesh.
import spots from '../spatial/spots.json'
import {campusData as data,localFrame} from './survey.js'
const kinds={street:'校内街道',road:'道路',walk:'步道',service:'支路',boulevard:'城市道路',bridge:'桥梁',highway:'高速公路'}
const basis={B:'影像与实拍',C:'影像推定',D:'待复核'}
const val=n=>Number(n.toFixed(1))
function bounds(pts){
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1])
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 return {x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0}
}
function envelope(pts){
 // Minimum oriented box for the whole group, including separated wings.
 const sorted=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 function hull(pts){
  const h=[]
  for(const p of pts){
   while(h.length>=2&&cross(h[h.length-2],h.at(-1),p)<=0)h.pop()
   h.push(p)
  }
  h.pop();return h
 }
 const poly=hull(sorted).concat(hull(sorted.reverse()))
 let area=Infinity,size
 for(let j=0;j<poly.length;j++){
  const [x,z]=poly[j],[u,v]=poly[(j+1)%poly.length],l=Math.hypot(u-x,v-z)
  if(l<.01)continue
  const c=(u-x)/l,s=(v-z)/l
  const {w,d}=bounds(poly.map(([x,z])=>[x*c+z*s,z*c-x*s]))
  if(w*d<area){area=w*d;size=[val(Math.max(w,d)),val(Math.min(w,d))]}
 }
 return size
}
function building(b){
 const points=b.p.flatMap(rings=>rings[0])
 const size=envelope(points)
 const floors=[...new Set(b.b.map(t=>t[5]))].sort((a,b)=>a-b)
 const levels=floors[0]===floors.at(-1)?floors[0]:floors[0]+'–'+floors.at(-1)
 const confidence=basis[b.q]
 return {id:b.id,name:b.name,category:1,zone:b.c==='贵山'?1:2,kind:'建筑',...bounds(points),
  item:b,description:confidence+' · 主体约 '+val(b.h)+' m',value:levels+' 层',height:b.h,
  summary:'轮廓约 '+size.join(' × ')+' m · '+levels+' 层 · '+confidence, size}
}
function street(r){
 const l=r.p.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(r.p[i][0]-x,r.p[i][1]-z),0)
 const kind=kinds[r.k]||'道路',zone=['boulevard','highway'].includes(r.k)?0:r.id[0]==='G'?1:2
 const width=r.k==='bridge'?'桥宽':r.k==='walk'?'步道宽':'路面宽'
 const court={B089b:'弘道楼内庭步道',B092b:'弘语楼内庭步道'}[r.id]
 const path={B090b:'预留楼栋庭院步道',B091a:'弘德楼庭院步道',B093b:'尚知楼至尚新楼步道'}[r.id]
 const title=court||path||r.n||((zone===1?'贵山':zone===2?'百川':'')+kind)
 return {id:r.id,name:title,courtyard:!!court,category:2,zone,kind,...bounds(r.p),item:r,height:0,
  description:kind+' · '+(r.t<0?'下穿':r.t>0?'上跨':'地面')+' · '+val(l)+' m',
  value:val(r.w)+' m',summary:'约 '+val(l)+' m · '+width+' '+r.w+' m'+(r.s?' · 单侧步道 '+r.s+' m':' · 影像推定'),length:l}
}
export const places=data.sites.named.map(([name,no,x,z,r,u,v,kind],i)=>({
 id:'P'+String(i+1).padStart(2,'0'),name,category:3,zone:name.startsWith('贵山')?1:2,kind,
 x,z,w:r*2,d:r*2,height:2,item:{planNo:no},summary:(no?'百川导览图 '+no+' · ':'')+kind+' · 位置为影像估算',
 description:(name.startsWith('贵山')?'贵山':'百川')+'校区 · '+(no?'导览图 '+no:kind),value:kind
}))
export const features=[...data.build.map(building),...data.lines.map(street),...places]
const extra={
 B090b:'预留楼栋内庭 预留楼栋内院',B091a:'弘德楼内庭 弘德楼内院',B093b:'尚知楼内庭 尚新楼内庭 尚知楼庭院 尚新楼庭院 楼间步道',
 B04:'弘道楼正门 弘道楼门廊',B05:'弘语楼正门 弘语楼门廊',
 B089b:'弘道楼内院 弘道楼庭院',B092b:'弘语楼内院 弘语楼庭院',
 P05:'湖边长廊 凉亭 近悦湖长廊',P11:'湖畔 观景台 亲水平台',P12:'湖边台阶 亲水台阶 临水阶梯',
 GS:'思雅馆 阅览室 思雅图书馆',BD:'栋青馆 董青图书馆 我爱民大',
 G23:'三号门 3号门 校门 贵山南门',G04:'C3 学生活动中心 汇文楼',G22:'西门 门楼 校门 二号门 2号门',BM:'非遗馆 展馆',
 B01:'礼堂 圆楼',B10:'行政楼 办公楼',G015:'红桥 桥廊',B104:'湖边 湖畔 木栈桥 近悦湖',
 G13:'二教 南校区第二教学楼',G14:'一教 南校区第一教学楼',B08:'一教 北校区第一教学楼',B09:'二教 北校区第二教学楼'
}
// Gateways are destinations without journal rewards. Keep their survey IDs.
const gateNotes={
 G23:'沿思雅路东侧通道进门，直行进入教学区。灰石柱、鼓石和深檐参考考点进校照片。',
 G22:'穿过门楼进入思雅路西侧，前方是运动场和生活区。门楼参照三号门与影像轮廓推建。',
 P06:'从校名碑和岗亭之间进入百川校区。竖碑和红瓦岗亭参照原址旧照推建。',
 P07:'沿两座门房之间的通道向西，进入百川校区。门房和伸缩门的布置据影像推定。'
}
for(const f of features){
 const no=f.item.planNo
 f.spot=spots[f.id]||null
 f.search=[f.id,f.name,f.kind,extra[f.id]||'',f.item.aliases||'',f.zone===1?'贵山 南校区':f.zone===2?'百川 北校区':'校外',
  no?'导览图'+no+' 百川导览图'+no+' 北区图'+no:'',f.id.startsWith('BD')?'东南宿舍':'',f.id.startsWith('BW')?'百川西区':''].join(' ')
 if(gateNotes[f.id]){
  f.gate=gateNotes[f.id]
  const area=f.zone===1?'贵山':'百川'
  f.search+=' 校园大门 校门 正门 大门 '+area+'校门 '+area+'大门 '+area+'正门 '+area+'校区'+f.name.slice(2)+' '+area+'校区大门 '+area+'校区校门'
 }
 if(f.id==='BD'||f.id==='BD8')f.search=f.search.replace('东南宿舍','')
 if(f.category===1&&no)f.description='导览图 '+no+' · '+f.description
 if(!f.spot&&f.category===2){
  const note=['B089b','B092b'].includes(f.id)?' · 内庭通道待核，仅俯瞰':' · 仅俯瞰'
  f.description+=note
  f.summary+=note
 }
}
export const catalogue=new Map(features.map(f=>[f.id,f]))
export const gates=Object.keys(gateNotes).map(id=>catalogue.get(id))
export function gateAt({x,z}){
 return gates.find(f=>Math.hypot(f.x-x,f.z-z)<(f.id==='P06'?29:24))
}
export function filtered(region,category,query){
 const normalize=t=>t.normalize('NFKC').trim().toLowerCase().replace(/[\s（）()·、-]/g,'').replace(/[一二三四五六七八九]/g,c=>'一二三四五六七八九'.indexOf(c)+1)
 const key=normalize(query)
 return features.filter(f=>(!region||!f.zone||region===f.zone)&&(!category||category===f.category)&&
  (!key||normalize(f.search).includes(key)||query.trim().split(/\s+/).every(t=>normalize(f.search).includes(normalize(t)))))
 .sort((a,b)=>priority(b)-priority(a))
 function priority(f){
  if(!key)return 0
  return 9*Number(normalize(f.id)===key)+5*Number(normalize(f.name)===key)+2*Number(normalize(f.name).includes(key))+Number(f.category===1)
 }
}
export function nearestLine(p,x,z){
 let best=Infinity
 for(let i=1;i<p.length;i++){
  let [u,v]=p[i-1],dx=p[i][0]-u,dz=p[i][1]-v
  const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
  best=Math.min(best,(u+dx*t-x)**2+(v+dz*t-z)**2)
 }
 return Math.sqrt(best)
}

// Restrict the teaching labels to the building envelope and its approach.
// The six journal destinations continue to own wayfinding and rewards.
const paths={B06:'B090b',B07:'B091a',B08:'B093b',B09:'B093b'}
const yardIds={B04:'B089b',B05:'B092b'}
export const teachingSites=features.filter(f=>f.item.court).map(building=>{
 const id=building.id,porch=localFrame(building.item.court),yard=catalogue.get(yardIds[id])
 let path=catalogue.get(paths[id])
 // One surveyed line, two approaches. Start near the selected wing.
 if(id==='B09'){
  const [a,d]=path.item.p,t=.804
  const x=a[0]+t*(d[0]-a[0]),z=a[1]+t*(d[1]-a[1])
  path={...path,name:'尚新楼至尚知楼步道',spot:[x,z,Math.atan2(a[0]-x,z-a[1]),.084]}
 }
 return {building,porch,path,yard}
})
export function teachingAt({x,z}){
 for(const t of teachingSites){
  const {building:b,porch:f,yard}=t
  const [u,v]=f.local(x,z)
  if(yard&&b.item.p.some(rings=>rings.slice(1).some(r=>insideRing(r,x,z))))return {...t,name:b.name+'内庭'}
  if((v>=0&&v<27&&Math.abs(u)<24)||
    (Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2))return {...t,name:b.name}
 }
 return null
}

function insideRing(r,x,z){
 let inside=false
 for(let i=0,j=r.length-1;i<r.length;j=i++){
  const [a,b]=r[i],[c,d]=r[j]
  if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
 }
 return inside
}
