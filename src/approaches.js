// Short entrance aprons inferred from the door and existing pavement.
// Only extend a path when its entire width fits on traversable ground.
import {surface} from './survey.js'
import links from '../spatial/approaches.json'
const positions=(e,t,s)=>[e.x+e.dx*t-e.dz*s,e.z+e.dz*t+e.dx*s]
function install(b,{t,half,p}){
 const n=Math.ceil((t-.19)/.55)
 const point=(dist,offset)=>{
  const [x,z]=p(dist,offset)
  return [x,surface(x,z)+.026,z]
 }
 const span=[-half,-half+.163,0,half-.163,half]
 let prev=span.map(s=>point(.19,s))
 for(let i=1;i<=n;i++){
  const dist=.19+(t-.19)*i/n
  const next=span.map(s=>point(dist,s))
  for(let j=1;j<span.length;j++){
   const x=span[j-1]/5,y=span[j]/5,v=(i-1)/8,w=i/8
   const edge=j===1||j===4
   b.quad(prev[j],next[j],next[j-1],prev[j-1],edge?'#b9ada0':'#f4ece2',edge?'stone':'walk',[y,v,y,w,x,w,x,v],false,[0,1,0])
  }
  prev=next
 }
 // Recessed entrance mat with a perimeter frame, set directly on the
 // sloping approach rather than on the building's horizontal datum.
 for(let k=0;k<9;k++){
  const d=.391+.094*k
  const corner=(u,v)=>{const q=point(u,v);q[1]+=.009;return q}
  b.quad(corner(d,.869),corner(d+.093,.869),corner(d+.093,-.869),corner(d,-.869),k%2?'#6a6861':'#514f4b','metal')
 }
}
export function approaches(b){
 b.origin(null)
 for(const name of ['贵山','百川']){
  b.zone('10 '+name+'｜门前连接步道')
  for(const path of links)if(path.e.campus===name){
   const {e,t,slope,half}=path
   const p=(d,s=0)=>positions(e,d,s+slope*Math.max(0,d-1.6))
   install(b,{t,half,p})
  }
 }
}
