import * as T from 'three'
import {campusData,tileAt,bridgeSite as b} from './survey.js'
import {ground} from './sites.js'

// Particles originate under real tree crowns. Positions are stable when rotating the
// camera or taking a photograph. One instanced mesh is reused in spring and autumn.
export function seasonalDetails(scene,city,rig){
 let seed=867117
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const positions=[],path=[],phase=[]
 const TAU=Math.PI*2
 for(const [x,z,h,type] of city.plants){
  if(type==='needles')continue
  const [u,v]=b.local(x,z),bridge=Math.abs(u)<23&&Math.abs(v)<70,canFlower=type!=='leaf'
  const n=bridge?108:canFlower?31:18
  for(let j=0;j<n;j++){
   const a=TAU*random(),r=h*(.09+.23*random()),a1=a+1.07*random()
   const sx=x+r*Math.cos(a),sz=z+r*Math.sin(a)
   const along=bridge&&random()<.63
   const ex=along?b.p(u-Math.sign(u)*(6+random()*9),v+random()*4)[0]:x+(1+9*random())*Math.cos(a1)
   const ez=along?b.p(u-Math.sign(u)*(6+random()*8),v+random()*6)[1]:z+(1+8*random())*Math.sin(a1)
   const y=ground(ex,ez)
   if(!tileAt(ex,ez)||Math.abs(y-ground(x,z))>2.95)continue
   positions.push(sx,h*(.42+.4*random())+ground(x,z),sz)
   path.push(ex,y+.013+.007*random(),ez)
   phase.push(random(),random(),canFlower?1:0,random())
  }
 }
 const geo=new T.InstancedBufferGeometry()
 const shape=[[-.06,-1],[.43,-.4],[.62,.22],[.48,.79],[.18,.92],[0,.65],[-.19,.91],[-.56,.64],[-.63,.19],[-.46,-.46]]
 const pos=[0,0,.14],idx=[]
 shape.forEach(([x,y],i)=>{pos.push(x,y,0);idx.push(0,i+1,(i+1)%shape.length+1)})
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
 for(const [key,arr,n] of [['crown',positions,3],['landing',path,3],['phase',phase,4]])
  geo.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(arr),n))
 geo.instanceCount=positions.length/3
 const material=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
  uniforms:{clock:{value:0},autumn:{value:0},day:{value:1},still:{value:0}},
  vertexShader:`
   attribute vec3 crown,landing;
   attribute vec4 phase;
   uniform float autumn,day,clock,still;
   varying vec4 hue;
   mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
   void main(){
    if((autumn<.5&&phase.z<.5)||distance(landing.xz,cameraPosition.xz)>72.){
      gl_Position=vec4(3.,3.,3.,1.);hue=vec4(0.);return;
    }
    float t=phase.x*6.283185;
    float p=fract(phase.y+clock*(.024+.033*phase.w));
    float k=min(1.,p*1.96+still);
    float wind=sin(k*3.14159);
    vec3 center=mix(crown,landing,k);
    float twist=k*(12.+phase.w*14.)+t;
    center.xz+=wind*vec2(.66*sin(twist)+1.05*sin(t+5.*k),.77*sin(1.28*twist));
    center.y+=.12*sin(twist*2.)*wind;
    vec3 leaf=position;
    float size=(.028+.031*phase.w)*(1.+autumn*.55);
    leaf.x*=1.+autumn*.46;leaf.y*=1.-autumn*.26;
    leaf*=size;
    leaf.xy=rot(twist*.74)*leaf.xy;
    leaf.yz=rot(-1.570796+wind*1.96*cos(twist))*leaf.yz;
    leaf.xz=rot(t+twist*.5)*leaf.xz;
    vec3 tint=mix(mix(vec3(.92,.22,.32),vec3(1.,.80,.82),phase.w),
                  mix(vec3(.72,.081,.012),vec3(1.,.69,.046),phase.x),autumn);
    float d=distance(cameraPosition,center);
    float alpha=smoothstep(.00,.055,p)*(1.-smoothstep(.90,1.,p))*smoothstep(.6,2.2,d)*(1.-smoothstep(44.,69.,d));
    hue=vec4(tint*(.89+.10*sin(twist)+.09*position.y)*day,alpha*.92);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(center+leaf,1.);
   }`,
   fragmentShader:`varying vec4 hue;void main(){
    gl_FragColor=hue;
    #include <colorspace_fragment>
   }`})
 const petals=new T.Mesh(geo,material)
 petals.name='春日落花与秋日落叶';petals.frustumCulled=false;petals.visible=false;scene.add(petals)
 // Soft points of light gather along the Baichuan shoreline on summer evenings.
 const dots=[]
 for(let i=0;i<212;i++){
  const ring=campusData.sites.water[i%4===3?2:1][0]
  const j=Math.floor(random()*ring.length),p=ring[j],q=ring[(j+1)%ring.length]
  const a=random(),x=p[0]+(q[0]-p[0])*a+random()*9-4.5,z=p[1]+(q[1]-p[1])*a+random()*9-4.5
  dots.push(x,ground(x,z)+.59+1.84*random(),z)
 }
 const cloud=new T.BufferGeometry();cloud.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 const glow=new T.ShaderMaterial({uniforms:{clock:{value:0},night:{value:0},scale:{value:1}},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   uniform float clock,night,scale;varying float power;
   void main(){
    float t=position.y*41.+position.z*.47;
    vec3 p=position+vec3(sin(clock*.42+t),.32*sin(clock*1.18+t),cos(clock*.61+position.x));
    vec4 v=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    power=night*(.32+.68*pow(.5+.5*cos(t+clock*(1.6+.25*position.y)),3.))*(1.-smoothstep(36.,74.,-v.z));
    gl_PointSize=scale*clamp(168./max(.01,-v.z),3.,27.);
   }`,
  fragmentShader:`varying float power;void main(){
   float d=distance(gl_PointCoord,vec2(.5));
   gl_FragColor=vec4(1.,1.,.48,(.64*exp(-140.*d*d)+.32*exp(-19.*d*d))*power);
  }`})
 const lights=new T.Points(cloud,glow)
 lights.name='盛夏湖畔的萤火';lights.visible=false;scene.add(lights)
 function tick(t,s){
  const show=s.kind!=='overview'&&s.kind!=='room'
  const eye=rig.cam.position
  petals.visible=show&&(s.season===0||s.season===2)&&eye.y-ground(eye.x,eye.z)<51
  if(petals.visible){
   const u=material.uniforms
   u.autumn.value=s.season===2?1:0;u.day.value=(1-rig.darkness*.86)*(s.sky===3?.74:1)
   u.clock.value=reduced.matches?0:t;u.still.value=reduced.matches?1:0
  }
  lights.visible=show&&s.season===1&&s.sky!==3&&rig.darkness>.17&&Math.hypot(eye.x-1365,eye.z+107,eye.y+27)<161
  if(lights.visible){
   glow.uniforms.clock.value=reduced.matches?0:t
   glow.uniforms.night.value=T.MathUtils.smoothstep(rig.darkness,.17,.94)
   glow.uniforms.scale.value=rig.r.domElement.height/850
  }
 }
 return {tick,petals,lights}
}
