// Guishan central garden, in the existing campus survey frame. Trim strips
// and low ground cover sit on the mesh. They add no collision across paths.
import {guishan as G,campusData,surface} from './survey.js'
import {crossings} from './crossings.js'
import {clearOfJunction} from './junctions.js'
const sides=[-1,1]
function point([x,z],lift){return [x,surface(x,z)+lift,z]}
export function axisPaving(b){
 b.zone('10 贵山中轴｜红色步道与花岗石嵌边')
 for(const road of campusData.lines){
  if(road.id!=='G019'&&road.id!=='G020')continue
  for(let i=1;i<road.p.length;i++){
   const [x,z]=road.p[i-1],dx=road.p[i][0]-x,dz=road.p[i][1]-z
   const l=Math.hypot(dx,dz),n=Math.ceil(l/.83)
   for(const s of sides){
    const row=(t,v)=>[x+t*dx-s*dz/l*(road.w/2+v),z+t*dz+s*dx/l*(road.w/2+v)]
    for(let k=0;k<n;k++){
     const p=row((k+.5)/n,.997)
     if(!clearOfJunction(road,p,.81))continue
     if(crossings.some(({id,f})=>{
      if(road.id!==id)return false
      const [u,v]=f.local(...p)
      return Math.abs(u)<2.54&&Math.abs(v)<road.w/2+2
     }))continue
     const v=[.441,.527,1.587,1.673]
     const ends=[k/n,(k+1)/n].map(t=>v.map(q=>row(t,q)))
     if(!ends.every(a=>a.every(q=>surface(...q,true)==='walk')))continue
     const [a,d]=s>0?ends:ends.reverse()
     for(let j=0;j<3;j++){
      const q=[a[j+1],d[j+1],d[j],a[j]]
      const u=k*l/n/3,v=(k+1)*l/n/3
      b.quad(...q.map(x=>point(x,.023)),j===1?'#ffada0':'#f8eee2',j===1?'brickwalk':'stone',
       [u,.35,v,.35,v,0,u,0],false,[0,1,0])
     }
    }
   }
  }
 }
}
const mid=x=>559.35+(x-640)*.073
const east=x=>562.15+(x-710)*.029
export function axisGardens(b){
 b.zone('14 贵山中轴｜菱形花池、条形绿篱和草坪镶边')
 // Follow each local slope separately along the long edges.
 function border(a,d,w,h,tint,mat,plants=false){
  const dx=d[0]-a[0],dz=d[1]-a[1],l=Math.hypot(dx,dz),n=Math.ceil(l/.92)
  const at=(t,r,y)=>point(G.p(a[0]+dx*t-dz*r/l,a[1]+dz*t+dx*r/l),y)
  for(let k=0;k<n;k++){
   const u=k/n,v=(k+1)/n,r=w/2
   const corners=[at(u,r,h),at(v,r,h),at(v,-r,h),at(u,-r,h)]
   b.quad(...corners,tint,mat,[0,0,.25,0,.25,w/4,0,w/4])
   if(!plants)continue
   for(const s of sides){
    const [A,D]=s>0?[u,v]:[v,u]
    b.quad(at(A,s*r,-.055),at(D,s*r,-.055),at(D,s*r,h),at(A,s*r,h),'#768055','meadow')
    const [x,y,z]=at((u+v)/2,s*r*.884,.034)
    b.card(x,y,z,1.213,h*(1.28+.21*Math.sin(x*3.13)),Math.atan2(-dz,dx)-G.a,'leaf',.168,'#d6dd9f')
   }
   b.quad(...corners.map(([x,y,z])=>[x,y+.046,z]),'#ffffff','snow')
   for(const t of [u,v])if(t===0||t===1){
    const a=t?r:-r
    b.quad(at(t,a,-.045),at(t,-a,-.045),at(t,-a,h),at(t,a,h),'#778758','meadow')
   }
  }
 }
 const plant=(a,d,w)=>border(a,d,w,.356,'#aec67e','meadow',true)
 const stone=(a,d,w=.27)=>border(a,d,w,.041,'#b8a993','stone')
 for(const s of sides){
  // Four inset squares at 45 degrees along the larger lawn.
  for(const x of [611,663]){
   const z=mid(x)+s*17.21
   const corners=[[x-3.46,z],[x,z-3.46],[x+3.46,z],[x,z+3.46]]
   for(let i=0;i<4;i++)stone(corners[i],corners[(i+1)%4],.38)
   for(let k=-3;k<=3;k++){
    const v=k*.787,r=3.04-Math.abs(v)
    plant([x-r,z+v],[x+r,z+v],.808)
   }
  }
  for(const [x,d] of [[618,632],[642,656]]){
   const a=[x,mid(x)+s*17.97],c=[d,mid(d)+s*17.97]
   plant(a,c,1.82)
   stone([x-.28,a[1]+s*1.012],[d+.28,c[1]+s*1.012])
  }
  for(const x of [599,676]){
   const z=mid(x)
   plant([x,z+s*.12],[x,z+s*13.11],1.51)
   stone([x+.857,z+s*.12],[x+.857,z+s*13.18],.21)
  }
  // Each eastern panel has a clear crosswalk between it and the next.
  for(const x of [723.65,753.65,783.65,813.65]){
   for(const t of sides){
    const u=x+t*11.43
    stone([u,east(u)+s*.06],[u,east(u)+s*17.65],.375)
    stone([u-t*.58,east(u)+s*.06],[u-t*.58,east(u)+s*17.65],.119)
   }
   const a=x-11.45,d=x+11.45
   for(const z of [15.21,17.62])stone([a,east(a)+s*z],[d,east(d)+s*z],.33)
   plant([a+.2,east(a)+s*16.39],[d-.2,east(d)+s*16.39],1.986)
  }
 }
}
