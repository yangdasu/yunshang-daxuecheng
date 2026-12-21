import * as T from 'three'
import {teachingAt,gateAt} from './features.js'
import {campus} from './world.js'
import {LightRig} from './lighting.js'
import {siyaSite} from './survey.js'
import {sites,ground} from './sites.js'
import {$,stampAt,roleNames,listLabel} from './destinations.js'
import {student,portraits} from './traveller.js'
import {Navigation,clamp,getZone} from './navigation.js'
import {atlas} from './atlas.js'
import {effects} from './effects.js'
import {panels} from './panels.js'
import {Wind} from './sound.js'
import {bicycle} from './cycle.js'
import {cameraKit} from './camera-kit.js'
import {climate,seasons} from './climate.js'
import {views} from './views.js'
import {input} from './input.js'
import {progress} from './saves.js'
import {readingRoom,nearReadingRoom} from './reading-room.js'
import {walking} from './walking.js'
import {icon} from './icons.js'

const canvas=$('view'),tickReady=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
const early=t=>$('resource').textContent=t
const idle={x:0,z:0,fast:false,lift:0}
function failure(e){
 console.error(e);document.body.classList.add('opening')
 $('startMenu').hidden=false;$('startMenu').classList.remove('ready')
 $('resource').innerHTML='场景未能启动。请用支持 WebGL 2 的浏览器打开。<button id="retry">重新载入</button>'
 $('retry').onclick=()=>location.reload()
}
async function main(){
 const low=matchMedia('(pointer:coarse)').matches
 const s={kind:'menu',ready:false,stage:0,vIndex:0,panel:'',climate:false,camera:false,showActor:false,view:0,role:0,ride:0,
  mode:0,minutes:570,season:0,sky:1,choice:1,rate:0,cycle:false,sound:false,volume:34,quality:low?0:2,names:true,
  lamps:true,desk:null,resumeInside:false,persistent:true,near:-1,target:-1,auto:false,fast:false,picked:new Set(),stamps:new Set(),route:[]}
 const [x,z,yaw]=sites[0].pose
 const p={x,z,y:ground(x,z),ry:-yaw-.21,yaw,pitch:.041,distance:5.06,altitude:63,fall:0,phase:0,walk:0,jump:0,speed:0,steer:0}
 let ui,controls,pro,env,modes,walker,clock=0,lastLook=-20,previous=0,nextUI=0,nextSave=0,canRun=true
 early('构建双校区地形与路网　12%');await tickReady()
 const renderer=new T.WebGLRenderer({alpha:true,canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,innerWidth/innerHeight,.069,8200)
 const rig=new LightRig(renderer,scene,cam)
 const town=campus(),nav=new Navigation(town),save=progress(s,p,nav)
 const bikes=new Map(),audio=new Wind()
 early('种下四季花木　38%');await tickReady()
 rig.bind(town)
 const actor=student(rig),fx=effects(scene,rig,town),chart=atlas(town)
 const room=readingRoom(s,rig,cam,actor,audio)
 scene.add(actor.root,actor.shadowGroup)
 function clear(){controls?.clear()}
 function sync(){ui?.sync();controls?.mouse.updateLater();nextUI=0}
 function toast(...args){ui?.toast(...args)}
 function resize(){
  const w=innerWidth,h=innerHeight
  const dpr=Math.min(devicePixelRatio||1,[1,1.4,2][s.quality],Math.sqrt([1280000,2440000,4650000][s.quality]/(w*h)))
  if(pro?.active)pro.layout()
  else{renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)}
  modes?.projection()
  rig.lightweight=s.quality===0
  rig.sun.shadow.needsUpdate=true
 }
 function zoom(d,reset=false){if(!pro.active&&s.kind==='room')return;if(pro.active){if(reset)$('camReset').click();else pro.wheel(d)}else modes.zoom(d,reset)}
 function look(dx,dy,rotate){if(s.kind==='room'){room.look(dx*pro.sensitivity,dy*pro.sensitivity);return}modes.look(dx*pro.sensitivity,dy*pro.sensitivity,rotate);lastLook=clock}
 function flash(){
  $('flash').animate([{opacity:.7},{opacity:0}],{duration:260})
 }
 function clearFrame(){
  fx.tick(clock,p,s,true);renderer.render(scene,cam)
 }
 function shot(){
  if(s.panel)return
  try{
   step(0,idle)
   if(pro.active){
    const label=s.kind==='room'?'思雅阅览室':s.kind==='overview'?'全景':s.kind==='tour'?listLabel(s.vIndex):gateAt(modes.focus())?.name||teachingAt(modes.focus())?.name||(s.kind==='drone'?'航拍':listLabel(getZone(p.x,p.z)))
    pro.save(seasons[s.season]+'季-'+label);toast('已拍摄 · '+label);return
   }
   const w=innerWidth,h=innerHeight,ratio=renderer.getPixelRatio()
   try{
    renderer.setPixelRatio(1);const k=2400/Math.max(w,h)
    renderer.setSize(Math.round(w*k),Math.round(h*k),false)
    clearFrame()
    const jpg=canvas.toDataURL('image/jpeg',.96)
    if(jpg.length<5000)throw Error('照片无效')
    ui.photo(jpg);flash()
   }finally{
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);fx.tick(clock,p,s,s.kind!=='walk');renderer.render(scene,cam)
   }
  }catch(e){console.warn('photo',e);toast('未能生成照片，请降低画质后再试')}
 }
 function cameraMode(yes){
  clear()
  if(yes){
   $('toast').hidden=true;s.auto=false;s.camera=true;s.showActor=false
   pro.open(s.kind==='room'?'room':s.kind==='drone'?'drone':s.kind==='walk'?'walk':'tour')
  }else{
   pro.close();s.camera=false;s.showActor=false;resize()
  }
  modes.reset();sync()
 }
 function switchKind(k,i){
  if(s.camera)cameraMode(false)
  if(s.climate)env.show(false)
  if(s.kind==='walk'||s.kind==='room')save.save()
  if(s.kind==='room'&&k!=='room')room.switchRoom(false)
  if(k==='room')room.switchRoom(true)
  if(k==='walk'||k==='room')s.resumeInside=k==='room'
  clear();$('toast').hidden=true;s.fast=false;s.auto=false;p.speed=0;p.steer=0
  modes.switchMode(k,i);env.apply(true)
  if(k==='walk'||k==='room'){
   walker.interaction();save.save()
   if(s.sound&&!audio.on)env.toggleSound(true)
  }
  if(k==='drone')s.home={x:p.x,z:p.z}
  if(k==='menu')s.stage=getZone(p.x,p.z)
  sync()
  if(k!=='menu')canvas.focus({preventScroll:true})
  if(k==='menu')modes.stage()
 }
 function go(i,announce=true){
  if(s.kind!=='walk')switchKind('walk')
  else clear()
  walker.go(i);modes.reset();save.save();sync()
  if(announce)toast(sites[i].name,1300)
 }
 function enterRoom(resume=false){
  if(!resume){
   if(s.kind!=='walk')switchKind('walk')
   walker.cancel(false);s.ride=s.view=0;p.speed=p.fall=p.jump=p.steer=0
   const [x,z]=siyaSite.p(0,68)
   Object.assign(p,{x,z,yaw:siyaSite.a+Math.PI,ry:-siyaSite.a,y:ground(x,z),pitch:-.091,distance:4.55})
   s.desk=null
  }
  switchKind('room')
 }
 function view(n){
  if(s.kind!=='walk')return
  s.view=n;p.pitch=n===0?.009:n===1?.014:-.99
  if(s.ride&&n===1)p.yaw=Math.PI-p.ry
  const turn=low?'滑动环视':controls.mouse.active?'移动鼠标环视':'单击画面环视'
  modes.reset();toast(['第三人称 · '+turn,'第一人称 · '+turn,'跟随鸟瞰 · 滚轮缩放'][n])
 }
 function collect(){
  walker.interaction()
  if(s.near<0){toast('再走近一点，寻找金色标记');return}
  let i=s.near;s.picked.add(i);s.near=-1;walker.cancel(false);save.save()
  audio.collect(s.picked.size===6);sync();ui.note(i,true)
 }
 function stamp(){
  const i=stampAt(p)
  if(i<0||s.stamps.has(i)){ui.records();return}
  s.stamps.add(i);save.save();audio.collect(s.stamps.size===6);sync();ui.records(i)
 }
 function interact(){
  if(s.kind==='room'){switchKind('walk');return}
  if(s.kind!=='walk')return
  if(s.near>=0){collect();return}
  if(nearReadingRoom(p)){enterRoom();return}
  if(s.ride){ui.run('rides');return}
  if(stampAt(p)>=0){ui.run('info');return}
  toast('按 M 打开地图，或按 J 查看旧物线索')
 }
 function bike(n){
  s.ride=n;p.jump=p.fall=p.speed=p.steer=0;s.fast=false;s.auto=false
  if(n){p.ry=Math.PI-p.yaw;s.view=0;p.pitch=-.089;p.distance=4.59}
  else{if(s.view===2)s.view=0;p.pitch=.01;p.distance=5.06}
  toast(n?['','小黄 · W 骑行，A / D 转向','小蓝 · W 骑行，A / D 转向'][n]:'已下车')
  modes.reset()
 }
 function command(k,v){
  const opening=s.kind==='menu'
  switch(k){
   case 'play':{
    const fresh=!save.canResume,id=s.stage
    if(!fresh&&s.resumeInside)enterRoom(true)
    else{switchKind('walk');if(fresh)go(id,false)}
    break
   }
   case 'menu':switchKind('menu');break
   case 'stageNext':modes.stage(1);return
   case 'stagePrev':modes.stage(-1);return
   case 'tourStart':switchKind('tour',s.stage);break
   case 'tour':switchKind(s.kind==='tour'?'walk':'tour');break
   case 'tourTo':switchKind('tour',v);break
   case 'nextTour':case 'prevTour':if(s.kind==='tour')modes.tourTo(s.vIndex+(k==='nextTour'?1:-1),modes.orbit.vertical);break
   case 'land':go(s.vIndex);break
   case 'overview':switchKind(s.kind==='overview'?'walk':'overview');break
   case 'drone':switchKind(s.kind==='drone'?'walk':'drone');break
   case 'return':switchKind('walk');break
   case 'room':enterRoom();break
   case 'vertical':if(s.kind==='room')room.windowView();else modes.vertical();break
   case 'track':if(s.kind==='room'){s.lamps=!s.lamps;room.lightButton()}else modes.toggleTrack();break
   case 'flyTo':modes.flyTo(v);break
   case 'inspectWalk':
    if(!v?.spot||!nav.test(...v.spot.slice(0,2))){toast('此位置只开放上空查看');break}
    if(s.kind!=='walk')switchKind('walk')
    else clear()
    walker.arrive(v.spot);s.resumeInside=false;modes.reset(v.id)
    toast(v.gate?v.name+' · 向前走进校园':v.id+' · '+v.name+'　/　已到达地面');break
   case 'inspectAir':
    if(s.kind!=='drone')switchKind('drone')
    modes.inspectAir(v);toast(v.id+' · '+v.name+(low?'':'  /  F 切换斜拍'));break
   case 'names':s.names=!s.names;toast(s.names?'俯瞰楼名已开启':'俯瞰楼名已隐藏');env.apply(true);break
   case 'zoomIn':case 'zoomOut':case 'resetZoom':zoom(k==='zoomIn'?-188:188,k==='resetZoom');return
   case 'view':view(s.view===0?1:0);break
   case 'mode':view(v);break
   case 'sprint':s.fast=!s.fast;break
   case 'jump':if(s.kind==='walk'&&!s.ride&&p.jump<.009&&!p.fall){p.fall=4.81;audio.step()}return
   case 'weather':env.show(!s.climate);return
   case 'sound':env.toggleSound(!s.sound);toast(s.sound?'音乐与脚步声已开启':'已静音');return
   case 'role':s.role=v;actor.outfit(v,s.season);toast('当前角色 · '+roleNames[v]);break
   case 'ride':if(s.kind==='walk')bike(v);break
   case 'collect':collect();return
   case 'interact':interact();return
   case 'stamp':stamp();return
   case 'home':go(0);return
   case 'go':go(v);return
   case 'guide':if(s.kind!=='walk')switchKind('walk');walker.guide(v,clock);break
   case 'cancel':walker.cancel();toast('已结束步行指引');break
   case 'auto':if(s.target>=0){if(s.ride)bike(0);s.auto=!s.auto;clear();if(s.auto)walker.updateRoute(clock,true)}break
   case 'photo':shot();return
   case 'camera':cameraMode(!s.camera);return
   case 'restored':actor.outfit(s.role,s.season);resize();env.apply(true);break
  }
  sync();save.save()
  if(opening&&(k==='play'||k==='inspectWalk'))controls.mouse.start()
 }


 early('准备四季材质和相机　67%');await tickReady();await Promise.all(rig.ready)
 const pics=portraits(renderer,actor,s.role,s.season)
 modes=views(s,p,cam,rig,actor,nav,{command,toast,lens:camera=>pro?.applyLens(camera)})
 walker=walking(s,p,nav,actor,fx,audio,{sync,toast,sinceLook:()=>clock-lastLook})
 env=climate(s,rig,audio,{clear,save:save.save,resize,toast,seasonChanged(){actor.outfit(s.role,s.season);sync()}})
 ui=panels(s,p,chart,{clear,point:modes.focus,command},pics,save)
 pro=cameraKit({renderer,drawScene:clearFrame,camera:cam,exit:()=>cameraMode(false),shoot:shot,level:modes.vertical})
 controls=input(s,{command,run:ui.run,close:ui.close,zoom,look,pickTarget:modes.pickTarget,clearTouches:pro.clearTouches})
 function bikeObject(){
  if(!bikes.has(s.ride)){
   let b=bicycle(s.ride,rig);bikes.set(s.ride,b);scene.add(b.root)
  }
  return bikes.get(s.ride)
 }
 function step(dt,controlsIn=null){
  const signal=controlsIn??controls.get(dt)
  const free=!(s.panel||s.climate||s.kind==='menu')
  const cmd=free?signal:idle
  s.showActor=!!pro.actorVisible
  let ride=null
  const onBike=!!s.ride&&['walk','drone'].includes(s.kind)
  for(const [k,b] of bikes)b.root.visible=onBike&&s.ride===k&&(!s.camera||s.showActor)
  if(s.kind==='walk'){
   let moved=0
   if(!s.panel&&!s.climate)moved=walker.step(dt,clock,cmd)
   if(onBike){
    const b=bikeObject();b.root.visible=!s.camera||s.showActor
    ride=b.update(p,dt,moved,s.view===1&&(!s.camera||!s.showActor),actor.palette)
    actor.root.rotation.set(ride.tilt,p.ry,p.steer*.048,'YXZ')
   }
  }
  if(s.kind==='overview'&&free&&(cmd.x||cmd.z))modes.pan(-cmd.x*dt*290,cmd.z*dt*290)
  if(s.kind==='room')room.frame(dt,cmd)
  else modes.tick(dt,clock,cmd,ride)
  if(s.kind==='walk')actor.tick(clock,p.phase,p.walk,cmd.fast||s.auto,Math.min(1,p.jump*2.84),ground(p.x,p.z),ride)
  if(clock>=nextUI||nextUI===0){
   if(s.kind==='drone'){const tel=modes.telemetry();if(s.camera)pro.telemetry(tel)}
   ui.refresh();nextUI=clock+.067
  }
 }
 function draw(){
  if(pro.active)pro.render()
  else{
   fx.tick(clock,p,s,s.kind!=='walk')
   renderer.render(scene,cam)
  }
 }
 function quickStart(){
  let value=location.hash.slice(1)
  if(!value)return
  if(value==='gates'){ui.run('gates');return}
  if(value==='library'){enterRoom();return}
  const station=/^site-([1-6])$/.exec(value)
  if(station){go(+station[1]-1,false);return}
  if(['tour','overview','drone','cycling','walk','camera'].includes(value)){
   go(0,false)
   if(value==='cycling')bike(1)
   else if(value!=='walk')command(value)
  }
 }
 function preserve(){
  if(s.ready)save.save()
  clear();previous=0
  if(document.hidden)audio.ctx?.suspend().catch(()=>{})
  else if(s.sound)audio.ctx?.resume().catch(()=>{})
 }
 window.addEventListener('resize',()=>{resize();nextUI=0})
 window.addEventListener('pagehide',preserve);document.addEventListener('visibilitychange',preserve)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canRun=false;toast('图形设备暂停，正在恢复…',5500)})
 canvas.addEventListener('webglcontextrestored',()=>{canRun=true;rig.last=null;modes.reset();toast('画面已恢复')})
 early('为风雨桥取景　92%');modes.switchMode('menu');resize();ui.sync()
 step(.016,idle);draw();await tickReady()
 $('startMenu').classList.add('ready')
 for(let button of $('startMenu').querySelectorAll('button'))button.disabled=false
 $('resource').innerHTML=icon('check')+'校园资源已就绪　100%'
 s.ready=true;quickStart()
 if(DEV)window.snowTest={state:s,player:p,town,rig,cam,ui,go,nav,step,fx,actor,renderer,clock:()=>clock,command,collect,pro,env,modes,save,walker,bikes,draw,room,
  advance(seconds){while(seconds>1e-6){const dt=Math.min(1/45,seconds);clock+=dt;seconds-=dt;update(dt)}}}
 let lastRender=0
 function update(dt){
  env.tick(dt);audio.tick()
  step(dt)
  if(clock>nextSave&&s.kind!=='menu'){save.save();nextSave=clock+2}
 }
 function frame(ms){
  if(!canRun||document.hidden){requestAnimationFrame(frame);return}
  const interval=s.panel?145:s.kind==='menu'?39:s.quality===0?29:0
  if(ms-lastRender<interval){requestAnimationFrame(frame);return}
  const dt=previous?clamp((ms-previous)/1000,.0001,s.panel?.21:.094):.016
  previous=lastRender=ms;clock+=dt
  update(dt)
  draw()
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
main().catch(failure)

