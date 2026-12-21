// Baichuan approach from Dongqing South Road. The white marker and hip-roofed
// booth follow the historical street view. Inscription and rail spacing are
// interpretations. The eastern pair is reconstructed from its footprint.
import {dossier,localFrame,surface} from './survey.js'
import {pi} from './geometry.js'
const white='#ffffff',porcelain='#f2efe8',granite='#b6b4b2',ash='#e6e5dd',iron='#484c4f',glass='#8caebf',jet='#303031',black='#2a2f35',metal='#b2bec0',red='#af3929'
const sides=[-1,1]
function at(b,f,u,v,yaw=0){
 const p=f.p(u,v)
 const h=surface(...p)
 b.frameAt(p[0],h,p[1],-f.a+yaw)
 return h
}
function booth(b,f,x,z,w,d,redStone=false){
 at(b,f,x,z)
 const h=redStone?3.78:3.12
 const tone=redStone?'#b86349':porcelain
 b.box(0,h/2-.35,0,w,h+.7,d,tone,redStone?'bricks':'limestone')
 b.box(0,-.165,0,w+.32,.76,d+.32,granite,'stone')
 b.box(0,h-.09,0,w+.43,.25,d+.43,ash,'limestone')
 b.rect(0,0,w+.329,d+.329,redStone?'东门门房':'北门岗亭',h+.5,-1.6)
 for(let k=0;k<4;k++){
  let span=k%2?d:w,face=k%2?w:d
  at(b,f,x,z,k*pi/2)
  let u=k===1||k===2
  const width=span-(redStone?1.25:.92)
  b.front(0,h*.536,face/2+.035,width+.145,h*.45+.12,iron)
  b.front(0,h*.536,face/2+.049,width,h*.45,glass,'atriumglass',0,[0,0,1,0,1,.47,0,.47])
  for(let j=0,n=Math.round(width/1.13);j<n;j++)b.box((j/n-.5)*width,h*.536,face/2+.06,.064,h*.446,.064,'#36404a','metal')
  b.box(0,h*.672,face/2+.069,width,.057,.073,iron,'metal')
  b.box(0,h*.293,face/2+.079,width+.22,.146,.232,granite,'stone')
  b.box(0,h*.772,face/2+.158,width+.205,.096,.32,'#627172','metal')
  for(const side of sides)b.box(side*width*.498,h*.536,face/2+.104,.086,h*.455,.144,iron,'metal')
  if(u){
   const sign=k===2?1:-1
   b.box(sign*width*.24,1.285,face/2+.144,1.23,2.29,.092,iron,'metal')
   b.front(sign*width*.24,1.31,face/2+.199,1.08,2.105,glass,'skyglass')
   b.box(sign*width*.24,.282,face/2+.212,1.053,.218,.047,metal,'metal')
   b.box(sign*width*.24,2.239,face/2+.211,.393,.077,.063,iron,'metal')
   b.box(sign*(width*.24-.4),1.23,face/2+.248,.059,.551,.073,metal,'metal')
  }
  b.box(0,h-.04,face/2+.26,span+.69,.168,.317,white,'stone')
  if(redStone)for(let s of sides)b.box(s*(span-.33)*.5,h*.45,face/2+.047,.346,h*.99,.145,'#c78c6b','bricks')
 }
 at(b,f,x,z)
 if(redStone){
  b.box(0,h+.245,0,w+.31,.399,d+.32,'#824632','bricks')
  b.box(0,h+.526,0,w+.57,.221,d+.57,'#dbcab9','stone')
  b.box(0,h+.662,0,w+.601,.092,d+.601,white,'snow')
  for(let k of sides){
   b.box(k*(w-.842)*.5,h*.592,0,.484,h*1.3,d+.602,'#b7674c','bricks')
   b.box(k*(w-.842)*.5,h*1.242,0,.587,.136,d+.68,'#d8c7b1','stone')
  }
 }else{
  // Shallow four-sided clay-tile roof, with continuous white capping.
  let X=w/2+.498,Y=d/2+.498,Z=(d-w)*.5+.097
  if(Z<0)Z=.049
  const rim=[[-X,h+.054,Y],[X,h+.054,Y],[X,h+.054,-Y],[-X,h+.054,-Y]]
  const crown=rim.map(p=>[Math.sign(p[0])*.087,h+1.53,Math.sign(p[2])*Z])
  for(let j=0;j<4;j++){
   const a=rim[j],c=rim[(j+1)%4],e=crown[(j+1)%4],g=crown[j]
   b.quad(a,c,e,g,'#fff2e4','terra',[0,0,1,0,.536,1,.464,1],true)
   b.bar(a,c,.147,white,'limestone')
   b.bar(a,g,.139,white,'limestone')
   b.bar(g,e,.164,white,'limestone')
  }
 }
 // The stone cornice carries a sheltered sign and lighting.
 b.box(0,h-.49,d/2+.113,w-.99,.642,.183,redStone?'#673a2c':'#353e40','stone')
 b.front(0,h-.495,d/2+.217,redStone?5.27:2.44,redStone?.536:.49,'#ffe2a7',redStone?'gateNameType':'northType')
 b.box(0,h-.164,d/2+.27,w-.71,.037,.217,'#ffebc6','light')
 b.worldLamp(0,h-.423,d*.5+.385,.756,'post')
}
function barrier(b,f,start,z,count,step){
 // Folded, leaving an open lane on both sides of the guardhouse.
 const y=at(b,f,start,z),d=count*step
 b.rect(d*.5,0,Math.abs(d)+.25,.58,'折叠门',1.54,-.81)
 let prev
 for(let i=0;i<=count;i++){
  const x=i*step,h=surface(...f.p(x+start,z))-y
  for(let s of sides){
   const t=s*.214
   b.box(x,h+.774,t,.053,1.175,.06,metal,'metal')
   if(i>0)for(let k of [0,1]){
    b.bar([x-step,prev+.3+k*.88,t],[x,h+1.18-k*.88,t],.046,k?ash:iron,'metal')
   }
  }
  b.box(x,h+1.344,0,.058,.071,.53,iron,'metal')
  if(i%2===0)b.box(x,h+.126,0,.139,.249,.442,jet,'metal')
  prev=h
 }
 at(b,f,start+d,z)
 b.box(0,.781,0,.364,1.448,.665,iron,'metal')
 b.box(0,.861,.341,.284,.618,.046,'#522b24','metal')
 b.box(0,1.51,0,.386,.074,.701,'#e17750','light')
}
function fence(b,f,u,z,a,d,count,stone=false){
 for(let j=0;j<=count;j++){
  const x=u+j*a,v=z+j*d,y=at(b,f,x,v)
  let h=stone?1.059:1.45
  b.box(0,h*.5-.147,0,.171,h+.31,.171,iron,'metal')
  b.box(0,h,0,.213,.11,.218,ash,'metal')
  if(j===count)break
  const dh=surface(...f.p(x+a,v+d))-y
  b.rect(a/2,d/2,Math.abs(a)+.143,Math.abs(d)+.143,'校门护栏',h+.14+Math.max(0,dh),-1.2)
  for(let t of [.284,h-.135])b.bar([0,t,0],[a,t+dh,d],.081,metal,'metal')
  for(let i=1;i<=7;i++){
   const k=i/8
   b.box(a*k,h*.5+.071+dh*k,d*k,.04,h-.405,.04,iron,'metal')
  }
 }
}
function sign(b,f){
 at(b,f,-12.8,15.9)
 b.box(0,5.594,0,2.94,11.696,.982,'#403631','stone')
 b.rect(0,0,3.201,1.381,'北门校名碑',11.69,-1.01)
 b.box(0,-.29,0,3.219,1.018,1.404,granite,'stone')
 b.box(0,11.476,0,3.002,.094,1.044,'#55504c','limestone')
 b.box(0,11.556,0,3.017,.08,1.049,white,'snow')
 for(let i of sides){
  at(b,f,-12.8,15.9,i<0?pi:0)
  b.quad([-.576,.196,.497],[1.459,.196,.497],[1.459,9.37,.497],[-.576,8.694,.497],porcelain,'limestone')
  b.front(.441,4.96,.518,1.691,7.726,'#49322f','schoolType')
  b.front(-1.03,4.86,.518,.404,7.633,white,'englishType')
  b.front(0,10.23,.514,1.424,1.424,white,'medallionType')
 }
 at(b,f,13.39,14.76)
 b.box(0,.479,0,4.41,1.856,1.472,'#762f25','stone')
 b.box(0,1.404,0,4.55,.119,1.524,'#6b2f26','stone')
 b.front(0,.754,.764,2.32,.92,'#e9bd75','northType')
 b.box(0,.111,0,4.49,.209,1.51,granite,'stone')
 b.box(0,1.288,.733,4.29,.031,.05,'#c29465','metal')
 b.rect(0,0,4.501,1.52,'北门石牌',1.484,-.92)
}
function lane(b,f,u,v){
 at(b,f,u,v)
 b.box(0,.069,0,.619,.341,1.693,granite,'stone')
 b.box(0,.725,0,.476,.991,.57,red,'metal')
 b.box(0,1.198,0,.483,.135,.583,jet,'metal')
 b.box(0,1.222,.3,.243,.064,.026,'#84efd4','light')
 b.rect(0,0,.638,1.758,'入口道闸',1.299,-.67)
}
function hump(b,f,span,v){
 for(let j=-span;j<=span;j++){
  const u=j*.356;at(b,f,u,v)
  b.box(0,.018,0,.351,.087,.361,j%2?black:'#e3b440','plain')
 }
}
export function eastGates(b){
 const n=localFrame(dossier.northGate),e=localFrame(dossier.eastGate)
 b.zone('07 百川北门｜岗亭与校名碑')
 sign(b,n)
 booth(b,n,0,0,4.21,4.96)
 for(let i of sides){
  barrier(b,n,i*9.5,1.16,10,-i*.233)
  fence(b,n,i*10.317,-9.6,0,2.182,10)
  fence(b,n,i*11.192,12.78,i*2.09,0,10,true)
  lane(b,n,2.68*i,2.73)
 }
 hump(b,n,24,8.73)
 b.frameAt(0,0,0)
 b.zone('07 百川东门｜门房与通道')
 for(let i of sides){
  booth(b,e,i*12.42,0,8.187,7.31,true)
  fence(b,e,i*16.68,0,i*2.23,0,9)
  barrier(b,e,i*8.19,.2,8,-i*.252)
  lane(b,e,4.963*i,.25)
  at(b,e,i*12.42,0)
  b.box(0,4.151,3.899,5.96,.039,.078,'#dcb884','metal')
  for(let k of sides){
   b.box(3.5*k,3.274,3.938,.172,.637,.146,iron,'metal')
   b.box(3.5*k,3.284,4.016,.125,.49,.093,'#ffe6b7','light')
  }
  b.box(i*3.732,1.454,3.832,.64,3.519,.438,'#914833','bricks')
 }
 at(b,e,-8.981,4.325)
 b.box(0,.63,0,3.164,2.153,1.161,'#733b31','stone')
 b.box(0,1.752,0,3.184,.098,1.185,granite,'stone')
 b.box(0,.319,0,3.18,.362,1.177,granite,'stone')
 b.box(0,1.596,.584,3.03,.031,.02,'#c29465','metal')
 b.front(0,1.038,.61,2.08,.831,'#eac991','eastType')
 b.rect(0,0,3.183,1.188,'东门石牌',1.74,-.86)
 hump(b,e,18,8.44)
 b.frameAt(0,0,0)
}
