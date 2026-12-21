import {sites,ground} from './sites.js'
import {posOf,clamp} from './navigation.js'
import {details,dist} from './destinations.js'
const {sin,cos,atan2,hypot,PI}=Math
export function walking(s,p,nav,actor,fx,audio,api){
 let stepId=0,routeTimer=-1,idle=0
 function cancel(refresh=true){
  s.target=-1;s.auto=false;s.route=[];fx.plot([])
  if(refresh)api.sync()
 }
 function interaction(){
  let dm=3.24;s.near=-1
  sites.forEach((o,i)=>{
   const d=dist(p,...o.token)
   if(!s.picked.has(i)&&d<dm&&nav.segment(p,posOf(i),.09)){dm=d;s.near=i}
  })
  if(s.target>=0&&dist(p,...sites[s.target].token)<2.1){
   const id=s.target;cancel()
   api.toast('已到达 · '+sites[id].name,1400)
  }
 }
 function updateRoute(t,force=false){
  if(s.target<0)return
  const start={x:p.x,z:p.z},end=posOf(s.target)
  if(force)s.route=[]
  if(s.route.length>1){
   while(s.route.length>2){
    const next=s.route[1],b=s.route[2],d=dist(start,b.x,b.z)
    if(d>58||dist(start,next.x,next.z)>7||!nav.segment(start,b,.372,d*1.27+1.5))break
    s.route.splice(1,1)
   }
   if(!nav.segment(start,s.route[1],.28))s.route=[]
  }
  if(s.route.length<2)s.route=nav.path(start,end)
  if(s.route.length>1)s.route[0]=start
  routeTimer=t+.46;fx.plot(s.route)
 }
 function guide(i,t){
  s.target=i;s.route=[];s.auto=false;s.ride=0;p.speed=p.steer=0;idle=0
  if(dist(p,...sites[i].token)<2.2){cancel();api.toast('已在目的地附近');return}
  updateRoute(t)
  if(s.route.length<2){cancel();api.toast('请移到开阔处再开始指引');return}
  api.sync();api.toast('跟着金色圆点走，或点「自动走」')
 }
 function arrive([x,z,yaw,pitch]){
  if(!nav.test(x,z,.28))return false
  Object.assign(p,{x,z,yaw,y:ground(x,z),ry:PI*2-yaw-.247,pitch,phase:0,walk:0,fall:0,jump:0,distance:5.06,speed:0,steer:0})
  s.view=0;s.fast=false;s.ride=0;stepId=0;cancel(false)
  interaction()
  return true
 }
 function go(posId){return arrive([...sites[posId].pose,details[posId].pitch])}
 function rideStep(dt,{x,z,fast}){
  const target=z>0?(fast?10.1:6.72)*Math.min(1,z):0
  const diff=target-p.speed,acc=diff>0?(fast?6:4.2):z<0?13:2.5
  p.speed+=clamp(diff,-acc*dt,acc*dt)
  p.steer+=(clamp(x,-1,1)-p.steer)*(1-Math.exp(-11*dt))
  let turn=p.steer*(1.33+Math.min(.52,p.speed*.13))*dt
  p.ry-=turn;p.yaw+=turn
  const a=PI-p.ry
  if((s.view===1||p.speed>.1)&&api.sinceLook()>1){
   p.yaw+=atan2(sin(a-p.yaw),cos(a-p.yaw))*(1-Math.exp(-3.7*dt))
  }
  const dx=sin(a)*p.speed*dt,dz=-cos(a)*p.speed*dt
  let moved=nav.step(p,dx,dz)
  if(moved<.45*p.speed*dt)p.speed*=Math.exp(-18*dt)
  return moved
 }
 function autoStep(dt,fast,t){
  let n=s.route[1]
  if(!n){cancel();return 0}
  const d=dist(p,n.x,n.z)
  if(d<.018&&s.route.length>2){
   s.route.splice(1,1);n=s.route[1]
  }
  const yaw=atan2(n.x-p.x,p.z-n.z)
  p.yaw+=atan2(sin(yaw-p.yaw),cos(yaw-p.yaw))*(1-Math.exp(-5.6*dt))
  if(s.view===0)p.pitch+=(-.08-p.pitch)*(1-Math.exp(-2*dt))
  const length=Math.min(dist(p,n.x,n.z),dt*(fast?6.8:4.8))
  const moved=nav.step(p,sin(yaw)*length,-cos(yaw)*length)
  idle=moved<.1*length?idle+dt:0
  if(idle>.32)updateRoute(t,true)
  if(idle>1.35||!s.route.length){s.auto=false;api.sync();api.toast('路径被挡住了，稍微挪开一点再试');idle=0}
  return moved
 }
 function step(dt,t,input){
  let {x,z,fast}=input
  let l=hypot(x,z),moved=0
  const ox=p.x,oz=p.z
  if(l>.06&&s.auto){s.auto=false;api.sync()}
  if(s.ride)moved=rideStep(dt,input)
  else if(s.auto)moved=autoStep(dt,fast,t)
  else if(l>.06){
   let len=Math.max(1,l)
   const dx=(x*cos(p.yaw)+z*sin(p.yaw))/len,dz=(x*sin(p.yaw)-z*cos(p.yaw))/len
   let scale=(fast?6.46:3.07)*dt
   moved=nav.step(p,dx*scale,dz*scale)
   if(api.sinceLook()>2&&s.view===0&&p.pitch>.084)p.pitch+=(.043-p.pitch)*(1-Math.exp(-1.8*dt))
  }
  if(moved>0&&!s.ride){
   let target=atan2(p.x-ox,p.z-oz)
   p.ry+=atan2(sin(target-p.ry),cos(target-p.ry))*(1-Math.exp(-14*dt))
  }
  let height=ground(p.x,p.z)
  if(p.jump>0||p.fall!==0){
   p.fall-=12.1*dt;p.jump+=p.fall*dt
   if(p.jump<=0){p.jump=0;p.fall=0;audio.step()}
  }
  p.y=height+(p.y-p.jump-height)*Math.exp(-22*dt)+p.jump
  if(p.jump>0)p.y=height+p.jump
  if(p.y<height-.02)p.y=height-.015
  p.walk+=((moved>.0005?1:0)-p.walk)*(1-Math.exp(-11*dt))
  if(moved>0&&p.jump<.05&&!s.ride){
   p.phase+=moved*(fast||s.auto?3.32:4.63)
   if(Math.floor(p.phase/PI)>stepId){
    stepId=Math.floor(p.phase/PI);audio.step()
    if(s.season===3)fx.step(p,t,p.ry)
   }
  }
  actor.root.position.set(p.x,p.y,p.z);actor.root.rotation.set(0,p.ry,0,'YXZ')
  interaction();if(s.target>=0&&t>=routeTimer)updateRoute(t)
  return moved
 }
 return {step,guide,go,arrive,cancel,interaction,updateRoute}
}

