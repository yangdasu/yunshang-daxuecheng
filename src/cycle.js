import * as T from 'three'
import {City} from './geometry.js'
import {ground} from './sites.js'
import {clamp} from './navigation.js'

// Axles, fork and crank all rotate about their own local pivots. Local +Z is forward.
const tyre='#272c34',silver='#b8c7ca',rubber='#343c43',hubY=.346,stem=.445
function part(parent,draw){
 const b=new City();draw(b);b.end();parent.add(b.scene)
 b.scene.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.castShadow=false;m.material.side=T.DoubleSide}})
 return b.scene
}
function wheel(parent,clr){
 return part(parent,b=>{
  const point=(i,r,x=0)=>[x,r*Math.sin(i*Math.PI/24),r*Math.cos(i*Math.PI/24)]
  for(let i=0;i<48;i++){
   b.rod(point(i,.324),point(i+1,.324),.023,tyre,'plain',.023,8)
   b.rod(point(i,.298),point(i+1,.298),.014,clr)
   if(!(i%2))b.rod(point(i,.293),point(i-4,.022,(i%4?.025:-.025)),.0026,silver,'plain',.0026,4)
  }
  b.rod([-.068,0,0],[.068,0,0],.037,rubber)
  b.rod(point(8,.268),point(8,.185),.01,'#ffb93a')
 })
}
export function bicycle(id,rig){
 const paint=id===1?'#ffbf22':'#148feb',light=id===1?'#ffdb65':'#6dd5ff'
 const root=new T.Group(),fork=new T.Group(),crank=new T.Group(),hands=new T.Group()
 const rear=wheel(root,paint);rear.position.set(0,hubY,-.61)
 root.add(fork,crank);fork.position.set(0,hubY,stem);fork.add(hands)
 const front=wheel(fork,paint);front.position.z=.09;crank.position.set(0,.335,.005)
 const grips=[new T.Vector3(),new T.Vector3()]
 part(root,b=>{
  for(let side of [-1,1]){
   b.rod([side*.061,hubY,-.61],[side*.042,.34,.01],.017,paint)
   b.rod([side*.061,hubY,-.61],[0,.723,-.122],.02,light)
   b.rod([side*.064,hubY,-.61],[side*.061,.72,-.695],.01,silver)
   b.rod([side*.061,.72,-.695],[0,.72,-.139],.012,silver)
  }
  b.rod([0,.331,0],[0,.822,-.151],.035,paint)
  b.rod([0,.749,-.129],[0,.866,-.166],.021,silver)
  b.rod([0,.35,.01],[0,.642,.426],.049,paint)
  b.rod([0,.54,-.061],[0,.762,.414],.025,light)
  b.rod([0,.53,.445],[0,.818,.407],.044,paint)
  b.rod([.055,.34,.018],[.055,.347,-.599],.06,paint)
  b.ball(0,.842,-.15,.135,.048,.17,tyre,'plain',16)
  b.ball(0,.838,-.03,.07,.038,.095,rubber)
  b.rod([-.087,.332,.01],[.087,.332,.01],.059,silver)
  b.box(0,.695,-.781,.092,.049,.035,'#d62f37')
  b.box(0,.718,-.558,.16,.023,.434,paint)
  for(let i=0;i<23;i++){
   const pt=j=>[0,hubY+.377*Math.sin(j*.107+.655),-.61+.377*Math.cos(j*.107+.655)]
   b.rod(pt(i),pt(i+1),.033,paint)
  }
 })
 part(fork,b=>{
  for(let side of [-1,1]){
   b.rod([side*.06,0,.09],[side*.04,.22,.027],.022,paint)
   b.rod([side*.04,.22,.027],[0,.349,-.013],.022,paint)
   b.rod([0,.74,-.012],[side*.215,.774,-.038],.017,silver)
   b.rod([side*.16,.765,-.031],[side*.322,.765,-.061],.025,rubber)
   b.rod([side*.14,.76,-.02],[side*.283,.725,.006],.008,rubber)
   b.rod([side*.137,.32,.22],[side*.056,.22,.016],.008,rubber)
  }
  b.rod([0,.28,.018],[0,.725,-.039],.022,silver)
  b.rod([0,.64,-.02],[0,.744,.002],.029,rubber)
  b.rod([0,.615,.03],[0,.615,.118],.042,tyre)
  b.rod([0,.615,.12],[0,.615,.129],.036,'#fff1b4')
  b.ball(.143,.798,-.028,.032,.025,.033,paint)
  // wire basket
  for(let j=0;j<4;j++){
   const y=.426+j*.048,w=.156+j*.011
   for(let sign of [-1,1]){
    b.rod([-w,y,.176+sign*.124],[w,y,.176+sign*.124],.005,tyre)
    b.rod([sign*w,y,.052],[sign*w,y,.3],.005,tyre)
   }
  }
  for(let j=-4;j<=4;j++)for(let sign of [-1,1]){
   b.rod([j*.039,.426,.176+sign*.124],[j*.047,.57,.176+sign*.124],.003,rubber)
   b.rod([sign*.156,.426,.176+j*.031],[sign*.189,.57,.176+j*.031],.003,rubber)
  }
  for(let j=-4;j<=4;j++)b.rod([j*.039,.426,.052],[j*.039,.426,.3],.003,rubber)
 })
 const pedals=[]
 for(let i=0;i<2;i++){
  let k=i?1:-1
  part(crank,b=>b.rod([.076*k,0,0],[.091*k,.149*k,0],.015,rubber))
  const pedal=part(crank,b=>{
   b.box(0,0,0,.109,.029,.075,tyre)
   b.box(0,.003,-.038,.075,.012,.004,'#ffb83b')
  });pedal.position.set(.117*k,.149*k,0);pedals.push(pedal)
 }
 const fabric=part(hands,b=>{
  for(let side of [-1,1]){
   b.ball(side*.253,.777,-.04,.059,.051,.07,'#ffffff','hand')
   b.rod([side*.258,.77,-.063],[side*.336,.797,-.324],.047,'#ffffff','sleeve',.086,12)
   b.rod([side*.254,.77,-.077],[side*.262,.77,-.119],.059,'#ffffff','cuff')
  }
 })
 let worn=''
 function dress(palette){
  if(!palette||worn===palette.season+'/'+palette.role)return
  worn=palette.season+'/'+palette.role
  fabric.traverse(m=>{if(m.isMesh)m.material.color.set(palette[m.material.name])})
 }
 const screen=document.createElement('canvas');screen.width=384;screen.height=192
 const pen=screen.getContext('2d'),dsp=new T.CanvasTexture(screen);dsp.colorSpace=T.SRGBColorSpace
 const lcd=new T.Mesh(new T.PlaneGeometry(.178,.089),new T.MeshBasicMaterial({map:dsp}))
 lcd.position.set(0,.782,-.024);lcd.rotation.set(-.91,Math.PI,0,'YXZ');fork.add(lcd)
 const black=new T.Mesh(new T.BoxGeometry(.191,.103,.024),new T.MeshLambertMaterial({color:tyre}))
 lcd.add(black);black.position.z=-.014
 const shadow=new T.Mesh(new T.PlaneGeometry(1.19,2.44),new T.MeshBasicMaterial({map:rig.tex('ao'),transparent:true,opacity:.52,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 shadow.rotation.x=-Math.PI/2;root.add(shadow)
 let rpm=0,old=-1
 function update(p,dt,move,fp,palette){
  if(fp)dress(palette)
  const speed=Math.round(Math.abs(p.speed)*3.6),sy=Math.sin(p.ry),cy=Math.cos(p.ry)
  const frontY=ground(p.x+.535*sy,p.z+.535*cy),backY=ground(p.x-.61*sy,p.z-.61*cy)
  let slope=clamp(frontY-backY,-.53,.53)
  if(frontY<0||backY<0)slope=0
  root.position.set(p.x,p.y,p.z)
  root.rotation.set(-Math.atan2(slope,1.145),p.ry,p.steer*.048,'YXZ')
  shadow.position.y=.023;hands.visible=fp
  rear.rotation.x+=move/.345;front.rotation.x+=move/.345
  rpm+=move*1.94;crank.rotation.x=rpm
  fork.rotation.y=T.MathUtils.damp(fork.rotation.y,-p.steer*.47,10,dt)
  for(let i=0;i<2;i++){
   pedals[i].rotation.x=-rpm
   grips[i].set(i?.25:-.25,.768,-.046).applyQuaternion(fork.quaternion).add(fork.position)
  }
  if(old!==speed){
   old=speed;pen.fillStyle='#0d2531';pen.fillRect(0,0,384,192);pen.fillStyle='white'
   pen.font='bold 130px Arial';pen.textAlign='right';pen.fillText(String(speed).padStart(2,'0'),212,131)
   pen.font='bold 36px Arial';pen.fillText('km/h',343,128);pen.fillStyle=paint
   for(let j=0;j<24;j++){pen.globalAlpha=j<speed*.79?1:.21;pen.fillRect(27+j*14,153,10,14)}
   pen.globalAlpha=1;dsp.needsUpdate=true
  }
  return {rpm,grips,tilt:root.rotation.x}
 }
 return {root,update}
}

