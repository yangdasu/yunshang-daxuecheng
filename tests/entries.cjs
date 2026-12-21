// Check the rendered stair elevations and physically walk both directions.
// Blocked lanes are negative controls for walls, barriers and water.
const fs=require('node:fs'),assert=require('node:assert/strict')
const m=require('../tools/api.cjs')("export * from './src/world.js';export * from './src/navigation.js';export * from './src/survey.js';export * from './src/features.js';export * from './src/sites.js'")
const {campus,Navigation,contains,ground,surface,tileAt,localFrame,otherEntries,woodSite,bridgeSite,features,sites,posOf,plane,ridges}=m
const town=campus(),nav=new Navigation(town),runs=[],guards=[],issues=[]
const round=n=>+n.toFixed(4)
function run(n,f,start,end,xx){
 for(let u of xx)for(let dir of [1,-1]){
  let [a,b]=f.p(u,dir>0?start:end),[x,z]=f.p(u,dir>0?end:start)
  const y=ground(a,b),p={x:a,z:b},span=Math.hypot(x-a,z-b),count=Math.ceil(span/.093)
  let result={n,u,dir,m:round(span),maxStep:0,delta:round(ground(x,z)-y)}
  for(let k=1;k<=count;k++){
   const ox=p.x,oz=p.z,h=ground(ox,oz)
   const progress=nav.step(p,(x-a)/count,(z-b)/count)
   result.maxStep=Math.max(result.maxStep,round(Math.abs(h-ground(p.x,p.z))))
   if(progress<.96*span/count||Math.hypot(p.x-a-(x-a)*k/count,p.z-b-(z-b)*k/count)>.01){
    result.blocked=[round(p.x),round(p.z),...nav.shapes(p.x,p.z).filter(o=>o.h>h+.165&&o.base<h+1.7&&contains(o,p.x,p.z,.42)).map(o=>o.kind)]
    issues.push(result);break
   }
  }
  if(result.maxStep>.203)issues.push(result)
  runs.push(result)
 }
}
function block(label,f,u,v){
 const at=f.p(u,v)
 const row={label,u,v,blocked:!nav.test(...at)}
 if(!row.blocked)issues.push(row)
 guards.push(row)
}
for(let k=0;k<otherEntries.length;k++){
 const {kind,f,v,landing,back,n}=otherEntries[k]
 const stop=k===0?37.12:n===9?52.46:35.54
 run((k<3?'BD':'GS')+kind,f,v+2.5,stop,[-2.4,0,2.4])
 block('侧门 '+kind,f,0,k===0?36.84:n===9?51.67:34.84)
}
run('GS',m.siyaSite,93,63,[-14,-7,7,14]);block('思雅馆旗台',m.siyaSite,0,87)
run('BD',m.dongSite,90,38.92,[-10,-2,0,2,10]);block('栋青馆幕墙',m.dongSite,0,36.71)
run('BM',m.museumSite,36,26,[-3,0,3]);block('校史馆',m.museumSite,0,25.68)
run('风雨桥',bridgeSite,40,-40,[-3,-2,-1,0,1,2,3])
run('木桥',woodSite,39,-39,[-1.82,-1,0,1,1.82])
const across=f=>({p:(u,v)=>f.p(v,u)})
const {gallery,pier,seatSteps}=m
run('近悦廊东侧入口',across(gallery),8.42,-6.13,[-.8,0,.95])
run('近悦廊南侧步道',gallery,5.25,-1.18,[-4.6,-1.68,1.46])
run('木平台南侧入口',pier,8.13,-6.14,[-1.8,-.75,0])
run('木平台西侧入口',across(pier),-8.7,.15,[-.38,.37])
run('台阶西侧入口',across(seatSteps),-10.6,-.12,[-.94,-.87,-.7])
run('临水台阶',seatSteps,-.82,3.94,[-5.6,-1.15,0,1.4,5.56])
for(const [n,f,x,z] of [
 ['近悦廊柱',gallery,3.05,2.23],['近悦廊护栏',gallery,-6.69,0],
 ['廊下坐凳',gallery,-1.53,-2],['廊旁水面',gallery,-8,0],
 ['木平台前端栏杆',pier,0,-6.75],['木平台外水面',pier,0,-7.02],
 ['木平台树池',pier,1.84,2.06],['木平台方灯',pier,2.85,5.57],
 ['临水树池',seatSteps,-3.576,-1.875],['临水台阶外水面',seatSteps,0,4.28]
])block(n,f,x,z)
// Check the actual geometry against walking height. This also catches
// shore walls poking through the last treads and floating landings.
const T=require('three'),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0)
const surfaces=town.scene.children.filter(o=>/^08 B0[4-9] /.test(o.name)||/05 近悦湖｜(近悦廊|木平台|临水台阶|岸墙)/.test(o.name))
let checked=0
function floorAt(f,u,v){
 const [x,z]=f.p(u,v),y=ground(x,z)-.024
 ray.set(new T.Vector3(x,y+.48,z),down)
 const hit=ray.intersectObjects(surfaces,true)[0]
 assert.ok(hit&&Math.abs(hit.point.y-y)<.009,'floor at '+[x,z,y,hit?.point.y,hit?.object.name])
 assert.ok(y>surface(x,z)-.005,'terrain above deck')
 checked++
}
for(let j=0;j<6;j++)for(const u of [-6,-2,0,3,6])floorAt(seatSteps,u,.125+(j+.5)*.675)
for(const u of [-4,0,4])floorAt(gallery,u,.52)
for(const v of [-5,-3.1,.28,4.19])floorAt(pier,0,v)
for(const d of m.campusData.build.filter(d=>d.court)){
 const f=localFrame(d.court)
 const [x,z,yaw]=m.catalogue.get(d.id).spot
 const [u,v]=f.local(x,z)
 assert.ok(Math.abs(u)<.05&&v>=12&&v<=24,d.name)
 assert.ok(Math.hypot(x+v*Math.sin(yaw)-f.x,z-v*Math.cos(yaw)-f.z)<.01)
 run(d.name+'正门',f,v,1.24,[-3.56,0,3.56])
 block(d.name+'玻璃门',f,0,.51)
 const L=d.court[4]-9.74+6.91
 for(const s of [-1,1]){
  block(d.name+'侧墙',f,s*(d.court[4]/2-.216),1.9)
  for(let j=0;j<3;j++)block(d.name+'柱脚',f,s*(.282+j*.083)*L,d.court[5]+.688)
 }
}
for(const {id,f,treads} of m.teachingPorches){
 // Stay behind the column bases. B08 has the shortest canopy.
 const post=m.campusData.build.find(d=>d.id===id).court[5]+.688
 run(id+'侧向踏步',across(f),-10.4,10.4,[1.38,post-1.11])
 block(id+'柱脚边界',f,Math.abs(treads[0].half)+.96,post-.61)
 for(const t of treads){
  for(const u of [-4.31,0,4.31])floorAt(f,u,t.front-.19)
  for(const s of [-1,1])floorAt(f,s*(t.half-.19),2.2)
 }
 for(const v of [1.49,3.76,treads.at(-1).front-.55])floorAt(f,0,v)
}
for(const id of ['B089b','B092b']){
 const f=m.catalogue.get(id),[a,d]=f.item.p
 assert.equal(f.spot,null)
 const frame=localFrame([...a,Math.atan2(d[1]-a[1],d[0]-a[0])*180/Math.PI])
 run(f.name,across(frame),0,f.length,[-1.55,0,1.55])
}
for(const id of ['B090b','B091a','B093b']){
 const f=m.catalogue.get(id),[a,d]=f.item.p
 assert.ok(f.spot)
 const frame=localFrame([...a,Math.atan2(d[1]-a[1],d[0]-a[0])*180/Math.PI])
 run(id+'东庭步道',across(frame),0,f.length,[-1.59,-.8,0,.8,1.59])
 for(const s of [-1,1])block(id+'花池',frame,5.8,s*3.39)
}
// The northern approach segments go through gaps in the model,
 // not through the five-storey links.
