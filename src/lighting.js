import * as T from 'three'
import {ground} from './survey.js'
import {foliage} from './geometry.js'
const clamp01=v=>Math.min(1,Math.max(0,v))
const palette=[
 {haze:0xc4d3e0,density:.0044,sky:0xe6f1ff,bottom:0xe8dedb,amb:1.92,sun:0xffeed6,power:1.85,dir:[-52,75,48],grade:[.90,.908,.973],tint:[.024,.013,.003],warm:.09,lights:.03},
 {haze:0xf5cfb6,density:.0054,sky:0xffe4d8,bottom:0xc4bfda,amb:1.19,sun:0xffb063,power:2.86,dir:[-88,38,25],grade:[.691,.401,.336],tint:[.415,.10,.027],warm:.40,lights:.66},
 {haze:0x496088,density:.0069,sky:0x96b7ed,bottom:0x7985af,amb:1.00,sun:0xc3d9ff,power:.18,dir:[-25,74,-54],grade:[.046,.079,.199],tint:[.014,.024,.066],warm:.9,lights:1.5}
]
export class LightRig{
 constructor(renderer,scene,cam){
  this.r=renderer;this.scene=scene;this.cam=cam;this.keys=new Map();this.textures=new Map();this.lib=new Map()
  this.ready=[];this.loader=new T.TextureLoader()
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace
  scene.fog=new T.FogExp2(0xc4d3e0,.00465)
  this.hemi=new T.HemisphereLight(0xe1edff,0xdedce1,1.88)
  this.sun=new T.DirectionalLight(0xffeacf,1.9)
  let d=this.sun;d.castShadow=true;d.shadow.mapSize.set(2048,2048);
  Object.assign(d.shadow.camera,{near:4,far:250,left:-40,right:40,bottom:-40,top:40});d.shadow.camera.updateProjectionMatrix()
  d.shadow.bias=-.00025;d.shadow.normalBias=.021;d.shadow.radius=2;d.shadow.autoUpdate=false
  scene.add(d,d.target,this.hemi)
  let sphere=new T.SphereGeometry(2400,60,34)
  let geo=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{
   skyTex:{value:this.tex('sky')},grade:{value:new T.Vector3(1,1,1)},tint:{value:new T.Vector3()},haze:{value:new T.Color(0xdde6ec)},mode:{value:0},night:{value:0},cloud:{value:0},sunDir:{value:new T.Vector3()}
  },vertexShader:`varying vec3 vD; void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_Position.z=gl_Position.w*.9999;}`,
  fragmentShader:`uniform sampler2D skyTex;uniform vec3 grade;uniform vec3 haze;uniform vec3 tint;uniform float mode;uniform float night;uniform float cloud;uniform vec3 sunDir;varying vec3 vD;
   void main(){
    vec3 D=normalize(vD);float el=max(0.,asin(clamp(D.y,-1.,1.))*.63661977);
    vec2 uv=vec2(atan(D.x,-D.z)*.15915494+.31,el);
    // atan changes by one turn across due south. Keep the texture footprint
    // local when choosing a mip level, including in the reflected camera.
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
    vec3 base=textureGrad(skyTex,uv,dx,dy).rgb;
    vec3 c=base*grade+tint*pow(1.-el,2.);
    float s=max(dot(D,sunDir),0.0);
    c=mix(c,haze*(.83+base.g*.27),cloud*.9);
    if(night>.01){
     vec2 p=uv*vec2(2300.,575.);float r=fract(sin(dot(floor(p),vec2(12.985,78.233)))*43758.545);
     c+=night*(1.-cloud)*vec3(smoothstep(.994,1.,r)*(1.-smoothstep(.0,.45,distance(fract(p),vec2(.5)))))*.61*smoothstep(.04,.35,el);
     c+=night*(1.-cloud)*(vec3(.31,.35,.4)*pow(s,175.)+vec3(1.)*smoothstep(.99956,.99964,s));
    }if(night<.999){
     c+=(1.-night)*(1.-cloud)*vec3(1.,.71,.41)*(.48*pow(s,21.)+.43*pow(s,72.)+1.2*pow(s,1500.));
    }
    c=mix(haze,c,smoothstep(-.005,.073,el));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`})
  this.skydome=new T.Mesh(sphere,geo);this.skydome.renderOrder=-1000;this.skydome.frustumCulled=false;scene.add(this.skydome);this.change(0)
 }
 tex(key){
  if(this.textures.has(key))return this.textures.get(key)
  if(!ASSETS[key])return null
  let resolver,bad;this.ready.push(new Promise((yes,no)=>{resolver=yes;bad=no}))
  let img=this.loader.load(ASSETS[key],resolver,undefined,bad);img.colorSpace=T.SRGBColorSpace;img.name=key
  img.anisotropy=['ao','glow','leaf','winter','needles'].includes(key)?2:Math.min(8,this.r.capabilities.getMaxAnisotropy())
  img.wrapS=img.wrapT=T.RepeatWrapping;if(key==='sky')img.wrapT=T.ClampToEdgeWrapping
  this.textures.set(key,img);return img
 }
 make(key){
  if(this.lib.has(key))return this.lib.get(key)
  let data={vertexColors:true};let tx=this.tex(key==='blossom'?'leaf':key);if(tx)data.map=tx
  if(foliage.includes(key)){
    data.alphaTest=.416;data.side=T.DoubleSide;
  }
  if(key==='netting'||key==='museumLetters'||key.endsWith('Type')){data.alphaTest=.22;data.side=T.DoubleSide}
  let mat
  if(key==='ao')mat=new T.MeshBasicMaterial({...data,opacity:.55,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
  else if(key==='glow')mat=new T.MeshBasicMaterial({...data,opacity:0,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
  else if(['metal','lake','lakeGlass'].includes(key)||key.endsWith('glass')){
   mat=new T.MeshPhongMaterial({...data,shininess:key==='lake'?65:40,specular:new T.Color(key==='lake'?0x8696a1:0x364650)})
  }else mat=new T.MeshLambertMaterial(data)
  // A single continuous transmittance for both terrain meshes and all of
  // their buildings. A short moist layer sits beneath clearer mountain air.
  // The two exponential terms are strictly decreasing with view distance.
  if(!['ao','glow'].includes(key))mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
    #ifdef USE_FOG
     float d=max(vFogDepth,0.);
     float q=d*fogDensity;
     float horizon=min(.000229, .33*fogDensity);
     float upper=.335*(1.-.985*smoothstep(.00250,.00694,fogDensity));
     float visibility=upper*exp(-horizon*d)+(1.-upper)*exp(-1.12*q*q);
     gl_FragColor.rgb=mix(fogColor,gl_FragColor.rgb,visibility);
    #endif
   `)
  }
  mat.name=key;this.lib.set(key,mat);return mat
 }
 bind(city){
  this.city=city
  this.tiles=[];this.fineRibs=[]
  for(let g of city.scene.children){
   const group=Number.parseInt(g.name,10)
   if(g.name.includes('织纹、石材'))continue
   if(![1,2,3,4,5,6,7,8,10,11,12,13,14,15,16].includes(group)||g.name.includes('地平线'))continue
   const bounds=new T.Box3().setFromObject(g)
   if(!bounds.isEmpty())this.tiles.push({g,bounds,group})
  }
  city.scene.traverse(m=>{
   if(!m.isMesh)return
   const key=m.material.name;m.material=this.make(key)
   if(foliage.includes(key))m.receiveShadow=false
   if(['tilesEdge','tilesSnow','edging'].includes(key))this.fineRibs.push(m)
   if(['ao','glow'].includes(key))m.renderOrder=1
  })
  this.scene.add(city.scene);this.change(this.mode)
  for (const id of ['newleaf','fir','bud','bloom','maple','ginkgo','brickpath','frostpavement','track','lawn','plaza','tiled','terraTile','aggregate','snowRoad','flagstone','pitch'])this.tex(id)
 }
 change(mode){
  this.mode=mode;const p=palette[mode],u=this.skydome.material.uniforms;u.night.value=mode===2?1:0
  this.hemi.color.set(p.sky);this.hemi.groundColor.set(p.bottom);this.hemi.intensity=p.amb
  this.scene.fog.color.setHex(p.haze);this.scene.fog.density=p.density
  this.sun.color.setHex(p.sun);this.sun.intensity=p.power
  u.grade.value.fromArray(p.grade);u.tint.value.fromArray(p.tint);u.haze.value.setHex(p.haze);u.mode.value=mode;u.sunDir.value.fromArray(p.dir).normalize()
  this.dir=new T.Vector3(...p.dir).normalize()
  for(let [k,m] of this.lib){
   if(k.endsWith('glass')){
    m.emissiveMap=m.map;m.emissive.set(k==='warmglass'?0xffcc8b:0xf5bc81);m.emissiveIntensity=k==='warmglass'?p.warm*1.61:p.warm*.42;m.needsUpdate=true
   }
   if(k==='eave'){m.emissive.set(0xffa237);m.emissiveIntensity=Math.pow(p.lights,1.7)*1.75}
   if(k==='light'){m.emissive.set(0xff9741);m.emissiveIntensity=p.lights}
   if(k==='glow')m.opacity=p.lights*.62
   if(['name','siya','dong','history','field','campusG','campusB','bridge','love'].includes(k)){m.emissiveMap=m.map;m.emissive.set(0xffcf9e);m.emissiveIntensity=p.lights*.55;m.needsUpdate=true}
  }
  this.last=null;this.sun.shadow.needsUpdate=true
 }
 season(index){
  if(this.currentSeason===index)return
  this.currentSeason=index
  const snow=index===3
  const fresh={blossom:['bloom','newleaf','maple','leaf'][index],leaf:index===2?'ginkgo':'newleaf',needles:'fir',winter:['bloom','bud','maple'][index],roof:'tiled',terra:'terraTile',
   promenade:'promenade',snowplaza:'plaza',walk:'flagstone',brickwalk:'brickpath',meadow:'lawn',redtrack:'track',asphalt:'aggregate',turf:'pitch'}
  for(const [key,value] of Object.entries(fresh)){
   const mat=this.lib.get(key)
   if(!mat)continue
   mat.map=this.tex(snow&&key!=='blossom'?(key==='terra'?'roof':key==='asphalt'?'snowRoad':key==='promenade'?'frostpavement':key):value)
   mat.needsUpdate=true
   mat.color.set(key==='meadow'?[0xd9f8b5,0xbeeabb,0xffdc93,0xffffff][index]:
    key==='leaf'?[0xeaffae,0xc5ffc4,0xffe68b,0xffffff][index]:
    key==='snowplaza'||key==='walk'||key==='promenade'?[0xfff8f7,0xf5fbff,0xffecce,0xffffff][index]:0xffffff)
  }
  // Snow caps are independent batches, so removing them leaves the underlying structure intact.
  this.lib.get('snow').visible=snow
  this.lib.get('tilesSnow').visible=snow
  this.lib.get('forest').color.set([0xf2ffda,0xd3ffc4,0xffd991,0xf0f7ff][index])
  this.last=null
 }
 illuminate({season,sky,minutes,kind}){
  this.season(season)
  this.modeKind=kind
  const smooth=T.MathUtils.smoothstep, hr=minutes/60, offset=[0,.54,0,-.6][season]
  const dawn=6.2-offset,dusk=18.75+offset,dt=Math.min(hr-dawn,dusk-hr)
  const night=1-smooth(dt,-1.25,.22), amber=(1-smooth(dt,.16,2.15))*(1-night)
  const day=1-night-amber,cloud=[0,0,.68,.82,.64,.68][sky]
  const mix=(a,b,c)=>a*day+b*amber+c*night
  const val=key=>mix(...palette.map(p=>p[key]))
  const blend=(key,out)=>out.setHex(palette[0][key]).multiplyScalar(day)
     .add(new T.Color(palette[1][key]).multiplyScalar(amber)).add(new T.Color(palette[2][key]).multiplyScalar(night))
  // A clear high summer sky, warmer fall sun and cooler winter bounce.
  const skyGrade=[[1.04,1.055,1.026],[.75,1.04,1.18],[1.13,.96,.84],[.93,.965,1.056]][season]
  const clear=day*(1-cloud)
  this.mode=night>.48?2:amber>.28?1:0
  this.darkness=night+amber*.37
  const u=this.skydome.material.uniforms,skyColor=blend('sky',this.hemi.color)
  blend('bottom',this.hemi.groundColor)
  skyColor.lerp(new T.Color(0xabbfd0),cloud*(1-night)*.54)
  this.hemi.intensity=val('amb')+.28*cloud
  this.sun.intensity=val('power')*(1-cloud*.9)
  blend('sun',this.sun.color)
  this.sun.color.lerp(new T.Color([0xffefda,0xfff5e2,0xffca8a,0xfff2de][season]),clear*.72)
  this.sun.intensity+=clear*[.08,.27,.22,.02][season]
  this.hemi.groundColor.lerp(new T.Color([0xffdfd6,0xffebcb,0xffd1ab,0xd3e6ff][season]),day*.48)
  blend('haze',this.scene.fog.color).lerp(new T.Color(0xb5c6cf),cloud*(1-night)*.61)
  this.scene.fog.color.lerp(new T.Color([0xe5e7ef,0xaddbfa,0xffe6c9,0xbdd7e9][season]),clear*.53)
  const dim=kind==='overview'?.000112:kind==='tour'?.00158:kind==='drone'?.00095:val('density')*.557
  this.fogLevel=this.scene.fog.density=dim*(1+([0,0,.24,.92,3,.6][sky])*(kind==='overview'?.14:1))
  for(let key of ['grade','tint']){
   const vec=palette.map(a=>a[key])
   u[key].value.set(...[0,1,2].map(i=>mix(vec[0][i],vec[1][i],vec[2][i])))
  }
  for(let i=0;i<3;i++)u.grade.value.setComponent(i,u.grade.value.getComponent(i)*(1+clear*(skyGrade[i]-1)))
  u.night.value=night;u.cloud.value=cloud;u.haze.value.copy(this.scene.fog.color)
  const t=clamp01((hr-dawn)/(dusk-dawn)),theta=t*Math.PI
  const d=new T.Vector3(-85*Math.cos(theta),27+56*Math.sin(theta),45-24*Math.sin(theta)).normalize()
  d.lerp(new T.Vector3(-.45,.64,-.62).normalize(),night).normalize()
  if(this.dir.distanceToSquared(d)>.00018){this.dir.copy(d);this.last=null}
  u.sunDir.value.copy(d)
  const gl=val('lights')
  for (const [k,m] of this.lib) {
    if (k.endsWith('glass'))m.emissiveIntensity=val('warm')*(k==='warmglass'?1.61:.42)
    if (k==='light')m.emissiveIntensity=gl
    if (k==='eave')m.emissiveIntensity=Math.pow(gl,1.76)*2.06
    if (k==='glow')m.opacity=gl*.62
    if (['name','siya','dong','history','field','campusG','campusB','bridge','love'].includes(k))m.emissiveIntensity=gl*.55
    if (k==='lake')m.color.set([0xfaffff,0xc3e3f6,0xffdc94,0xe3f1ff][season]).lerp(new T.Color(0x84a6b3),cloud*.75)
  }
 }
 frame(x,z,force=false){
  this.skydome.position.copy(this.cam.position)
  const altitude=Math.max(0,this.cam.position.y-ground(this.cam.position.x,this.cam.position.z))
  // Keep land visible. Limit only the more expensive details at long distances.
  // Use a box distance so a wing can never disappear while another is close.
  const range=(this.modeKind==='overview'||this.modeKind==='drone'||altitude>135)?1e6:
   Math.max(388,Math.min(1790,(this.lightweight?1.62:2.72)/(this.fogLevel||.0038)))+altitude*2.05
  if(this.tiles)for(const {g,bounds,group}of this.tiles){
   const distant=group===16||group===7||group===8
   const limit=distant?range*(this.lightweight?1.24:1.61):range
   g.visible=bounds.distanceToPoint(this.cam.position)<limit
  }
  // Individual half-round tile ends are sub-pixel at distance. Retain the continuous eave.
  for(const m of this.fineRibs||[]){
   const sphere=m.geometry.boundingSphere
   m.visible=this.cam.position.distanceTo(sphere.center)<(this.lightweight?31:91)+sphere.radius
  }
  const orbit=this.modeKind==='overview',air=this.modeKind==='drone',tour=this.modeKind==='tour'
  const radius=orbit?Math.min(1880,Math.max(112,altitude*1.68)):tour?Math.max(115,Math.min(680,altitude*1.28)):air?Math.max(82,Math.min(1040,altitude*1.55)):Math.max(47,Math.min(418,altitude*1.35))
  const span=Math.ceil(radius/(radius<100?5:25))*(radius<100?5:25)
  // The far ridge mesh extends beyond the local atmospheric cutoff.
  const far=14500
  if(this.cam.far!==far){this.cam.far=far;this.cam.updateProjectionMatrix()}
  if(this.fogLevel)this.scene.fog.density=this.fogLevel/(1+Math.max(0,altitude-75)*(air?.0023:tour?.00442:0))
  if(!this.span||this.span!==span){
   this.span=span
   const k=this.sun.shadow
   Object.assign(k.camera,{left:-span,right:span,top:span,bottom:-span,near:4,far:128+span*3.14})
   k.camera.updateProjectionMatrix()
   k.normalBias=Math.min(.55,.018+span*.00044);k.bias=-.00019
   this.last=null
  }
  if(!this.last||force||Math.hypot(this.last[0]-x,this.last[1]-z)>Math.max(6,this.span*.119)){
   this.last=[x,z];this.sun.target.position.set(x,ground(x,z)+1.5,z);this.sun.position.copy(this.sun.target.position).addScaledVector(this.dir,66+this.span*1.47)
   this.sun.target.updateMatrixWorld();this.sun.shadow.needsUpdate=true
  }
 }
}
