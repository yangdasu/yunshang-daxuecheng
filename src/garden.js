import verges from '../spatial/verges.json'
import {campusData as data,guishan as G,baichuan as B,localFrame,bridgeSite,siyaSite,dongSite,museumSite,woodSite,surface,tileAt,fields} from './survey.js'
import {TAU,pi,sn,cs,rnd} from './geometry.js'
import {ground} from './sites.js'
const bark='#57483d',snow='#ffffff',iron='#3c474d',rail='#372e26',ivory='#f1ebe0',sides=[-1,1]
export function tree(b,x,z,h,type='leaf',y=0,rich=1){

 const c=type==='winter',pine=type==='needles',r=h*(c?.016:.019),ang=rnd(0,TAU),top=h*(pine?.82:.62)
 b.plants.push([x,z,h,type]);b.rect(x,z,r*2.32,r*2.32,'树干',top+y,y-.4)
 b.ao(x,y+.039,z,h*.56,h*.46,.91)
 b.rod([x,y-.118,z],[x+.06,y+top,z-.073],r,bark,'wood',r*.38,8)
 let n=pine?11:c?7:9
 if(!rich)n=6
 if(rich)for(let i=0;i<4;i++){
  let a=ang+pi/2*i
  b.rod([x+cs(a)*r*2.89,y-.09,z+sn(a)*r*2.89],[x+cs(a)*.047,y+r*4.71,z+sn(a)*.047],r*.56,bark,'wood',r*.35,6)
 }
 for(let j=0;j<n;j++){
  let a=ang+2.399*j,p=j/n,R=h*(pine?.173-.122*p:.181-.104*p)*rnd(.72,1.19)
  let X=x+cs(a)*R,Z=z+sn(a)*R
  let Y=y+h*(pine?.21+.53*p:.30+.315*p),v=Y+h*(pine?.071:rnd(.13,.22))
  b.rod([x,Y,z],[X,v,Z],r*(pine?.394:.562),bark,'wood',r*.173,5)
  if(rich&&!pine){
   b.rod([X,v,Z],[X+cs(a+.71)*h*.08,v+h*.10,Z+sn(a+.71)*h*.08],r*.24,'#785c4a','wood',.006,5)
   b.rod([x,Y+.092,z],[X,v+.026,Z],.034,'#dee5e6','snow',.018,5)
  }
  let H=h*(pine?.34-.13*p:rnd(.269,.4)),D=h*(pine?.401-.2*p:rnd(.264,.408))
  for(let k=0;k<(rich?3:2);k++){
   let u=a+k*pi*.38
   b.card(X,v-H*.082,Z,D,H,u,type,pine?.54:.111,j%3===1?'#e5ebe9':snow)
  }
 }
 let A=h*(pine?.231:.361)
 for(let k=0;k<3;k++)b.card(x,y+h*.70,z,A,h*rnd(.27,.332),ang+pi*k/3,type,.08)
}
function hedge(b,x,z,W,D,h=.72,y=0,edge=true){
 if(edge){
  b.box(x,y+.126,z,W+.17,.324,D+.17,'#aa9e92','stone')
  b.box(x,y+.29,z,W+.202,.069,D+.202,snow,'snow')
 }
 let dx=W>D?1:0,L=Math.max(W,D),w=Math.min(W,D),N=Math.ceil(L/1.11)
 b.rect(x,z,W,D,'花坛',h+y+.21,y-.37)
 b.box(x,y+h*.59,z,W,h*.82,D,'#435a43','wood')
 b.box(x,y+h,z,W+.028,.093,D+.027,'#eef0f1','snow')
 for(let i=0;i<N;i++){
  let P=(i+.5)*L/N-L*.5,X=x+dx*P,Z=z+(1-dx)*P,a=-(1-dx)*pi/2+Math.PI
  for(let s of sides){
   b.card(X+s*(1-dx)*w*.467,y+.169,Z+s*dx*w*.46,1.61,h*rnd(1.18,1.57),a+(s>0?pi:0),'leaf',.117)
  }
  if(i%2===0)b.card(X,y+h*.49,Z,1.316,h*.87,a+1.31,'leaf',.44)
 }
}
function light(b,x,z,h=5.57,y=0){
 b.pole(x,y+h/2,z,.075,h,iron,'metal',.048,9)
 b.pole(x,y+.283,z,.156,.57,iron,'metal',.11,8)
 b.pole(x,y+.567,z,.13,.082,'#b18857','metal')
 b.pole(x,y+h-.112,z,.295,.172,iron,'metal',.262,8)
 b.pole(x,y+h+.14,z,.189,.464,'#fff6d3','light',.241,8)
 for(let i=0;i<4;i++)b.box(x+cs(i*pi/2)*.187,y+h+.17,z+sn(i*pi/2)*.187,.037,.45,.038,iron)
 b.pole(x,y+h+.485,z,.386,.251,iron,'metal',.075,8)
 b.pole(x,y+h+.53,z,.39,.21,snow,'snow',.108,8)
 b.rect(x,z,.31,.319,'灯杆',y+h);b.lamps.push([x,y+h+.162,z,.81,'post'])
}
function bench(b,x,z,ang){
 b.frameAt(x,ground(x,z),z,ang)
 for(let i=0;i<5;i++)b.box(0,.485,-.264+.135*i,2.29,.071,.12,'#8a6045','wood')
 for(let i=0;i<3;i++)b.box(0,.661+i*.144,-.345-i*.025,2.3,.128,.066,'#916445','wood')
 b.box(0,1.028,-.403,2.311,.038,.085,snow,'snow')
 for(let i of sides){
  b.box(i*.895,.215,.01,.088,.472,.624,iron,'metal')
  b.bar([i*.897,.194,-.22],[i*.897,1.03,-.442],.094,iron,'metal')
 }
 b.ao(0,.023,0,4,1.75,.81);b.rect(0,0,2.34,.786,'长椅',1.033)
 b.frameAt(0,0,0)
}
function marker(b,x,z,tex,angle=0){
 b.frameAt(x,ground(x,z),z,angle)
 b.box(0,1.23,0,.137,2.61,.145,iron,'metal')
 b.box(0,2.34,.026,2.48,.755,.168,iron,'metal')
 b.box(0,2.802,.022,2.609,.08,.193,snow,'snow')
 b.front(0,2.347,.12,2.475,.75,snow,tex)
 b.rect(0,0,.22,.249,'指路牌',2.83)
 b.frameAt(0,0,0)
}
function name(b,x,z,ang){
 b.frameAt(x,ground(x,z),z,ang)
 b.box(0,.19,0,6.53,.38,1.377,'#82736a','stone')
 b.box(0,.44,0,6.47,.171,1.211,'#514139','concrete')
 b.box(0,1.312,0,6.25,1.632,1.073,'#d9d3c6','concrete')
 b.front(0,1.313,.547,6.239,1.634,snow,'stoneSign')
 b.box(0,2.161,0,6.29,.105,1.117,snow,'snow')
 b.ao(0,.022,.06,10.3,3.91,.84);b.rect(0,0,6.594,1.54,'校名石',2.23)
 b.frameAt(0,0,0)
}
// Far trees are crossed, sloped branch cards with a top canopy for vertical views.
// Trunks and branching structures are reserved for the public gardens and paths.
function canopy(b,x,z,h,type,Y,medium){
 const a=rnd(0,TAU),pine=type==='needles',d=medium?4:3,clr=rnd()<.58?'#d3dbc7':'#f1f6e8'
 let r=h*(pine?.54:.73)
 for(let i=0;i<d;i++)b.card(x,Y+h*.186,z,r,h*.855,a+i*pi/d,type,pine?.147:.085,clr)
 const X=cs(a)*r*.456,Z=-sn(a)*r*.456,y=Y+h*.724
 b.quad([x-X-Z,y-.32,z-Z+X],[x+X-Z,y+.16,z+Z+X],[x+X+Z,y+.13,z+Z-X],[x-X+Z,y-.41,z-Z-X],clr,type,null,false,[0,1,0])
 if(medium){
  b.pole(x,Y+h*.275-.17,z,h*.018,h*.58+.44,bark,'wood',h*.011,5)
  // Whitewashed lower trunks on the former Huaxi campus.
  if(x>394&&x<1670&&z<176&&type!=='needles'){
   b.pole(x,Y+.528,z,h*.019,1.11,'#e8e4d5','stucco',h*.0175,6)
  }
  b.rect(x,z,h*.035,h*.035,'树干',Y+h*.6,Y-.31)
  b.ao(x,Y+.058,z,h*.63,h*.56,.9)
 }else{
  // The ground camera can reach any part of either campus. Even distant
  // trees have tapered trunk planes, with a collider only on walkable land.
  const u=h*.016,Y0=Y-.319,Y1=Y+h*.61
  for(let k of [0,pi/2]){
   const dx=u*cs(k+a),dz=u*sn(k+a)
   b.quad([x-dx,Y0,z-dz],[x+dx,Y0,z+dz],[x+dx*.5,Y1,z+dz*.5],[x-dx*.5,Y1,z-dz*.5],bark,'plain',null,true)
  }
  if(tileAt(x,z))b.rect(x,z,u*1.86,u*1.86,'树干',Y1,Y0)
 }
}
function streetlight(b,x,z,t,h){
 const y=surface(x,z)
 b.frameAt(x,y,z,-t*pi/180)
 b.pole(0,h*.48,0,.091,h*1.04,iron,'metal',.051,6)
 b.box(0,.25,0,.198,.56,.211,iron,'metal')
 if(h>7){
  b.bar([0,h-.33,0],[0,h+.3,1.72],.099,iron,'metal')
  b.box(0,h+.33,1.97,.29,.106,1.18,iron,'metal')
  b.box(0,h+.25,1.97,.269,.048,1.12,'#fff6dc','light')
 }else{
  b.box(0,h+.13,0,.337,.568,.34,'#fff9df','light')
  b.box(0,h+.46,0,.494,.135,.493,iron,'metal')
  b.box(0,h+.542,0,.493,.055,.493,snow,'snow')
 }
 b.rect(0,0,.23,.23,'路灯',h+.51);b.worldLamp(0,h+.17,0,.95,'post');b.frameAt(0,0,0)
}
// Site-specific planting is separated from the forest-density approximation.
// The stone apron, routes, bridge ends and steps remain clear.
function quadrangles(b){
 b.zone('14 贵山｜中轴花园和教学楼前庭')
 const forbid=[]
 function plant(f,u,v,h,type='leaf',protect=true){
  const [x,z]=f.p(u,v)
  if(!tileAt(x,z))return
  if(forbid.some(([a,d])=>(x-a)**2+(z-d)**2<6.25))return
  forbid.push([x,z])
  if(protect)tree(b,x,z,h,type,ground(x,z)-.024,0)
  else canopy(b,x,z,h,type,ground(x,z)-.024,true)
 }
 function group(f,x,z,w,d,count,h=1,type='leaf'){
  for(let j=0;j<count;j++){
   let u=x+sn(j*2.395)*Math.sqrt((j+.5)/count)*w*.5,v=z+cs(j*2.395)*Math.sqrt((j+.5)/count)*d*.5
   const [X,Z]=f.p(u,v)
   if(!tileAt(X,Z))continue
   const y=ground(X,Z)-.096,ht=h*(1+.23*sn(.65+j*3.63)),r=ht*1.16
   b.card(X,y,Z,r,ht,j*2.4,type,.276)
   b.card(X,y,Z,r,ht,j*2.4+1.73,type,-.204)
   b.card(X,y+.094,Z,r,ht*.91,j*2.4+2.65,type,.19)
   if(j%4===1)b.ball(X,y+ht*.744,Z,r*.296,ht*.178,r*.36,'#f0f4f7','snow',5)
  }
 }
 for(let side of sides){
  for(let j=0;j<8;j++){
   let x=700+j*20.51,z=562+side*20.52+(x-704)*.036
   const [X,Z]=G.p(x,z)
   b.frameAt(X,ground(X,Z)-.035,Z,-G.a-.052)
   // Square black-and-stone lanterns in the teaching precinct.
   b.box(0,.271,0,.486,.568,.49,iron,'metal')
   b.box(0,2.089,0,.353,3.3,.351,'#ebdcb8','light')
   for(let k=0;k<4;k++)b.box(0,.635+k*1.061,0,.411,.166,.41,iron,'metal')
   b.box(0,4.103,0,.414,.526,.421,'#fff4c2','light')
   b.box(0,4.41,0,.593,.137,.59,iron,'metal')
   for(let a of sides)for(let r of sides)b.box(a*.205,4.127,r*.206,.051,.64,.052,iron,'metal')
   b.rect(0,0,.45,.45,'中轴方灯',4.53)
   b.worldLamp(0,4.04,0,.83,'post');b.frameAt(0,0,0)
   if(j>6)continue
   const center=x+10.255,mid=562+(center-704)*.036
   const [gx,gz]=G.p(center,mid+side*24.27)
   b.frameAt(gx,ground(gx,gz)-.074,gz,-G.a-.036)
   hedge(b,0,0,17.755,1.53,.631,0,false)
   b.box(0,.139,0,17.831,.239,1.634,'#b5a289','stone')
   b.frameAt(0,0,0)
   for(let k of [-1,0,1]){
    const v=center+k*5.58
    if(side>0&&v>752)continue
    const [xc,zc]=G.p(v,mid+side*26.06)
    const y=ground(xc,zc)
    plant(G,v,mid+side*26.06,5.23+.59*sn(v*1.69),'leaf')
    b.pole(xc,y+.534,zc,.115,1.128,'#d7dbd3','stucco',.113,6)
    b.frameAt(xc,y-.062,zc,-G.a-.036)
    b.box(0,0,0,1.44,.155,1.525,'#9d9a92','stone')
    b.plane(0,.089,0,1.168,1.178,'#98805b','wood')
    b.frameAt(0,0,0)
   }
   for(let p of [-1,1]){
    const w=center+p*7.24
    group(G,w,mid+side*23.22,2.65,1.06,14,.622,'blossom')
   }
  }
 }
 for(let [u,v,d,w,n] of [[573,624,23,13,54],[590,679,23,11,39],[570,713,17,29,38],[666,624,15,12,43],[660,692,18,31,69],[628,632,9,11,35],[654,713,16,12,42]]){
  group(G,u,v,d,w,n,.724,'leaf')
  for(let k=0;k<4;k++)plant(G,u+cs(k*2.43)*d*.454,v+sn(k*2.43)*w*.425,4.98+k*.562,k===1?'blossom':'leaf')
 }
 for(let i=0;i<8;i++){
  const v=609+i*16.34
  plant(G,676-(v-601)*.081,v,7.68+.47*sn(i),i%4?'leaf':'winter')
  if(i%2===0)group(G,668-(v-601)*.064,v,7,5,16,.93,i%3?'leaf':'blossom')
 }
 for(let j=0;j<5;j++){
  plant(G,697+j*14,789+j*.85,6.3+j*.21,'leaf')
  plant(G,708+j*13.21,827+j*.44,8.41+.61*sn(j),'winter')
 }
 // The cut hill behind the north block is wooded. Plant only on
 // terrain and keep the upper slope clear of the view down the axis.
 for(let i=0;i<22;i++)for(let j=0;j<6;j++){
   const u=927.5+i*6.42+2.1*cs(i*1.592+3.66*j),v=453+j*8.09+3.51*sn(i*4.01+j*6.81)
   const [x,z]=G.p(u,v),y=surface(x,z)
   if(y<9.6||tileAt(x,z)!==6||b.plants.some(([a,d])=>(x-a)**2+(z-d)**2<17.17))continue
   canopy(b,x,z,7.516+2.413*sn(j*7.6+i*6.99),i%3?'leaf':'needles',y,true)
 }
 // Trees in raised beds on the upper landing of Dongqing library.
 b.zone('06 栋青图书馆｜北坡树池、灯柱和花灌木')
 for(let s of sides){
  for(let [u,v,h] of [[20.62,61,8.31],[25.61,65.3,9.97],[30.54,64.25,10.92],[35.12,58.21,8.94],[38.24,62.9,8.43],[23.35,52.87,8.75],[34.57,47.33,8.12]]){
   plant(dongSite,u*s,v,h,'leaf')
  }
  for(let j=0;j<5;j++){
   const [x,z]=dongSite.p(s*(17.92+j*4.74),66.82)
   hedge(b,x,z,4.29,1.37,.771,ground(x,z)-.021,false)
  }
  for(let [u,v] of [[20.3,66.1],[33.38,64.31],[37.9,56.2],[24.87,55.6]]){
   group(dongSite,s*u,v,8,4,22,.967,'leaf')
  }
  for(let u of [15.483,37.25]){
   const [x,z]=dongSite.p(s*u,55.85)
   light(b,x,z,4.9,ground(x,z)-.048)
  }
 }
 // Both planted courts appear in the official aerial view, on either
 // side of the band of granite leading from the library to the water.
 b.zone('05 近悦湖｜水岸林带和坐凳')
 for(let [x,z,w,d,k]of [[1119,463,21,9,10],[1178,462,26,12,13],[1142,546,13,12,8],[1215,536,28,16,17],[1164,564,23,9,12],[1049,474,35,51,24],[1243,447,28,14,8]]){
  for(let j=0;j<k;j++){
   let t=Math.sqrt((j+.38)/k)
   plant(B,x+w*.485*t*sn(j*2.397),z+d*.482*t*cs(j*2.397),6.1+.375*(j%8)+(k>19?3:0),j%6===0?'blossom':'leaf',k<20)
  }
  for(let j=0;j<6;j++){
   const t=(j+1)/6
   group(B,x+w*.403*t*sn(j*3.71),z+d*.418*t*cs(j*3.71),5,3,12,1.039,j%4?'leaf':'blossom')
  }
 }
 for(const [u,v]of [[1082,469],[1088,462],[1094,460],[1102,467],[1107,471],[1129,473],[1174,486],[1192,476],[1206,466],[1224,467],[1245,475],[1249,497],[1233,514],[1218,513],[1200,512],[1175,533],[1172,539],[1151,553],[1134,551],[1111,543]]){
  plant(B,u,v,5.3+.742*sn(u),'leaf')
  group(B,u,v,4.6,2.9,14,1.06)
 }
 for(const [u,v]of [[1133,480],[1184,477],[1205,513],[1229,524],[1102,534]])bench(b,...B.p(u,v),-B.a+(v>=513?pi:0))
 // Segmented edging at the rear of the principal stair.
 for(const s of sides){
  for(const x of [16.37,23.79,30.52]){
   const [X,Z]=B.p(1149+x*s,446.5)
   hedge(b,X,Z,6.46,1.31,.736,ground(X,Z)-.06,false)
  }
 }
 b.frameAt(0,0,0)
}
export function gardens(b){
 b.zone('14 桥头、广场与湖岸｜长椅、路牌与花坛')
 for(let [site,pts]of [
  [bridgeSite,[[-10.8,42,7.76,'blossom'],[10.2,44,8.52,'blossom'],[-10.73,51,8.3,'leaf'],[11,52,7.4,'needles'],[-13.4,61,10,'winter'],[14.6,61,9.71,'blossom'],[-11.7,-42,7.85,'blossom'],[11.35,-42,7.3,'winter'],[-15.95,-50,9.7,'leaf'],[13.65,-50,10.2,'winter']]],
  [siyaSite,[[-44,76,7,'winter'],[44,76,7.8,'winter'],[33.6,88,7.9,'leaf'],[-34,88,7.4,'leaf'],[-26,125,7.55,'blossom'],[27,125,7.8,'blossom']]],
  [dongSite,[[-41,87,8.4,'leaf'],[41,87,7.9,'winter'],[-34,68,7.3,'winter'],[34,68,7.4,'leaf'],[27,52,7.1,'leaf'],[-27,52,6.82,'blossom']]],
  [museumSite,[[-22,33,6.7,'leaf'],[22,33,6.7,'leaf'],[16,39,5.6,'winter'],[-16,39,6.3,'blossom']]],
  [woodSite,[[7,35,7.9,'winter'],[-8,33,9.52,'blossom'],[-7,-32,7.1,'leaf'],[10,-33,8.8,'winter']]]
 ]){
  for(let [a,v,h,k] of pts){const [x,z]=site.p(a,v);tree(b,x,z,h,k,ground(x,z)-.024,1)}
 }
 for(let j=-8;j<=8;j++){
  if(Math.abs(j-5)<1.2)continue
  const [x,z]=fields[0].p(52.82,j*7.6)
  tree(b,x,z,5.7+.47*sn(j*3.78),j===-4?'blossom':'leaf',surface(x,z),0)
 }
 for(let j of [-1,1])for(let i=0;i<8;i++){
  let [x,z]=siyaSite.p(j*27.36,91+i*8.15)
  tree(b,x,z,6.15+.74*cs(i*3.3),i%4?'leaf':'winter',surface(x,z),0)
 }
 marker(b,...bridgeSite.p(-7.92,38.1),'bridge',-bridgeSite.a+.037)
 marker(b,...siyaSite.p(36,82),'campusG',-siyaSite.a-.22)
 marker(b,...dongSite.p(-28,97),'campusB',-dongSite.a+.37)
 name(b,...G.p(670,774),-.53)
 for(let [F,points]of [[G,[[423,570],[464,571],[502,571],[608,578],[644,582],[555,619],[566,728],[793,589],[818,591]]],[B,[[1057,431],[1132,475],[1174,474],[1221,465],[1260,443],[1134,212],[1168,212],[1184,549]]]]){
  for(let [x,z] of points)bench(b,...F.p(x,z),-F.a)
 }
 for(let [F,u,v,length,t]of [[museumSite,14,25.22,12,0],[museumSite,-14,25.22,12,0],[siyaSite,29,72.1,18,0],[siyaSite,-29,72.1,18,0],[dongSite,29,59.5,14,0],[dongSite,-29,59.5,14,0]]){
  const [x,z]=F.p(u,v);b.frameAt(x,ground(x,z)-.02,z,-F.a);hedge(b,0,0,length,1.15,.78)
 }
 b.frameAt(0,0,0)
 b.zone('14 两校区｜照明与步行设施')
 for(let [type,...args]of data.objects)if(type==='lamp'){
  const [a,c]=dongSite.local(args[0],args[1]),[u,v]=siyaSite.local(args[0],args[1])
  if(Math.abs(a)<20&&c>50&&c<145||Math.abs(u)<20&&v>73&&v<155)continue
  const [gx,gy]=G.local(args[0],args[1])
  const [bx,by]=B.local(args[0],args[1])
  if(bx>819&&bx<881&&by>177&&by<291||bx>1384&&bx<1425&&by>417&&by<441)continue
  if(gy>777&&gy<809&&gx>559&&gx<664)continue
  if(Math.abs(a)<13.75&&c<-31.81&&c>-48.6||Math.abs(c)<9.6&&Math.abs(a)<46.13||gx>691&&gx<862&&gy>788&&gy<811)continue
  streetlight(b,...args)
 }
 quadrangles(b)
 plaza(b)
 const cells=new Map()
 for(let t of data.trees){
  const [x,z,h,k,m]=t;let i=100*Math.floor(x/330)+Math.floor(z/330)
  if(!cells.has(i))cells.set(i,[])
  cells.get(i).push(t)
 }
 let no=0
 const focal=[bridgeSite,siyaSite,dongSite,museumSite,woodSite]
 for(let list of cells.values()){
  b.zone('15 林地 '+(++no)+'｜行道树与山林')
  for(let [x,z,h,k,m]of list){
   if(m>0){
    const [ax,ay]=G.local(x,z)
    if(ax>691&&ax<752&&ay>526&&ay<601)continue
   }
   if(m<0){
    const y=surface(x,z),theta=rnd(0,pi),width=h*rnd(.671,.914)
    for(let i=0;i<2;i++)b.card(x,y-.75,z,width,h+.75,theta+pi*.5*i,k,.094,'#bdc8a5')
    const a=width*.39,d=width*.43
    b.quad([x-a,y+h*.59,z+d],[x+a,y+h*.65,z+d],[x+a,y+h*.7,z-d],[x-a,y+h*.61,z-d],'#b3c1a9',k,null,false,[0,1,0])
    continue
   }
   const near=focal.some(({x:u,z:v})=>Math.hypot(u-x,v-z)<91)
   let [u,v]=bridgeSite.local(x,z)
   if(Math.abs(u)<14&&Math.abs(v)<65)continue
   const [sx,sz]=fields[0].local(x,z)
   if(Math.abs(sx-53)<3.5&&Math.abs(sz)<65)continue
   if(b.plants.length&&near&&b.plants.some(([a,d])=>Math.abs(x-a)<2.7&&Math.abs(z-d)<2.7))continue
   if(m&&near)tree(b,x,z,h,k,surface(x,z),0)
   else {
    canopy(b,x,z,h,k,surface(x,z),m||near)
    if(m||near)b.plants.push([x,z,h,k])
   }
  }
 }
 teachingGardens(b)
 eastGardens(b)
 // Position taller trees in vegetated verges only, keeping the full
 // walkable strip clear. Add them last to preserve the seeded forest.
 const belts=new Map()
 for(const [x,z,h] of verges){
  const key=Math.floor(x/360)*100+Math.floor(z/360)
  if(!belts.has(key))belts.set(key,[])
  belts.get(key).push([x,z,h])
 }
 for(const [key,rows] of belts){
  b.zone('15 路侧乔木 · '+key)
  for(const [x,z,h]of rows){
   const y=surface(x,z),type=Math.sin(x*13+z*7)>.84?'winter':'leaf'
   canopy(b,x,z,h,type,y,true)
   for(let k=0;k<3;k++){
    const a=2*k+z*.56,dx=Math.cos(a),dz=Math.sin(a)
    b.rod([x,y+h*.319,z],[x+dx*h*.18,y+h*.579,z+dz*h*.18],.071,bark,'wood',.025,5)
    b.card(x+dx*h*.135,y+h*.409,z+dz*h*.135,h*.54,h*.46,a,type,.218)
   }
   b.plants.push([x,z,h,type])
  }
 }
}
// Four open courts behind the eastern teaching wings. The centre line of
// each path comes from the road survey. Keep the entire width and all
// street junctions free of planting. Infill positions are illustrative.
function eastGardens(b){
 b.zone('14 百川｜东侧教学楼庭院与步道')
 const runs=[
  ['B090b',1213,1248,[[1216,151,6],[1224,146,8],[1231,153,7.2],[1242,151,9.4],[1220,168,5],[1239,168,6.5]]],
  ['B091a',1310,1344,[[1313,148,6.8],[1331,145,8.5],[1341,150,6],[1314,166,7.1],[1330,163,5.3]]],
  ['B093b',1214,1251,[[1218,267,5.7],[1227,276,6.2],[1242,277,7.5],[1248,271,6.3]]],
  ['B093b',1309,1345,[[1313,269,7.4],[1321,274,8.3],[1329,266,6.1],[1335,273,9.1],[1343,267,6.4]]]
 ]
 for(const [id,x0,x1,plants] of runs){
  const {p:[a,d],w}=data.lines.find(q=>q.id===id)
  const [u0,v0]=B.local(...a),[u1,v1]=B.local(...d)
  const ang=Math.atan2(v1-v0,u1-u0),zAt=x=>v0+(x-u0)*(v1-v0)/(u1-u0)
  for(const s of sides){
   const z=x=>zAt(x)+s*(w*.5+.103)
   const count=Math.round((x1-x0)/1.23),span=(x1-x0)/count
   for(let i=0;i<count;i++){
    const x=x0+(i+.5)*span,[a,d]=B.p(x,z(x))
    b.frameAt(a,surface(a,d),d,-B.a-ang)
    b.box(0,.009,0,span-.014,.144,.177,i%3?'#c8beae':'#bdb5a9','stone')
    b.plane(0,.086,0,span-.014,.177,snow,'snow')
   }
   // Staggered beds, low enough to retain a view across the courts.
   for(let j=0;j<4;j++){
    const x=x0+(x1-x0)*(.139+.238*j),[a,d]=B.p(x,z(x)+s*1.19)
    b.frameAt(a,surface(a,d),d,-B.a-ang)
    // Leave the existing tree by the north court walk undisturbed.
    if(b.bounds.some(o=>o.kind==='树干'&&Math.abs(o.x-a)<3.26&&Math.abs(o.z-d)<1.4))continue
    const length=5.32+.29*sn(x)
    b.box(0,.069,0,length+.24,.226,1.38,'#a89c89','stone')
    b.plane(0,.188,0,length+.26,1.401,snow,'snow')
    b.box(0,.26,0,length,.28,1.17,'#48613c','wood')
    b.rect(0,0,length+.23,1.38,'东庭花池',.77,-.29)
    for(let i=0;i<18;i++){
     const q=(i%9-4)*length/9,r=i<9?-.288:.288,h=.55+.096*sn(i*1.84+x)
     const type=(i<9)===(s>0)?'leaf':j%2?'blossom':'needles'
     for(let k=0;k<3;k++)b.card(q,.157,r,.99,h,k*pi/3+i*.921,type,.54)
     if(i%2===0)b.ball(q,h+.085,r,.39,.107,.36,'#f1f4f8','snow',5)
    }
   }
  }
  b.frameAt(0,0,0)
  for(const [i,[u,v,h]] of plants.entries()){
   const [x,z]=B.p(u,v)
   tree(b,x,z,h,['blossom','leaf','blossom','winter'][i%4],surface(x,z))
  }
 }
 // A few street trees in the grass strips clear of B063, paths and lamps.
 for(const [u,zz] of [[1273.4,[121,132,155,166,186,232,244,270,287,299]],[1286.35,[127,138,158,188,241,272,296]]]){
  for(const [j,v] of zz.entries()){
   const [x,z]=B.p(u,v)
   if(tileAt(x,z)!==6)continue
   tree(b,x,z,5.71+1.48*cs(j*1.3),j%4===2?'blossom':'leaf',surface(x,z))
  }
 }
}


