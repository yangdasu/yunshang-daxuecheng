import {towerStorey,residenceTrim} from './residences.js'
import {towerCrown,dormGrids,dormEnds,flatDetail,museumRoof,roofLights} from './rooflines.js'
import {residenceBay,exteriorBay,foyer,runoff,roofTrim,bayUV} from './facade.js'
import {baichuanWall,eastCourt} from './quads.js'
import {civic} from './auditorium.js'
import {teachingWall,mainTeaching,gablePanel} from './teaching.js'
import {entrance} from './gateway.js'
import {campusData as data,baichuan,forecourt,redCourt,otherEntries,splitSteps,localFrame,siyaSite,dongSite,museumSite,surface,ground} from './survey.js'
import {pi,sn,cs,rnd} from './geometry.js';
import {roof} from './bridge.js'
const signs=[-1,1], cream='#fff3df',ivory='#fff9f1',smoke='#c8c3bd',white='#ffffff',black='#443e3c',fawn='#bc9c82',wine='#9d3035',brown='#754034',red='#bd4941',slate='#454c54',iron='#737e81',blue='#eaf3fe'
function glassFrame(b,x,y,z,w,h,tex='glass',cols=3){
 b.front(x,y,z,w,h,white,tex,0,null,.20)
 for(let s of signs){
  b.box(x+s*w*.5,y,z+.042,.125,h+.09,.23,iron,'metal')
  b.box(x,y+s*h*.5,z+.053,w+.19,.121,.23,smoke,'metal')
 }
 for(let i=1;i<cols;i++)b.box(x-w*.5+i*w/cols,y,z+.067,.075,h,.135,'#81939c','metal')
}
function windows(b,x,y,z,len,count,levels,step=3.5,width=.72,h=2.15,color='#eeeeed',detail=false){
 let m=len/count
 for(let i=0;i<count;i++){
  let X=x-len/2+(i+.5)*m
  for(let j=0;j<levels;j++){
   let Y=y+j*step,tex=rnd()<.119?'warmglass':'glass'
   const warm=tex==='warmglass'
   b.front(X,Y,z+.027,m*width,h,color,warm?tex:'bayglass',0,warm?[0,0,.5,0,.5,.5,0,.5]:bayUV(1,i+3*j),.09)
   b.plane(X,Y-h/2,z+.115,m*width+.11,.19,'#c8caca','stone')
   b.front(X,Y-h/2-.094,z+.04,m*width+.11,.178,'#817671')
   if(detail){b.box(X,Y-h/2-.02,z+.085,m*width+.3,.108,.203,'#ccc8c1','stone');b.box(X,Y,z+.067,.073,h,.109,'#656265','metal')}
  }
 }
}
function doors(b,x,y,z,num,unit){
 let w=num*unit
 b.front(x,y+1.87,z,w,3.74,blue,'glass')
 for(let j=0;j<num;j++){
  let xx=x+j*unit-(num-1)*unit/2
  for(let s of signs){
   let dx=xx+s*unit*.25
   b.front(dx,y+1.29,z+.013,unit*.47,2.58,'#a9b4bb','glass',0,[0,0,.25,0,.25,.5,0,.5])
   b.box(dx,y+1.195,z+.04,unit*.475,.084,.067,'#cdc5ae','metal')
   b.box(xx+s*.13,y+1.14,z+.103,.045,.64,.078,'#dcc7a2','metal')
   b.box(xx+s*unit*.5,y+1.85,z+.035,.12,3.7,.14,slate,'metal')
  }
  b.box(xx,y+1.295,z+.04,.079,2.6,.124,slate,'metal')
 }
 b.box(x,y+2.63,z+.036,w,.119,.129,iron,'metal')
 // Threshold, kick plates, glass safety bands and closer arms.
 b.box(x,y+.031,z+.101,w+.13,.057,.207,'#838789','metal')
 for(let i=0;i<num;i++){
  const X=x+(i-(num-1)*.5)*unit
  for(const s of signs){
   const a=X+s*unit*.25
   b.front(a,y+.159,z+.066,unit*.45,.194,'#73828a','metal')
   b.front(a,y+1.347,z+.061,unit*.424,.036,'#e0e4d8')
   b.box(a+s*.096,y+2.464,z+.095,.313,.075,.081,'#667479','metal')
  }
 }

}
function sideSteps(b,e){
 const {f,half,v,landing,h,start,n,kind,back}=e
 b.origin(f)
 b.zone((n===9?'02 思雅图书馆':'06 栋青图书馆')+'｜'+kind+(kind.endsWith('侧')?'':'侧')+'入口与台阶')
 const paving='#cfcac1',wall='#aca49c',plain=h<2
 for(const [,w,z0,z1,c,dh,z2,offset]of splitSteps(e)){
  const step=(z0-z1)/c
  for(let i=0;i<c;i++){
   const z=z0-i*step,y=offset+dh*(i+1)
   b.box(0,(start+y)/2-.105,z-step*.5,2*w,y-start+.21,step,paving,'stone')
   b.plane(0,y+.006,z-step*.5,w*2,step,white,'walk')
   b.front(0,y-.02,z+.009,2*w,.031,'#efebe5','limestone')
  }
  const y=offset+dh*c
  b.box(0,(start+y)/2-.11,(z1+z2)/2,2*w,y-start+.22,z1-z2,paving,'concrete')
  b.plane(0,y+.006,(z1+z2)/2,w*2,z1-z2,white,'walk')
  for(let s of signs){
   let x=s*(w-.063)
   b.bar([x,offset+.162,z0],[x,y+.162,z1],.296,wall,'stone')
   b.bar([x,offset+.347,z0],[x,y+.347,z1],.114,white,'snow')
   b.box(x,(start+y)/2+.053,(z1+z2)/2,.281,y-start+.613,z1-z2,wall,'stone')
   b.rect(x,(z0+z2)/2,.32,z0-z2,'侧梯护墙',y+.94,start-.31)
   if(!plain){
    for(let t=0;t<=4;t++){
     const p=t*.25,base=offset+p*(y-offset)
     b.pole(x,base+.65,z0+p*(z1-z0),.035,.934,'#777672','metal')
    }
    b.rod([x,offset+1.14,z0],[x,y+1.14,z1],.049,'#71757b','metal')
    b.rod([x,y+1.14,z1],[x,y+1.14,z2],.049,'#71757b','metal')
   }
  }
 }
 if(kind==='湖侧'){
  for(let s of signs){
   const x=s*4.035
   for(const [,w,z0,z1,c,dh,z2,offset] of splitSteps(e)){
    const y=offset+c*dh
    for(let k=0;k<=5;k++){
     const p=k/5
     b.pole(x,offset+.51+p*(y-offset),z0+p*(z1-z0),.047,1.07,'#787b7c','metal')
    }
    b.rod([x,offset+1.061,z0],[x,y+1.061,z1],.054,'#a6a6a5','metal')
    if(z2>36)b.rod([x,y+1.061,z1],[x,y+1.061,z2],.052,'#a6a6a5','metal')
   }
   b.rect(x,(v+landing)/2,.124,v-landing,'中扶手',h+1.1,start-.36)
  }
 }else{
  const z=plain?51.53:34.76
  b.box(0,h+2.05,z-.55,2*half-.24,4.1,1.1,'#e7dec9','limestone')
  doors(b,0,h,z+.035,plain?5:4,2.246)
  b.rect(0,z-.38,2*half-.24,1.03,'侧门',h+4.17,start-.31)
  b.box(0,h+4.231,z+1.05,half*2+.64,.43,3.57,plain?'#f1ecde':'#c8aa94','stone')
  b.box(0,h+4.47,z+1.05,half*2+.68,.094,3.59,white,'snow')
  for(let s of signs){
   const x=s*(half-.84)
   pillar(b,x,h,Math.min(z+1.98,landing-.38),4.12,.501,'#d2c9be')
   b.box(x,h+3.68,z+1.71,1.374,.143,.396,'#ffe1b8','light')
   b.worldLamp(x,h+3.54,z+1.54,.74,'post')
  }
 }
 b.origin(null)
}
function dongForecourt(b){
 // Survey photograph: three painted flights split by pale granite bands,
 // then an unpainted stair at the top. Side gardens follow the same profile.
 let lower=0
 const total=redCourt.slice(0,-1).reduce((k,r)=>k+r[4],0)
 const heights=[]
 for(const [j,[,half,front,top,n,h,back,rise]] of redCourt.entries()){
  const tread=(front-top)/n,up=rise+n*h
  const red=j<3,width=36-j*.907
  for(let i=0;i<n;i++){
   const y=rise+(i+1)*h,z=front-i*tread
   b.box(0,y/2-.027,z-tread/2,half*2,y+.054,tread,'#b3afa9','concrete')
   b.plane(0,y+.006,z-tread/2,half*2,tread,white,'walk')
   b.front(0,y-.013,z+.005,half*2,.022,'#ddd4c6','stone')
   if(red){
    const v=lower/total,V=++lower/total
    b.front(0,y-h/2,z+.014,width,h,white,'love',0,[0,v,1,v,1,V,0,V])
    b.plane(0,y+.009,z-tread/2,width,tread,'#eee1d6','love',0,[0,v,1,v,1,V,0,V])
   }
  }
  const end=j===3?30:back
  b.box(0,up/2-.031,(top+end)/2,86,up+.062,top-end,'#c4c2bd','concrete')
  b.plane(0,up+.009,(top+end)/2,86,top-end,white,'snowplaza')
  for(const side of signs){
   const a=width*.5+.23,c=30.45,zEnd=red?back:top,wide=c-a-.41
   for(let u of [a,c,42.96]){
    const x=u*side
    b.bar([x,rise+.152,front],[x,up+.152,top],.262,'#ded5c5','stone')
    b.bar([x,rise+.317,front],[x,up+.317,top],.083,white,'snow')
    if(red)b.box(x,up+.075,(top+back)/2,.28,.38,top-back,'#e4d9c4','stone')
   }
   const zMid=(front+zEnd)/2
   if(red)b.bar([a*side,up+.18,back],[(a-.455)*side,up+.18,back],.268,'#eee3d0','stone')
   b.rect((a+c)*.5*side,zMid,c-a+.22,front-zEnd,'台阶花坛',up+1.07)
   const cells=red?2:1
   for(let k=0;k<cells;k++){
    let z0=front-(front-zEnd)*k/cells,z1=front-(front-zEnd)*(k+1)/cells,z=(z0+z1)/2
    const hd=up-h*(cells-1-k)*3+.21
    b.box((a+c)*.5*side,hd*.5,z,wide,hd,z0-z1,'#928675','stone')
    b.plane((a+c)*.5*side,hd+.011,z,wide-.04,z0-z1,white,'meadow')
    for(let t=0;t<10;t++){
     const u=side*(a+.87+t*(wide-1.4)/9),hz=hd+.099*(1+sn(t*3.28+j*6.72))
     const flavor=j===3||j===2&&t>=2&&t<6
     b.ball(u,hz+.177,z,.808,.377,.735,flavor?'#753f3c':t%3?'#537234':'#6d8439','plain',6)
     b.ball(u,hz+.391,z,.72,.24,.679,'#f8fdff','snow',6)
     for(let tier=0;tier<2;tier++)b.card(u,hz+.12,z+.48-tier*.621,1.53,.81+.13*cs(t*11+k),tier*.58-.27,flavor?'blossom':'leaf',.112)
    }
   }
   for(const u of [a+1.14,c-1.35]){
    const x=u*side,hy=rise+1.67+(up-rise)*.75
    b.pole(x,(hy+rise)/2,zMid,.039,hy-rise,'#423e3c','metal',.034,7)
    b.pole(x,hy+.045,zMid,.146,.31,'#ffe5b6','light',.206,7)
    b.pole(x,hy+.229,zMid,.278,.119,'#454649','metal',.09,7)
    b.worldLamp(x,hy,zMid,.39,'post')
   }
   b.rect(side*42.98,(front+end)/2,.32,front-end,'台侧',up+.67)
   if(j===3){
    b.box(side*42.97,up/2+.181,(top+end)/2,.34,up+.39,top-end,'#b6b0a4','stone')
    b.box(side*42.97,up+.433,(top+end)/2,.426,.136,top-end,'#e6e5e1','stone')
   }
  }
  heights.push(up)
 }
 return heights.at(-1)
}
function steps(b,x,z,st,ht,count,width,depth){
 const H=ht*count,L=st*count
 for(let i=0;i<count;i++){
  const Z=z-i*st,Y=ht*(i+1)
  b.box(x,Y/2-.012,Z-st/2,width,Y+.024,st,'#ccc5bf','concrete')
  b.plane(x,Y+.004,Z-st/2,width,st,white,'snowplaza')
 }
 const end=z-L
 b.box(x,H/2-.03,end-depth/2,width,H+.06,depth,smoke,'stone')
 b.plane(x,H+.004,end-depth/2,width,depth,white,'walk')
 for(let s of signs){
  let X=x+s*(width/2+.12)
  b.bar([X,.15,z],[X,H+.15,end],.285,smoke,'concrete')
  b.bar([X,.321,z],[X,H+.321,end],.295,white,'snow')
  b.box(X,.5*H,end-depth/2,.23,H+.6,depth,smoke,'concrete')
  b.rect(X,end+(L-depth)/2,.28,L+depth,'台侧',H+.6)

 }
 
 return H
}
function pillar(b,x,y,z,h,r=.59,clr=cream){
 b.box(x,y+h/2,z,r,h,r,clr,'stone')
 b.box(x,y+.22,z,r+.09,.44,r+.09,'#a2968a','concrete')
 b.box(x,y+h-.13,z,r+.157,.26,r+.157,clr,'concrete')
 b.rect(x,z,r,r,'柱廊',y+h)
}
function flagPoles(b,x,z,scale=1){
 b.box(x,.115,z,7.88,.23,2.69,'#e2d6c3','stone');b.box(x,.298,z,6.8,.167,2.19,'#cebcaa','stone');b.rect(x,z,7.88,2.69,'旗台',.4)
 for(let i=-1;i<=1;i++){
  let H=(i===0?13.9:12.7)*scale,X=x+i*2.84
  b.pole(X,H*.5,z,.092,H,iron,'metal',.062,11);b.ball(X,H+.08,z,.122,.145,.122,'#ebce88','metal')
  for(let f=0;f<10;f++){
   let f1=f*.235,f2=(f+1)*.235,y1=H-.18-.075*f1+.042*sn(f1*4),y2=H-.18-.075*f2+.042*sn(f2*4),z1=z-.18*sn(f1*4),z2=z-.18*sn(f2*4)
   b.quad([X+f1,y1-1.45,z1],[X+f2,y2-1.45,z2],[X+f2,y2,z2],[X+f1,y1,z1],i===0?'#d52924':'#3675a1','plain',null,true)
  }
  if(!i){
   for(let j=0;j<5;j++){
    const px=[.37,.74,.856,.85,.73][j],py=H-[.55,.35,.471,.627,.778][j],R=j===0?.194:.064
    for(let k=0;k<5;k++){
     const p=t=>[X+px+R*sn(t*pi*.4),py+R*cs(t*pi*.4),z-.18*sn(px*4)+.026]
     b.quad(p(k),p(k+2),p(k+3),p(k),'#ffd463','plain',null,true)
    }
   }
  }
 }
}
function flatRoof(b,x,y,z,a,d,clr='#624d48'){
 b.box(x,y-.24,z,a,.52,d,clr,'stucco')
 b.box(x,y+.054,z,a+.18,.13,d+.18,'#efecea','snow')
}
// Façade detail is drawn in the same rigid local basis as its footprint. +z is the public face.
function sill(b,x,y,z,width,depth,col=ivory){
 b.box(x,y,z,width,.31,depth,col,'stone')
 b.box(x,y+.214,z,width+.11,.119,depth+.11,white,'snow')
}
function lattice(b,x,y,z,W,H,n,col=cream){
 b.front(x,y,z,W,H,white,'glass',0,[0,0,W/6,0,W/6,H/4,0,H/4])
 for(let i=0;i<=n;i++)b.box(x-W*.5+i*W/n,y,z+.18,.155,H+.21,.59,col,'stone')
}
function fascia(b,x,y,z,w,d,color=ivory,deep=1.9){
 b.box(x,y-.41,z,w+.72,.7,d+.73,smoke,'concrete')
 b.box(x,y-.21,z,w+deep,.37,d+deep,color,'stone')
 b.box(x,y+.035,z,w+deep+.11,.14,d+deep+.11,white,'snow')
}
// The granite landings and collision heights are read from the same profile.
function siyaSteps(b){
 let top
 for(const [,half,front,end,n,h,back,rise]of forecourt){
  const tread=(front-end)/n
  for(let i=0;i<n;i++){
   const height=rise+h*(i+1),v=front-i*tread
   b.box(0,height/2-.068,v-tread*.5,half*2,height+.136,tread,'#dad7d1','tilewall')
   b.plane(0,height+.008,v-tread*.5,half*2,tread,white,'snowplaza')
   b.front(0,height-.058,v+.008,half*2,.102,'#b3b1ad','tilewall')
   b.front(0,height-.012,v+.011,half*2,.026,'#efede8','stone')
  }
  top=rise+n*h
  b.box(0,top/2-.051,(end+back)/2,half*2,top+.102,end-back,'#c9c5bc','tilewall')
  b.plane(0,top+.008,(end+back)/2,half*2,end-back,white,'snowplaza')
  for(let s of signs){
   b.bar([s*42,rise+.12,front],[s*42,top+.12,end],.22,'#c3c1ba','stone')
   b.box(s*42,top/2+.019,(end+back)/2,.282,top+.34,end-back,smoke,'stone')
   b.rect(s*42,(front+back)/2,.31,front-back,'台侧',top+.35)
   b.plane(s*18.6,top+.014,(end+back)/2,.24,end-back,'#9a9994','concrete')
   if(rise<.9){
    b.box(s*29.7,top+.094,end-1.42,19.69,.241,1.75,'#beb7a4','stone')
    b.plane(s*29.7,top+.222,end-1.42,19.36,1.56,'#adcf76','meadow')
    b.rect(s*29.7,end-1.42,19.68,1.74,'花坛',top+.58)
    for(let i=0;i<18;i++){
     const x=s*29.7+(i-8.5)*1.046
     b.ball(x,top+.341,end-1.42,.759,.312,.706,i%3?'#476438':'#557341','plain',6)
     b.ball(x,top+.522,end-1.42,.691,.181,.613,'#f3faff','snow',6)
    }
   }
  }
 }
 return top
}
export function siya(b){
 for(const e of otherEntries.slice(3))sideSteps(b,e)
 b.origin(siyaSite)
 b.zone('02 思雅图书馆｜西门台阶与柱廊')
 const y=siyaSteps(b)
 // Plinth and the four wings surround a 60 × 54 m opening.
 b.box(0,.65,43.5,103,1.41,33,smoke,'stone')
 b.rect(0,43.5,103,33,'思雅图书馆西翼',28)
 b.box(0,y+3.08,42.94,101.65,6.16,31.66,white,'limestone')
 for(let s of signs){
  b.front(s*28.38,y+2.82,58.825,39.81,5.64,white,'glass')
  for(let i=0;i<10;i++){
   const x=s*(9.47+i*4.37)
   b.box(x,y+2.9,58.96,.18,5.75,.32,white,'limestone')
   if(i%2===0||i===9)pillar(b,x,y,65.1,5.66,.754,ivory)
  }
  for(let i=0;i<3;i++)b.box(s*(11.3+i*8.75),y+4.81,58.92,5.78,.117,.121,fawn,'metal')
 }
 doors(b,0,y,58.904,7,2.36)
 b.box(0,y+5.725,62.34,90.4,.524,7.8,white,'limestone')
 sill(b,0,y+6.06,62.44,91.1,7.9)
 b.box(0,y+7.5,60.54,33.68,2.623,6.5,white,'limestone')
 b.front(0,y+7.47,64.031,9.75,1.92,white,'siya')
 for(let j=-7;j<=7;j++){b.box(j*5.39,y+5.4,64.225,1.27,.114,.223,'#ffebc4','light');if(j%2===0)b.worldLamp(j*5.39,y+5.35,64.225,.5,'post')}
 fascia(b,0,y+9.02,61.4,32.93,7.63,ivory,.7)
 roof(b,0,y+9.16,61.8,35.06,9.2,1.95,.125,24,0)
 b.zone('02 思雅图书馆｜织纹、石材和百叶')
 b.box(0,y+15.15,42.8,47.8,18.26,30.3,white,'limestone')
 // Three lattice panels per side surround the wider, recessed geometric screen.
 b.front(0,y+14.995,58.1,36.21,14.86,white,'glass')
 for(let i of [-4,-3,-2,2,3,4]){
  const x=(Math.abs(i)-.5)*4.478*Math.sign(i)
  b.front(x,y+15.21,58.351,3.81,14.63,'#fff9fe','weave',0,[0,0,1,0,1,2.75,0,2.75])
  for(let j=-5;j<=5;j++)b.box(x+j*.339,y+15.22,58.434,.041,14.56,.096,'#83334a','metal')
  for(let j=-3;j<=3;j++)b.box(x,y+15.24+j*1.824,58.441,3.97,.052,.081,'#ab5957','metal')
 }
 for(let i=-4;i<=4;i++)if(i)b.box(i*4.478,y+15.156,58.379,.685,14.82,.854,white,'limestone')
 b.front(0,y+15.31,58.39,8.37,14.45,'#fffefe','screen',0,[0,0,1,0,1,1.5,0,1.5])
 for(let j=-1;j<=1;j++){
  let x=j*2.73
  for(let i=-5;i<=5;i++){
   const y0=y+15.27+i*1.268
   for(const sign of signs){
    b.box(x,y0+sign*.509,58.512,2.6,.123,.194,'#9f3440','metal')
    b.box(x+sign*1.171,y0,58.517,.136,.91,.191,'#ac414a','metal')
   }
  }
 }
 for(let i of [-1,0,1]){
  b.front(i*7.73,y+7.47,63.894,7.48,1.67,white,'screen',0,[0,0,1,0,1,.195,0,.195])
 }
 b.front(0,y+23.04,58.05,46.93,1.8,white,'skyglass')
 for(let i=-19;i<=19;i++)b.box(i*1.18,y+23.16,58.24,.119,1.81,.48,fawn,'wood')
 fascia(b,0,y+24.62,42.8,51.7,31.65)
 roof(b,0,y+24.8,42.8,56.9,35.37,4.72,.17,32,0)
 for(let s of signs){
  const x=s*36.62
  b.box(x,y+12.5,44,27.37,12.96,30.61,white,'limestone')
  b.box(x,y+19.42,44,27.4,2.7,30.65,white,'limestone')
  glassFrame(b,x,y+10.94,59.36,11.92,9.95,'skyglass',8)
  for(const edge of signs){
   b.box(x+edge*6.067,y+11.21,59.645,.19,10.14,.63,'#cfccbd','limestone')
   b.box(x+edge*5.912,y+11.16,59.976,.081,10.17,.088,'#958c75','metal')
  }
  b.box(x,y+15.4,59.71,12.35,.338,.984,white,'limestone')
  b.front(x,y+18.62,59.36,27.18,2.45,white,'skyglass')
  for(let i=-11;i<=11;i++)b.box(x+i*1.176,y+18.64,59.65,.163,2.54,.684,'#b47141','wood')
  fascia(b,x,y+20.48,43.56,29.64,32.84)
  roof(b,x,y+20.63,43.56,31.18,34.52,5.02,.195,24,0)
  // North and south side blocks and recesses.
  b.rect(s*41,0,22,59,'思雅图书馆侧翼',26)
  b.box(s*40.45,y+9.92,-.55,21.1,19.84,57.43,white,'limestone')
  b.box(s*40.45,.55,-.55,21.25,1.6,57.32,smoke,'stone')
  fascia(b,s*40.45,y+20.11,-.51,21.51,58.48)
  roof(b,s*40.45,y+20.24,0,23.9,60.6,3.6,.15,19,0)
  b.frameAt(51.05*s,0,0,s*pi/2)
  for(let offset of [-41.85,0,41.85]){
   let w=offset?24:53
   lattice(b,offset,y+11.12,.035,w,10.34,Math.round(w/2.43))
   lattice(b,offset,y+2.48,.027,w,4.79,Math.round(w/3.82))
   if(!offset)for(let k=-10;k<=10;k++){
    b.box(k*2.409,y+11.31,.381,.31,10.65,.823,'#e9e6dc','limestone')
    b.box(k*2.409,y+11.31,.823,.33,10.68,.077,'#fff9ea','stone')
   }
   b.front(offset,y+18.49,.02,w,2.19,white,'skyglass')
   for(let i=0;i<Math.floor(w/1.24);i++)b.box(offset-w*.5+.74+i*1.24,y+18.55,.26,.162,2.36,.52,'#b87649','wood')
  }
  b.frameAt(0,0,0)
 }
 b.zone('02 思雅图书馆｜中庭与东翼')
 b.box(0,11.35,-43,103,22.74,33.67,white,'limestone')
 b.rect(0,-43,103,33.67,'思雅图书馆东翼',26)
 fascia(b,0,22.84,-43,104.5,34.3)
 roof(b,0,23.15,-43,105.5,35.33,3.6,.12,22,0)
 b.frameAt(0,0,-59.91,pi);lattice(b,0,12.8,0,92,15.31,32)
 doors(b,0,0,.084,5,2.35);sill(b,0,4.45,2.28,23,5.54)
 for(let s of signs)pillar(b,s*9.5,0,4.5,4.48)
 b.frameAt(0,0,0)
 b.plane(0,.062,0,60.2,54.4,white,'walk')
 for(let s of signs){
  b.frameAt(0,0,s*26,-s===1?0:pi)
  windows(b,0,3.24,.12,55,15,5,3.87,.83,2.72)
  b.frameAt(s*29.76,0,0,-s*pi/2);windows(b,0,3.2,.01,49,12,5,3.65,.78,2.55)
 }
 b.origin(null);b.zone('02 思雅图书馆｜旗台与方灯')
 const [fx,fz]=siyaSite.p(0,86.3)
 b.frameAt(fx,ground(fx,fz)-.02,fz,-siyaSite.a)
 flagPoles(b,0,0,1.76)
 for(let i of signs)for(let k=0;k<7;k++){
  let [x,z]=siyaSite.p(i*21.15,[80,86.3,104.6,117.8,131,144.2,157.4][k]);b.frameAt(x,ground(x,z)-.018,z,-siyaSite.a)
  b.box(0,2.26,0,.396,4.58,.396,slate,'metal')
  b.box(0,.338,0,.548,.679,.548,'#3e4442','metal')
  b.box(0,4.39,0,.484,.412,.484,'#fdf0d7','light')
  for(const j of signs)b.box(.241*j,4.39,.249,.053,.517,.048,slate,'metal')
  for(let y of [1.2,2.45,3.7])b.box(0,y,0,.355,.87,.35,ivory,'light')
  b.box(0,4.67,0,.594,.142,.594,slate,'metal')
  for(let n of [1.23,2.47,3.67]){
   for(let t of signs)b.front(0,n,t*.203,.321,.84,'#ffeac5','light',t<0?pi:0)
   b.box(0,n+.49,0,.425,.114,.424,slate,'metal')
  }
  b.rect(0,0,.37,.37,'方灯',4.68);b.worldLamp(0,3.7,0,.7,'post')
 }
 b.frameAt(0,0,0)
}
export function dongqing(b){
 for(const e of otherEntries.slice(0,3))sideSteps(b,e)
 b.origin(dongSite)
 b.zone('06 栋青图书馆｜我爱民大台阶')
 const H=dongForecourt(b)
 for(let s of signs){
  b.box(0,H-.102,s*24,71,.20,26,'#b4a9a1','stone')
  b.box(0,H/2-.86,s*24,71,H+1.72,26,'#8f756c','stone')
 }
 b.box(0,H/2,0,69,H,27,'#908077','stone')
 b.zone('06 栋青图书馆｜双翼与玻璃幕墙')
 for(let j of signs){
  b.frameAt(0,H,23.2*j,j>0?0:pi)
  // Two pitched roofs, a warm grey stone podium and a recessed top floor.
  b.box(0,15.45,.0,68.42,30.9,23.61,'#fff9f5','sandstone')
  b.box(0,33.42,-.15,60.03,8.04,21.27,'#f2efe9','limestone')
  b.rect(0,0,69.4,25.7,'栋青图书馆',42.38,-4.5)
  const sillY=4.23,glassTop=37.23,glassW=28.44,glassH=glassTop-sillY
  // The campus photograph shows a horizontal light band and two dark
  // opening lights per row, inset in the central blue curtain wall.
  for(let row=1;row<=7;row++){
   const q=sillY+row*glassH/8
   b.box(0,q-.374,13.415,glassW,.516,.116,'#98a8ba','metal')
   for(const side of signs){
    const xx=side*glassW*2/15
    b.front(xx,q-1.509,13.433,1.65,1.454,'#2e485d','plain')
    b.box(xx,q-1.523,13.583,1.644,1.437,.083,'#354b56','metal',0,-.178)
    b.box(xx,q-1.523,13.621,1.516,1.315,.091,'#668396','skyglass',0,-.178)
   }
  }
  b.box(0,18.62,11.85,glassW+.41,37.24,2.88,'#394451','metal')
  b.front(0,(glassTop+sillY)*.5,13.34,glassW,glassH,white,'atriumglass',0,[0,0,3.75,0,3.75,4,0,4])
  for(let k=0;k<=15;k++){
   let x=(k-7.5)*glassW/15
   b.box(x,(glassTop+sillY)*.5,13.604,.14,glassH+.06,.64,k%2?'#b9b2ae':'#cbc3bc','metal')
   b.box(x,(glassTop+sillY)*.5,13.95,.076,glassH+.04,.08,'#e6d8c8','metal')
  }
  for(let k=0;k<=8;k++){
   const y=sillY+k*glassH/8
   b.box(0,y,13.5,glassW,.126,.191,'#b4aeab','metal')
   if(k<8)b.box(0,y+.78,13.46,glassW,.052,.163,'#7d919d','metal')
  }
  // A wide band of paired windows framed in pale stone on each wing.
  for(let s of signs){
   const X=24.49*s,off=24.88*s
   b.box(X,15.57,12.37,20.46,31.14,3.22,'#fff8f8','sandstone')
   b.box(X,2.22,12.68,20.6,4.44,3.21,'#aa8371','stone')
   for(let k=0;k<=6;k++)b.box(X,4.531+k*4.056,14.021,20.48,.567,.098,'#aea6a6','stone')
   b.box(X,30.96,12.44,20.82,.28,3.81,'#cbbeb5','stone')
   b.box(X,31.156,12.44,20.81,.105,3.765,white,'snow')
   for(const t of signs){
    const u=off+2.168*t
    b.front(u,16.69,14.083,3.43,24.48,white,'atriumglass',0,[0,0,.5,0,.5,3,0,3])
    b.box(u,16.69,14.193,.206,24.49,.248,'#f4ede4','stone')
    for(let r of signs)b.box(u+r*1.7,16.68,14.141,.105,24.52,.203,ivory,'metal')
    for(let k=0;k<=6;k++){
     const y=4.62+k*4.04
     b.box(u,y,14.216,3.647,.595,.292,'#e5dcd1','stone')
     b.box(u,y+.271,14.296,3.753,.104,.33,'#fffaf5','stone')
     if(k<6)b.box(u,y+1.38,14.237,3.43,.102,.129,'#ced9d8','metal')
    }
   }
   windows(b,X,2.11,14.351,17.6,5,1,3.8,.86,2.61,white,true)
   for(let v of [18.65,26.21,33.23])b.pole(v*s,34.29,12.26,.374,6.69,'#fbf4ea','limestone')
   glassFrame(b,22.4*s,34.11,10.54,6.41,5.87,'glass',3)
   for(let i=1;i<4;i++)b.pole(33.23*s,34.29,12.26-i*7.66,.325,6.69,ivory,'stone')
  }
  fascia(b,0,37.65,.60,69.84,25.13,cream)
  roof(b,0,37.73,.62,71.86,27.59,4.02,.052,25,0,'#fffaf5','terra')
  for(const s of signs)glassFrame(b,11.82*s,2.032,13.406,4.917,3.973,'glass',4)
  doors(b,0,0,13.433,7,2.6)
  b.rect(0,13.309,28.65,.53,'图书馆玻璃门',4.21,-.43)
  b.front(0,5.033,13.98,22.68,1.74,'#b5b9c4','glass')
  for(let i=0;i<15;i++)b.box((i-7)*1.537,5.01,14.052,.072,1.78,.11,'#908e8f','metal')
  b.box(0,6.911,j>0?15.8:14.66,24.66,1.84,j>0?5.42:3.14,'#aa816f','stone')
  b.box(0,6.099,j>0?15.83:14.69,24.79,.195,j>0?5.52:3.24,'#755443','stone')
  b.box(0,7.911,j>0?15.79:14.65,25.31,.232,j>0?5.75:3.47,'#caa092','stone')
  b.front(0,7.031,j>0?18.545:16.265,6.24,1.08,white,'dong')
  b.box(0,8.071,j>0?15.78:14.64,25.34,.112,j>0?5.77:3.49,white,'snow')
  for(let x of [-11.4,-7.62,-3.92,3.92,7.62,11.4])pillar(b,x,0,j>0?17.18:14.36,6.03,.732,'#b28c78')
 }
 b.frameAt(0,0,0)
 // Twin side connectors enclose a low atrium with a circular skylight.
 b.rect(0,0,68.4,25,'中庭基座',H+7.57,-1)
 b.box(0,H/2-.55,0,68.4,H+1.1,26.44,'#9c8176','stone')
 for(const side of signs){
  const x=side*24.56
  b.box(x,H+18.28,0,12.41,36.56,23.28,'#e5ded8','sandstone')
  fascia(b,x,H+36.76,0,12.32,23.64)
  b.rect(x,0,12.48,23.58,'连廊',H+36.81)
  b.frameAt(side*30.82,H+6.05,0,side*pi/2)
  b.front(0,14.77,.011,18.94,29.44,white,'atriumglass',0,[0,0,2.5,0,2.5,3.5,0,3.5])
  for(let i=-5;i<=5;i++)b.box(1.869*i,14.77,.125,.23,29.87,.315,ivory,'stone')
  b.frameAt(-side*18.32,H+7.34,0,side*pi/2)
  lattice(b,0,14.46,0,18.49,28.83,9,ivory)
  b.frameAt(0,0,0)
 }
 b.box(0,H+3.73,0,68.4,7.46,24.93,'#dfcabe','stone')
 fascia(b,0,H+7.47,0,68.7,24.2)
 b.pole(0,H+8.31,0,8.41,1.54,'#ccc4b3','stone',8.36,48)
 b.pole(0,H+9.36,0,8.24,.63,'#bddeed','skyglass',7.02,48)
 for(let n=0;n<24;n++){
  const a=n*pi/12
  b.bar([8.29*cs(a),H+9.14,8.29*sn(a)],[.31*cs(a),H+9.745,.31*sn(a)],.088,'#818688','metal')
 }
 b.pole(0,H+9.706,0,.55,.145,'#c6c7bb','metal')
 for(let k of signs){
  b.frameAt(k*34.33,H,0,k*pi/2)
  for(let s of signs){
   windows(b,s*23.4,2.29,.039,21.4,6,8,3.807,.76,2.65)
   for(let i=0;i<=8;i++)b.box(s*23.4,i*3.807+.42,.112,23.37,.24,.28,'#a7928a','stone')
  }
  b.front(0,3.71,.04,22.75,6.92,white,'skyglass')
  b.box(0,3.16,.07,1.02,6.2,.31,white,'stone')

 }
 b.origin(null)
}
// The old exhibition hall photograph shows glazing wrapping the corner,
// with a taller recessed central bay on the flank. The second flank is
// mirrored. Keep the side glazing closed, with no new walkable entrance.
function museumFlank(b,H,s){
 const stone='#ffefd5',frame='#293e55',rim='#526679'
 b.frameAt(20.6*s,H,0,s*pi/2)
 b.box(0,.164,0,44.92,.39,.356,'#ada89d','stone')
 for(const end of signs){
  const span=14.94,x=end*15.13
  b.front(x,7.425,.102,span,14.15,'#d5e7ff','lakeGlass',0,[0,0,1,0,1,1,0,1],.095)
  for(let i=0;i<=10;i++){
   const u=x+(i/10-.5)*span
   b.box(u,7.427,.147,.056,14.198,.083,frame,'metal')
   for(let j=1;j<8;j++)b.front(u,.35+j*1.769,.201,.109,.089,'#8b9cab','metal')
  }
  for(let j=0;j<=8;j++)b.box(x,.35+j*1.769,.13,span,.047,.053,rim,'metal')
  b.box(x,14.812,.085,span+.068,.576,.306,stone,'goldenTile')
  b.box(x,15.14,.166,span+.184,.093,.314,'#ede9dd','stone')
  // Return strip between the central frame and each corner.
  b.front(end*6.965,7.57,.084,1.422,14.92,'#cbdff5','lakeGlass',0,[.43,0,.55,0,.55,1,.43,1])
  for(let j=1;j<=3;j++)b.front(end*6.965,3.61*j,.12,1.42,.089,frame,'metal')
  b.box(end*4.932,7.655,.121,2.941,15.416,.478,stone,'goldenTile')
  b.box(end*6.392,7.66,.366,.058,15.321,.067,'#c7ad8c','metal')
  for(let i=1;i<12;i++)b.front(end*4.932,i*1.287,.365,2.92,.025,'#ab9173')
  b.box(end*3.446,7.78,.185,.143,14.63,.386,'#bea287','stone')
  b.box(end*4.932,.275,.161,2.998,.571,.55,'#b2aba0','stone')
 }
 b.box(0,14.409,.122,6.974,1.907,.478,stone,'goldenTile')
 b.box(0,15.394,.117,12.991,.126,.602,'#d5c8af','stone')
 b.plane(0,15.468,.117,13.025,.619,white,'snow')
 b.front(0,6.823,.081,6.804,13.371,'#c0d0da','lakeGlass',0,[0,0,.66,0,.66,1,0,1])
 b.box(0,3.352,.134,6.82,.473,.403,'#efe3cb','stone')
 for(let i=-2;i<=2;i++)b.box(i*1.138,6.82,.129,.081,13.32,.09,frame,'metal')
 for(let i=1;i<=6;i++)b.box(0,3.568+i*1.63,.179,6.805,.056,.051,rim,'metal')
 for(let end of signs)b.box(end*1.679,1.716,.177,.278,3.147,.366,'#d7c9b2','stone')
 b.frameAt(0,0,0)
}
export function history(b){
 b.origin(museumSite);b.zone('04 校史馆、博物馆｜金色石墙与红门')
 const H=steps(b,0,32,.4,.125,6,20,12)
 b.box(0,H+7.58,0,41.2,15.24,44.78,'#ffedcf','goldenTile')
 b.box(0,.32,0,41.3,.92,44.87,'#ac9783','stone');b.rect(0,0,41.3,45,'校史馆',18)
 for(let s of signs){
  b.box(13.94*s,H+7.18,22.55,12.08,14.43,1.6,'#ffedcf','goldenTile')
  glassFrame(b,13.94*s,H+7.34,23.39,11.32,14.19,'skyglass',7)
  for(let j=0;j<=8;j++)b.box(13.94*s,H+j*1.71,23.51,11.35,.042,.064,'#596e7c','metal')
  for(let j=0;j<=2;j++)b.front(7.46*s,H+2.75+j*3.55,22.45,1.035,2.48,white,'glass')
  museumFlank(b,H,s)
  // Join both faces at a slim corner post.
  b.front(s*20.17,H+7.34,23.424,1.164,14.19,white,'lakeGlass',0,[.898,0,1,0,1,1,.898,1])
  b.front(s*20.702,H+7.34,22.992,.884,14.19,'#d5e7ff','lakeGlass',s*pi/2,[0,0,.069,0,.069,1,0,1])
  b.box(s*20.737,H+7.347,23.437,.127,14.27,.129,'#34485c','metal')
  b.box(s*20.305,H+14.822,22.871,1.036,.767,1.424,'#ffefd5','goldenTile')
  b.box(s*20.233,H+.109,22.946,1.186,.312,1.097,'#b2aba0','stone')
  for(let j=1;j<=8;j++)b.box(s*20.166,H+j*1.71,23.508,1.24,.042,.064,'#596e7c','metal')
 }
 b.front(-6.148,H+2.545,27.953,1.067,3.48,white,'gateGold')
 for(let j of signs){
  b.box(j*6.57,H+2.455,27.984,.18,4.883,.186,'#f4e3cb','metal')
  b.box(j*13.88,H+14.72,22.73,12.3,.25,1.62,'#f1e6ce','stone')
  for(let i=0;i<7;i++)for(let n=1;n<=8;n++){
   const x=j*(8.4+1.721*i)
   b.front(x,H+n*1.71,23.61,.111,.108,'#d2d2c2','metal')
  }
 }
 b.box(0,H+5.028,28.15,13.38,.118,.169,'#ffe9d8','metal')
 b.box(0,H+8.04,22.69,12.85,16.18,5.03,'#ffedcf','goldenTile')
 b.rect(0,22.69,12.86,5.03,'主楼',17)
 glassFrame(b,0,H+9.015,25.248,6.8,9.98,'skyglass',6)
 b.front(0,H+14.58,25.26,1.45,2.02,white,'skyglass')
 b.box(0,H+4.867,25.43,13.4,.776,5.25,'#d33729','stone')
 b.front(0,H+5.898,28.31,4.48,1.04,white,'museumLetters')
 for(let v of [-1,1]){
  b.box(v*6.7,H+2.62,28.01,.137,4.71,.326,'#f2ddc0','metal')
  b.box(v*7.66,H+7.2,23.72,.415,15.31,1.17,'#c2823f','goldenTile')
 }
 for(let i=0;i<5;i++){
  let v=3.96+.247*i
  b.box(v,H+2.45,27.74-i*.073,.152,4.12,.413,'#a53123','bricks')
 }
 for(let i=0;i<7;i++){
  let y0=H+4.8+1.315*i
  b.box(0,y0,25.416,6.77,.044,.052,'#203444','metal')
 }
 b.front(0,H+9.012,25.285,6.74,9.87,'#f4f8ff','lakeGlass',0,[0,0,1,0,1,1,0,1])
 for(let i=-2;i<=2;i++)b.box(i*1.124,H+9.012,25.387,.051,9.94,.119,'#2b393e','metal')
 for(let s of signs){
  b.front(13.94*s,H+7.34,23.427,11.32,14.19,white,'lakeGlass',0,[0,0,1,0,1,1,0,1])
  for(let i=-3;i<=3;i++)b.box(13.94*s+i*1.596,H+7.34,23.494,.042,14.19,.076,'#30465a','metal')
 }
 for(let i=0;i<=3;i++){
  b.pole(4.73,H+.56-i*.21,29.42+i*.78,.041,1.07,'#d6d0be','metal')
 }
 for(let h of [.16,.535,1.02])b.rod([4.73,H+h,29.26],[4.73,H+h-.685,31.95],.041,'#bcb9a6','metal')
 b.rect(4.73,30.42,.14,2.9,'扶手',H+1.15)
 b.box(0,H+5.347,25.56,13.69,.14,5.48,white,'snow')
 for(let s of signs){
  b.box(s*6.12,H+2.49,26.24,1.21,4.98,3.38,'#bc3026')
  b.rect(s*6.12,26.24,1.21,3.38,'门框',6)
  for(let k=0;k<6;k++)b.box((5.55-.21*k)*s,H+2.34,27.22,.109,4.61,.84,'#a02822','metal')
 }
 doors(b,0,H,25.38,4,2.08)
 b.rect(0,25.21,10.82,.62,'展馆玻璃门',H+4.85)
 flatRoof(b,0,H+16.21,22.63,13,5.31,smoke)
 flatRoof(b,0,H+15.26,0,41.9,45.55,smoke)
 museumRoof(b,H+15.39)
 b.frameAt(0,H,-22.44,pi);windows(b,0,2.2,.02,39,11,4,3.68,.7,2.43)
 b.origin(null)
}
// Horizontal bands use the union of the walls still present at this storey.
// On a stepped building, windows must stop above a link's roof rather than
// repeating an entrance and a ground-floor skirting at every step.
function floorFace(b,def,a,d,lo,hi){
 const dx=d[0]-a[0],dz=d[1]-a[1],w=Math.hypot(dx,dz)
 if(w<.035)return
 const theta=Math.atan2(dz,-dx),H=def.h/def.n,base=lo*H,h=(hi-lo)*H,style=def.k
 const dorm=['dorm','red','high'].includes(style),brick=style==='red'||style==='high'
 const school=style==='school',gym=style==='gym',temp=style==='change',admin=def.id==='B01'
 const gable=school&&def.c==='贵山',villa=style==='dorm',lab=style==='lab'
 const tint=style==='red'?'#fff5ef':brick?'#c87054':admin?'#e7d3be':temp?'#bbb5ab':style==='dining'?'#ede2d3':gym?'#c2ccd1':dorm?'#f3f1ee':gable?'#fffefd':lab?'#f7fafa':'#f1e8d7'
 const wall=brick?'bricks':gable||lab?'limestone':'stone',below=lo?.012:1.55
 b.frameAt((a[0]+d[0])*.5,def.y+base,(a[1]+d[1])*.5,theta)
 b.front(0,(h-below)*.5,0,w+.006,h+below,tint,wall,0,[0,lo,w/4,lo,w/4,hi,0,hi],lo?.03:.14)
 if(!lo)b.front(0,.15,.014,w,2.3,brick?'#735756':villa?'#b5b5b0':'#9f9488','stone')
 if(w<2.5)return
 if(!lo&&w>15.6&&!school&&!temp)runoff(b,w,h,style)
 if(school&&!gable)return baichuanWall(b,def,a,d,lo,hi,w,H,doors)
 if(gable)return teachingWall(b,def,a,d,lo,hi,w,H,doors)
 const redWall=['G15','G16'].includes(def.id)&&w>10&&w<24.81&&Math.abs(dx)<Math.abs(dz)*.79
 if(redWall){
  const dim=w-.6
  b.box(0,(h+.24)/2,.16,dim,h-.236,.327,'#8d3030','bricks')
  const n=Math.floor(dim/.287)
  for(let k=1;k<=n;k++)b.box((k-(n+1)/2)*dim/n,h*.511,.452,.082,h*.975,.241,k%4?'#923239':'#b65255','metal')
  b.box(0,h+.147,.401,w+.967,.251,1.438,'#3d4b51','metal')
  return
 }
 const bays=Math.max(1,Math.round((w-1.15)/(gym?5.85:dorm?3.68:gable?4.36:4.05)))
 const span=(w-(w>4?1.55:.61))/bays
 const shortEnd=dorm&&w<24
 const entryBays=bays%2?1:2
 const entry=!lo&&w>26&&!temp
 const stripe=brick?'#fff9ee':gable?'#b9573d':villa?'#e4e0dc':'#beb5aa'
 for(let j=lo;j<hi;j++){
  const g=j-lo
  let windowH=(gym?.69:dorm?.584:lab?.656:.608)*H
  let Y=(g+.54)*H
  if(j===0||j===def.n-1||brick||gable||villa){
   const y=g*H+.095
   b.front(0,y+.1,.056,w,brick&&!shortEnd?.476:.26,brick?ivory:gable?'#ece0c1':smoke,'concrete')
  }
  if(temp&&j>2){
   b.front(0,Y,.035,w,.82*H,'#8b8a7e','concrete')
   for(let i=0;i<bays;i++){
    const x=(i+.5-bays*.5)*span
    b.front(x,Y,.05,span-.33,.74*H,'#4c5151','concrete',0,null,.36)
    b.box(x,Y-.38*H,.109,span,.136,.29,'#bbb7a8','concrete')
   }
   continue
  }
  if(style==='high'&&j){
   // Keep seeded window choices for the following buildings unchanged.
   const warm=[]
   for(let i=0;i<bays;i++)if(!shortEnd||!i||i===bays-1)warm.push(rnd()<.113)
   towerStorey(b,w,Y,H,j,bays,warm)
   continue
  }
  if(brick&&!shortEnd&&(style!=='red'||!j)){
   b.front(0,Y,.032,w-.58,H-.038,j===def.n-1?'#fff9e9':'#faf6ed','stone')
   for(let i=1;i<bays;i+=2)b.front((i-bays*.5)*span,Y,.064,span*.67,H-.083,style==='red'?'#f7e3d4':'#aa4736','bricks')
  }
  if(admin&&lo===0&&w<9)b.front(0,Y,.04,w-.17,H*.74,white,'skyglass')
  for(let i=0;i<bays;i++){
   const x=(i+.5-bays*.5)*span
   const door=entry&&j===0&&Math.abs(x)<span*.85
   if(shortEnd&&(brick?i!==0&&i!==bays-1:i>0&&i<bays-1&&i!==Math.floor(bays/2)))continue
   const width=span*(gym?.88:shortEnd?.34:brick?.55:dorm?.7:.78)
   const warm=rnd()<.113
   if(door)continue
   if(style==='red'&&j>0&&!shortEnd){
    residenceBay(b,x,Y,span,H,i,j,warm,j===def.n-1,i===bays-1)
    continue
   }
   exteriorBay(b,x,Y,width,windowH,style,j,i,warm)
   const W=width,y=Y,height=windowH
   if(dorm&&j>0&&w>23){
    b.front(x,y-height*.27,.101,W+.194,.39,ivory,'concrete')
    b.front(x,y-height*.148,.112,W+.22,.061,'#676566')
    if(villa)b.front(x,y,.126,.061,height,'#e9e7dd','metal')
   }
   if(school||lab&&j%2===1)b.front(x+.04,y,.115,.073,height,'#e7ddc8','metal')

  }
 }
 if(w>12){
  for(let i=0;i<=bays;i+=brick?2:villa?3:gable?3:4){
   let X=(i-bays*.5)*span
   if(entry&&Math.abs(X)<.01){
    if(h>H)b.box(0,(h+H)*.5,.095,.278,h-H,.269,ivory,'stone')
    continue
   }
   b.box(X,h*.50,.095,brick?.247:gable?.457:.36,h,.269,brick?'#faf2e6':dorm?'#dbdcdd':gable?'#fff1d4':'#efe5d9','stone')
  }
  if(entry)foyer(b,0,span*entryBays-.22,H,def)
 }
 if(!lo&&w>8&&(style==='dorm'||style==='red'))residenceTrim(b,w,h,style)
 if(style==='red'&&!shortEnd&&hi>1){
  // Close the underside of the first projecting storey across the run.
  const y=(lo?0:H)-.062,x=span*bays/2
  b.quad([-x,y,0],[x,y,0],[x,y,1.2],[-x,y,1.2],'#beb4a4','stone')
  b.front(0,y+.034,1.2,2*x,.068,'#dedbd0','stone')
 }
 if(style==='red'&&!shortEnd&&hi===def.n){
  b.box(0,h-.033,.714,w+.35,.176,1.55,'#f6f1e6','stone')
  b.plane(0,h+.061,.714,w+.37,1.56,white,'snow')
  b.box(0,h-.144,1.37,w+.33,.078,.156,'#adbbb4','metal')
 }
 if(hi===def.n){
  b.box(0,h-.358,.103,w,.314,.601,ivory,'stone')
  b.box(0,h-.112,.206,w,.079,.59,white,'snow')
  if(brick||school||villa)b.front(0,h-.789,.084,w,.158,stripe)
 }
}
// Paired pale groups visible on the two northern wings in the overhead
// image. Their use is unclear. Model shallow framed roof panels only.
function roofPanels(b,i,d,xr,h,rise){
 const s=i===0?1:-1
 const slope=(rise-.06)*2/d
 const base=(x,v)=>[x,h+rise-v*slope,s*v]
 for(let offset of [-16.4,16.4]){
  const z=d/2-4.15,half=2.31
  if(Math.abs(offset)+half>xr)continue
  for(let k=0;k<3;k++){
   const x=offset+(k-1)*1.47
   const [u,y,v]=base(x,z),angle=s*Math.atan(slope)
   b.box(u,y+.13,v,1.45,.206,3.65,'#676d72','metal',0,angle)
   b.box(u,y+.249,v,1.39,.067,3.57,'#dbdbd3','metal',0,angle)
   b.box(u,y+.29,v,1.22,.048,3.36,'#cedee3','skyglass',0,angle)
   b.box(u,y+.327,v,1.27,.041,.072,'#a8afad','metal',0,angle)
   b.box(u,y+.381,v,1.429,.036,3.62,'#ffffff','snow',0,angle)
  }
 }
}
// At the L junctions, trim ridge caps to the exposed part of each hip.
// In the adjacent roof's frame its four slopes form a convex envelope.
// Clip the segment against all four planes before drawing the cap.
function exposedRidge(b,def,i,a,d,width,color){
 if(!def.court){b.bar(a,d,width,color);return}
 const A=b.place(...a),D=b.place(...d)
 let runs=[[0,1]]
 for(const [j,[x,z,angle,w,l,n]] of def.b.entries()){
  if(i===j||n!==def.n)continue
  const f=localFrame([x,z,angle],l>w?-90:0)
  const depth=(Math.min(w,l)+2.81)/2,half=(Math.max(w,l)+2.81)/2
  const rise=Math.min(4.95,(depth*2-2.81)*.144)
  const base=def.y+def.h+(j%4)*.014+.06
  const slopes=p=>{
   const [u,v]=f.local(p.x,p.z),k=(p.y-base)/(rise-.06)
   return [half-u-k*depth*.816,half+u-k*depth*.816,depth-v-k*depth,depth+v-k*depth]
  }
  const start=slopes(A),end=slopes(D)
  let lo=0,hi=1
  for(let k=0;k<4;k++){
   const a=start[k],d=end[k]
   if(a<=0&&d<=0){hi=-1;break}
   if(a<=0)lo=Math.max(lo,a/(a-d))
   if(d<=0)hi=Math.min(hi,a/(a-d))
  }
  if(lo<hi)runs=runs.flatMap(([u,v])=>[[u,Math.min(v,lo)],[Math.max(u,hi),v]].filter(([l,h])=>h-l>.002))
 }
 const at=t=>a.map((v,k)=>v+(d[k]-v)*t)
 for(const [u,v] of runs)b.bar(at(u),at(v),width,color)
}
function cap(b,block,def,i){
 let [x,z,angle,width,depth,floors]=block
 let f=localFrame([x,z,angle,def.y]);f.apply(b)
 const H=def.h*floors/def.n,style=def.k,brick=style==='red'||style==='high'
 let h=H+(i%4)*.014
 const gable=def.c==='贵山'&&style==='school'
 const stepped=(def.id==='G13'||def.id==='G14')&&floors===4
 const flat=style==='high'||['G19','G20'].includes(def.id)||(!stepped&&floors<def.n)||['lab','aux','admin','change','gym'].includes(style)||['G03','G04','G05','G06'].includes(def.id)
 const attic=style==='red'&&floors===def.n?2.365:0
 const rise=flat?0:Math.min(4.95,Math.min(width,depth)*(gable?.185:.144))
 const top=style==='high'?7.06:style==='gym'?3.9:def.id==='G21'?5.8:def.id==='G04'?3.3:.82
 const turret=attic&&width>54?4.52:0
 b.rect(0,0,width,depth,def.name,H+Math.max(rise+attic+turret,top),-1.6)
 b.box(0,h-.2,0,width+.75,.47,depth+.75,'#c2c0b7','concrete')
 if(style==='high'){
  towerCrown(b,width,depth,h)
  return
 }
 if(def.id==='BD8'&&i===2){
  // The white link spans the gap between the two pitched wings.
  const span=23.56
  b.box(0,h+.244,0,width+.33,.44,span,'#f3f1e5','stone')
  for(let k=-8;k<=8;k++)b.box(3.1*k,h+.514,0,.083,.126,span,'#b9c3bf','metal')
  for(const side of signs)b.box(side*width/2,h+.583,0,.217,.461,span,'#ece6db','stone')
  b.plane(0,h+.626,0,width,span,white,'snow')
  return
 }
 if(flat){
  b.plane(0,h+.054,0,width+.58,depth+.58,style==='gym'?'#d9e0de':'#aaa9a1',style==='gym'?'metal':'concrete')
  b.plane(0,h+.091,0,width+.63,depth+.63,white,'snow')
  for(let s of signs){
   b.box(0,h+.37,s*depth*.5,width,.73,.23,'#d8d6ce','stone')
   b.box(s*width*.5,h+.37,0,.23,.73,depth,'#d8d6ce','stone')
  }
  const specific=['G03','G04','G06','G11','G12','G21'].includes(def.id)||(['G19','G20'].includes(def.id)&&i<2)||style==='gym'
  roofTrim(b,width,depth,h,style,floors<def.n||specific)
  if(floors<def.n)return
  if(['G15','G16','G11','G12'].includes(def.id)){
   b.box(0,h+.854,0,width+2.91,.22,depth+2.91,'#515959','metal')
   b.box(0,h+.996,0,width+2.894,.113,depth+2.89,white,'snow')
   b.box(0,h+.992,0,width+.05,.09,depth+.05,'#c3bfb5','stone')
   for(const s of signs){
    for(let j=-Math.floor(width/4.84);j<=Math.floor(width/4.84);j++)
     b.box(j*2.42,h+.559,s*(depth*.5+.544),.123,.48,1.53,'#484e51','metal')
    for(let k=-Math.floor(depth/4.81);k<=Math.floor(depth/4.81);k++)
     b.box((width*.5+.546)*s,h+.558,k*2.4,1.52,.48,.127,'#484e51','metal')
   }
  }
  if(flatDetail(b,def.id,i,width,depth,h,style))return
  if(Math.max(width,depth)>38&&style!=='change'){
   for(let s of [-1,1]){
    b.box(s*width*.32,h+.89,-depth*.25,Math.min(7,width*.26),1.71,Math.min(6,depth*.3),'#dad4c8','stone')
    b.box(s*width*.32,h+1.82,-depth*.25,Math.min(7.4,width*.265),.18,Math.min(6.3,depth*.316),white,'snow')
   }
  }
  return
 }
 if(attic){
  const wide=Math.max(depth,width),shallow=Math.min(depth,width)
  b.box(0,h+attic*.5,0,width-.28,attic,depth-.28,'#fff9f0','limestone')
  for(const s of signs){
   const n=Math.max(4,Math.round(wide/2.68)),m=Math.max(3,Math.round(shallow/2.68))
   for(let j=0;j<n;j++){
    let xx=wide*((j+.5)/n-.5)
    if(width>=depth)b.front(s*xx,h+attic*.524,s*(depth/2-.101),wide/n*.706,1.19,'#c6d1d7','glass',s>0?0:pi,[0,0,.5,0,.5,.5,0,.5])
    else b.front(s*(width/2-.101),h+attic*.524,s*xx,wide/n*.706,1.19,'#c6d1d7','glass',s*pi/2,[0,0,.5,0,.5,.5,0,.5])
   }
   for(let j=0;j<m;j++){
    let xx=shallow*((j+.5)/m-.5)
    if(width>=depth)b.front(s*(width/2-.108),h+attic*.51,s*xx,shallow/m*.667,1.16,'#dae3e6','glass',s*pi/2,[0,0,.5,0,.5,.5,0,.5])
    else b.front(s*xx,h+attic*.51,s*(depth/2-.108),shallow/m*.667,1.16,'#dae3e6','glass',s>0?0:pi,[0,0,.5,0,.5,.5,0,.5])
   }
  }
  h+=attic
  dormEnds(b,width,depth,h,rise)
 }
 // Half-hipped ridges follow the observed long axis. Guishan teaching
 // buildings show a vermilion gable under a short secondary eave.
 let w=width+(gable?3.58:style==='school'?2.81:1.43),d=depth+(gable?3.514:style==='school'?2.81:1.42)
 if(d>w){
  ;[w,d]=[d,w]
  b.frameAt(x,def.y,z,-f.a+pi*.5)
 }
 const xr=Math.max(.35,(w-d*(gable?.43:.816))*.5)
 if(!def.court){
  for(const side of signs){
   b.box(0,h-.011,side*(d*.5+.034),w+.12,.118,.11,'#677070','metal')
   b.box(side*(w*.5+.034),h-.011,0,.11,.118,d,'#677070','metal')
  }
 }
 if(def.court){
  // Slim layered metal drip edges over the white fascia on each wing.
  for(const s of signs){
   b.box(0,h-.051,s*(d/2+.017),w+.106,.115,.087,'#a6acaa','metal')
   b.box(s*(w/2+.017),h-.051,0,.087,.115,d,'#a6acaa','metal')
   b.box(0,h-.287,s*(d/2-.19),w-.18,.083,.159,'#f5f3eb','stone')
   b.box(s*(w/2-.19),h-.287,0,.159,.083,d-.56,'#f5f3eb','stone')
  }
  if((def.id==='B06'||def.id==='B07')&&i<2)roofPanels(b,i,d,xr,h,rise)
 }
 if(style==='dorm'&&width>74&&depth<28){
  // Regular strips behind the long ridges at the Guishan residences.
  const z=-.369*d,tilt=-Math.atan(2*(rise-.06)/d),y=h+.06+.262*(rise-.06)+.116
  const n=Math.floor((w-d)/3.058)
  for(let k=0;k<n;k++){
   const u=(k-(n-1)/2)*3.058
   if(Math.abs(u)<2.9)continue
   b.box(u,y,z,3.036,.12,3.84,'#839399','metal',0,tilt)
   b.box(u,y+.072,z,2.846,.074,3.63,'#9aabb1','skyglass',0,tilt)
   b.box(u,y+.13,z,.064,.053,3.72,'#c7cccb','metal',0,tilt)
   b.box(u,y+.21,z,3.049,.08,3.83,white,'snow',0,tilt)
  }
 }
 if(style==='red')dormGrids(b,w,d,h,rise)
 roofLights(b,def.id,i,w,d,h,rise)
 const terracotta=brick||['BD8','BW04','BW05'].includes(def.id)
 const ridge=terracotta?'#b4553c':gable?'#343e4c':'#665e55'
 const color=terracotta?'#ffcfcd':style==='school'&&!gable?'#d0e2ee':gable?'#e5e3da':style==='dorm'?'#f2eee9':'#d2cfc6'
 const tile=terracotta?'terra':'roof'
 if(gable){
  b.box(0,h-.348,0,w-.31,.38,d-.31,'#eee2c8','limestone')
  b.box(0,h-.574,0,w-.87,.138,d-.87,'#dccba8','stone')
  b.box(0,h+.003,0,w+.11,.101,d+.113,'#495363','metal')
 }
 b.box(0,h-.147,0,w,.268,d,gable?'#c05237':'#e6dbcf','stone')
 for(let s of signs){
  const X=s*w*.5,Z=s*d*.5
  b.quad([-X,h+.06,Z],[X,h+.06,Z],[s*xr,h+rise,0],[-s*xr,h+rise,0],color,tile)
  if(gable){
   let k=.319,y=h+.06+(rise-.06)*k
   let x0=X+(s*xr-X)*k
   b.quad([X,h+.06,Z],[X,h+.06,-Z],[x0,y,-Z*(1-k)],[x0,y,Z*(1-k)],color,tile)
   const middle=[x0,h+rise,0],left=[x0,y,Z*(1-k)],right=[x0,y,-Z*(1-k)]
   gablePanel(b,left,right,middle)
   for(const q of [left,right])b.quad(q,[s*xr,h+rise,0],middle,middle,color,tile,null,true)
   for(const v of [left,right]){
    b.bar(v,middle,.187,ridge,'stone')
    b.bar([X,h+.112,Math.sign(v[2])*d*.5],v,.139,ridge,'stone')
   }

   b.bar([s*xr,h+rise,0],middle,.198,ridge)
  }else{
   b.quad([X,h+.06,Z],[X,h+.06,-Z],[s*xr,h+rise,0],[s*xr,h+rise,0],color,tile)
   for(let t of signs)exposedRidge(b,def,i,[X,h+.092,t*Z],[s*xr,h+rise,0],.152,ridge)
  }
 }
 exposedRidge(b,def,i,[-xr,h+rise,0],[xr,h+rise,0],.213,ridge)
}
export function blocks(b){
 for(const def of data.build){
  if(def.k==='gateway'){entrance(b,def);continue}
  if(['siya','dong','history'].includes(def.k))continue
  b.zone((def.c==='贵山'?'07 ':'08 ')+def.id+' · '+def.name)
  if(def.id==='B01'||def.id==='B10'){civic(b,def,doors);continue}
  for(const [lo,hi,polys]of def.levels||[[0,def.n,def.p]]){
   for(const poly of polys)for(const ring of poly){
    for(let i=0;i<ring.length;i++)floorFace(b,def,ring[i],ring[(i+1)%ring.length],lo,hi)
   }
  }
  for(let i=0;i<def.b.length;i++)cap(b,def.b[i],def,i)
  mainTeaching(b,def,doors)
  eastCourt(b,def,doors)
  b.frameAt(0,0,0)
 }
}
