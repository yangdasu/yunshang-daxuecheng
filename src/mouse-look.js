// Desktop ground controls. Keep the user's choice separate from temporary
// suspensions (maps, camera, weather, aerial views and other overlays).
export function mouseLook(world,s,api){
 let wanted=false,active=false,locked=false,drag=null,lastTouch=false
 const owns=()=>document.pointerLockElement===world
 const allowed=()=>!s.panel&&!s.climate&&!s.camera&&!document.hidden&&
  (s.kind==='walk'||s.kind==='room')
 function display(){
  document.documentElement.classList.toggle('looking',active)
  const hint=document.getElementById('mouseHint')
  if(hint)hint.textContent=active?'移动环视 · 单击释放':'单击画面环视'
 }
 function sync(){
  if(s.kind==='menu')wanted=false
  const next=wanted&&allowed()
  if(next===active)return
  active=next;locked=false;drag=null
  display()
  if(!active){
   if(owns())document.exitPointerLock()
   return
  }
  // Browsers can decline lock (e.g. right after Esc or in an embedded
  // viewer). Plain mouse movement still works over the canvas in that case.
  try{world.requestPointerLock?.()?.catch(()=>{})}catch{}
 }
 function release(){wanted=false;sync()}
 function start(){
  wanted=!lastTouch&&matchMedia('(any-pointer:fine)').matches
  sync()
 }
 function updateLater(){queueMicrotask(sync)}
 document.addEventListener('pointerlockchange',()=>{
  if(owns()){
   if(!active||!allowed())document.exitPointerLock()
   else locked=true
  }else if(locked){
   // Native Esc may be consumed by the browser without a keydown event.
   if(document.hasFocus()&&allowed()&&s.kind==='walk'){
    api.run('options')
    sync()
   }else release()
  }
 })
 document.addEventListener('mousemove',e=>{
  if(!active||!allowed()||(!owns()&&e.target!==world))return
  // Ignore large cursor warps on display changes or recentring.
  const {movementX:dx,movementY:dy}=e
  if(Math.abs(dx)>Math.max(innerWidth*.8,768)||Math.abs(dy)>Math.max(innerHeight*.8,640))return
  if(dx||dy)api.look(dx,dy,false)
 })
 document.addEventListener('pointerdown',e=>{
  lastTouch=e.pointerType!=='mouse'
  if(lastTouch){release();return}
  if(!allowed())return
  if(e.target!==world){release();return}
  if(e.button===0)drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 },true)
 world.addEventListener('pointermove',e=>{
  if(drag?.id===e.pointerId&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag=null
 })
 world.addEventListener('pointercancel',()=>{drag=null})
 world.addEventListener('pointerup',e=>{
  if(e.pointerId!==drag?.id||e.button!==0)return
  drag=null
  if(!allowed())return
  wanted=!active
  sync()
 })
 window.addEventListener('blur',release)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
 return {start,updateLater,get active(){return active}}
}
