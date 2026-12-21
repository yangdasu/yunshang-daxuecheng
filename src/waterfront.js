import {shoreDecks} from './survey.js'

// Baichuan, south bank. The two old winter views show a gabled shelter,
// planters, rectangular light columns and dark steps at the water's edge.
// The members, bay spacing and underwater supports are reconstructed.
const snow='#ffffff',iron='#445260',timber='#824536',dark='#62392d'
const sides=[-1,1]
function boards(b,w,from,to,h,depth=.193){
 const n=Math.ceil((to-from)/depth),pitch=(to-from)/n
 b.box(0,h-.127,(from+to)/2,w,.148,to-from,'#593a30','wood')
 for(let j=0;j<n;j++){
  const z=from+(j+.5)*pitch
  const color=['#ae7b58','#aa7753','#ad805e','#b1815d','#a77656'][j%5]
  b.box(0,h-.026,z,w,.052,pitch-.006,color,'wood')
 }
}
function balustrade(b,x,z,u,v,h){
 const length=Math.hypot(x-u,z-v),n=Math.ceil(length/1.83)
 const at=(t,y)=>[x+(u-x)*t,h+y,z+(v-z)*t]
 b.rect((x+u)/2,(z+v)/2,Math.abs(u-x)+.11,Math.abs(v-z)+.11,'临水栏杆',h+1.1,-.6)
 for(let j=0;j<=n;j++){
  const [a,_,c]=at(j/n,0)
  b.box(a,h+.51,c,.11,1.125,.11,dark,'wood')
  if(j<n)for(let i=1;i<8;i++)b.bar(at((j+i/8)/n,.2),at((j+i/8)/n,.91),.035,timber,'wood')
 }
 for(const [y,w] of [[.18,.08],[.93,.068],[1.077,.108],[1.15,.046]])
  b.bar(at(0,y),at(1,y),w,y>1.1?snow:timber,y>1.1?'snow':'wood')
}
function lamp(b,x,z,h){
 b.box(x,h+1.137,z,.166,2.274,.172,iron,'metal')
 b.box(x,h+.125,z,.244,.25,.252,iron,'metal')
 b.box(x,h+2.82,z,.148,1.092,.152,'#fff0bf','light')
 for(let d of sides)for(let e of sides)b.box(x+d*.076,h+2.82,z+e*.075,.018,1.11,.018,iron,'metal')
 b.box(x,h+3.43,z,.184,.13,.184,iron,'metal')
 b.box(x,h+3.515,z,.186,.047,.186,snow,'snow')
 b.rect(x,z,.246,.254,'湖畔方灯',h+3.5)
 b.worldLamp(x,h+2.82,z,.83,'post')
}
function planter(b,x,z,h,flowers){
 const w=2.24,d=.98
 b.box(x,h+.204,z,w,.41,d,'#c9bbaa','stone')
 b.box(x,h+.056,z,w+.04,.105,d+.04,'#887d71','stone')
 b.box(x,h+.423,z,w+.08,.079,d+.08,'#ae6944','wood')
 b.box(x,h+.467,z,w-.2,.028,d-.2,'#56483b','concrete')
 b.box(x,h+.49,z,w+.1,.058,d+.1,snow,'snow')
 b.rect(x,z,w+.12,d+.12,'临水树池',h+.56)
 b.ao(x,h+.013,z,3.3,1.68,.82)
 const top=h+2.8
 b.rod([x,h+.39,z],[x+.07,top,z],.072,'#594332','wood',.027)
 for(let j=0;j<7;j++){
  const a=j*2.4,u=x+.7*Math.cos(a),v=z+.7*Math.sin(a),y=top+j*.15
  b.rod([x+.035,h+1.48+j*.126,z],[u,y,v],.036,'#5d4434','wood',.01,6)
  for(let k=0;k<2;k++)b.card(u,y-.5,v,1.63,1.49,a+k*1.46,flowers?'blossom':'leaf',.12)
 }
 for(let j=0;j<8;j++)b.card(x+(j-3.5)*.22,h+.4,z+.16*Math.sin(j*2),.62,.53,j*1.75,'leaf',.18)
}
function corridor(b,d){
 b.zone('05 近悦湖｜近悦廊')
 d.frame.apply(b)
 const h=d.height
 b.box(0,h-.15,0,d.half*2,.25,2*d.back,'#988977','stone')
 for(let i=-5;i<=5;i++)for(let j=-2;j<=2;j++)
  b.box(i*1.246,h-.025,j*1.182,1.238,.05,1.174,(i+j)%2?'#d1c5b3':'#d8cdbd','stone')
 for(let i=-2;i<=2;i++){
  const x=3.05*i
  for(const s of sides){
   const z=2.23*s
   b.box(x,-.58,z,.47,1.11,.47,'#948c7d','concrete')
   b.box(x,h+.144,z,.491,.288,.491,'#968775','stone')
   b.box(x,1.66,z,.246,2.69,.246,timber,'wood')
   b.box(x,2.88,z,.33,.18,.33,dark,'wood')
   b.rect(x,z,.493,.493,'近悦廊柱',3.21,-.36)
   for(const k of sides){
    if(Math.abs(i+k)>2)continue
    b.bar([x,2.51,z],[x+k*.701,3.021,z],.109,timber,'wood')
   }
   if(s===1)b.bar([x,3.175,0],[x,3.92,0],.15,timber,'wood')
   b.bar([x,3.128,s*2.64],[x,4.064,0],.16,dark,'wood')
  }
  b.box(x,3.05,0,.19,.182,5.32,timber,'wood')
 }
 for(let s of sides){
  const slope=.34,angle=Math.atan(slope),mid=1.617
  b.box(0,2.994,s*2.23,13.11,.212,.209,dark,'wood')
  b.box(0,4.228-mid*slope,s*mid,14.52,.142,mid*2/Math.cos(angle),'#71737b','roof',0,s*angle)
  b.box(0,4.323-mid*slope,s*mid,14.55,.054,mid*2/Math.cos(angle),snow,'snow',0,s*angle)
  for(let j=-21;j<=21;j++)b.bar([j*.336,3.002,s*3.21],[j*.336,4.09,0],.089,'#924f38','wood')
  b.box(0,3.023,s*3.207,14.58,.178,.127,'#864432','wood')
  for(let k of sides)b.bar([7.22*k,3.06,s*3.26],[7.22*k,4.215,0],.16,timber,'wood')
 }
 b.box(0,4.274,0,14.74,.169,.214,dark,'wood')
 b.box(0,4.389,0,14.76,.069,.234,snow,'snow')
 b.rect(0,0,14.55,6.48,'近悦廊顶',4.44,2.95)
 for(let k=-2;k<2;k++){
  const x=3.05*(k+.5)
  for(let s of sides)b.box(x+s*.249,3.53,0,.029,.79,.031,iron,'metal')
  b.box(x,3.097,0,.68,.089,.24,'#ffeeca','light')
  b.worldLamp(x,3.01,0,.61,'post')
  if(k>0)continue
  for(let z of [-2.21,-2.065,-1.92])b.box(x,h+.454,z,2.8,.068,.134,'#a96742','wood')
  for(let t of sides)b.box(x+t*1.071,h+.214,-2.07,.146,.449,.424,dark,'wood')
  b.rect(x,-2.066,2.807,.469,'廊下坐凳',h+.491)
 }
 balustrade(b,-6.702,-2.79,.44,-2.79,h)
 balustrade(b,-6.702,-2.79,-6.702,1.94,h)
}
function dock(b,d){
 b.zone('05 近悦湖｜木平台和栈道')
 d.frame.apply(b)
 const h=d.height
 boards(b,2*d.half,-d.back,d.front,h)
 for(let i=-1;i<=1;i++){
  b.box(2.85*i,-.221,0,.164,.16,13.62,dark,'wood')
  for(let j=0;j<3;j++)b.box(2.85*i,-.772,-6.58+j*2.98,.248,1.12,.248,'#827d77','concrete')
 }
 for(const s of sides){
  b.box(s*3.226,h-.052,0,.052,.103,13.8,dark,'wood')
  balustrade(b,s*3.06,-6.75,s*3.06,-1.22,h)
  lamp(b,s*2.85,5.57,h)
 }
 balustrade(b,-3.06,-6.75,3.06,-6.75,h)
 planter(b,1.845,2.06,h,false)
}
function tiers(b,d){
 b.zone('05 近悦湖｜临水台阶和树池')
 d.frame.apply(b)
 const {half,back,top,front,height:h,count,rise}=d,w=half*2,pitch=(front-top)/count
 boards(b,w,-back,top,h)
 for(let j=1;j<=count;j++){
  const z=top+(j-1)*pitch,y=h-j*rise
  boards(b,w,z,z+pitch,y,.23)
  b.box(0,y-.055,z+pitch+.006,w,.094,.013,'#70442f','wood')
 }
 for(const x of [-6.34,-3.22,0,3.22,6.34]){
  b.box(x,-.584,-1.34,.19,.864,.201,'#83796a','concrete')
  b.bar([x,-.142,top],[x,-.862,front],.182,dark,'wood')
 }
 for(let s of sides){
  lamp(b,7.4*s,-.17,h)
  planter(b,3.576*s,-1.875,h,s===1)
 }
 balustrade(b,7.66,-2.34,7.66,.04,h)
 balustrade(b,.39,-2.36,7.66,-2.36,h)
 // Cap the sides down to the lake. The open flight has no railing in the photograph.
 for(const s of sides){
  for(let j=1;j<=count;j++){
   const y=h-j*rise,z=top+(j-.5)*pitch
   b.box(s*(half-.061),(y-.88)*.5,z,.125,.88+y,pitch,'#74513c','wood')
  }
 }
}
export function waterfront(b){
 corridor(b,shoreDecks[0])
 dock(b,shoreDecks[1])
 tiers(b,shoreDecks[2])
 b.frameAt(0,0,0)
}
