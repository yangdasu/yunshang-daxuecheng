import {localFrame} from './survey.js'
import {roof} from './bridge.js'
// Gate 3 viewed from the Si Ya Road side. The 2022 approach photo shows
// dark exposed purlins, recessed stone panels and circular pier drums.
// The western counterpart is a mirrored interpretation of the roof footprint.
const stone='#b4b4b1',grey='#999a97',dark='#343a3e',steel='#576266',warm='#edd2a2',pale='#e4e5e3'
const sides=[-1,1]
export function entrance(b,def){
 const [x,z,a,d,w]=def.b[0]
 const f=localFrame([x,z,a,def.y],def.id==='G23'?90:-90)
 b.origin(f)
 const zone=title=>b.zone('07 '+def.id+' · '+def.name+'｜'+title)
 zone('石柱、鼓石和门厅')
 // Parts remain separate above the vehicle and pedestrian openings.
 function pier(x,z,ornate){
  const width=ornate?1.074:.818
  b.box(x,3.49,z,width,6.93,width,stone,'limestone')
  for(let j=0;j<=10;j++){
   const y=1.9+j*.46
   b.box(x,y,z,width+.012,.016,width+.012,'#757775','concrete')
  }
  for(let i=0;i<3;i++)b.box(x,6.321+i*.179,z,width*(1.33+.46*i),.185,width*(1.17+i*.119),'#b3b3af','limestone')
  b.box(x,.324,z,1.88,.746,1.88,grey,'stone')
  b.box(x,1.162,z,1.547,1.19,1.547,stone,'concrete')
  b.box(x,1.885,z,1.971,.221,1.971,'#8c8d8c','stone')
  b.box(x,2.034,z,1.748,.094,1.748,pale,'stone')
  if(ornate)for(let angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   const p=(r)=>[x+Math.sin(angle)*r,1.115,z+Math.cos(angle)*r]
   b.rod(p(.692),p(.91),.683,'#858b8d','stone',.639,28)
   b.rod(p(.913),p(.962),.603,'#bec2bf','stone',.603,28)
   b.rod(p(.961),p(.99),.437,'#abafac','concrete',.412,24)
   b.rod(p(.986),p(1.003),.349,'#bbbcb9','stone',.349,24)
   for(let k=0;k<16;k++){
    const t=k*Math.PI/8,u=.523*Math.sin(t),dy=.523*Math.cos(t),pt=p(.972)
    b.ball(pt[0]+u*Math.cos(angle),1.115+dy,pt[2]-u*Math.sin(angle),.041,.041,.041,grey,'plain',5)
   }
  }
  b.rect(x,z,1.95,1.95,'鼓石基座',2.12,-.5)
  b.rect(x,z,width,width,'门柱',6.81,1.82)
 }
 for(let s of sides){
  for(const r of sides){
   pier(s*8.79,r*5.24,true)
   pier(s*16.22,r*5.24,false)
   pier(s*24.81,r*5.24,false)
  }
  for(let u of [8.79,16.22,24.81])b.box(u*s,6.46,0,.788,.462,11.46,grey,'stone')
  // Three granite steps in front of each gatehouse. Open middle bays
  // provide a level through route, so no hidden ramp is needed here.
  const X=20.41*s
  b.box(X,3.45,0,12.33,7.11,9.68,'#b9b9b8','limestone')
  b.rect(X,0,12.33,9.73,'门厅',7.2,-1.82)
  for(let r of sides){
   for(let j=0;j<3;j++){
    const Y=(j+1)*.149
    b.box(s*(19.37+.156*j),Y*.5-.072,r*(6.132-.351*j),14.73-j*.315,Y+.144,.357,stone,'stone')
    b.box(s*(19.37+.156*j),Y-.018,r*(6.308-.351*j),14.79-j*.315,.036,.043,'#d4d5d1','limestone')
   }
   b.box(s*19.77,.12,r*5.12,13.88,.656,.371,'#b7b6b2','stone')
   b.rect(19.55*s,5.454*r,14.33,1.85,'门厅台基',.49,-.63)
   for(let i=0;i<2;i++){
    const u=17.93+i*4.94
    b.box(u*s,1.833,4.88*r,4.21,2.845,.163,'#355363','skyglass')
    for(let k=-2;k<=2;k++)b.box(u*s+k*.935,1.86,5.008*r,.067,2.853,.119,dark,'metal')
    b.box(u*s,2.4,5.01*r,4.28,.088,.129,steel,'metal')
    b.box(u*s,3.28,4.97*r,4.411,.15,.289,grey,'stone')
    b.box(u*s,.487,5.058*r,4.28,.112,.388,grey,'stone')
    b.box(u*s,1.54,5.058*r,4.12,.06,.027,'#ebdcc0','metal')
    for(const a of sides){
     b.box(u*s+.143*a,1.5,5.121*r,.044,.652,.064,'#d5b882','metal')
     b.box(u*s+.491*a,2.965,5.073*r,.27,.071,.074,steel,'metal')
    }
   }
  }
  b.box(s*14.21,2.07,0,.1,3.09,6.11,'#7b9396','skyglass')
  for(let i=-3;i<=3;i++)b.box(s*14.129,2.088,i*.947,.159,3.08,.081,dark,'metal')
 }
 zone('车道和步行道闸')
 for(let r of sides){
  const p=1.67*r
  b.box(p,.099,1.57,.686,.21,2.53,'#6e7372','concrete')
  for(let i=0;i<8;i++){
   b.box(p-.30+i*.086,.147,2.846,.084,.227,.066,i%2?'#303435':'#d7a651','metal',0,0,-.21)
  }
  b.box(p,.711,1.81,.388,1.021,.683,'#434851','metal')
  b.box(p,1.11,1.81,.403,.068,.704,'#a8d2aa','light')
  b.rect(p,1.56,.693,2.61,'道闸',1.29)
  b.box(p,1.754,1.627,.075,1.28,.091,'#ededed','metal',0,0,r*.164)
  for(let j=0;j<2;j++){
   let X=r*(5.985+j*1.27)
   b.box(X,.506,2,.227,1.034,1.74,'#8c999f','metal')
   b.box(X,1.029,2,.237,.073,1.76,'#344859','metal')
   b.box(X,1.08,2.58,.16,.054,.357,'#76cab7','light')
   b.rect(X,2,.242,1.784,'步行闸机',1.14)
  }
  b.plane(r*5.574,.036,0,.087,14.93,'#f8eee0')
  for(let i=0;i<5;i++){
   let X=r*(10.146+i*.854)
   b.box(X,.376,4.409,.099,.726,.196,steel,'metal')
   b.box(X,.623,4.409,.111,.089,.211,'#e3b66f','metal')
   b.rect(X,4.409,.12,.21,'路桩',.78)
  }
  for(let j=0;j<6;j++){
   let X=r*(4.52+j*.172)
   for(let a of [-1,1])b.bar([X-.098,.108,1.862+a*.115],[X+.098,.966,1.862-a*.115],.043,'#c9cdce','metal')
   b.pole(X,.581,1.861,.027,1.132,steel,'metal')
  }
  b.rect(r*4.965,1.861,1.117,.337,'伸缩门',1.134)
 }
 for(let j=-17;j<=17;j++)b.box(j*.321,.039,7.61,.316,.078,.355,j%2?'#4c5051':'#e3bc60','plain')
 // Deep grey roof over recessed panels.
 zone('灰瓦、檐底和凹槽石板')
 b.box(0,6.82,0,54.01,.379,12.589,stone,'limestone')
 b.box(0,7.649,0,54.079,1.402,12.33,'#8e9191','limestone')
 b.box(0,8.423,0,55.2,.29,12.75,stone,'stone')
 for(let s of sides){
  for(let j=-8;j<=8;j++){
   let x=j*3.126
   b.box(x,7.659,s*6.176,2.739,.767,.1,'#a7a9a8','tilewall')
   b.box(x,7.659,s*6.228,2.478,.629,.041,'#a2a5a3','concrete')
   for(let k of sides)b.box(x+k*1.473,7.65,s*6.247,.215,1.48,.252,stone,'limestone')
  }
  for(const y of [7.091,8.211])b.box(0,y,s*6.215,53.771,.272,.368,stone,'limestone')
  for(let i=-88;i<=88;i++){
   b.box(i*.307,8.544,s*6.941,.114,.211,2.321,'#2b2d31','wood',0,-s*.073)
   b.box(i*.307,9.036,s*7.333,.121,.217,1.804,'#2f3136','wood',0,-s*.048)
  }
  b.box(0,8.866,s*7.643,55.71,.393,.491,'#b7b9b5','limestone')
 }
 for(let i=-64;i<=64;i++)b.box(i*.394,6.516,0,.164,.273,10.41,'#343330','wood')
 for(let j=-5;j<=5;j++)for(let s of sides){
  b.box(j*4.261,6.317,s*3.961,1.245,.088,.328,'#fff3d8','light')
  if(j%2===0)b.worldLamp(j*4.261,6.09,s*3.931,.84,'post')
 }
 b.box(0,9.118,0,55.8,.292,15.882,'#353b40','stone')
 b.rect(0,0,56.8,15.43,'门楼上层',12.7,6.05)
 roof(b,0,9.325,0,w+.36,16.46,3.071,.116,44,0,'#bdc7d4')
 // Interpretive wayfinding. Retain the photographed stone bays around
 // the centre and keep the nameboard entirely above the open lanes.
 zone('校园导视｜校名、门号与照明')
 const gold='#ffda89',bronze='#846039',slate='#3d4141'
 b.box(0,7.654,6.434,15.92,1.696,.279,slate,'stone')
 for(const r of sides){
  b.box(0,7.654+r*.781,6.589,15.77,.049,.069,bronze,'metal')
  b.box(r*7.862,7.654,6.589,.05,1.58,.069,bronze,'metal')
  for(let j=0;j<4;j++){
   const x=r*(6.85+.237*j)
   b.box(x,7.65,6.59,.045,.37+.12*j,.062,bronze,'metal')
  }
  // A recessed sign band at each side office with a projecting drip edge.
  const X=r*20.39
  b.box(X,4.58,4.95,6.32,1.126,.237,slate,'stone')
  b.box(X,5.219,5.03,6.64,.16,.55,grey,'stone')
  b.box(X,5.122,5.235,5.92,.059,.083,warm,'light')
  b.front(X,4.58,5.083,3.4,.91,gold,def.id==='G23'?'thirdType':'secondType')
  for(let k of sides){
   b.box(X+k*2.426,4.58,5.09,1.033,.038,.04,bronze,'metal')
   b.box(X+k*2.48,3.517,5.143,4.52,.16,.706,stone,'limestone')
  }
  b.worldLamp(X,4.95,5.443,.65,'post')
 }
 b.front(-5.579,7.65,6.608,1.28,1.28,gold,'medallionType')
 b.front(.799,7.634,6.604,10.733,1.372,'#231d1a','gateNameType')
 b.front(.772,7.681,6.617,10.733,1.372,gold,'gateNameType')
 for(let k=-2;k<=2;k++){
  b.box(3.052*k,8.489,6.782,1.193,.103,.209,steel,'metal')
  b.box(3.052*k,8.429,6.778,1.104,.051,.156,warm,'light')
  b.worldLamp(3.052*k,8.304,6.968,.64,'post')
 }
 b.origin(null)
}
