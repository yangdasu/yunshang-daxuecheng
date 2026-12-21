import * as T from 'three'
import {City,pi,TAU} from './geometry.js'
import {siyaSite as site,indoor} from './survey.js'
import {clamp} from './navigation.js'
import {$} from './destinations.js'
import {timeLabel} from './climate.js'

// A fictional reading room for the Siya Library. It occupies the upper facade only
// while the player is inside. The real exterior scene remains visible through its windows.
const floorY=11.12, originZ=50.22
const walnut='#865736',oak='#c69361',lightOak='#dcb17a',trim='#e9dcc6',brass='#dfb268',ink='#264e50',steel='#4a3d36'
const chairs='#31756c',paper='#fff2d2',red='#a93732'
const sides=[-1,1]
export const nearReadingRoom=indoor
function board(w,h,draw){
 const sheet=document.createElement('canvas')
 sheet.width=w;sheet.height=h;draw(sheet.getContext('2d'),w,h)
 const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 return texture
}
function build(rig){
 const b=new City(),art=new Map(),blocks=[]
 const stop=(x,z,w,d)=>blocks.push([x,z,w/2+.215,d/2+.215])
 const text=(key,w,h,title,caption,back='#264e50',fg='#ffe4b0')=>{
  art.set(key,board(w,h,(c,w,h)=>{
   c.fillStyle=back;c.fillRect(0,0,w,h)
   c.strokeStyle='#dfba77';c.lineWidth=h*.012;c.strokeRect(h*.043,h*.043,w-h*.086,h*.914)
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg
   c.font='bold '+h*.48+'px "Songti SC",STSong,serif';c.fillText(title,w*.5,h*.41,w*.88)
   c.font='600 '+h*.12+'px Arial';c.fillText(caption,w*.5,h*.768,w*.88)
  }))
 }
 text('title',1280,320,'思 雅 阅 览 室','SIYA   ·   READING ROOM')
 text('quiet',1024,320,'请 保 持 安 静','QUIET   STUDY   AREA','#943c30')
 text('exit',512,208,'出 口','E X I T')
 text('album',640,880,'云上贵民','贵州民族大学  ·  校园图册','#20474c')
 art.set('pages',board(1024,688,(c,w,h)=>{
  c.fillStyle='#fff8e5';c.fillRect(0,0,w,h)
  c.fillStyle='#e9dbc2';c.fillRect(w/2-4,0,8,h)
  c.font='bold 40px "Songti SC",serif';c.fillStyle='#963b27';c.fillText('风雨桥的清晨',57,105)
  c.font='28px "Songti SC",serif';c.fillStyle='#234347'
  ;['天刚亮，桥头还没有人。','晨光给屋檐镶了金边，','长廊里只听得见脚步声。','走到桥对面，抬头望去，','图书馆的窗已经亮了。'].forEach((t,i)=>c.fillText(t,57,186+i*57))
  c.strokeStyle='#ad7945';c.lineWidth=3;c.beginPath();c.moveTo(57,534);c.lineTo(441,534);c.stroke()
  c.font='600 18px Arial';c.fillText('GZMU    /    01',57,584)
  c.fillStyle='#b6ced4';c.fillRect(570,74,391,393)
  c.fillStyle='#ede3d5';c.fillRect(570,360,391,106)
  for(let k=0;k<3;k++){
   let y=135+k*70,d=104+36*k
   c.fillStyle='#9c3d2f';c.fillRect(766-d+36,y,2*d-72,165)
   c.fillStyle='#7b4033';c.beginPath();c.moveTo(766-d,y-20);c.quadraticCurveTo(766,y+36,766+d,y-20);c.lineTo(766+d-20,y+14);c.quadraticCurveTo(766,y+64,766-d+20,y+14);c.fill()
   c.strokeStyle='#e5bf72';c.lineWidth=10;c.beginPath();c.moveTo(766-d,y-20);c.quadraticCurveTo(766,y+36,766+d,y-20);c.stroke()
  }
  c.fillStyle='#fff7df';c.fillRect(691,330,150,110)
  c.fillStyle='#82462b';c.font='bold 32px "Songti SC",serif';c.fillText('贵山校区   ·   风雨桥',595,548)
 }))
 b.zone('思雅图书馆｜木饰面、窗与书架')
 const wood=(x,y,z,a,h,d,c=oak)=>b.box(x,y,z,a,h,d,c,'wood')
 const box=(x,y,z,a,h,d,c)=>b.box(x,y,z,a,h,d,c)
 box(0,-.15,0,22.22,.29,16.8,walnut)
 for(let i=0;i<42;i++)wood(0,-.026,-8.2+.4*i,22,.052,.396,['#b98457','#c39568','#c89b6c','#bf8c61'][i%4])
 b.plane(0,.006,0,2.32,16.38,'#68332e','plain')
 b.plane(0,.008,0,2.19,16.38,'#cc9a54','plain')
 b.plane(0,.010,0,2.14,16.38,'#964940','plain')
 for(let sign of sides)b.plane(sign*.955,.012,0,.135,16.38,'#f9d48a','weave',0,[0,0,.33,0,.33,29,0,29])
 for(let j=0;j<42;j++)b.plane(0,.013,-7.84+j*.38,.038,.038,'#c28057','plain',pi/4)
 box(0,4.81,0,22.4,.28,17,trim);box(0,2.4,-8.43,22.2,4.8,.26,'#f0e1c9')
 for(let l of sides){
  box(11.07*l,2.4,0,.2,4.8,16.7,'#e9dbc4')
  wood(10.91*l,.21,0,.17,.42,16.7,walnut)
  wood(10.92*l,3.64,0,.16,.27,16.7,walnut)
 }
 for(let i=-5;i<=5;i++)wood(i*1.959,4.56,0,.128,.33,16.8,'#ad7950')
 for(let i=0;i<5;i++){
  const z=-7.95+i*4
  wood(0,4.31,z,22.1,.32,.31,walnut);box(0,4.125,z,22.1,.064,.26,brass)
 }
 for(let x of [-7.85,-3.9,0,3.9,7.85])for(let z of [-5.8,-1.9,1.9,5.8]){
  for(let l of sides)b.pole(x+l*.8,4.08,z,.014,.78,steel)
  box(x,3.72,z,2.1,.095,.17,steel);b.box(x,3.662,z,1.98,.058,.141,'#fff6d6','bulb')
 }
 // Full-height south glazing looks down the entrance axis to the bridge.
 wood(0,.39,8.235,22.14,.78,.23,walnut)
 wood(0,.79,8.13,22.12,.101,.46,lightOak)
 wood(0,4.17,8.28,22,1.02,.29,walnut)
 for(let j=-6;j<=6;j++)wood(1.821*j,2.22,8.229,j%3===0?.19:.089,3.14,.189,steel)
 for(let y of [1.19,3.08,3.66])wood(0,y,8.23,22,.067,.155,steel)
 for(let j=-5;j<=5;j++)wood(j*1.821,3.362,8.23,.049,.52,.13,steel)
 b.front(0,4.015,8.06,3.30,.761,'#fffaf0','title',pi)
 for(let l of sides)b.front(6.62*l,4.0,8.105,9.2,.387,'#ffd3a2','weave',pi,[0,0,12,0,12,.54,0,.54])
 for(let l of sides){
  wood(l*.57,1.22,-8.194,1.129,2.44,.146,walnut)
  b.front(l*.57,1.59,-8.11,.79,1.21,'#adc3bc','glass')
  box(l*.14,1.13,-8.063,.039,.409,.063,brass)
  wood(l*1.22,1.26,-8.154,.127,2.55,.261,steel)
  b.front(l*2,1.92,-8.27,.873,2.97,'#efc996','weave',0,[0,0,1,0,1,3.4,0,3.4])
 }
 wood(0,2.49,-8.17,2.55,.15,.27,steel);b.front(0,2.948,-8.27,1.32,.54,'#ffffff','exit')
 // Shelves are solid collision volumes. Each spine is a two-triangle face.
 const bookColors=['#2c6163','#476673','#747b4c','#dab677','#d4c39b','#653f38','#a85544','#9d3c30','#3c4e67','#e1b588','#465654']
 let seed=179
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function shelf(x,z,angle,w){
  b.frameAt(x,0,z,angle)
  wood(0,1.266,0,w,2.532,.294,'#543622')
  for(let i=0;i<=4;i++)wood(-w/2+i*w/4,1.31,.157,.069,2.62,.537,walnut)
  wood(0,2.612,.142,w+.135,.109,.606,walnut)
  wood(0,.09,.132,w+.045,.18,.52,walnut)
  for(let i=0;i<6;i++){
   let y=.173+i*.401
   wood(0,y,.168,w,.046,.524,oak)
   for(let j=0;j<4;j++){
    let x=-w/2+w/4*j+.038,end=x+w/4-.107
    while(x<end-.034){
     let a=.035+rnd()*.039,h=.204+.143*rnd(),t=.337+rnd()*.038
     let col=bookColors[Math.floor(rnd()*bookColors.length)]
     b.front(x+a*.5,y+.023+h*.5,t,a*.973,h,col)
     if(rnd()<.74)b.front(x+a*.5,y+.092,t+.002,a*.861,.037,'#e3d3ac')
     if(rnd()<.37)b.front(x+a*.5,y+h-.034,t+.002,a*.624,.012,brass)
     x+=a
    }
   }
  }
  b.frameAt(0,0,0)
 }
 for(let sign of sides){
  for(let j=0;j<3;j++)shelf(10.685*sign,-5.53+4.19*j,-pi/2*sign,4.068)
  for(let j=0;j<2;j++)shelf(sign*(4.35+j*4.044),-8.057,0,3.88)
  b.front(6.253*sign,3.274,-8.28,2.55,.787,'#fffdf9','quiet')
 }
 b.zone('思雅图书馆｜木桌、台灯、图册')
 function chair(x,z,l){
  for(let a of sides)for(let k of sides)wood(x+a*.207,.233,z+k*.199,.049,.451,.047,walnut)
  b.box(x,.46,z,.55,.083,.536,chairs,'cotton')
  for(let a of sides)wood(x+a*.219,.706,z+l*.255,.048,.525,.044,walnut)
  b.box(x,.855,z+l*.259,.54,.255,.073,chairs,'cotton')
 }
 function lamp(x,z){
  b.pole(x,.822,z,.131,.042,brass, 'metal',.118,16)
  b.pole(x,1.034,z,.027,.401,brass,'metal',.023)
  b.pole(x,1.281,z,.182,.185,ink,'plain',.101,24)
  b.pole(x,1.194,z,.187,.026,brass,'metal',.187,24)
  b.pole(x,1.173,z,.165,.035,'#ffe2a3','bulb',.174,20)
  b.plane(x,.813,z,1.66,1.33,'#ffcd7b','pool')
 }
 for(let a of sides)for(let z of [-4.55,.02,4.59]){
  let x=a*5.48
  stop(x,z,6.75,2.47)
  b.ao(x,.012,z,8.48,3.98,.78)
  for(let k of sides)for(let v=-2.48;v<3;v+=1.65)b.ao(x+v,.014,z+k*.925,1.1,1.12,.63)
  wood(x,.758,z,6.77,.092,1.318,lightOak)
  for(let k of sides){
   wood(x,.657,z+k*.59,6.697,.161,.096,walnut)
   for(let v of [-3.19,0,3.19])wood(x+v,.38,z+k*.5,.084,.76,.096,walnut)
   for(let v=-2.48;v<3;v+=1.65)chair(x+v,z+k*.925,k)
  }
  for(let v of [-2.49,0,2.49])lamp(x+v,z)
  for(let v of [-1.7,1.7]){
   b.box(x+v,.848,z,.215,.092,.176,ink)
   for(let j=0;j<6;j++)b.pole(x+v+.043*(j%3-1),.926,z-.038+(j%2)*.066,.01,.213+j*.008,bookColors[j+2])
  }
  for(let j=0;j<5;j++){
   b.box(x+.78,.823+j*.05,z+.291,.26,.047,.341,bookColors[(j+1)*2])
   b.box(x+.78,.825+j*.05,z+.289,.262,.032,.337,paper)
  }
  b.plane(x+.78,.95,z+.291,.26,.34,'#fff','album',0,[0,0,1,0,1,1,0,1])
  b.box(x-a*2.44,.819,z-.365,.546,.028,.384,'#87392e')
  b.plane(x-a*2.44,.837,z-.365,.533,.366,'#fff','pages',pi,[0,0,1,0,1,1,0,1])
  b.box(x-a*2.44,.822,z-.364,.014,.049,.37,'#e0c68f')
 }
 for(let a of sides)for(let z of [-6.8,6.98]){
  let x=a*9.38
  b.pole(x,.367,z,.312,.737,'#ca8760','stone',.417,15)
  b.pole(x,.739,z,.429,.064,walnut,'wood',.438,15)
  for(let j=0;j<17;j++){
   let t=j*2.399,h=1.24+rnd()*1.16
   let X=x+.34*Math.cos(t),Z=z+.34*Math.sin(t)
   b.rod([x,.72,z],[X,h,Z],.018,'#40533a')
   b.card(X,h-.245,Z,.62,.685,t,'newleaf',.52)
  }
  stop(x,z,.88,.88)
 }
 // A live clock is integrated in the wall.
 const texClock=board(512,132,()=>{});art.set('wallClock',texClock)
 b.front(0,3.664,-8.276,1.92,.491,'#fff','wallClock')
 b.end();b.scene.name='思雅图书馆 · 阅览室（创作场景）';b.scene.position.set(...site.v(0,floorY,originZ));b.scene.rotation.y=-site.a
 const library=new Map()
 b.scene.traverse(o=>{
  if(!o.isMesh)return
  const key=o.material.name
  if(!library.has(key)){
   const tx=art.get(key)||rig.tex(key==='pool'?'glow':key)
   let data={vertexColors:true};if(tx)data.map=tx
   if(key==='newleaf'){data.alphaTest=.43;data.side=T.DoubleSide}
   if(key==='ao')Object.assign(data,{transparent:true,depthWrite:false,opacity:.44,polygonOffset:true,polygonOffsetFactor:-1})
   if(key==='pool')Object.assign(data,{transparent:true,depthWrite:false,opacity:.56,blending:T.AdditiveBlending})
   const m=['pool','wallClock','ao'].includes(key)?new T.MeshBasicMaterial(data):new T.MeshLambertMaterial(data)
   if(m.emissive){
    m.emissive.set(0xffd394);m.emissiveMap=tx;m.emissiveIntensity=.025
   }
   library.set(key,m)
  }
  o.material=library.get(key);o.castShadow=false;o.receiveShadow=false
  if(key==='ao')o.renderOrder=2
 })
 let last=''
 function illuminate(s){
  const now=timeLabel(s.minutes)+'-'+s.lamps+'-'+s.sky
  if(last===now)return
  last=now
  const p=texClock.image.getContext('2d')
  p.fillStyle='#182026';p.fillRect(0,0,512,132)
  p.fillStyle='#ffe598';p.font='bold 112px Menlo,monospace';p.textAlign='center';p.textBaseline='middle';p.fillText(timeLabel(s.minutes),256,76);texClock.needsUpdate=true
  for(const [k,m] of library){
   if(k==='pool'){m.opacity=s.lamps?.63:0;continue}
   if(!m.emissive)continue
   m.emissiveIntensity=k==='bulb'?(s.lamps?1.28:0):s.lamps?(k==='plain'?.009:.018+.067*rig.darkness):.003
  }
 }
 return {group:b.scene,illuminate,test(x,z){return Math.abs(x)<9.94&&Math.abs(z)<7.67&&!blocks.some(([a,c,w,d])=>Math.abs(x-a)<w&&Math.abs(z-c)<d)}}
}
export function readingRoom(s,rig,cam,actor,audio){
 const library=rig.city.scene.children.find(o=>o.name.startsWith('02 思雅图书馆｜织纹'))
 let inside=null,step=0,lastStep=-1
 function switchRoom(on){
  if(on&&!inside){inside=build(rig);rig.scene.add(inside.group)}
  if(inside)inside.group.visible=on
  library.visible=!on;rig.last=null
  document.body.classList.toggle('indoors',on)
  if(on){
   if(!s.desk||!inside.test(s.desk.x,s.desk.z))s.desk={x:0,z:-6.46,yaw:pi,pitch:-.065}
   lightButton()
  }
 }
 function lightButton(){
  $('deskLight').setAttribute('aria-pressed',s.lamps)
  $('deskLight').firstChild.nodeValue=s.lamps?'关闭灯光 ':'打开灯光 '
 }
 function look(dx,dy){
  s.desk.yaw+=.0044*dx
  s.desk.pitch=clamp(s.desk.pitch-dy*.0035,-1.37,1.16)
 }
 function frame(dt,input){
  actor.root.visible=actor.shadowGroup.visible=false
  const d=s.desk,{x,z,fast}=input
  if(Math.hypot(x,z)>.06){
   let a=Math.cos(d.yaw),b=Math.sin(d.yaw),scale=dt*(fast?3.55:2.08)/Math.max(1,Math.hypot(x,z))
   const u=(x*a+z*b)*scale,v=(x*b-z*a)*scale
   let prevX=d.x,prevZ=d.z
   if(inside.test(d.x+u,d.z))d.x+=u
   if(inside.test(d.x,d.z+v))d.z+=v
   step+=Math.hypot(d.x-prevX,d.z-prevZ)
   if(Math.floor(step/.74)>lastStep){audio.step();lastStep=Math.floor(step/.74)}
  }
  cam.fov=clamp(71+(1.15-cam.aspect)*13,63,86);cam.near=.039;cam.updateProjectionMatrix()
  cam.position.set(...site.v(d.x,floorY+1.565,originZ+d.z))
  cam.rotation.set(d.pitch,-d.yaw-site.a,0,'YXZ')
  inside.illuminate(s);rig.frame(cam.position.x,cam.position.z)
 }
 function windowView(){
  Object.assign(s.desk,{x:-5.06,z:6.77,yaw:pi-.052,pitch:-.091})
 }
 return {switchRoom,frame,look,windowView,lightButton}
}
