import * as T from 'three'
import {seasonalDetails} from './seasons.js'
import {lake} from './lake.js'
import {pi,TAU,rnd,sn,cs} from './geometry.js'
import {bridgeSite as bridge,siyaSite as library} from './survey.js'
import {sites,ground} from './sites.js'
import {icon,itemIcons} from './icons.js'
export function effects(scene,rig,city){
 const reflect=lake(scene,rig),nature=seasonalDetails(scene,city,rig)
 const len=2980,points=new T.BufferGeometry()
 let coords=new Float32Array(len*3)
 for(let i=0;i<len;i++)coords.set([rnd(-19,19),rnd(0,18),rnd(-19,19)],i*3)
 points.setAttribute('position',new T.BufferAttribute(coords,3))
 const sm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{bridge:{value:new T.Vector4(bridge.x,bridge.z,bridge.c,bridge.s)},library:{value:new T.Vector4(library.x,library.z,library.c,library.s)},terrain:{value:0},time:{value:0},origin:{value:new T.Vector3()},rain:{value:0},strength:{value:0.76},px:{value:1},indoor:{value:0}},
  vertexShader:`uniform float rain;uniform float time;uniform vec4 bridge,library;uniform float terrain;uniform float indoor;uniform vec3 origin;uniform float px;varying float fade;void main(){
   float speed=1.+.39*sin(position.z*457.);vec3 p=position;
   p.y=mod(p.y-time*speed*(1.+rain*9.)-origin.y,18.)+origin.y;
   p.x+=sin(time*.93+p.y+position.z)*.44*(1.-rain)+time*(.34+rain*1.2);
   p.z+=cos(position.x+time*.73)*.37;
   p.xz=mod(p.xz-origin.xz+19.,38.)-19.+origin.xz;
   vec4 pos=modelViewMatrix*vec4(p,1.);
   float z=-pos.z;fade=smoothstep(terrain-.14,terrain+.2,p.y)*smoothstep(.34,1.8,z)*(1.-smoothstep(12.,21.,z));
   vec2 delta=p.xz-bridge.xy;
   vec2 az=abs(vec2(dot(delta,bridge.zw),dot(delta,vec2(-bridge.w,bridge.z))));
   if(az.y<27.7&&az.x>4.45&&az.x<9.2&&p.y<4.33)fade=0.;
   if((az.y<3.6||abs(az.y-28.18)<3.85)&&az.x<6.56&&p.y<6.55)fade=0.;
   if(indoor>.5&&dot(p.xz-library.xy,vec2(-library.w,library.z))<58.36)fade=0.;
   gl_Position=projectionMatrix*pos;gl_PointSize=px*(1.+rain*2.4)*clamp((1.1+.39*sin(position.y*33.))*19./max(1.,z),1.,7.);
  }`,
  fragmentShader:`varying float fade;uniform float strength;uniform float rain;void main(){
   vec2 pt=gl_PointCoord-vec2(.5);pt.x+=rain*pt.y*.16;
   float r=length(pt*vec2(1.+rain*7.,1.));
   gl_FragColor=vec4(1.-rain*.14,.99-rain*.045,.97,(1.-smoothstep(.13,.5,r))*fade*strength);
  }`})
 const snowfall=new T.Points(points,sm);snowfall.frustumCulled=false;snowfall.renderOrder=3;scene.add(snowfall)
 const footprints=[],printM=new T.MeshBasicMaterial({map:rig.tex('print'),transparent:true,depthWrite:false,opacity:.36,polygonOffset:true,polygonOffsetFactor:-1})
 const geo=new T.PlaneGeometry(.153,.312);geo.rotateX(-pi/2)
 for(let i=0;i<25;i++){
  const m=new T.Mesh(geo,printM.clone());scene.add(m);m.visible=false;footprints.push(m)
 }
 let next=0
 function step(p,t,angle){
  const i=next++%footprints.length,s=next%2?-.1:.1,m=footprints[i]
  let height=ground(p.x,p.z)
  if(!Number.isFinite(height))return
  m.position.set(p.x+cs(angle)*s,height+.02,p.z-sn(angle)*s)
  m.visible=true;m.rotation.y=angle+pi+.073*s;m.userData.since=t
 }
 const tokens=sites.map((o,i)=>{
  // collectible painted badges
  let marker=new T.Group();scene.add(marker)
  let [x,z]=o.token
  marker.position.set(x,ground(x,z),z)
  const cv=document.createElement('canvas');cv.width=cv.height=256
  const c=cv.getContext('2d');c.translate(128,128);c.rotate(pi/4)
  function med(r,rad,color){c.fillStyle=color;c.beginPath();c.roundRect(-r,-r,r*2,r*2,rad);c.fill()}
  med(89,29,'#ffda8c');med(82,26,'#fffcdb');med(78,24,'#ad522f');med(73,22,'#244354');c.rotate(-pi/4);c.scale(5.36,5.36);c.translate(-12,-12)
  c.strokeStyle='#ffe7ad';c.lineCap='round';c.lineJoin='round';c.lineWidth=1.78
  c.stroke(new Path2D(icon(itemIcons[i]).match(/ d="([^"]+)"/)[1]))
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthWrite:false}))
  marker.add(sprite);sprite.scale.set(.742,.742,1)
  const glow=new T.Sprite(new T.SpriteMaterial({map:rig.tex('glow'),depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
  marker.add(glow);glow.scale.set(1.412,1.412,1)
  const ring=new T.Mesh(new T.RingGeometry(.425,.457,52),new T.MeshBasicMaterial({color:0xffca69,side:T.DoubleSide,transparent:true,opacity:.93,depthWrite:false}))
  ring.rotation.x=-pi/2;ring.position.y=.081;marker.add(ring)
  let flecks=[]
  for(let j=0;j<10;j++){const obj=new T.Mesh(new T.OctahedronGeometry(.032),new T.MeshBasicMaterial({color:0xffcc6a}));flecks.push(obj);marker.add(obj)}
  return {marker,sprite,glow,ring,flecks}
 })
 const halos=[]
 const tex=rig.tex('glow')
 let lens=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,color:0xffc787})
 const spill=new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,color:0xff8a26})
 let pool=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0})
 const poolGeo=new T.PlaneGeometry(8,8);poolGeo.rotateX(-pi/2)
 const lamps=new T.Group();scene.add(lamps)
 for(let [x,y,z,sz,type] of city.lamps){
  let wash=type==='wash'
  let sprite=new T.Sprite(wash?spill:lens);sprite.scale.setScalar(sz*(wash?7.3:4.41));sprite.position.set(x,y,z)
  let mesh=new T.Mesh(poolGeo,pool);mesh.position.set(x,ground(x,z)+.068,z);mesh.scale.setScalar(wash?.695:1);lamps.add(mesh,sprite);halos.push({sprite,mesh,wash})
 }
 const pathgeo=new T.RingGeometry(.091,.161,12);pathgeo.rotateX(-pi/2)
 const route=new T.InstancedMesh(pathgeo,new T.MeshBasicMaterial({color:0xcb8039,transparent:true,opacity:.87,depthWrite:false}),2600)
 route.frustumCulled=false;route.count=0;scene.add(route)
 const mat=new T.Matrix4()
 function plot(nodes){
  let total=0
  if(nodes?.length>1)for(let i=1;i<nodes.length;i++){
   let u=nodes[i-1],v=nodes[i],d=Math.hypot(u.x-v.x,u.z-v.z)
   for(let t=.9;t<d&&total<2600;t+=1.81){
    let x=u.x+(v.x-u.x)*t/d,z=u.z+(v.z-u.z)*t/d
    mat.makeTranslation(x,ground(x,z)+.08,z);route.setMatrixAt(total++,mat)
   }
  }
  route.count=total;route.instanceMatrix.needsUpdate=true
 }
 function tick(t,p,s,clean=false){
  nature.tick(t,s);reflect(t,s)
  snowfall.visible=(s.sky===5||s.sky===3)&&s.kind!=='overview'
  sm.uniforms.indoor.value=s.kind==='room'?1:0
  sm.uniforms.terrain.value=ground(rig.cam.position.x,rig.cam.position.z)
  sm.uniforms.rain.value=s.sky===3?1:0;sm.uniforms.strength.value=s.sky===3?.70:.94
  sm.uniforms.time.value=t;sm.uniforms.origin.value.set(rig.cam.position.x,rig.cam.position.y-8,rig.cam.position.z);sm.uniforms.px.value=rig.r.getPixelRatio()
  lens.opacity=rig.darkness*.91;spill.opacity=rig.darkness*.896;pool.opacity=rig.darkness*.443
  lamps.visible=rig.darkness>.03&&s.kind!=='overview'
  if(lamps.visible)for(let {sprite,mesh,wash} of halos){
   sprite.visible=mesh.visible=rig.darkness>.03&&Math.hypot(sprite.position.x-rig.cam.position.x,sprite.position.z-rig.cam.position.z)<(wash?270:157)
  }
  route.visible=!clean
  for(let m of footprints)if(m.visible){let age=t-m.userData.since;m.material.opacity=Math.max(0,.39*(1-age/14));if(age>=14||s.season!==3)m.visible=false}
  tokens.forEach(({marker,sprite,glow,ring,flecks},i)=>{
   let d=Math.hypot(marker.position.x-p.x,marker.position.z-p.z)
   marker.visible=!clean&&!s.picked.has(i)&&d<69
   if(!marker.visible)return
   sprite.position.y=glow.position.y=1.172+sn(t*2.36+i)*.096;glow.material.opacity=.56+sn(t*2.3+i)*.19
   sprite.material.opacity=1-T.MathUtils.smoothstep(d,39,68)
   sprite.scale.x=sprite.scale.y=Math.min(1.43,.681+d*.009)
   ring.scale.setScalar(1.14+sn(t*3.647)*.091)
   flecks.forEach((f,j)=>{let a=TAU/10*j+t*.72,y=(t*.54+j*.222)%1.49;f.position.set(cs(a)*.399,y,sn(a)*.399);f.scale.setScalar(.997*sn(y/1.5*pi))})
  })
  const lk=rig.lib.get('lake')
  if(lk)lk.map.offset.set(.009*sn(t*.36),.012*t)
 }
 return {step,tick,plot,nature,snowfall}
}
