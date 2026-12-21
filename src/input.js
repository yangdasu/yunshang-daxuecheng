import {mouseLook} from './mouse-look.js'
import {$} from './destinations.js'
const modifiers=e=>e.ctrlKey||e.metaKey||e.altKey
const keys={KeyM:'map',KeyJ:'journal',KeyV:'rides',KeyC:'view',KeyP:'photo',KeyT:'weather',KeyB:'drone',KeyH:'help',KeyE:'interact',
 Space:'jump',Escape:'options',KeyK:'stamp',KeyI:'info',KeyR:'tour',KeyG:'overview',KeyO:'camera',KeyL:'track',KeyF:'vertical',KeyN:'names',KeyX:'home',KeyU:'sound',Equal:'zoomIn',NumpadAdd:'zoomIn',Minus:'zoomOut',NumpadSubtract:'zoomOut',Digit0:'resetZoom',Numpad0:'resetZoom'}
const movement=/^(Key[WASD]|Arrow(Up|Right|Down|Left)|Shift(Left|Right))$/
export function input(s,api){
 const world=$('view'),pressed=new Set(),touches=new Map(),stick=$('stick')
 const mouse=mouseLook(world,s,api)
 let joyX=0,joyZ=0,stickId=-1,lift=0
 function clear(){
  pressed.clear();touches.clear();joyX=joyZ=lift=0;stickId=-1;$('knob').style.transform=''
  api.clearTouches()
  mouse.updateLater()
 }
 const navigation=e=>{
  const root=s.panel?$('panel'):$('climate')
  const controls=Array.from(root.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href]')).filter(el=>el.getClientRects().length)
  const i=controls.indexOf(document.activeElement),n=controls.length
  if(n)controls[(i+(e.shiftKey?-1:1)+n)%n].focus()
  e.preventDefault()
 }
 function down(e){
  if(modifiers(e)||e.isComposing||!s.ready)return
  const c=e.code,k=keys[c]
  if((s.panel||s.climate)&&c==='Tab'){navigation(e);return}
  if(s.panel){
   if(e.repeat)return
   if(c==='Escape'){e.preventDefault();s.panel==='map'&&$('overlay').classList.contains('expanded')?$('expandMap').click():api.close();return}
   if(e.target.tagName==='INPUT')return
   if(s.panel==='map'&&/Zoom|zoom/.test(k)){
    e.preventDefault();$(k==='zoomIn'?'mapZoomIn':k==='zoomOut'?'mapZoomOut':'mapZoomReset').click();return
   }
   if(c==='KeyM'||c==='KeyJ'||c==='KeyV'||c==='KeyH'||c==='KeyP'){
    e.preventDefault()
    const was=s.panel;api.close()
    if(k!==was&&['map','journal','rides','help'].includes(k)&&s.kind==='walk'&&(was!=='note'||k!=='map'||!s.camera))api.run(k)
   }
   return
  }
  if(s.climate){
   if(!e.repeat&&(c==='Escape'||c==='KeyT')){e.preventDefault();api.command('weather')}
   return
  }
  if(s.kind==='menu'){
   if(e.repeat)return
   if(/^Digit[1-4]$/.test(c)){e.preventDefault();$('menuSeasons').children[Number(c[5])-1].click();return}
   if(c==='ArrowRight'||c==='ArrowLeft'){e.preventDefault();api.command(c==='ArrowRight'?'stageNext':'stagePrev')}
   if(c==='ArrowUp'||c==='ArrowDown'){
    const group=[...$('startMenu').querySelectorAll('nav > button')],i=group.indexOf(document.activeElement)
    e.preventDefault();group[i<0?0:(i+(c==='ArrowDown'?1:group.length-1))%group.length].focus()
   }
   if(c==='Enter'&&!$('startMenu').contains(document.activeElement)){e.preventDefault();api.command('play')}
   if(c==='KeyH')api.run('help')
   if(c==='KeyT')api.command('weather')
   if(c==='KeyR')api.command('tourStart')
   return
  }
  if(c==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
  if(s.camera&&e.target.type==='range'&&/^(Arrow|Home|End|Page)/.test(c))return
  if(s.camera&&['Escape','KeyO'].includes(c)){e.preventDefault();if(!e.repeat)api.command('camera');return}
  if(c==='Escape'&&s.kind!=='walk'){e.preventDefault();if(!e.repeat)api.command('return');return}
  if(s.kind==='tour'&&(c==='ArrowLeft'||c==='ArrowRight')){
   e.preventDefault();if(!e.repeat)api.command(c==='ArrowLeft'?'prevTour':'nextTour')
   return
  }
  if(movement.test(c)||s.kind==='drone'&&['KeyQ','KeyE'].includes(c)){e.preventDefault();pressed.add(c);return}
  if(!k)return
  if(s.camera&&!['photo','track','vertical','zoomIn','zoomOut','resetZoom'].includes(k))return
  if(s.kind==='room'&&['rides','view','jump','stamp','journal','overview','tour','drone'].includes(k))return
  if(!['walk','room'].includes(s.kind)&&['rides','view','jump','stamp','journal','interact'].includes(k))return
  if(s.kind==='drone'&&['tour','overview'].includes(k))return
  e.preventDefault()
  if(!e.repeat)api.run(k)
 }
 window.addEventListener('keydown',down)
 window.addEventListener('keyup',e=>pressed.delete(e.code))
 window.addEventListener('blur',clear)
 world.addEventListener('pointerdown',e=>{
  if(s.panel||s.kind==='menu'||s.climate)return
  world.focus({preventScroll:true})
  if(mouse.active&&e.pointerType==='mouse')return
  if(api.pickTarget(e.clientX,e.clientY))return
  world.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 })
 const direction=()=>{let [u,v]=touches.values();return u&&v?Math.atan2(v.y-u.y,v.x-u.x):0}
 const separation=()=>{let [u,v]=touches.values();return u&&v?Math.hypot(u.x-v.x,u.y-v.y):1}
 world.addEventListener('pointermove',e=>{
  let a=touches.get(e.pointerId);if(!a)return
  const angle=direction(),d=separation(),dx=e.clientX-a.x,dy=e.clientY-a.y;a.x=e.clientX;a.y=e.clientY
  if(touches.size>1){
   if(!s.camera)api.zoom((d-separation())*3.74)
   if(s.kind==='overview'){let delta=direction()-angle;api.look(Math.atan2(Math.sin(delta),Math.cos(delta))*200,0,true)}
  }
  else api.look(dx,dy,e.shiftKey||e.buttons===2)
 })
 for(let ev of ['pointercancel','pointerup','lostpointercapture'])world.addEventListener(ev,e=>touches.delete(e.pointerId))
 world.addEventListener('wheel',e=>{e.preventDefault();if(!s.panel&&!s.climate&&s.kind!=='menu')api.zoom(e.deltaY)},{passive:false})
 world.addEventListener('contextmenu',e=>e.preventDefault())
 for(const [id,dir] of [['rise',1],['sink',-1]]){
  const button=$(id)
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);lift=dir}
  button.onpointercancel=button.onpointerup=button.onlostpointercapture=()=>{if(lift===dir)lift=0}
 }
 function stickMove(e){
  if(e.pointerId!==stickId)return
  let r=stick.getBoundingClientRect(),dx=(e.clientX-r.x-r.width/2)/(r.width*.353),dy=(e.clientY-r.y-r.height/2)/(r.height*.353),f=Math.max(1,Math.hypot(dx,dy))
  joyX=dx/f;joyZ=dy/f;$('knob').style.transform='translate('+joyX*r.width*.31+'px,'+joyZ*r.width*.31+'px)'
 }
 stick.onpointerdown=e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);stickMove(e)}
 stick.onpointermove=stickMove
 stick.onpointercancel=stick.onpointerup=stick.onlostpointercapture=e=>{if(e.pointerId===stickId){stickId=-1;joyX=joyZ=0;$('knob').style.transform=''}}
 function axis(a,b){return Number(pressed.has(a))-Number(pressed.has(b))}
 function get(dt){
  const arrows=axis('ArrowRight','ArrowLeft'),up=axis('ArrowUp','ArrowDown')
  if(s.kind==='drone'&&(arrows||up))api.look(arrows*dt*284,-up*dt*294)
  let normal=s.kind!=='drone'
  return {x:axis('KeyD','KeyA')+joyX+(normal?arrows:0),z:axis('KeyW','KeyS')-joyZ+(normal?up:0),
   fast:pressed.has('ShiftLeft')||pressed.has('ShiftRight')||s.fast,lift:axis('KeyE','KeyQ')+lift}
 }
 return {get,clear,mouse}
}

