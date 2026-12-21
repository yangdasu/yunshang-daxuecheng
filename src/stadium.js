import {pi,sn,cs} from './geometry.js'
import {fields,campusData,surface} from './survey.js'
const white='#fff',metal='#e3e3db',iron='#505f64'
function oval(b,r0,r1,h,l,tex,col=white){
 for(let s of [-1,1]){
  if(r0>.01||r1-r0>.01)b.plane(s*(r0+r1)*.5,h,0,r1-r0,l,col,tex)
  let point=(u,r)=>[r*cs(u),h,l*s/2+r*sn(u)]
  for(let j=0;j<54;j++){
   let u=j*pi/54+(s<0?pi:0),v=u+pi/54
   b.quad(point(u,r0),point(v,r0),point(v,r1),point(u,r1),col,tex)
  }
 }
}
function loop(b,x,z,r,w,h,co=white,start=0,end=2*pi){
 for(let j=0;j<60;j++){
  const v=start+(end-start)*j/60,t=start+(end-start)*(j+1)/60
  const pt=(u,k)=>[x+(r+k)*cs(u),h,z+(r+k)*sn(u)]
  b.quad(pt(v,0),pt(t,0),pt(t,w),pt(v,w),co)
 }
}
function field(b,d,n){
 const {l,r,z:y,n:lanes,s:step,field:[w,h]}=d,t=fields[n],outer=r+lanes*step
 b.origin(t);b.zone(['03 贵山足球场','12 百川东田径场','13 百川西田径场'][n]+'｜跑道、标线与球门')
 oval(b,.002,r,.017,l,'turf','#236a48')
 oval(b,r-.01,outer,.023,l,'redtrack')
 oval(b,outer,outer+.53,.021,l,'concrete','#b3afa5')
 for(let j=0;j<=lanes;j++)oval(b,r+j*step-.026,r+j*step+.026,.046,l,'plain')
 for(let i=0;i<18;i++)b.plane(0,.033,(i-8.5)*h/18,w+.22,h/18+.011,i%2?'#74b23f':'#2d8151','turf')
 for(let s of [-1,1]){
  b.plane(s*w*.5,.06,0,.13,h,white)
  b.plane(s*(r+outer)*.5,.054,s*l*.43,outer-r,.128,white)
  for(let j=0;j<lanes;j++)b.plane(s*(r+(j+.5)*step),.057,s*(l*.4-j*2.04),step,.11,white)
  b.plane(0,.056,s*h*.5,w,.131,white)
  for(let [sz,depth] of [[40.32,16.5],[18.32,5.5]]){
   b.plane(0,.061,s*(h*.5-depth),sz,.122)
   for(let k of [-1,1])b.plane(k*sz*.5,.06,s*(h*.5-depth*.5),.12,depth)
  }
  const end=s*(h*.5+.06)
  for(let k of [-1,1]){
   let x=k*3.72
   b.box(x,1.28,end,.12,2.49,.121,white,'metal')
   b.bar([x,2.48,end],[x,.08,end+s*2.18],.075,metal,'metal')
   b.rect(x,end,.17,.17,'门柱',2.55)
  }
  for(let j=0;j<18;j++)b.bar([-3.7+j*.435,2.47,end],[-3.7+j*.435,.071,end+s*2.18],.014,'#eeebd9')
  for(let j=0;j<9;j++)b.box(0,2.485-j*.28,end+j*s*.255,7.48,.014,.014,white)
  b.box(0,2.54,end,7.56,.123,.134,white,'metal')
  b.rect(0,end+s*1.07,7.52,2.1,'球网',2.52)
  b.plane(0,.065,end-s*11,.286,.286)
  loop(b,0,end-11*s,9.11,.12,.062,white,s===-1?.655:pi+.655,s===-1?pi-.655:2*pi-.655)
 }
 loop(b,0,0,9.1,.12,.068)
 b.plane(0,.063,0,w,.125)
 b.pole(0,.065,0,.237,.013,white)
 if(n!==2){
  b.zone(n===0?'03 贵山足球场｜看台和张弦雨棚':'12 百川东田径场｜看台和雨棚')
  const length=n===0?134:107
  const base=-r-lanes*step-3.95
  const rows=n===0?21:17,cols=n===0?8:7
  b.rect(base-(rows*.72)*.5,0,rows*.72+1,length,'看台',10)
  for(let j=0;j<rows;j++){
   let x=base-j*.735,y=.401*j+.5
   b.box(x,y*.5-.3,0,.75,y+.62,length,'#bfbdb7','concrete')
   for(let k=0;k<cols;k++){
    let z=(k+.5-cols*.5)*length/cols
    let col=n===0?(k<2||k>5?'#437354':'#d7ae58'):(k<2||k>4?'#427caa':'#b05f66')
    b.box(x+.06,y+.152,z,.512,.244,length/cols-1.27,col)
    b.box(x-.169,y+.307,z,.082,.488,length/cols-1.26,col)
    const count=Math.round((length/cols-1.27)/.505)
    for(let u=0;u<count;u++){
     const off=(u+.5-count*.5)*(length/cols-1.27)/count
     b.front(x+.316,y+.268,z+off,.026,.45,'#4d5350','plain',pi/2)
     b.plane(x+.051,y+.279,z+off,.436,.018,'#59625f')
    }
    if(j<5)b.box(x+.06,y+.302,z,.5,.052,length/cols-1.27,white,'snow')
   }
  }
  const old=base-rows*.735,pitch=length/cols
  for(let k=0;k<=cols;k++){
   const z=(k-cols*.5)*pitch
   for(let j=0;j<=rows;j++)b.box(base-j*.735+.18,.401*j+.377,z,.376,.18,1.22,'#eeeee4','stone')
   for(let h of [.71,1.12])b.bar([base+.1,.54+h,z],[old,9.11+h,z],.055,metal,'metal')
   for(let j=0;j<rows;j+=3)b.box(base-j*.735,1.06+j*.401,z,.069,1.19,.067,metal,'metal')
  }
  for(let j=-Math.floor(length/6);j<=Math.floor(length/6);j++)b.box(base+.46,.57,j*3,.068,1.1,.068,iron,'metal')
  for(let y of [.6,1.076])b.box(base+.446,y,0,.07,.06,length,metal,'metal')
  for(let s of [-1,1]){
   b.box(base-rows*.76,4.56,s*length*.24,.85,8.8,length*.48,'#cabfae','concrete')
   b.quad([old,.03,s*length*.5],[base,.03,s*length*.5],[base,.52,s*length*.5],[old,.401*rows+.54,s*length*.5],'#d5d2cb','stone',null,true)
  }
  const height=z=>(n===0?12.86:11.98)+3.64*(1-(z/(length*.5))**2)
  for(let i=0;i<=cols;i++){
   let z=(i-cols*.5)*pitch,y=height(z)
   b.box(old,(y-1)*.5,z,1.04,y+1,1.13,'#e4ddd6','stone')
   b.bar([old,y-4,z],[base-1.8,y+.58,z],.53,metal,'metal')
   b.bar([old-3.87,y-.415,z],[base+1.4,y+1.62,z],.62,metal,'metal')
   if(n===1){
    if(i>0&&i<cols){
     b.bar([old,8.12,z],[old+2.35,y-.11,z],.551,white,'stone')
     b.bar([old,8.12,z],[old-2.35,y-.54,z],.551,white,'stone')
     b.box(old-.47,10.27,z,1.058,5.29,pitch+.05,'#d3c8b8','stone')
    }
    b.rod([old,y,z],[old+1.3,y+7.4,z],.32,ivory(), 'metal')
    b.rod([old+1.3,y+7.4,z],[base+1.4,y+1.63,z],.108,white,'metal')
    b.rod([old+1.3,y+7.4,z],[old-3.87,y-.415,z],.108,white,'metal')
   }
   if(i===cols)continue
   // Under the concrete folds at Guishan are shallow longitudinal ribs.
   // The suspended canopy at the Baichuan east field has a steel web.
   const rib=(t,v,drop=0)=>{
    const a=z+t*pitch,arch=n===0?.93*sn(t*pi):0
    return [old-4.34+(base-old+6.3)*v+(n===0?.85*sn(t*pi):0),
     height(a)+arch+2.1*v-.28-drop,a]
   }
   for(let j=0;j<8;j++){
    let f=j/8,g=(j+1)/8
    b.quad(rib(f,0),rib(g,0),rib(g,1),rib(f,1),n===0?'#eee9dd':'#d1d4d8','concrete',null,true)
    b.bar(rib(f,1),rib(g,1),.32,metal,'metal')
    b.bar(rib(f,0),rib(g,0),.37,'#989b99','metal')
    if(n===0){
     b.quad(rib(f,1,.62),rib(g,1,.62),rib(g,1),rib(f,1),'#d7d0be','concrete',null,true)
     b.bar(rib(f,1,.62),rib(g,1,.62),.128,'#aea898','metal')
     b.bar(rib(f,.05,.085),rib(f,1,.097),.132,'#c5bfb2','metal')
     if(!j){
      b.bar(rib(f,.21,2.49),rib(f,.905,.604),.447,'#dad8d0','stone')
      b.bar([old,y-3,z],rib(f,.21,2.49),.56,'#ddd7ca','stone')
     }
    }else{
     for(const v of [1,.74,.45,.12]){
      b.bar(rib(f,v,1.644),rib(g,v,1.644),.151,metal,'metal')
      b.bar(rib(f,v,j%2?1.644:0),rib(g,v,j%2?0:1.644),.114,white,'metal')
     }
     if(j%2)b.bar(rib(f,.12,1.644),rib(f,1,1.644),.139,metal,'metal')
    }
   }
  }
  // Throwing sectors, edge fence and the bank of flagpoles on the straight opposite the stand.
  for(let side of [-1,1]){
   let z0=(h*.5+2)*side
   b.quad([-8.62,.052,z0],[8.62,.052,z0],[1.1,.052,z0+side*16],[-1.1,.052,z0+side*16],'#ecd4ad','concrete',null,true)
   for(let j=0;j<29;j++){
    const ang=(side>0?0:pi)+j*pi/29,k=(side>0?0:pi)+(j+1)*pi/29
    if(j===2||j===26)continue
    const pt=(a,h)=>[(outer+2)*cs(a),h,side*l/2+(outer+2)*sn(a)]
    for(let ht of [.15,2.82,5.23])b.bar(pt(ang,ht),pt(k,ht),.052,'#35483c','metal')
    b.bar(pt(ang,0),pt(ang,5.26),.11,'#375544','metal')
    b.quad(pt(ang,.12),pt(k,.12),pt(k,5.23),pt(ang,5.23),white,'netting')
    const center=(ang+k)/2,mid=pt(center,0)
    b.frameAt(mid[0],0,mid[2],pi/2-center)
    b.rect(0,0,5.37,.125,'球场围网',5.27,-.65)
    b.frameAt(0,0,0)
   }
   for(let j=0;j<6;j++){
    const zz=side*(9.7+j*5.65)
    b.box(outer+1.32,.66,zz,.11,1.23,5.6,'#eeeee6','stone')
    b.box(outer+1.32,.65,zz,.15,.91,5.49,'#e7f0ea','plain')
    b.rect(outer+1.32,zz,.18,5.6,'场边护板',1.34)
   }
  }
  if(n===0){
   for(let j=-5;j<=5;j++){
    const z=j*2.44+10.45,x=outer+2.52,h=j===0?13.85:12.32
    b.pole(x,h*.5,z,.064,h,'#e2e5e0','metal',.049,6)
    b.pole(x,.11,z,.23,.21,'#918b80','stone',.19)
    b.rect(x,z,.21,.21,'旗杆',h)
    if(!j){
     for(let t=0;t<14;t++){
      const pt=(i,v)=>[x+i*.192,h-v*1.54-.15+.081*sn(i*.53),z+.21*sn(i*.671-v*.6)]
      b.quad(pt(t,1),pt(t+1,1),pt(t+1,0),pt(t,0),'#d92f25','plain',null,true)
     }
    }
   }
  }
  for(let x of [-r-lanes*step-2,r+lanes*step+1.75])for(let s of [-1,1]){
   let z=s*56
   b.pole(x,9,z,.239,18.2,metal,'metal',.153,10)
   b.box(x,18.72,z,.51,2.54,5.55,iron,'metal')
   for(let j=-3;j<=3;j++)for(let i=-1;i<=1;i++)b.box(x-Math.sign(x)*.335,18.77+i*.736,z+j*.77,.18,.59,.62,'#fbf8e2','light')
   b.rect(x,z,.58,.58,'灯柱',19.7)
  }
 }
 b.origin(null)
}
function ivory(){return '#ecebe8'}
function basket(b,xx,zz,t,s){
 let h=surface(xx,zz)
 b.frameAt(xx,h,zz,-t*pi/180)
 b.plane(0,.031,0,16*s,29*s,'#60938a','concrete')
 b.plane(0,.049,0,15*s,.113)
 loop(b,0,0,1.84,.096,.057)
 for(let v of [-1,1]){
  b.plane(v*7.53*s,.052,0,.116,28.1*s)
  b.plane(0,.051,v*14*s,15*s,.113)
  b.plane(0,.048,v*11*s,4.9*s,6*s,'#c27c67')
  loop(b,0,v*8.15*s,1.8,.109,.054)
  loop(b,0,v*12.53*s,6.57*s,.098,.058,white,v<0?0:pi,v<0?pi:2*pi)
  b.box(0,1.717,v*14.41*s,.238,3.47,.224,'#2c745b','metal')
  b.bar([0,3.24,v*14.4*s],[0,3.55,v*12.86*s],.165,'#23775f','metal')
  b.box(0,3.69,v*12.75*s,1.84,1.18,.087,'#bfd6cb','skyglass')
  loop(b,0,v*12.45*s,.253,.046,3.05,'#e26738')
  b.rect(0,v*14.4*s,.29,.35,'篮球架',4)
 }
 b.frameAt(0,0,0)
}
export function stadium(b){
 campusData.track.forEach((e,i)=>field(b,e,i))
 b.zone('13 场地｜篮球架与标线')
 for(let [type,...args] of campusData.objects)if(type==='basket')basket(b,...args)
}
