import * as T from 'three'
import {TAU,sn,cs,pi} from './geometry.js'
const pale='#f2d19c',milk='#fff1d5',denim='#364e69',suede='#874728',edge='#683521',ebony='#322429',ink='#2b2030',scarlet='#bb302b',crimson='#921c22',skin='#f2b48d',metal='#d09750'
export function student(rig){
 const head=new T.Group(),body=new T.Group(),root=new T.Group(),M=new Map(),geos={}
 const add=(parent,obj,x=0,y=0,z=0)=>{parent.add(obj);obj.position.set(x,y,z);return obj}
 const node=(par,...a)=>add(par,new T.Group(),...a)
 function mesh(par,g,c,x,y,z,txt=''){
  let k=c+txt
  if(!M.has(k)){const a={color:c,side:T.DoubleSide};if(txt)a.map=rig.tex(txt);M.set(k,new T.MeshLambertMaterial(a))}
  let m=new T.Mesh(g,M.get(k));m.receiveShadow=true;m.castShadow=false;return add(par,m,x,y,z)
 }
 function oval(par,x,y,z,a,h,d,c,txt=''){
  let m=mesh(par,geos.o??=new T.SphereGeometry(1,16,12),c,x,y,z,txt);m.scale.set(a,h,d);return m
 }
 function rect(par,x,y,z,a,h,d,c,txt=''){
  let m=mesh(par,geos.b??=new T.BoxGeometry(),c,x,y,z,txt);m.scale.set(a,h,d);return m
 }
 function form(par,x,y,z,rows,c,txt=''){
  let g=new T.LatheGeometry(rows.map(([yy,r])=>new T.Vector2(r,yy)),24),o=mesh(par,g,c,x,y,z,txt);return o
 }
 function link(par,A,B,r,c){
  let P=new T.Vector3(...A),Q=new T.Vector3(...B)
  let m=mesh(par,geos.c??=new T.CylinderGeometry(1,1,1,8),c,0,0,0)
  m.position.copy(P).lerp(Q,.5);m.scale.set(r,P.distanceTo(Q),r)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),Q.sub(P).normalize())
  return m
 }
 function loop(par,p,r,c){return mesh(par,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(x=>new T.Vector3(...x))),12,r,7,false),c,0,0,0)}
 const core=node(root,0,.803,0);add(core,body);add(body,head,0,.713,.015)
 // All outfits share the same skeleton, cross-body bag and hand IK targets.
 const jacket=node(body),hat=node(head),scarf=node(body),light=node(body),summer=node(body)
 const springClip=node(head),cap=node(head),fallBand=node(head)
 const longSleeve=[],shortSleeve=[],bareHands=[],mittens=[]
 const wardrobe={hat,scarf,light,summer,springClip,cap,fallBand,jacket}
 for(const [k,v] of Object.entries(wardrobe))v.name=k
 const palette={role:0,season:0,sleeve:pale,hand:skin,cuff:milk}
 // At the open collar there is a short, rounded neckline.
 oval(body,0,.535,.013,.079,.097,.08,skin)
 // Lighter polo neck, sleeves and double woven hem for summer.
 form(summer,0,0,0,[[-.047,0],[-.045,.201],[-.02,.219],[.16,.212],[.361,.215],[.437,.226],[.488,.208],[.518,.14],[.526,.085],[.516,0]],pale,'cotton').scale.z=.746
 form(summer,0,0,0,[[-.037,.213],[-.02,.221],[-.014,.222]],'#dfae70').scale.z=.754
 form(summer,0,.496,.012,[[.004,.129],[.025,.109],[.045,.098],[.051,.08]],crimson).scale.z=.87
 for(const side of [-1,1]){
   const tab=rect(summer,side*.056,.469,.122,.079,.089,.016,scarlet)
   tab.rotation.set(-.39,side*.274,-side*.473)
 }
 rect(summer,0,.403,.157,.028,.117,.012,crimson)
 for(let i=0;i<2;i++)oval(summer,0,.376+.044*i,.166,.0078,.008,.006,milk)
 rect(summer,-.124,.32,.137,.054,.054,.01,crimson).rotation.set(0,-.41,.785)
 rect(summer,-.128,.32,.144,.028,.028,.011,milk).rotation.set(0,-.41,.785)
 // Light collar and embroidered flower barrette for spring.
 form(light,0,.493,.008,[[-.011,.164],[.015,.153],[.051,.124],[.062,.084]],milk,'cotton').scale.z=.824
 for(let side of [-1,1]){
  const collar=rect(light,side*.074,.46,.124,.096,.126,.027,milk,'cotton')
  collar.rotation.set(-.35,side*.324,-side*.59)
 }
 oval(light,0,.451,.162,.035,.023,.019,scarlet)
 for(let sign of [-1,1])oval(light,sign*.042,.446,.163,.037,.022,.015,crimson,'cotton').rotation.z=sign*.33
 // Hair covers the top of the head in all hatless looks.
 oval(head,0,.109,-.009,.166,.102,.155,ebony)
 for(let i=0;i<5;i++){
  const a=TAU*i/5
  oval(springClip,-.114+.021*cs(a),.068+.021*sn(a),.123+.011*cs(a),.016,.016,.012,'#fff4e0')
 }
 oval(springClip,-.114,.068,.133,.016,.016,.013,'#ebb248')
 // Canvas baseball cap, visor, crown button and a two-tone patch.
 form(cap,0,0,-.008,[[.039,.163],[.051,.18],[.104,.174],[.154,.152],[.189,.114],[.212,.063],[.219,0]],scarlet,'cotton')
 form(cap,0,0,-.008,[[.034,.176],[.047,.182],[.062,.179]],crimson)
 oval(cap,0,.044,.16,.159,.016,.107,crimson,'cotton').rotation.x=.083
 oval(cap,0,.219,-.009,.019,.009,.019,crimson)
 rect(cap,0,.112,.165,.049,.05,.011,milk).rotation.set(-.35,0,.785)
 rect(cap,0,.112,.171,.024,.024,.012,scarlet).rotation.set(-.35,0,.785)
 // A narrow autumn headband and a small bow above one ear.
 loop(fallBand,[[-.159,.021,.046],[-.139,.117,.065],[-.087,.178,.062],[0,.202,.063],[.083,.181,.06],[.14,.123,.053],[.158,.023,.042]],.012,crimson)
 oval(fallBand,.129,.111,.085,.027,.022,.019,scarlet)
 oval(fallBand,.154,.128,.069,.028,.019,.019,crimson).rotation.z=.77
 oval(fallBand,.117,.143,.088,.026,.019,.018,crimson).rotation.z=-.47
 // Woven jacket silhouette and raised hem.
 form(jacket,0,0,0,[[-.067,0],[-.066,.184],[-.047,.221],[.033,.232],[.26,.213],[.412,.221],[.472,.214],[.522,.166],[.537,.084],[.526,0]],pale,'cotton').scale.z=.723
 form(jacket,0,0,0,[[-.064,.2],[-.055,.224],[-.031,.228],[-.019,.218]],'#dfae70').scale.z=.735
 rect(jacket,0,.193,.159,.021,.468,.014,'#bd8754')
 for(let j=0;j<4;j++){
  const y=.028+.098*j
  link(jacket,[-.042,y,.169],[.042,y+.003,.168],.00713,edge)
  oval(jacket,.013,y,.175,.022,.010,.009,metal)
 }
 for(const s of [-1,1]){
  let m=rect(jacket,s*.155,.113,.116,.017,.124,.017,'#aa6b41');m.rotation.z=-s*.42;m.rotation.y=s*.6
  oval(jacket,s*.157,.113,.111,.027,.076,.018,'#dab47e').rotation.z=-s*.42
 }
 // face, black bob, ears, eyes and ring glasses
 oval(head,0,0,0,.149,.182,.149,skin)
 oval(head,0,.021,-.048,.166,.182,.144,ebony)
 oval(head,0,-.067,-.076,.169,.143,.123,ebony)
 for(let s of [-1,1]){
  oval(head,s*.134,-.046,.012,.024,.054,.042,skin)
  let h=oval(head,s*.139,-.034,.034,.033,.124,.047,ebony);h.rotation.z=-s*.055
  oval(head,s*.066,-.027,.133,.010,.017,.007,ink)
  oval(head,s*.066+.003,-.021,.14,.0038,.004,.002,'#fff6ea')
  oval(head,s*.096,-.063,.107,.026,.011,.007,'#eb9677').rotation.y=s*.56
  let glass=mesh(head,geos.lens??=new T.TorusGeometry(.049,.0048,7,27),ink,s*.064,-.024,.15);glass.rotation.y=s*.264
  link(head,[s*.109,-.02,.137],[s*.154,.001,.015],.004,ink)
  loop(head,[[s*.034,.022,.143],[s*.059,.029,.133],[s*.088,.018,.116]],.0046,ebony)
 }
 loop(head,[[-.017,-.022,.158],[0,-.017,.17],[.017,-.022,.158]],.0047,ink)
 oval(head,0,-.048,.142,.014,.015,.014,'#eea57e')
 loop(head,[[-.028,-.083,.129],[.003,-.089,.135],[.029,-.08,.129]],.0034,'#993b35')
 for(let j=-3;j<=3;j++){
  let m=oval(head,j*.037,.057+(j%2)*.009,.107-.047*Math.abs(j)/3,.033,.067,.043,ebony);m.rotation.z=j*.113+.39
 }
 const braids=node(head), pony=node(head)
 for(let s of [-1,1]){
  for(let j=0;j<5;j++){
   oval(braids,s*(.132+.01*sn(j*2.9)),-.125-j*.039,-.028+j*.024,.032,.053,.041,'#503327')
  }
  oval(braids,s*.134,-.284,.064,.037,.013,.041,'#e2b054')
 }
 oval(pony,0,-.145,-.147,.151,.225,.092,ebony)
 for(let i=-2;i<=2;i++)oval(pony,i*.052,-.157,-.144,.051,.229+rng(i),.065,ebony)
 function rng(i){return (2-Math.abs(i))*.018}
 // Ridged wool hat
 form(hat,0,0,0,[[.033,.164],[.073,.173],[.122,.161],[.165,.135],[.203,.081],[.217,.042],[.219,0]],scarlet,'cotton')
 form(hat,0,0,0,[[.024,.15],[.025,.173],[.04,.179],[.094,.177],[.102,.162]],crimson,'cotton')
 for(let i=0;i<48;i++){
  let a=TAU*i/48
  let m=oval(hat,.175*sn(a),.063,.175*cs(a),.009,.036,.008,scarlet);m.rotation.y=a
 }
 rect(hat,.075,.067,.165,.055,.036,.008,milk).rotation.y=.45
 rect(hat,.077,.067,.171,.021,.021,.008,scarlet).rotation.set(0,.44,.785)
 const pom=oval(hat,.01,.249,-.021,.066,.067,.065,scarlet,'cotton')
 // cross-shoulder bag with a stitched flap
 loop(body,[[.19,.477,.035],[.166,.432,.111],[.083,.324,.161],[-.066,.202,.174],[-.167,.116,.13],[-.229,.078,.04]],.019,edge)
 loop(body,[[.19,.477,.021],[.164,.405,-.116],[.032,.262,-.164],[-.164,.115,-.113],[-.219,.062,-.042]],.018,edge)
 const bag=node(body,-.212,.068,-.017);bag.rotation.set(.02,-.97,-.055)
 rect(bag,0,0,0,.199,.176,.091,suede);rect(bag,0,.038,.052,.205,.11,.035,edge)
 rect(bag,0,.006,.07,.041,.047,.008,metal)
 rect(bag,.003,.013,.079,.018,.016,.012,edge)
 // hand woven scarf
 const wrap1=form(scarf,0,0,.008,[[.409,.141],[.418,.197],[.475,.212],[.53,.197],[.55,.183]],scarlet,'cotton');wrap1.scale.z=.872;wrap1.rotation.z=.056
 const wrap2=oval(scarf,0,.512,.041,.204,.072,.16,crimson,'cotton');wrap2.rotation.z=-.066
 const fringe=node(scarf,-.083,.489,.187)
 fringe.rotation.z=-.17
 rect(fringe,0,-.162,0,.123,.333,.04,scarlet,'cotton')
 for(let i of [0,1,2])rect(fringe,0,-.272-.017*i,.002,.125,.007,.043,i===1?'#efc27c':milk)
 for(let i=-4;i<=4;i++)link(fringe,[i*.013,-.32,0],[i*.014,-.367+(i%2)*.008,.004],.005,scarlet)
 const tail=node(scarf,.079,.496,-.145)
 rect(tail,0,-.137,0,.1,.267,.033,crimson,'cotton')
 rect(tail,0,-.24,0,.101,.009,.037,milk)
 const legs=[],arms=[],knee=[],shoes=[],elbows=[],hands=[]
 for(let i=0;i<2;i++){
  let s=i?1:-1
  const upper=node(body,s*.224,.43,0)
  const fore=node(upper,0,-.253,0)
  const armCloth=node(upper),wrist=node(fore),upperSkin=node(upper),foreSkin=node(fore),gloves=node(fore),palm=node(fore)
  longSleeve.push(armCloth,wrist);shortSleeve.push(upperSkin,foreSkin)
  bareHands.push(palm);mittens.push(gloves)
  oval(armCloth,0,-.109,0,.084,.196,.094,pale,'cotton')
  oval(wrist,0,-.095,.008,.076,.162,.083,pale,'cotton')
  form(wrist,0,-.198,.013,[[-.032,.057],[-.015,.069],[.014,.073],[.028,.067]],'#d9af7b')
  oval(upperSkin,0,-.159,0,.054,.143,.056,skin)
  form(upperSkin,0,0,0,[[-.147,.073],[-.133,.083],[-.027,.089],[.032,.077],[.064,.049],[.072,0]],pale,'cotton')
  form(upperSkin,0,0,0,[[-.149,.074],[-.142,.08],[-.123,.085]],crimson)
  oval(foreSkin,0,-.101,.008,.051,.151,.055,skin)
  oval(foreSkin,0,-.028,.005,.053,.065,.058,skin)
  form(foreSkin,0,-.189,.014,[[-.022,.043],[.008,.046],[.014,.043]],crimson)
  oval(gloves,0,-.275,.017,.057,.089,.054,'#ac3a31','cotton')
  oval(gloves,-s*.024,-.265,.057,.031,.04,.031,'#9c3027')
  oval(palm,0,-.267,.016,.046,.08,.047,skin)
  oval(palm,-s*.024,-.253,.047,.026,.037,.028,skin)
  const glove=node(fore,0,-.27,.017)
  arms.push(upper);elbows.push(fore);hands.push(glove)
  const hip=node(core,s*.098,-.012,0),shin=node(hip,0,-.342,.004)
  form(hip,0,0,0,[[-.39,.036],[-.368,.076],[-.308,.079],[-.094,.096],[.006,.1],[.07,.079],[.071,0]],denim,'cotton').scale.z=1.036
  oval(shin,0,-.002,0,.076,.072,.082,denim)
  form(shin,0,0,0,[[-.348,.061],[-.302,.072],[-.127,.081],[-.033,.077],[.031,.073]],denim,'cotton')
  const foot=node(shin,0,-.324,-.003)
  oval(foot,0,-.026,.047,.077,.063,.149,'#6f4029')
  oval(foot,0,.017,-.003,.077,.076,.086,'#985d37')
  oval(foot,0,-.083,.045,.081,.035,.155,'#e9dfcb')
  rect(foot,0,-.109,.045,.136,.029,.247,'#332d2a')
  for(let j=0;j<3;j++)rect(foot,0,.029-j*.015,.066+j*.017,.081,.009,.014,'#593421')
  legs.push(hip);knee.push(shin);shoes.push(foot)
 }
 // Lightweight articulated projected shadow. It follows the feet and the light direction.
 const cv=document.createElement('canvas');cv.width=cv.height=256
 const cx=cv.getContext('2d'),map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 const shadow=new T.Mesh(new T.PlaneGeometry(11,11),new T.MeshBasicMaterial({map,opacity:.39,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 shadow.rotation.x=-pi/2;shadow.renderOrder=3
 const shadowGroup=new T.Group();shadowGroup.add(shadow)
 const footShade=new T.Mesh(new T.PlaneGeometry(1.21,.76),new T.MeshBasicMaterial({map:rig.tex('ao'),transparent:true,opacity:.65,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 footShade.rotation.x=-pi/2;footShade.renderOrder=2;shadowGroup.add(footShade)
 let tmp=new T.Vector3(),prev=0,lastR=0
 function project(y,v){
  shadowGroup.position.set(root.position.x,y+.064,root.position.z)
  let dt=root.position.y-y
  footShade.material.opacity=.59/(1+dt*2);shadow.material.opacity=(Math.abs(root.position.z)>16&&Math.abs(root.position.z)<24?.11:.37)*(rig.mode===2?.29:1)
  let here=(part)=>{part.getWorldPosition(tmp);return [128+(tmp.x-root.position.x-(tmp.y-y)*rig.dir.x/rig.dir.y)*23.27,128+(tmp.z-root.position.z-(tmp.y-y)*rig.dir.z/rig.dir.y)*23.27]}
  cx.clearRect(0,0,256,256);cx.strokeStyle=cx.fillStyle='#334565';cx.lineCap='round';cx.lineJoin='round'
  function line(points,width){cx.beginPath();cx.lineWidth=width;points.forEach((p,i)=>{let arr=here(p);i?cx.lineTo(...arr):cx.moveTo(...arr)});cx.stroke()}
  line([core,head],8.85);line([arms[0],arms[1]],7.43)
  cx.beginPath();cx.arc(...here(head),4.37,0,TAU);cx.fill()
  for(let i=0;i<2;i++){
   line([arms[i],elbows[i],hands[i]],3.75)
   line([legs[i],knee[i],shoes[i]],3.97)
  }
  map.needsUpdate=true
 }
 function outfit(id,season=palette.season){
  const colors=[{},{
    [pale]:'#5d978a',[scarlet]:'#fcc672',[crimson]:'#ce8038',[denim]:'#49446a',[edge]:'#523c2b',[ebony]:'#58372c',
    '#dfae70':'#356e66','#ac3a31':'#b06d27','#9c3027':'#a46232','#bd8754':'#226968','#d9af7b':'#397470'
   },{
    [pale]:'#5479b5',[scarlet]:'#e6efff',[crimson]:'#b8cde7',[denim]:'#1d3553',[edge]:'#754934',[milk]:'#4e6897',
    '#dfae70':'#325282','#ac3a31':'#334975','#9c3027':'#324670','#bd8754':'#2e456b','#d9af7b':'#28487b'
  }][id]
  const spring=[
   ['#ecaa99','#cf4251','#952e42','#af504f','#fff1db'],
   ['#7dbcaa','#f6cf73','#b87631','#427065','#fff3dc'],
   ['#83a9d4','#5264ad','#354775','#426393','#f9f8ea']]
  const summerColors=[
   ['#fff8df','#e35b47','#ae3a37','#bc4739','#fff4e1'],
   ['#def5df','#308471','#175951','#32694d','#fffbed'],
   ['#d8ebf8','#416fa7','#2e497b','#3c5187','#fff3d5']]
  const fall=[
   ['#cc7545','#f9d995','#995134','#783325','#fff1d6'],
   ['#7e8746','#e4a045','#a94028','#495529','#fff3d9'],
   ['#565b88','#fdcc74','#a24b2e','#433d60','#ffdda7']]
  if(season<3){
   const [base,accent,trim,seam,inner]=[spring,summerColors,fall][season][id]
   Object.assign(colors,{[pale]:base,[scarlet]:accent,[crimson]:trim,[milk]:inner,'#dfae70':seam,'#bd8754':seam,'#d9af7b':seam,'#aa6b41':seam,'#dab47e':base})
  }
  hat.visible=season===3;scarf.visible=season>=2
  springClip.visible=light.visible=season===0
  fallBand.visible=season===2
  summer.visible=cap.visible=season===1;jacket.visible=!summer.visible
  for(let m of longSleeve)m.visible=season!==1
  for(let m of shortSleeve)m.visible=season===1
  for(let m of bareHands)m.visible=season!==3
  for(let m of mittens)m.visible=season===3
  // The autumn wrap is shallower than the winter knit.
  scarf.scale.set(1,season===2?.73:1,1);scarf.position.y=season===2?.136:0
  Object.assign(palette,{role:id,season,hand:season===3?(colors['#ac3a31']||'#ac3a31'):skin,
   sleeve:season===1?skin:(colors[pale]||pale),cuff:season===1?colors[crimson]:(colors['#d9af7b']||'#d9af7b')})
  for(let [key,m] of M){let c=key.substring(0,7);m.color.set(colors[c]||c)}
  braids.visible=id===1;pony.visible=id===2;pom.visible=id!==1
 }
 outfit(0)
 function ridePose({rpm,grips}){
  core.position.set(0,.937,-.136)
  body.rotation.set(.32,0,0)
  head.rotation.set(-.326,0,0)
  for(let i=0;i<2;i++){
   let sign=i?1:-1
   const y=.925-(.335+.149*sign*cs(rpm)+.116),z=.136+.149*sign*sn(rpm)-.027
   let bend=Math.acos(T.MathUtils.clamp((y*y+z*z-.342*.342-.324*.324)/(2*.342*.324),-1,1))
   legs[i].rotation.x=-Math.atan2(z,y)-Math.atan2(.324*sn(bend),.342+.324*cs(bend))
   knee[i].rotation.x=bend;shoes[i].rotation.x=-legs[i].rotation.x-bend+.09*sn(rpm)*sign
   const local=grips[i].clone().sub(core.position).applyQuaternion(body.quaternion.clone().invert()).sub(arms[i].position)
   const length=Math.min(.525,local.length()),a=.253,c=.275
   const inward=Math.acos(T.MathUtils.clamp((length*length-a*a-c*c)/(2*a*c),-1,1))
   let angle=-Math.atan2(local.z,-local.y)+Math.atan2(c*sn(inward),a+c*cs(inward))
   arms[i].rotation.set(angle,0,Math.atan2(local.x,Math.max(.15,-local.y)),'ZXY')
   elbows[i].rotation.x=-inward
  }
 }
 function tick(t,phase,k,fast,air,height,ride=null){
  let walk=sn(phase),rise=k*(fast?.052:.029)*Math.abs(cs(phase))
  core.position.z=0;core.position.y=.805+rise+.004*sn(t*2.45)-air*.057
  body.rotation.y=walk*k*.104;body.rotation.x=k*(fast?.151:.064)+air*.1
  head.rotation.y=sn(t*1.12)*.095*(1-k)-body.rotation.y*.49;head.rotation.x=-body.rotation.x+sn(t*.99)*.023
  head.rotation.z=cs(t*.71)*.028*(1-k)
  tail.rotation.x=.21+.1*sn(t*2)+k*(.55+.27*walk)
  tail.rotation.z=.36+sn(t*2.8)*.17
  fringe.rotation.z=-.178+.057*k*walk;fringe.rotation.x=-.055+.071*k*walk
  for(let i=0;i<2;i++){
   let sign=i?1:-1,ds=walk*sign,up=Math.max(0,sign*cs(phase))
   let bend=up*up*(fast?1.31:.73)*k+air*(i?.63:1.04)+.046
   legs[i].rotation.x=-ds*k*(fast?.74:.482)-bend*.39-air*(i?.54:.14)
   knee[i].rotation.x=bend
   shoes[i].rotation.x=-legs[i].rotation.x-bend*.88
   arms[i].rotation.x=ds*k*(fast?.771:.45)+air*(i?.68:-.75)
   arms[i].rotation.z=.121*sign+.016*sn(t*1.9)*sign+air*.95*sign
   elbows[i].rotation.x=-.139-k*(fast?.926:.213)
  }
  if(ride)ridePose(ride)
  if(root.visible&&(t-prev>1/24||Math.abs(root.rotation.y-lastR)>.176)){root.updateMatrixWorld();project(height);lastR=root.rotation.y;prev=t}
  shadowGroup.visible=root.visible
 }
 return {root,tick,shadowGroup,outfit,core,wardrobe,palette}
}

// Render the local mesh to transparent thumbnails, using the existing WebGL context.
export function portraits(renderer,actor,choice,current){
 const studio=new T.Scene(),cam=new T.OrthographicCamera(-.706,.706,1.997,-.027,.01,15)
 cam.position.set(0,0,6);cam.lookAt(0,0,0)
 const key=new T.DirectionalLight(0xffeee1,2.13),rim=new T.DirectionalLight(0xb0dcff,1.2)
 key.position.set(-3,5,5);rim.position.set(4,3,-3)
 studio.add(new T.HemisphereLight(0xf4fbff,0xf7e1cf,1.76),key,rim)
 const old=actor.root.parent,hero=actor.root
 studio.add(hero);hero.position.set(0,0,0);hero.rotation.set(0,-.18,0);hero.visible=true
 const ratio=renderer.getPixelRatio(),wh=renderer.getSize(new T.Vector2())
 renderer.setPixelRatio(1);renderer.setSize(310,444,false);renderer.setClearColor(0,0)
 const result=[[],[],[],[]]
 for(let season=0;season<4;season++)for(let id of [0,1,2]){
  actor.outfit(id,season);actor.tick(0,0,0,false,0,0)
  renderer.render(studio,cam);result[season].push(renderer.domElement.toDataURL('image/png'))
 }
 actor.outfit(choice,current);old.add(hero)
 renderer.setPixelRatio(ratio);renderer.setSize(wh.x,wh.y,false)
 return result
}
