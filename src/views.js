import {gateViews} from './gate-views.js'
import * as T from 'three'
import {sites,ground} from './sites.js'
import {$,details,pad,listLabel,dist} from './destinations.js'
import {clamp,getZone,contains} from './navigation.js'

const {sin,cos,atan2,hypot,PI}=Math, TAU=2*PI
const toDegrees=r=>r*180/PI
const noMotion=matchMedia('(prefers-reduced-motion:reduce)')
const norm=a=>Math.atan2(Math.sin(a),Math.cos(a))
const compass=['北','东北','东','东南','南','西南','西','西北']
export function views(s,p,cam,rig,actor,nav,api){
 const v=new T.Vector3(),dir=new T.Vector3(),base=new T.Vector3()
 const ray=new T.Raycaster(),lens=new T.PerspectiveCamera()
 const castList=[]
 rig.city.scene.traverse(o=>{if(o.isMesh&&!['ao','glow','leaf','winter','needles','blossom','snow'].includes(o.material.name))castList.push(o)})
 const air={x:0,y:0,z:0,yaw:0,pitch:-.48,fov:60,tracking:null,picking:false,vertical:false}
 const orbit={x:0,z:0,h:0,d:100,zoom:1,yaw:0,pitch:-.5,vertical:false}
 let length=5.06,force=true,menuTime=0,lastMapZoom='',lastLabel=0
 const tags=sites.map((a,i)=>{
  let label=document.createElement('span')
  label.innerText=listLabel(i);label.dataset.tour=String(i)
  label.setAttribute('role','button');label.tabIndex=0;label.title='巡游 · '+a.name
  label.onclick=()=>api.command('tourTo',i)
  label.onkeydown=e=>{if(e.code==='Enter'||e.code==='Space'){e.stopPropagation();e.preventDefault();label.click()}}
  $('airNames').appendChild(label)
  return label
 })
 function camera(fov,near=.083){
  if(cam.fov!==fov||cam.near!==near||force){
   cam.fov=fov;cam.near=near;cam.updateProjectionMatrix()
  }
 }
 function pointCamera(x,y,z,yaw,pitch){
  cam.position.set(x,y,z);cam.rotation.set(pitch,-yaw,0,'YXZ')
 }
 function projection(){
  if(cam.view?.enabled)cam.clearViewOffset()
  cam.aspect=Math.max(.1,innerWidth/innerHeight);force=true;cam.updateProjectionMatrix()
 }
 function stage(delta=0){
  s.stage=(s.stage+delta+sites.length)%sites.length
  $('stageName').textContent=listLabel(s.stage);menuTime=0
  if(delta&&!noMotion.matches)$('view').animate([{opacity:.38},{opacity:1}],{duration:370})
  force=true
 }
 function menu(dt,t){
  const i=s.stage,o=sites[i],[x,z,a]=o.pose,k=cam.aspect
  menuTime+=dt
  let drift=noMotion.matches?0:sin(menuTime*.163)*.043
  const yaw=a+drift
  const narrow=k<=1,far=narrow?5.48:4.68
  const height=ground(x,z),eye=narrow?1.11:1.28
  const angle=narrow?Math.min(.117,details[i].pitch+.032):Math.min(.085,details[i].pitch+.049)
  const fov=narrow?Math.min(81,52+(1-k)*50):Math.max(49,53-4*(k-1.5))
  camera(fov)
  const shift=narrow?.155:Math.min(.126,.012+k*.064)
  if(force||!cam.view?.enabled)cam.setViewOffset(1000*k,1000,-1000*k*shift,0,1000*k,1000)
  pointCamera(x-sin(yaw)*far,height+eye,z+cos(yaw)*far,yaw,angle)
  actor.root.visible=true;actor.root.position.set(x,height,z);actor.root.rotation.set(0,-a-.206,0)
  actor.tick(t,0,0,false,0,height)
  rig.frame(x,z,force)
 }
 // A still establishing view on arrival. Fall back to the regular collision-
 // constrained camera on first input, retaining the actual player location.
 let arrival=null
 function gateView(dt,fov){
  if(!arrival)return
  const a=arrival
  if(s.camera||s.ride||s.view!==0){arrival=null;return}
  if(a.x!==p.x||a.z!==p.z||a.yaw!==p.yaw||a.pitch!==p.pitch||p.jump||p.distance!==a.distance)a.leaving=true
  if(a.leaving)a.left-=noMotion.matches?1:dt/.72
  if(a.left<=0){arrival=null;return}
  const t=a.left*a.left*(3-2*a.left)
  const [x,y,z]=a.eye,[u,h,w]=a.aim
  const yaw=atan2(u-x,z-w),pitch=atan2(h-y,hypot(u-x,z-w))
  const wide=clamp(2*Math.atan(a.horizontal/cam.aspect)*180/PI,39,128)
  camera(fov+(wide-fov)*t)
  cam.position.lerp(v.set(x,y,z),t)
  cam.rotation.set(p.pitch+(pitch-p.pitch)*t,-p.yaw-norm(yaw-p.yaw)*t,0,'YXZ')
 }
 function walk(dt,ride=null){
  let av=s.view===2,fp=s.view===1
  if(s.camera&&s.showActor)fp=false
  const dx=sin(p.yaw),dz=-cos(p.yaw),y=p.y+(fp?(ride?1.53:1.623):1.54)
  const fov=av?48:fp?Math.min(87,(ride?80:65)+Math.max(0,1.22-cam.aspect)*21):Math.min(91,54+Math.max(0,1.25-cam.aspect)*37)
  camera(fov,av?Math.max(.86,p.altitude*.072):.109)
  let shown=!fp
  if(av){
   const cx=p.x-dx*p.altitude*cos(p.pitch),cz=p.z-dz*p.altitude*cos(p.pitch)
   cam.position.set(cx,Math.max(topOf(cx,cz)+1.65,-sin(p.pitch)*p.altitude+p.y),cz)
   cam.lookAt(p.x,p.y+1.4,p.z)
  }else if(fp){
   pointCamera(p.x,y,p.z,p.yaw,p.pitch-(ride?.245:0))
  }else{
   const len=p.distance*(cam.aspect<.73?1.14:1)
   base.set(p.x,y,p.z)
   dir.set(-dx*Math.max(.4,cos(p.pitch)),clamp(-p.pitch*.865,-1.08/len,.92),-dz*Math.max(.4,cos(p.pitch))).normalize()
   const safe=nav.camera(base,dir,len)
   if(safe<length||force)length=safe
   else length+=(safe-length)*(1-Math.exp(-8.8*dt))
   cam.position.copy(base).addScaledVector(dir,length)
   cam.rotation.set(p.pitch,-p.yaw,0,'YXZ');shown=length>1.48
  }
  gateView(dt,fov)
  actor.root.visible=shown&&(!s.camera||s.showActor);actor.shadowGroup.visible=actor.root.visible
  rig.frame(p.x,p.z,force)
 }
 function groundLook(dx,dy){
  if(s.ride&&s.view===1){p.ry-=dx*.00315;p.yaw=PI-p.ry}
  else p.yaw+=dx*.0046
  p.pitch=clamp(p.pitch-dy*.00368,s.view===2?-1.53:-1.14,s.view===2?-.40:.93)
 }
 function topOf(x,z){
  let y=Math.max(ground(x,z),nav.roofHeight(x,z))
  for(const o of nav.shapes(x,z)){
   if(!contains(o,x,z,1.19))continue
   y=Math.max(y,o.h+(o.h-o.base>8?4.9:.5))
  }
  return y
 }
 function flyTo(i){
  const [x,z,d]=details[i].air
  Object.assign(air,{x,z,y:Math.max(topOf(x,z)+4,ground(x,z)+d),yaw:0,pitch:-PI/2,vertical:true,tracking:null,picking:false,fov:62})
  updateTracking()
 }
 function inspectAir(f){
  const x=clamp(f.x,-940,1860),z=clamp(f.z,-1190,920)
  const d=clamp(1.26*Math.max(f.w/Math.max(.33,cam.aspect),f.d),50,870)
  Object.assign(air,{x,z,y:Math.max(topOf(x,z)+d,ground(x,z)+f.height+d),
   yaw:0,pitch:-Math.PI/2,vertical:true,tracking:null,picking:false,fov:62,previous:-.62})
  // In portrait orient the long axis of the enclosed walk up the screen.
  // Stay above the eaves, with the full walk visible between both wings.
  if(f.courtyard){
   const portrait=cam.aspect<1
   air.y=ground(x,z)+Math.max(36,1.03*f.length,portrait?16/cam.aspect:0)
   air.yaw=portrait?PI/2:0
   air.previous=-1.21
  }
  constrain();updateTracking();force=true
 }
 function updateTracking(){
  let on=!!air.tracking
  for(let name of ['track','camTrack']){
   $(name).setAttribute('aria-pressed',String(on));$(name).toggleAttribute('data-picking',air.picking)
  }
  $('track').firstChild.textContent=on?'解除跟踪':air.picking?'取消选点':'目标跟踪'
  $('camTrack').textContent=on?'解锁':air.picking?'取消':'跟踪'
  $('gimbal').firstChild.textContent=air.vertical?'恢复斜拍':'垂直俯拍'
  $('trackMark').hidden=!on
 }
 function toggleTrack(){
  if(s.kind!=='drone')return
  if(air.tracking||air.picking){air.tracking=null;air.picking=false}
  else{air.picking=true;api.toast('点击建筑或地面，锁定绕拍目标')}
  updateTracking()
 }
 function pickTarget(x,y){
  if(s.kind!=='drone'||!air.picking)return false
  let r=$('view').getBoundingClientRect()
  lens.copy(cam,false);api.lens(lens);lens.updateMatrixWorld()
  ray.setFromCamera({x:(x-r.left)*2/r.width-1,y:1-2*(y-r.top)/r.height},lens)
  ray.near=.3;ray.far=2800
  const hit=ray.intersectObjects(castList,false)[0]
  if(!hit||hit.distance>2400){api.toast('请点选附近的地面或建筑');return true}
  air.tracking=hit.point.clone();air.picking=false;air.vertical=false
  aimAtTracked();updateTracking();api.toast('已锁定 · 左右绕拍，前后推拉')
  return true
 }
 function aimAtTracked(){
  const a=air.tracking
  const x=a.x-air.x,z=a.z-air.z
  air.yaw=atan2(x,-z);air.pitch=atan2(a.y-air.y,hypot(x,z))
 }
 function constrain(){
  air.x=clamp(air.x,-940,1860);air.z=clamp(air.z,-1190,920)
  air.y=clamp(air.y,topOf(air.x,air.z)+2.2,980)
 }
 function flight(dt,{x,z,fast,lift}){
  const scale=(fast?102:28)*dt/Math.max(1,hypot(x,z))
  if(air.tracking){
   const a=air.tracking, d=hypot(air.x-a.x,air.z-a.z)
   let radius=clamp(d-z*scale,2.1,1700),turn=air.yaw+x*scale/Math.max(12,d)
   air.x=a.x-sin(turn)*radius;air.z=a.z+cos(turn)*radius
  }else{
   air.x+=(x*cos(air.yaw)+z*sin(air.yaw))*scale
   air.z+=(x*sin(air.yaw)-z*cos(air.yaw))*scale
  }
  air.y+=(fast?60:17)*lift*dt
  constrain()
  if(air.tracking)aimAtTracked()
  camera(air.fov,Math.max(.15,Math.min(36,(air.y-topOf(air.x,air.z))*.042)));pointCamera(air.x,air.y,air.z,air.yaw,air.pitch)
  actor.root.visible=actor.shadowGroup.visible=!s.camera
  rig.frame(air.x,air.z,force)
  if(air.tracking){
   const r=$('view').getBoundingClientRect()
   $('trackMark').style.left=r.left+r.width/2+'px';$('trackMark').style.top=r.top+r.height/2+'px'
  }
 }
 function telemetry(){
  const deg=Math.round(((air.yaw%TAU)+TAU)%TAU*180/PI)%360
  $('bearing').textContent=compass[Math.round(deg/45)%8]+' '+String(deg).padStart(3,'0')+'°'
  const agl=air.y-ground(air.x,air.z)
  $('height').textContent='离地 '+Math.round(agl)+' m'
  $('range').textContent='距离 '+Math.round(dist(air,p.x,p.z))+' m'
  return {...air,heightMetres:agl}
 }
 function tourTo(i,above=false){
  s.vIndex=(i+sites.length)%sites.length
  const m=details[s.vIndex], [x,h,z]=m.aim, [ex,eh,ez]=m.eye
  Object.assign(orbit,{x,h,z,yaw:atan2(x-ex,ez-z),pitch:atan2(h-eh,hypot(x-ex,z-ez)),d:hypot(x-ex,z-ez,h-eh),zoom:1,vertical:above})
  $('vname').textContent=listLabel(s.vIndex)
  $('vnum').textContent=pad(s.vIndex+1)+' / '+pad(sites.length)
  $('vdesc').textContent=m.snip
  $('land').textContent=['到桥头','到广场','到场边','到馆前','到湖畔','到台阶'][s.vIndex]
  syncViewer();force=true
 }
 function syncViewer(){
  const wide=s.kind==='overview'
  for(let id of ['viewZoomIn','viewZoomOut','viewZoomReset'])$(id).hidden=!wide
  for(let id of ['prev','nextView','info'])$(id).hidden=wide
  $('mode').textContent=wide?(orbit.vertical?'斜俯视':'正俯视'):(orbit.vertical?'地面视角':'空中俯瞰')
  $('leave').textContent=wide?'退出全景':'退出巡游'
  if(wide){
   $('vname').textContent='贵山 · 百川';$('vnum').textContent='';$('vdesc').textContent=matchMedia('(pointer:coarse)').matches?'拖动平移，双指捏合或旋转，点楼名巡游。':'拖动平移，按住 Shift 拖动旋转，点击楼名巡游。'
  }
 }
 function switchMode(mode,i){
  arrival=null
  if(s.kind==='drone'){air.picking=false;air.tracking=null;updateTracking()}
  s.kind=mode
  const tour=mode==='tour',wide=mode==='overview',drone=mode==='drone',menu=mode==='menu'
  document.body.classList.toggle('opening',menu);$('startMenu').hidden=!menu
  document.body.classList.toggle('flying',drone)
  document.body.classList.toggle('observing',tour||wide)
  document.body.classList.toggle('terrainView',wide)
  $('airNames').hidden=true
  if(menu){stage(0)}
  if(drone){
   Object.assign(air,{x:p.x,z:p.z,y:Math.max(ground(p.x,p.z)+24,topOf(p.x,p.z)+8),yaw:p.yaw,pitch:-.54,vertical:false,fov:62,tracking:null,picking:false})
   updateTracking()
  }
  if(wide){
   Object.assign(orbit,{x:495,z:-154,h:0,zoom:1,yaw:0,pitch:-1.135,vertical:false})
   syncViewer()
  }
  if(tour)tourTo(i??getZone(p.x,p.z))
  projection()
 }
 function vertical(){
  if(s.kind==='drone'){
   air.tracking=null;air.picking=false;air.vertical=!air.vertical
   if(air.vertical){air.previous=air.pitch;air.pitch=-PI/2}
   else air.pitch=air.previous??-.56
   updateTracking()
  }else if(['overview','tour'].includes(s.kind)){
   orbit.vertical=!orbit.vertical;orbit.zoom=1;syncViewer()
  }
 }
 function sceneView(){
  const wide=s.kind==='overview',k=cam.aspect,i=s.vIndex
  const fov=wide?clamp(47+Math.max(0,1.22-k)*53,47,97):clamp(49+Math.max(0,1.38-k)*42,49,88)
  const fit=Math.max(943,1450/k)/Math.tan(fov*PI/360)
  const d=wide?fit/Math.max(.9,orbit.zoom):(orbit.vertical?details[i].air[2]:orbit.d)/orbit.zoom
  const [x,z]=!wide&&orbit.vertical?details[i].air:[orbit.x,orbit.z]
  const yaw=orbit.yaw,pitch=orbit.vertical?-PI/2:orbit.pitch
  let y=(orbit.vertical?ground(x,z):orbit.h)-d*sin(pitch)
  if(!wide)y=Math.max(y,ground(x-sin(yaw)*d*cos(pitch),z+cos(yaw)*d*cos(pitch))+1.1)
  else y=Math.max(y,38)
  camera(fov,wide?Math.max(2,d*.067):orbit.vertical?Math.max(2,d*.066):Math.max(.17,Math.min(3.5,d*.0125)))
  const dx=sin(yaw)*d*cos(pitch),dz=-cos(yaw)*d*cos(pitch)
  if(!wide&&!orbit.vertical){
   let safeY=topOf(x-dx,z-dz)+1.1
   if(orbit.zoom!==1)y=Math.max(y,safeY)
  }
  cam.position.set(x-dx,y,z-dz)
  cam.rotation.set(orbit.vertical?-PI/2:atan2(orbit.h-y,hypot(dx,dz)),-yaw,0,'YXZ')
  if(wide&&lastMapZoom!==orbit.zoom){
   $('viewZoomReset').textContent=Math.round(orbit.zoom*100)+'%'
   $('viewZoomIn').disabled=orbit.zoom>=46;$('viewZoomOut').disabled=orbit.zoom<=1
   lastMapZoom=orbit.zoom
  }
  actor.root.visible=actor.shadowGroup.visible=false;rig.frame(x,z,force)
 }
 function labels(t){
  let show=s.names&&!s.camera&&(s.kind==='overview'||s.kind==='tour'&&orbit.vertical||s.kind==='walk'&&s.view===2)
  const container=$('airNames');container.hidden=!show
  if(!show||t-lastLabel<.035&&!force)return
  lastLabel=t;cam.updateMatrixWorld()
  let boxes=[]
  const h=innerHeight,w=innerWidth,stem=h<500?9:w<690?13:22
  for(let i of [0,1,4,5,2,3]){
   const tag=tags[i],o=sites[i]
   tag.hidden=false
   v.set(o.x,details[i].height,o.z).project(cam)
   const xx=(v.x+1)*w*.5,yy=(1-v.y)*h*.5,tw=tag.offsetWidth,th=tag.offsetHeight
   let left=xx-tw/2,top=yy-th-stem
   const overlaps=boxes.some(([a,b,c,d])=>left<a+c+3&&left+tw>a-3&&top<b+d+2&&top+th>b-2)
   tag.hidden=overlaps||v.z>=1||v.z<0||left<4||left+tw>w-4||top<h*.08||yy>h-50
   if(!tag.hidden){
    boxes.push([left,top,tw,th])
    tag.style.setProperty('--stem',stem+'px')
    tag.style.transform=`translate(${Math.round(left)}px,${Math.round(top)}px)`
   }
  }
 }
 function pan(dx,dy){
  const factor=Math.max(1886,2900/cam.aspect)/innerHeight/orbit.zoom
  orbit.x=clamp(orbit.x-(dx*cos(orbit.yaw)-dy*sin(orbit.yaw))*factor,-940,1860)
  orbit.z=clamp(orbit.z-(dx*sin(orbit.yaw)+dy*cos(orbit.yaw))*factor,-1190,920)
 }
 function look(dx,dy,rotate=false){
  if(s.kind==='walk')groundLook(dx,dy)
  if(s.kind==='drone'){
   if(air.tracking){
    let target=air.tracking,angle=air.yaw+dx*.0045,d=dist(air,target.x,target.z)
    air.x=target.x-sin(angle)*d;air.z=target.z+cos(angle)*d;air.y+=dy*.085;constrain();aimAtTracked()
   }else{
    air.yaw+=dx*.0042*air.fov/62
    if(Math.abs(dy)>.3){air.pitch=clamp(air.pitch-dy*.0031*air.fov/62,-PI*.4999,1.29);air.vertical=false;updateTracking()}
   }
  }
  if(s.kind==='overview'||s.kind==='tour'){
   if(s.kind==='overview'&&!rotate)pan(dx,dy)
   else{
    orbit.yaw-=dx*.005
    if(!orbit.vertical)orbit.pitch=clamp(orbit.pitch-dy*.0038,-1.51,s.kind==='overview'?-.38:.18)
   }
  }
 }
 function zoom(d,reset=false){
  if(s.kind==='overview'||s.kind==='tour'){
   orbit.zoom=reset?1:clamp(orbit.zoom*Math.exp(-d*.00165),s.kind==='overview'?1:.57,s.kind==='overview'?46:2.8)
   if(reset&&s.kind==='overview')Object.assign(orbit,{x:495,z:-154,yaw:0,pitch:-1.135})
  }else if(s.kind==='drone')air.fov=reset?62:clamp(air.fov*Math.exp(d*.00133),14,84)
  else if(s.view===2)p.altitude=reset?63:clamp(p.altitude*Math.exp(d*.0014),19,255)
  else if(s.view===0)p.distance=reset?5.06:clamp(p.distance*Math.exp(d*.00091),2.43,10.9)
 }
 function tick(dt,t,inputs,ride){
  if(s.kind==='menu')menu(dt,t)
  else if(s.kind==='walk')walk(dt,ride)
  else if(s.kind==='drone')flight(dt,inputs)
  else if(s.kind==='tour'||s.kind==='overview')sceneView()
  labels(t);force=false
 }
 return {air,orbit,stage,look,zoom,pan,switchMode,vertical,flyTo,inspectAir,pickTarget,toggleTrack,tourTo,projection,telemetry,tick,
  reset(id){
   force=true;length=p.distance
   const {x,z,yaw,pitch,distance}=p
   arrival=gateViews[id]?{...gateViews[id],left:1,x,z,yaw,pitch,distance}:null
  },
  focus(){return s.kind==='drone'?air:p}}
}

