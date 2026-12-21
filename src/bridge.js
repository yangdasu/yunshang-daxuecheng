import {bridgeSite} from './survey.js'
import {TAU,pi,sn,cs,rnd} from './geometry.js'
const red='#a34b3e',red2='#863c34',red3='#65302c',oxide='#7d302b',carmine='#c4513d',gold='#d79951',dark='#424349',white='#fff',sp='#e2ded4', grey='#b5b3ad';
const sides=[-1,1]
export function roof(b,x,y,z,width,depth,rise,up=.58,segments=26,detail=1,tint='#fcffff',cover='roof'){
 // Four curved roof planes. Each ridge uses its own rows of upturned battens.
 const wide=width>=depth,halfW=width/2,halfD=depth/2,ax=wide?Math.max(0,(width-depth*.73)*.5):0,az=wide?0:Math.max(0,(depth-width*.73)*.5)
 const corner=[[-1,1],[1,1],[1,-1],[-1,-1]]
 for(let side=0;side<4;side++){
  const c=corner[side],d=corner[(side+1)%4]
  let len=side%2?depth:width, div=Math.max(5,Math.min(120,Math.round(segments*(len/Math.max(width,depth))))),rows=detail?5:2
  function pt(t,v){
   const a=c[0]*(1-t)+d[0]*t,k=c[1]*(1-t)+d[1]*t
   let dh=up*Math.pow(Math.abs(2*t-1),4.4)*Math.pow(1-v,2.5)
   return [x+a*(halfW*(1-v)+ax*v),y+rise*(.49*v+.51*v*v)+dh,z+k*(halfD*(1-v)+az*v)]
  }
  const down=(v,k)=>[v[0],v[1]-k,v[2]]
  for(let i=0;i<div;i++){
   let t=i/div,u=(i+1)/div,aa=pt(t,0),bb=pt(u,0),a=aa,e=bb;
   for(let j=1;j<=rows;j++){
    let c1=pt(u,j/rows),d1=pt(t,j/rows),v0=(j-1)/rows,v1=j/rows,L=len/(detail?5:9)
    b.quad(a,e,c1,d1,tint,cover,[t*L,0+v0,u*L,v0,u*L,v1,t*L,v1])
    b.quad(down(a,.20),down(d1,.20),down(c1,.20),down(e,.20),'#8c5040','wood')
    a=d1;e=c1
   }
   b.quad(down(aa,.24),down(bb,.24),bb,aa,dark,'plain')
   const lip=p=>[p[0]+.004*(p[0]-x)/halfW,p[1],p[2]+.004*(p[2]-z)/halfD]
   b.quad(lip(down(aa,.065)),lip(down(bb,.065)),lip(bb),lip(aa),white,'snow')
   if(detail){
    const lipLight=(p,dy,k)=>[p[0]+.026*(p[0]-x)/halfW,p[1]+dy,p[2]+.026*(p[2]-z)/halfD]
    b.quad(lipLight(aa,-.205),lipLight(bb,-.205),lipLight(bb,-.145),lipLight(aa,-.145),'#ba8860','eave',null,true)
   }
   if(detail)b.quad(down(aa,.29),down(bb,.29),down(bb,.24),down(aa,.24),red3,'plain')
  }
  if(detail){
   const n=Math.floor(len/.245)
   for(let i=0;i<n;i++){
    const t=(i+.5)/n,A=pt(t,0),B=pt(t,.10)
    if(detail>=2){
     b.rod(down(A,.103),down(B,.11),.092,'#545557','tilesEdge',.086,6)
     b.rod(down(A,.021),down(B,.022),.063,'#e6edf0','tilesSnow',.06,5)
    }
    let K=pt(t,.28)
    if(i%2===0)b.bar(down(pt(t,.015),.334),down(K,.34),.118,'#8f4830','wood')
   }
   let start=pt(0,0)
   for(let j=1;j<=6;j++){
    let end=pt(0,j/6)
    b.rod(start,end,.102,'#e2e5e9','snow',.095,7);start=end
   }
   let A=pt(0,.038),B=pt(0,0),C=[B[0]+c[0]*.132,B[1]+.24,B[2]+c[1]*.132],E=[B[0]+c[0]*.22,B[1]+.53,B[2]+c[1]*.22]
   b.rod(down(A,.08),C,.15,'#444752','plain',.105)
   b.rod(C,E,.102,'#515159','plain',.018)
  }
 }
 const U=[x-ax,y+rise,z-az],V=[x+ax,y+rise,z+az]
 b.rod(U,V,.14,'#5a5655','plain',.14,7)
 b.rod([U[0],U[1]+.1,U[2]],[V[0],V[1]+.1,V[2]],.104,white,'snow',.104,6)
 if(detail)for(let s of sides){
  let xx=x+ax*s,zz=z+az*s
  b.rod([xx,y+rise,zz],[xx+(wide?.16*s:0),y+rise+.37,zz+(wide?0:.16*s)],.13,'#666568','plain',.026,8)
 }
}
function engraved(b,x,h,z,len,n=6){
 for(let s of sides){
   b.box(x,h+s*.182,z,len,.063,.075,red2,'wood')
 }
 for(let i=0;i<=n;i++)b.box(x-len/2+len*i/n,h,z,.055,.32,.07,'#933c2e','wood')
}
function lantern(b,x,y,z,scale=1){
 b.pole(x,y-.27*scale,z,.019*scale,.56*scale,'#564033')
 y-=.54*scale
 b.ball(x,y-.26*scale,z,.295*scale,.36*scale,.295*scale,'#d94526','light',13)
 for(let k of [-.575,.05])b.pole(x,y+k*scale,z,.185*scale,.078*scale,gold,'metal')
 b.pole(x,y-.77*scale,z,.038*scale,.34*scale,'#bd2722','plain',.064*scale,8)
 b.pole(x,y-.664*scale,z,.049*scale,.06*scale,'#ffd481','light')
 b.worldLamp(x,y-.23*scale,z,.76*scale,'lantern')
}
function railing(b,x,z0,z1){
 let L=z1-z0,k=Math.round(L/1.92),st=L/k
 b.box(x,.15,(z0+z1)/2,.46,.33,L,grey,'stone')
 for(let i=0;i<=k;i++){
  let z=z0+i*st
  b.box(x,.882,z,.235,1.25,.235,red,'wood')
  b.box(x,1.515,z,.303,.116,.303,red2,'wood');b.box(x,1.60,z,.302,.062,.302,white,'snow')
  b.box(x,.411,z,.31,.23,.31,'#b5aba1','concrete')
  if(i===k)continue
  let zz=z+st*.5
  for(let [h,th] of [[1.325,.138],[1.14,.07],[.482,.10]]){
   b.box(x,h,zz,.16,th,st,red,'wood')
  }
  b.box(x,1.418,zz,.169,.048,st,white,'snow')
  for(let s of sides){
   let v=zz+s*(st-.21)*.365
   b.box(x,.806,v,.11,.67,.087,red2)
   b.box(x,.79,zz+s*.158,.123,.45,.088,red)
   b.box(x,.795,zz+s*.5,.10,.076,.23,red)
   b.box(x,.79,zz+s*.402,.11,.285,.066,red)
   b.box(x,.8+s*.183,zz+s*.27,.108,.075,.22,red)
  }
  b.box(x,.802,zz,.113,.084,.31,red)
 }
}
function gateway(b,z){
 b.box(0,5.87,z,15.92,.65,4.86,red2,'wood')
 b.box(0,6.17,z,16.28,.2,5.16,'#653529','wood')
 b.box(0,6.34,z,16,.27,5.05,red,'wood')
 for(let s of sides){
  let oz=z+s*2.41
  b.box(0,6.02,oz,15,.37,.22,'#9d382c','wood')
  b.box(0,5.64,oz,15.3,.129,.255,'#cc6442','wood')
  b.box(0,5.613,oz+s*.15,15.15,.068,.078,'#eeaf6b','eave')
  for(let j of sides)b.box(j*5.432,2.871,oz,.068,3.927,.072,'#c37949','eave')
  for(let x=-7.2;x<7.25;x+=.62)b.box(x,6.29,oz,.091,.59,.27,red2,'wood')
  for(let x of sides){
   const X=x*5.78
   b.pole(X,2.98,oz,.337,5.98,red,'wood',.318,16)
   b.pole(X,.385,oz,.447,.71,'#9f9a94','stone',.418,12)
   b.pole(X,.765,oz,.458,.13,sp,'concrete')
   b.rect(X,oz,.84,.84,'廊柱',6.2)
   for(let h=0;h<3;h++){
    b.box(X,4.76+h*.293,oz,1.14+h*.87,.255,.52,red3,'wood')
    b.box(X,4.92+h*.293,oz,.52,.186,1.19+h*.64,red,'wood')
   }
   b.bar([X,4.18,oz],[X-1.55*x,5.63,oz],.231,red2,'wood')
   b.box(X,4.04,oz,.79,.104,.75,'#b66747')
   lantern(b,x*4.21,5.44,oz+s*.2,1.05)
  }
  for(let i=-6;i<=6;i++)b.box(i*1.04,5.47,z,.13,.25,5.71,red3,'wood')
  for(let x of [-3.94,-2.56,-1.28,0,1.28,2.56,3.94]){
   engraved(b,x,6.07,oz+s*.165,1.31,8)
   b.box(x+.61,5.84,oz+s*.152,.126,.69,.191,red2,'wood')
  }
 }
 roof(b,0,6.76,z,15.26,7.23,1.30,.77,35,2)
 b.box(0,7.79,z,11.59,.866,4.54,red2,'wood')
 roof(b,0,7.96,z,13.96,6.85,1.38,.79,34,2)
 b.box(0,8.954,z,10.69,.714,4.1,oxide,'wood')
 roof(b,0,9.03,z,12.92,6.67,1.43,.84,29,2)
 b.box(0,10.12,z,8.46,1.98,3.39,red,'wood')
 for(const k of sides)b.front(0,10.32,z+k*1.704,8.33,1.52,'#e7ceb3','mortise',k<0?pi:0,[0,0,1.5,0,1.5,1,0,1])
 for(let i=-8;i<=8;i++)for(let s of sides)b.box(i*.499,10.26,z+s*1.733,.072,1.508,.151,'#dd9b53','wood')
 for(let i of sides){
  b.box(i*4.185,10.07,z,.225,1.75,3.84,red2,'wood')
  b.box(0,10.816,z+i*1.797,8.44,.15,.21,red3,'wood')
 }
 roof(b,0,11.124,z,10.95,6.08,1.35,.88,25,2)
 b.ball(0,12.64,z,.298,.2,.267,'#615854')
 b.pole(0,12.88,z,.107,.47,'#585554','plain',.026)
 for(let s of sides){
  const x=s*8.35
  b.box(x,3.99,z,4.58,.94,5.44,red2,'wood')
  for(let i=0;i<3;i++){
   let y=4.34+i*1.07
   b.box(x,y+.47,z,4.256-i*.342,1,4.86-i*.36,red3,'wood')
   roof(b,x,y,z,6.48-i*.47,7.16-i*.49,1.55-i*.04,.699,17,2)
   for(let s2 of sides){
    let dx=2.14-i*.21
    let faceZ=z+s2*(2.55-i*.19)
    b.quad([x-s2*dx,y+.22,faceZ],[x+s2*dx,y+.22,faceZ],[x,y+1.56,faceZ],[x,y+1.55,faceZ],'#5a3e39','wood')
    b.box(x,y+.264,faceZ-.03*s2,dx*2,.14,.15,'#a44a37','wood')
    b.bar([x-dx,y+.238,z+s2*(2.55-i*.19)],[x,y+1.50,z+s2*(2.55-i*.19)],.183,'#e6e1d9')
    b.bar([x+dx,y+.238,z+s2*(2.55-i*.19)],[x,y+1.50,z+s2*(2.55-i*.19)],.183,'#e6e1d9')
   }
  }
 }
}
export function bridge(b){
 b.origin(bridgeSite,.819,1,1.101)

 b.zone('01 风雨桥｜桥身、墩台和栏板')
 b.box(0,-.611,0,21.4,1.282,59.92,'#b9b5b4','concrete')
 b.plane(0,.035,0,21.31,60,white,'snowplaza')
 // Stone borders distinguish the centre walk from both timber galleries.
 for(const s of sides){
  b.plane(s*4.71,.053,0,.313,59.98,'#bcab94','stone')
  b.plane(s*4.45,.054,0,.07,59.98,'#766657','stone')
  for(let i=-12;i<=12;i++){
   b.plane(s*4.71,.061,i*2.4,.228,.228,'#766657','stone',pi/4)
   b.plane(s*4.71,.067,i*2.4,.119,.119,'#e5c79d','stone',pi/4)
  }
 }
 for(let x of [-8.2,8.2]){
  for(let z of [-17.5,17.5]){
   b.box(x,-4.43,z,2.75,7.4,2.36,'#a49e94','stone')
   b.box(x,-1.61,z,3.12,.88,2.98,grey,'concrete')
  }
  b.plane(x,.053,0,4.27,48,'#e7dbcd','paving')
 }
 for(let s of sides){
  b.box(s*5.54,.122,0,.36,.176,47.8,sp,'stone')
  b.box(s*5.54,.221,0,.36,.041,47.8,white,'snow')
  b.box(s*5.04,.043,0,.17,.018,60,'#938479','concrete')
  b.box(s*10.595,-.41,0,.26,.566,59.956,'#944337','wood')
  b.box(s*10.756,-.098,0,.103,.163,59.94,'#e1ae69','eave')
  b.box(s*10.769,-.516,0,.088,.123,59.94,'#e1ae69','eave')
  railing(b,s*10.48,-29.9,29.9)
  b.rect(s*10.48,0,.47,60,'护栏',1.59)
 }
 b.zone('01 风雨桥｜双侧木廊')
 for(let s of sides){
  const x=s*8.23
  b.box(s*6.01,3.384,0,.076,.134,48.2,'#bd8145','eave')
  b.box(s*5.52,.219,0,.125,.085,47.95,'#b7744b','eave')
  for(let i=0;i<17;i++){
   const z=i*2.97-23.76
   for(let side of sides){
    const xx=x+side*1.981
    b.pole(xx,1.922,z,.202,3.741,red,'wood',.182,12)
    b.pole(xx,.319,z,.284,.54,'#a69e99','stone',.267,8)
    b.pole(xx,.604,z,.299,.103,'#c8b9ae','concrete')
    b.box(xx,3.05,z,.69,.143,.88,red2,'wood')
    b.box(xx,3.29,z,1.207,.171,.435,red,'wood')
    b.box(xx,3.465,z,.469,.224,1.561,red2,'wood')
    b.rect(xx,z,.49,.49,'廊柱',4.7)
    b.box(xx+s*.226,1.817,z,.061,2.418,.065,'#b8643a','eave')
    if(side===s){
     b.worldLamp(xx+s*.158,2.1,z,.68,'wash')
     b.worldLamp(xx+s*.1,.67,z,.56,'wash')
    }
    if(i<16){
     b.box(xx,3.51,z+1.485,.231,.258,2.99,red,'wood')
     b.box(xx,3.725,z+1.485,.335,.168,2.99,red2,'wood')
     if(side===s || ![0,7,8,15].includes(i)) b.box(xx,.741,z+1.485,.164,.14,2.99,red,'wood')
     if(side===s || ![0,7,8,15].includes(i))b.rect(xx,z+1.485,.12,2.97,'木栏',.83)
    }
   }
   b.box(x,3.51,z,4.89,.29,.29,red3,'wood')
   for(let k of sides){
    b.bar([x+k*1.999,2.771,z],[x+k*1.15,3.53,z],.141,red2,'wood')
   }
   if(i%3===0)lantern(b,x,3.46,z,.77)
   if(i<16){
    b.box(s*10.28,3.39,z+1.485,.105,.139,2.974,'#f4bd72','eave')
    b.box(s*10.27,3.07,z+1.485,.145,.08,2.89,'#e09c4d','eave')
    b.box(s*10.35,.206,z+1.485,.104,.078,2.976,'#e5af68','eave')
   }
  }
  for(let d of [-1,1]){
   b.box(x,3.81,d*23.82,4.71,.34,.35,red,'wood')
   b.box(x,3.975,d*23.9,4.72,.075,.22,gold,'wood')
  }
  roof(b,x,3.925,0,5.8,50.6,1.53,.56,104,1)
 }
 b.zone('01 风雨桥｜西端重檐')
 gateway(b,25.6)
 b.zone('01 风雨桥｜东端重檐')
 gateway(b,-25.6)
 b.zone('01 风雨桥｜中央门楼和桥腹')
 gateway(b,0)
 for(let i of [-1,1]){
  b.box(i*9.8,-.94,0,1.3,.78,59.8,'#82705d','stone')
  b.box(i*10.38,-.37,0,.13,.19,59.96,'#efc174','eave')
  for(let z of [-11.15,11.15]){
   b.box(i*8.36,3.59,z,.28,.2,15.55,'#ffc16d','eave')
   b.box(i*9.9,3.66,z,.19,.17,16.1,'#cc7e4e','eave')
  }
 }
 b.rect(0,0,20.8,5.8,'中央门楼',13.6,5.4)
 for(let s of [-1,1]){
  b.rect(0,s*25.6,21.5,5.8,'门楼',13.6,5.4)
  b.rect(8.33*s,0,5.7,50,'侧廊檐口',5.38,3.6)
 }
 b.box(0,-1.25,0,20.85,.75,1.35,'#a19c93','stone')
 for(let x of [-7.51,7.51])b.box(x,-4.31,0,2.13,6.95,1.54,'#a99f93','concrete')
 b.origin(null)
}