// The trees already in the survey layer stay in place. Infill, edging and
// low planting are illustrative. Keep the 4.2 m survey walk unobstructed.
function teachingGardens(b){
 for(const [id,trees,beds] of [
  ['B089b',[[1056,151,7.3],[1063,151,6.2],[1079,149,8.7],[1083,155,5.8],[1061,168,5.4],[1078,168,6.2]],
    [[1060,152,13,11],[1078,152,15,11],[1061,168.3,13,4],[1079,168.3,14,4]]],
  ['B092b',[[1052,257,6.9],[1078,256,6],[1085,270,7.9],[1078,275,6.8],[1056,267,6.3]],
    [[1056,256.2,19,5],[1076,256.2,17,5],[1061,271.6,15,12],[1079,271.6,16,12]]]
 ]){
  const {p:[a,d],w}=data.lines.find(r=>r.id===id)
  const ang=Math.atan2(d[1]-a[1],d[0]-a[0]),len=Math.hypot(d[1]-a[1],d[0]-a[0])
  b.zone('14 百川｜'+(id==='B089b'?'弘道楼':'弘语楼')+'内庭绿化（推定）')
  const f=localFrame([a[0],a[1],ang*180/pi])
  for(let s of sides){
   for(let i=0;i<Math.ceil(len);i++){
    const u=len/Math.ceil(len),v=s*(w/2+.098)
    const [x,z]=f.p((i+.5)*u,v)
    b.frameAt(x,surface(x,z),z,-ang)
    b.box(0,.012,0,u-.009,.162,.182,'#cbbca7','stone')
    b.plane(0,.097,0,u-.008,.182,snow,'snow')
   }
  }
  for(const [u,v,W,D] of beds){
   const [x,z]=B.p(u,v)
   b.frameAt(x,surface(x,z),z,-B.a)
   for(const s of sides){
    hedge(b,0,s*D/2,W,.59,.54,0,false)
    hedge(b,s*(W-.59)/2,0,.59,D-.59,.54,0,false)
    // Vary the crown height on each side. A low border of flowering
    // shrubs sits inside the clipped hedge and clear of the grass walk.
    for(let k=0;k<2;k++){
     const length=k?D:W,n=Math.ceil(length/.62)
     for(let i=0;i<n;i++){
      const q=((i+.5)/n-.5)*length,h=.54+.085*sn(i*3.1+s+u)
      const a=k?s*(W-.59)/2:q,d=k?q:s*D/2
      b.card(a,.32,d,.99,h*.92,i*2.39,'leaf',.85)
      b.card(a,.28,d,.98,h*.97,i*2.39+1.7,'leaf',-.76)
     }
    }
    for(let j=0;j<24;j++){
     const r=Math.sqrt((j+.4)/24)
     const x=s*(W*.28+1.61*r*cs(2.4*j)),z=.22*D*s+.84*r*sn(2.4*j)
     const h=.85+.27*cs(j*1.13)
     for(let k=0;k<3;k++)b.card(x,-.035,z,1.13,h,k*pi/3+j*2.31,j%4===0?'blossom':'leaf',.38)
     if(j%5===1)b.ball(x,h*.74,z,.33,.142,.39,snow,'snow',5)
    }
   }
  }
  b.frameAt(0,0,0)
  for(const [i,[u,v,h]] of trees.entries()){
   const [x,z]=B.p(u,v)
   tree(b,x,z,h,i%3===2?'leaf':'blossom',surface(x,z))
  }
 }
}