const B=m.baichuan
run('北侧西翼庭院入口',across(B),1239,1280,[143,144.5,146])
run('弘德楼庭院入口',across(B),1280,1310,[142,143,144])
for(const {building,path} of m.teachingSites){
 if(!path)continue
 const [x,z,yaw]=path.spot
 assert.equal(m.teachingAt({x,z})?.building.id,building.id)
 assert.ok(nav.path({x,z},posOf(5)).length>1)
 assert.ok(nav.segment({x,z},{x:x-5.3*Math.sin(yaw),z:z+5.3*Math.cos(yaw)},.45))
}
for(const o of town.bounds.filter(o=>o.kind==='东庭花池')){
 assert.ok(!nav.shapes(o.x,o.z).some(t=>t.kind==='树干'&&contains(o,t.x,t.z,.28)))
}
const bend=m.bendSite
const east={p:(u,v)=>bend.p(v,u)}
run('砚湖折桥北段',bend,-m.northArm-2,0,[-.55,0,.55])
run('砚湖折桥东段',east,0,m.eastArm+2,[-.55,0,.55])
for(const [x,z] of [[0,-18],[0,0],[7,0]]){
 const pt=bend.p(x,z)
 assert.ok(Math.abs(ground(...pt)-bend.y-.024)<1e-5)
 assert.ok(ground(...pt)-surface(...pt)>.6)
}
block('砚湖桥西栏',bend,-1.23,-11)
block('砚湖桥内角',bend,1.23,-1.23)
block('砚湖桥南栏',bend,7,1.23)
block('砚湖水面',bend,-4,-10)
block('木桥栏杆',woodSite,-2.5,3);block('湖面',woodSite,9,0)
for(let d of m.campusData.build)if(d.k==='gateway'){
 const f=localFrame([...d.b[0].slice(0,3),d.y],d.id==='G23'?90:-90)
 run(d.id,f,11.4,-16,[-6.61,-3.22,0,3.22,6.61])
 for(let side of [-1,1]){
  block(d.id+' 门机',f,1.67*side,1.56);block(d.id+' 侧柱',f,8.79*side,5.24)
  block(d.id+' 厢房',f,21*side,0)
 }
}
for(const [id,frame,start,lanes] of [['北门',m.dossier.northGate,27,[-4.8,4.8]],['东门',m.dossier.eastGate,9.22,[-3,0,3]]]){
 const f=localFrame(frame)
 run(id,f,start,-12,lanes)
 block(id+'道闸',f,id==='北门'?2.68:4.963,id==='北门'?2.73:.25)
 block(id+'门房',f,id==='北门'?0:12.42,0)
}
const seats=[]
for(const {id,spot,category,item,name}of features){
 if(!spot){
  if(category===1||(!['boulevard','highway'].includes(item.k)&&!['B089b','B092b'].includes(id)))issues.push(['unexpected missing spot',id])
  continue
 }
 const [x,z,a]=spot
 const result={id,name,category,ground:round(ground(x,z)),ok:nav.test(x,z,.44)}
 const end=posOf(category===1&&item.c==='贵山'||category===2&&id.startsWith('G')?0:5)
 const path=nav.path({x,z},end)
 result.connected=path.length>=2
 if(!result.ok||!result.connected)issues.push(result)
 seats.push(result)
}
const {pts,V}=plane,edge=new Map()
for(let i=0;i<V;i++)if(pts[i]===-117000||pts[i]===231000||pts[i+2*V]===-151000||pts[i+2*V]===127000)edge.set(pts[i]+','+pts[i+2*V],pts[i+V])
let seam=0
for(let i=0;i<ridges.count;i++){
 const [x,y,z]=ridges.vertices.subarray(i*3,i*3+3)
 if(edge.get(x+','+z)===y)seam++
}
assert.equal(seam,ridges.joined);assert.equal(seam,edge.size)
const stats={floorSamples:checked,runs:runs.length,maxStep:Math.max(...runs.map(q=>q.maxStep)),blocked:guards.length,seam,buildings:seats.filter(p=>p.category===1).length,lines:seats.filter(p=>p.category===2).length,places:seats.filter(p=>p.category===3).length,issues:issues.length}
console.log(stats);if(issues.length)console.log(issues.slice(0,16))
fs.mkdirSync('build',{recursive:true});fs.writeFileSync('build/entries.json',JSON.stringify({stats,runs,guards,seats,issues},null,2))
assert.equal(issues.length,0)