// The common court is visible looking in both directions. One central
// platform, two rows of palm trees and the low path lights line the walk.
function palm(b,x,z,height,n){
 const y=surface(x,z),h=height
 b.frameAt(x,y,z,n*.9369)
 const sand='#aaa18f'
 b.box(0,.158,0,2.71,.415,2.71,'#b3aca1','stone')
 b.plane(0,.374,0,2.348,2.348,'#624d3f','wood')
 b.rect(0,0,2.71,2.71,'棕榈树池',.392,-.614)
 b.pole(0,.5*h,0,.194,h,'#665041','cedar',.128,8)
 for(let j=0;j<8;j++)b.pole(0,h-.55+j*.123,0,.17+j*.026,.142,'#74604c','wood',.19+j*.026,8)
 b.rect(0,0,.436,.421,'棕榈树',h+.81,.11)
 // Curved fronds, arranged in a spiral, split into paired leaflets.
 for(let i=0;i<15;i++){
  const theta=i*2.39996,p=(i+.37)/15,len=(2.63-p*.67)*(1+.055*sn(n+i*5.234)),rise=.921+p*1.845
  const dir=cs(theta),dz=sn(theta),base=h+p*.538-.31
  const at=(q,k=0,dy=0)=>[dir*q*len-dz*k,base+rise*q-(2.62-p*.72)*q*q+dy,dz*q*len+dir*k]
  const col=i%3?'#46643a':'#607840'
  for(let j=0;j<4;j++)b.bar(at(j*.25),at(j*.25+.25),.034,'#858248','wood')
  for(let j=1;j<12;j++){
   let q=j/12,r=.356*sn(pi*q)**.54
   for(let s of sides){
    const a=at(q-.045),d=at(q+.058),c=at(q+.207,s*r,-r*.961),l=at(q+.137,s*r,-r*.918)
    b.quad(a,d,c,l,col,'plain',null,true,[0,1,0])
    if(i%4===1&&j%3)b.quad(at(q-.045,0,.032),at(q+.058,0,.023),at(q+.184,s*r*.71,-r*.52),at(q+.117,s*r*.709,-r*.52),snow,'snow',null,true,[0,1,0])
   }
  }
 }
 b.frameAt(0,0,0)
}
function plaza(b){
 b.zone('14 百川｜群学讲堂与崇实楼之间的广场')
 for(let s of sides){
  for(let i=0;i<7;i++){
   const v=182.36+i*14.994
   if(i===4)continue
   const [x,z]=B.p(847.72+16.05*s,v)
   palm(b,x,z,5.74+.71*cs(i*4.167+s),s*i)
   const [X,Z]=B.p(847.72+11.4*s,v+4.18),y=ground(X,Z)
   b.frameAt(X,y,Z,-B.a)
   b.pole(0,2.17,0,.062,4.386,'#707778','metal',.04,7)
   b.pole(0,.183,0,.091,.453,'#42494e','metal')
   b.pole(0,4.44,0,.193,.343,'#ffecb9','light',.287,8)
   b.pole(0,4.654,0,.339,.197,'#51565b','metal',.102,8)
   b.rect(0,0,.183,.181,'庭灯',4.785)
   b.worldLamp(0,4.32,0,.611,'post')
   b.frameAt(0,0,0)
  }
  for(let k=0;k<3;k++){
   let [x,z]=B.p(848.25+s*(13.87+k*4.29),181.118)
   b.frameAt(x,surface(x,z),z,-B.a)
   b.box(0,1.695,0,4.27,1.814,.224,'#77716c','metal')
   b.front(0,1.688,.117,4.193,1.663,'#e0e9e4','stucco')
   b.front(0,2.213,.124,4.154,.533,k%2?'#618491':'#456979')
   for(let i=0;i<4;i++)b.front((i-1.5)*.985,1.452,.131,.86,.798,i===1?'#b6c2c4':'#e2dccf','tilewall')
   b.box(0,2.706,0,4.634,.186,.913,'#67655d','metal')
   b.box(0,2.812,0,4.66,.055,.926,snow,'snow')
   for(let a of sides)b.box(2.1*a,1.29,.01,.124,2.627,.149,'#52595e','metal')
   b.rect(0,0,4.31,.291,'宣传栏',2.86)
  }
  b.frameAt(0,0,0)
  for(let t of [199,213.7,258.2,274])bench(b,...B.p(847.6+s*19.21,t),-B.a-s*pi/2)
 }
 const [x,z]=B.p(847.86,225.22)
 b.frameAt(x,ground(x,z),z,-B.a)
 b.box(0,.307,0,7.002,.719,6.333,'#c3b8aa','stone')
 b.box(0,.723,0,7.259,.113,6.514,'#d5cabf','stone')
 b.box(0,.821,0,7.273,.083,6.544,snow,'snow')
 for(let s of sides){
  for(let k=1;k<=4;k++){
   b.box(0,.094*k,s*(5.015-k*.407),3.615,.187*k,.433,'#c3afa0','stone')
   b.plane(0,.187*k+.008,s*(5.015-k*.407),3.625,.421,snow,'snow')
  }
  for(let k=-2;k<=2;k++){
   const u=s*3.41,v=k*1.466
   b.box(u,1.254,v,.248,1.073,.245,'#d8d1ca','stone')
   b.ball(u,1.84,v,.172,.155,.169,'#ebe9e2','stone',7)
  }
  b.box(s*3.403,1.612,0,.158,.147,6.031,'#e3e2da','stone')
  b.box(s*3.403,.969,0,.182,.236,6.031,'#cfcac7','stone')
  for(let t of sides)b.box(s*2.62,1.211,t*2.937,1.621,.771,.226,'#d6d5ce','stone')
 }
 b.rect(0,0,7.286,6.595,'广场旗台',1.925)
 b.rect(0,0,3.658,9.711,'旗台侧阶',.763)
 b.pole(0,9.779,0,.107,18.01,'#b4bcc1','metal',.059,10)
 b.rect(0,0,.221,.221,'广场旗杆',18.873)
 b.ball(0,18.869,0,.15,.16,.151,'#c7b886','metal')
 const p=(u,v)=>[.369*u,18.683-.102*u+.124*sn(1.2*u)-v,.059-.384*u+.17*sn(3.15*u)]
 for(let k=0;k<12;k++)b.quad(p(k*.435,1.884),p((k+1)*.435,1.884),p((k+1)*.435,0),p(k*.435,0),'#d7222e','plain',null,true)
 for(let [u,v,t] of [[1.624,.632,.341],[2.29,.25,.125],[2.637,.478,.11],[2.653,.855,.1],[2.378,1.077,.102]]){
  for(let n=0;n<10;n++){
   const a=i=>p(u+1.53*t*(i%2?.386:1)*sn(pi*.2*i),v-t*(i%2?.386:1)*cs(pi*.2*i)).map((f,j)=>j===0?f+.036:f)
   b.quad(a(n),a(n+1),p(u,v),p(u,v),'#ffdc50','plain',null,true)
  }
 }
 b.frameAt(0,0,0)
}
