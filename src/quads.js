// Teaching wings in Baichuan. Window bays face the streets. Larger
// panes turn the two outside corners and frame a recessed public entry.
// The facing of each court is part of the same set of metric plan data.
import {bayUV} from './facade.js'
import {localFrame,teachingPorches} from './survey.js'
import {pi,sn,cs} from './geometry.js'
const sides=[-1,1],buff='#dfb886',tile='#eed09e',mask='#f4f4f2',ash='#787977',snow='#ffffff',chalk='#fff9ed',edge='#6f624b',smoke='#555c60'
function glazing(b,x,y,z,w,h,k,row=0,detail=false){
 if(w<.14)return
 const v=row%2*.5
 b.front(x,y,z,w+.092,h+.094,smoke)
 b.front(x,y,z+.016,w,h,'#e2eff6','atriumglass',0,[0,v,k/8,v,k/8,v+.5,0,v+.5],.15)
 for(let i=1;i<k;i++)b.front(x+(i/k-.5)*w,y,z+.031,.052,h,'#37434a','metal')
 for(let j of [.21,-.263])b.front(x,y+j*h,z+.042,w,.052,'#687776','metal')
 if(detail&&row>0){
  for(let t=0;t<k;t++){
   if(Math.abs(13*row+t*7+Math.floor(x))%16!==4)continue
   const a=x+(t/k-.5+.5/k)*w
   b.box(a,y-.063,z+.217,w/k-.108,h*.41,.079,'#364953','metal',0,-.236)
   b.box(a,y-.081,z+.245,w/k-.202,h*.34,.082,'#3e6981','skyglass',0,-.236)
  }
 }
}
function corner(b,x,z,span,j,h){
 const y=j*h
 b.front(x,y+h*.463,z+.014,span,h*.957,mask,'limestone')
 const H=h*.758
 glazing(b,x,y+h*.59,z+.054,span-.055,H,Math.max(1,Math.round(span/1.22)),j,true)
 b.front(x,y+h*.176,z+.103,span,.135,'#c3cdce','metal')
}
// A continuous pair of glazed faces folds around each exposed street
// corner. Keep the vertical mullion on the return to avoid duplicate posts.
function returnWall(b,w,lo,hi,H,ends){
 const side=6.41,he=(hi-lo)*H
 const left=ends.includes(-1)?side:0,right=ends.includes(1)?side:0
 const span=w-left-right,start=left-w/2
 const n=Math.max(1,Math.round(span/4.15)),pitch=span/n
 b.front(0,he/2,.025,w,he,buff,'limestone')
 for(const s of ends){
  for(let j=lo;j<hi;j++)corner(b,s*(w-side)/2,.075,side,j-lo,H)
  b.box(s*(w/2+.067),he/2,.071,.203,he,.202,'#484f50','metal')
  b.box(s*(w/2-side),he/2,.141,.391,he,.296,tile,'limestone')
 }
 for(let j=lo;j<hi;j++){
  const y=(j-lo+.54)*H
  for(let i=0;i<n;i++){
   const x=start+(i+.5)*pitch
   glazing(b,x,y,.051,pitch-.87,H*.632,3,j,true)
   reveal(b,x,y,pitch-.87,H*.632)
  }
 }
 if(!lo)b.front((left-right)/2,.26,.079,span,.61,'#99958a','stone')
 if(hi===6)b.box(0,he-.12,.41,w,.18,1.26,chalk,'stone')
}
// Deep window jambs and a projecting sill. The hidden backs of the
// two jambs are omitted, as the masonry already fills the opening.
function reveal(b,x,y,w,h){
 const l=x-w/2,r=x+w/2,t=y+h/2,d=y-h/2,z=.22
 for(let i of sides){
  const a=x+i*w/2
  b.quad([a,d,i<0?z:.066],[a,d,i<0?.066:z],[a,t,i<0?.066:z],[a,t,i<0?z:.066],'#decdb6','stone')
  b.front(a+.061*i,y,z,.123,h+.12,'#eedec6','stone')
  b.front(a+.122*i,y,.144,.153,h,'#c7ac89','limestone',i*pi/2)
 }
 b.quad([l,t,.066],[r,t,.066],[r,t,z],[l,t,z],'#a99a88','stone')
 b.front(x,t+.049,z,w+.25,.101,'#f1dfbe','stone')
 b.plane(x,d,.174,w+.31,.286,'#e5dccf','stone')
 b.front(x,d-.064,.317,w+.31,.129,'#d6c5b0','stone')
}
// Condenser, wall brackets and insulated line. Position varies by bay.
function unit(b,x,y){
 b.box(x,y,.451,.91,.611,.404,'#cecbbf','metal')
 b.front(x,y,.657,.89,.592,'#f7f7f3','condenser')
 b.plane(x,y+.316,.451,.937,.422,snow,'snow')
 for(let s of sides){
  b.box(x+s*.317,y-.341,.367,.049,.067,.642,'#585e60','metal')
  b.bar([x+s*.317,y-.746,.055],[x+s*.317,y-.371,.486],.044,'#585e60','metal')
  for(let i=0;i<4;i++)b.front(x+s*.462,y-.065+i*.059,.461,.285,.031,'#787f7a','metal',s*pi/2)
 }
 b.rod([x+.45,y-.195,.386],[x+.66,y-.197,.37],.041,'#ecebe2','metal')
 b.rod([x+.66,y-.197,.37],[x+.76,y+.216,.041],.041,'#ecebe2','metal')
}
export function baichuanWall(b,def,a,d,lo,hi,w,H,doors){
 const v=def.court&&localFrame(def.court)
 const [u,t]=v?v.local((a[0]+d[0])/2,(a[1]+d[1])/2):[0,-190]
 const aligned=v&&Math.abs(v.local(...a)[1]-v.local(...d)[1])<.25
 const he=(hi-lo)*H
 if(aligned&&t>-.19&&Math.abs(u)<.23&&Math.abs(t)<.21&&w>24&&hi<=5)return
 const entrance=!!(aligned&&t>.63&&w>17.7&&w<32&&Math.abs(u)<34)
 // The low west link lies at the back of the enclosed court. Glazing
 // and transoms are inferred from the portico, with no ground opening.
 const westLink=lo===0&&hi===2&&aligned&&(
  (def.id==='B04'&&Math.abs(t+61)<.1)||(def.id==='B05'&&Math.abs(t+60)<.1))
 if(westLink){
  const n=Math.round(w/4.6),bay=(w-.41)/n
  b.front(0,he*.5,.035,w,he,mask,'limestone')
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){
   const x=bay*(i-(n-1)/2),y=(j+.55)*H
   glazing(b,x,y,.062,bay-.32,H*.69,4,j,true)
   b.box(x,y-H*.365,.155,bay-.22,.132,.414,'#c5b096','stone')
  }
  for(let i=0;i<=n;i++)b.box(bay*(i-n/2),he/2,.112,.36,he,.36,buff,'limestone')
  return
 }
 // Courtyard side of the five-storey link. The bay arrangement is
 // inferred from the opposite façade. No doorway through the link.
 if(aligned&&Math.abs(u)<.15&&t< -8&&t> -14&&Math.abs(w-def.court[4])<.1){
  b.front(0,he/2,.031,w,he,mask,'limestone')
  const side=4.87,span=(w-2*side)/3
  for(let s of sides){
   const x=s*(w-side)/2
   b.box(x,he/2,.135,side,he,.32,buff,'limestone')
   for(let k=-1.5;k<2;k++)for(let j=lo;j<hi;j++){
    const xx=x+k*1.017,y=H*(j-lo+.54)
    b.front(xx,y,.31,.55,2.82,edge)
    b.front(xx,y,.332,.431,2.67,'#aebcc5','glass')
    b.front(xx,y+.47,.347,.45,.062,ash,'metal')
   }
  }
  for(let j=lo;j<hi;j++){
   const y=H*(j-lo+.556)
   for(let i=-1;i<=1;i++){
    glazing(b,i*span,y,.108,span-.39,H*.665,6,j,true)
    b.box(i*span,y-H*.35,.239,span-.26,.119,.471,'#d2cfc9','stone')
   }
   b.front(0,y-H*.42,.149,span*3,.115,'#b8b4aa','stone')
  }
  if(!lo)b.front(0,.24,.171,span*3,.56,'#a39b8e','stone')
  return
 }
 // In the court frame the rear wall faces the small north–south
 // street. A return is only glazed where it actually meets a long wing.
 const east=!!v&&['B06','B07','B08','B09'].includes(def.id)
 if(east&&aligned&&t< -67&&w>=15.5){
  const ends=[]
  // The front-face x axis points from d towards a.
  for(const [s,p] of [[-1,d],[1,a]]){
   const [end]=v.local(...p)
   if(Math.abs(end)>36||Math.abs(Math.abs(end)-def.court[4]/2)<.1&&w<27.5)ends.push(s)
  }
  if(ends.length)return returnWall(b,w,lo,hi,H,ends)
 }
 const wide=w>=50,wrap=wide||entrance
 const end=wrap?Math.min(6.41,w*.274):.1
 const centre=w-2*end
 b.front(0,he*.5,.025,w,.9998*he,entrance?tile:'#e6c594','limestone',0,[0,lo,w/9,lo,w/9,hi,0,hi],.085)
 if(lo===0)b.front(0,.071,.036,w,1.657,'#898579','stone')
 for(let s of sides){
  if(wrap){
   for(let j=lo;j<hi;j++)corner(b,s*(w-end)*.5,.075,end,j-lo,H)
   b.box(s*(w-end*2)*.5,he*.499,.177,.292,he,.373,buff,'limestone')
  }
 }
 if(entrance){
  // Fit the solid sign pier between the two strips of glazing.
  // Open casements extending from behind this pier used to pierce the stone.
  const pier=Math.sign(u)*(def.court[4]/2+10.36)-u
  for(let s of sides){
   const outer=s*centre/2,inner=pier+s*2.54
   if(s*(outer-inner)<.5)continue
   const span=Math.abs(outer-inner)
   for(let j=lo;j<hi;j++)corner(b,(outer+inner)/2,.092,span,j-lo,H)
  }
  if(east){
   const x=Math.sign(u)*(w/2-4.34)
   for(let j=lo;j<hi;j++)if(j>0&&j<5&&(j+def.id.charCodeAt(2))%2===0)unit(b,x,(j-lo)*H+.47)
  }
  return
 }
 let flanks=wide?4.61:0,ww=centre-flanks*2
 const bays=Math.max(1,Math.round(ww/4.68)),span=(ww-1.03)/bays
 if(wide){
  for(let s of sides)for(let j=lo;j<hi;j++){
   for(let k of [-1.5,-.5,.5,1.5]){
    const x=s*(ww+flanks)*.5+k*.986,y=(j-lo+.53)*H
    b.front(x,y,.052,.49,.742*H,'#654f3e')
    b.front(x,y,.072,.413,.699*H,'#bed2e4','glass')
    b.front(x,y+.313,.093,.437,.055,'#6e7779')
   }
  }
 }
 for(let j=lo;j<hi;j++){
  const y=H*(j-lo+.537)
  for(let i=0;i<bays;i++){
   const x=(i+.5-bays*.5)*span
   if(!j&&!lo&&Math.abs(x)<span*.863&&wide)continue
   let width=span*(wide?.778:.692)
   const top=j===def.n-1,h=H*(top?.749:.592)
   b.front(x,y,.047,width+.241,h+.221,'#fff8e1','stone')
   const tint=(j*11+i*4+def.id.charCodeAt(2))%23===1?'warmglass':'glass'
   b.front(x,y,.067,width,h,'#f1f5ff',tint==='glass'?'bayglass':tint,0,tint==='glass'?bayUV(1,i+3*j):[0,0,.625,0,.625,.5,0,.5],.089)
   if(!east||!wide){
    b.plane(x,y-h*.5,.184,width+.205,.261,'#e8dbc7','stone')
    b.front(x,y-h*.5-.052,.314,width+.206,.104,'#d5bc99','stone')
   }
   b.front(x,y,.091,.111,h,'#ebe9e6','metal')
   b.front(x,y+.242*h,.097,width,.058,'#c1b29c','metal')
   b.front(x,y-.53*h,.101,width+.134,.128,'#b09c7f')
   if(east&&wide){
    reveal(b,x,y,width,h)
    if(j>0&&j<5&&(i*7+j*11+def.id.charCodeAt(2))%9===1)unit(b,x+.57,y-h/2-.508)
   }
   if(wide&&(j===1||j===3||top)){
    b.front(x,y+.539*h,.111,width+.318,.164,'#937653')
    b.box(x,y+.587*h,.246,width+.355,.128,.451,tile,'stone')
    b.plane(x,y+.624*h,.246,width+.364,.46,snow,'snow')
   }
  }
  if(wide&&j===def.n-1){
   for(let i=0;i<=bays;i++)b.box((i-bays*.5)*span,y,.151,.655,H,.631,buff,'limestone')
  }
 }
 if(wide&&!lo){
  doors(b,0,0,.135,bays%2===0?4:2,span*.42)
  const length=bays%2===0?span*2.53:span*1.49
  b.box(0,H+.018,1.19,length,.325,2.59,'#cab494','stone')
  b.box(0,H+.201,1.19,length+.064,.079,2.646,snow,'snow')
  b.rect(0,1.19,length,2.59,'教学楼侧门棚',H+.289,H-.17)
 }
 if(hi===def.n&&w>6){
  b.box(0,he-.278,.14,w,.194,.514,'#c7b69d','stone')
  b.box(0,he-.087,.43,w,.162,1.49,chalk,'stone')
 }
}
function colonnade(b,x,z,h){
 b.box(x,-.026,z,1.33,.27,1.33,'#bfab94','stone')
 b.box(x,.114,z,1.38,.064,1.38,'#e1c7a6','limestone')
 b.ao(x,.006,z,2.61,2.63,.68)
 // A tapered shaft with shallow concave flutes, not separate bars.
 const base=.841,neck=h-1.065,n=16
 const point=(i,k,y)=>{
  const a=2*pi*(i+k/4)/n
  const r=(.399-.048*(y-base)/(neck-base))-(k===2?.019:k===1||k===3?.012:0)
  return [x+r*cs(a),y,z+r*sn(a)]
 }
 for(let i=0;i<n;i++)for(let k=0;k<4;k++){
  b.quad(point(i,k,base),point(i,k,neck),point(i,k+1,neck),point(i,k+1,base),
   k===0||k===3?'#e6bf91':'#d8af82','stone',[0,0,0,1.5,.025,1.5,.025,0])
 }
 b.pole(x,h-.663,z,.361,.88,'#d9b589','stone',.396,24)
 b.rect(x,z,1.38,1.38,'圆柱门廊',h+.129,-.56)
 for(let [y,ht,r,R]of [[.085,.486,.612,.597],[.411,.215,.573,.484],[.545,.107,.49,.477],[.689,.206,.464,.413],[.805,.097,.418,.418],[h-1.01,.181,.404,.42],[h-.61,.58,.363,.562],[h-.371,.101,.597,.597],[h-.194,.244,.61,.686]]){
  b.pole(x,y,z,r,ht,'#dabd99','stone',R,14)
 }
 b.box(x,h-.074,z,1.351,.161,1.34,'#cfb18a','stone')
 for(const [y,r] of [[.379,.601],[.622,.488],[h-1.103,.401],[h-.472,.586],[h-.298,.614]]){
  b.pole(x,y,z,r,.054,'#b89269','stone',r+.013,24)
  b.pole(x,y+.053,z,r+.014,.058,'#f3d4a9','stone',r+.012,24)
 }

}
export function eastCourt(b,def,doors){
 if(!def.court)return
 const f=localFrame(def.court),[, , , ,w,d]=def.court
 b.origin(f)
 const H=def.h/def.n,h=5*H,core=w-9.74
 b.box(0,h*.5,.084,w+.075,h,.189,mask,'limestone')
 b.rect(0,0,w,.492,'前廊墙体',h+.71,-1.39)
 for(let s of sides){
  let x=s*(w/2-2.494)
  b.box(x,h*.5,.169,4.918,h,.577,buff,'limestone')
  for(let j=0;j<5;j++){
   for(let k=-1.5;k<2;k++)b.front(x+k*1.033,H*(j+.547),.464,.436,H*.749,'#73909c','glass')
  }
  // Deep reveals around the narrow stairwell windows.
  for(let k=-1.5;k<2;k++)for(let j=0;j<5;j++){
    const xx=x+k*1.033,yy=H*(j+.547)
    for(let t of sides){
     b.box(xx+t*.307,yy,.577,.16,H*.79,.27,buff,'limestone')
     b.box(xx,yy+t*H*.386,.579,.762,.118,.271,t>0?buff:'#d2b489','stone')
    }
    b.front(xx,yy+.61,.477,.441,.069,'#67645c','metal')
   }
  b.box(s*(w/2-.216),h*.5,d*.5,.597,h,d+.25,buff,'limestone')
  b.rect(s*(w/2-.216),d*.5,.597,d+.25,'门廊侧墙',h,-.31)
  // The yellow piers project beyond the curtain wall at both corners.
  const xx=s*(w*.5+10.36)
  // Find the façade at the sign's actual abscissa. The two wings have
  // different setbacks, even on the two sides of the same courtyard.
  const side=def.p.reduce((depth,[ring])=>{
   const pts=ring.map(p=>f.local(...p))
   for(let i=0;i<pts.length;i++){
    const [a,t]=pts[i],[c,v]=pts[(i+1)%pts.length]
    if((a-xx)*(c-xx)<=0&&Math.abs(a-c)>.02)depth=Math.max(depth,t+(v-t)*(xx-a)/(c-a))
   }
   return depth
  },0)-.06
  b.box(xx,10.745,side+.806,5.093,21.51,1.619,'#deb889','limestone')
  b.rect(xx,side+.786,5.102,1.69,'教学楼外墙',21.57,-.397)
  for(let k of sides){
   b.box(xx+k*2.49,10.73,side+1.637,.074,21.38,.089,'#cdab85','stone')
   b.pole(xx+k*2.83,11.55,side+.539,.069,23.5,'#c9c4b8','metal',.069,8)
   for(let j=0;j<6;j++){
    b.pole(xx+k*2.83,j*H+.63,side+.539,.093,.108,ash,'metal',.093,8)
    b.box(xx+k*2.83,j*H+.63,side+.314,.062,.063,.418,ash,'metal')
   }
   b.rod([xx+k*2.83,23.28,side+.539],[xx+k*2.83,23.28,side+1.13],.069,'#c9c4b8','metal')
   b.pole(xx+k*2.83,23.39,side+1.13,.069,.28,'#c9c4b8','metal')
   b.rect(xx+k*2.83,side+.539,.176,.176,'教学楼雨水管',23.57,-.22)
  }
  b.box(xx,21.587,side+.875,5.224,.183,1.972,'#b9b4ab','stone')
  b.box(xx,21.713,side+.875,5.253,.092,1.992,snow,'snow')
  if(s===-1&&def.id!=='B06')b.front(xx,15.315,side+1.634,2.136,7.645,'#ccbaae',def.id+'Type')
 }
 for(let j=1;j<=4;j++){
  const y=(j+.52)*H
  const span=core*.3333
  for(let i=-1;i<=1;i++)glazing(b,i*span,y,.208,span-.339,j===1?3.10:2.669,6,j,true)
  b.front(0,y+1.546,.235,core,.109,'#d7dbd4')
 }
 const porch=teachingPorches.find(p=>p.id===def.id)
 bandDoor(b,doors,core,porch.treads.at(-1).y)
 b.box(0,h-.027,.313,w,.352,1.14,'#dfc393','stone')
 for(let s of sides){
  const x=s*(w/2-1.33)
  b.box(x,h+.845,-.074,.15,1.69,.15,ash,'metal')
  b.pole(x,h+1.92,-.074,.026,.96,smoke,'metal')
 }
 const L=core+6.91,z0=d+1.65,y=H*2.002
 b.box(0,y+.441,z0/2,L,1.194,z0+.281,'#c2ae92','stone')
 b.box(0,y+.576,z0+.093,L+.28,.86,.295,'#c9b599','stone')
 for(let i=0;i<8;i++)b.front((i-3.5)*L/8,y+.578,z0+.26,.052,.903,'#9a8776')
 b.box(0,y+1.094,z0/2,L+.391,.201,z0+.41,'#b69a78','stone')
 b.box(0,y+1.223,z0/2,L+.409,.091,z0+.454,snow,'snow')
 b.rect(0,z0*.5,L,z0+.31,'教学楼主门廊',y+1.29,y-.205)
 for(let s of sides)for(let i=0;i<3;i++)colonnade(b,s*(L*.282+i*L*.083),z0-.962,y-.069)
 porchDetails(b,porch.treads,L,z0,y)
 for(let k=-3;k<=3;k++){
  b.box(k*L*.116,y-.182,z0*.49,.581,.138,.414,'#ffe9bc','light')
  if(k%3===0)b.worldLamp(k*L*.116,y-.271,z0*.49,.931,'post')
 }
 b.origin(null)
}
// Based on the former campus portico photograph. The step count,
// coping, apron, panel joints and upper railing are approximations.
function porchDetails(b,treads,L,z,y){
 const stone='#d5c3ac',joint='#897762',trim='#f3e8d5'
 let prev=-.19
 for(const {half,front,y:top} of treads){
  b.box(0,(prev+top)/2,front/2,2*half,top-prev,front,stone,'stone')
  b.front(0,top-.047,front+.004,2*half,.019,joint)
  b.plane(0,top+.003,front-.075,2*half,.07,'#9b896e','stone')
  for(let j=-4;j<=4;j++)b.front(j*1.46,top-.054,front+.003,.012,.106,joint)
  prev=top
 }
 const {half,front,y:top}=treads.at(-1)
 for(let s of sides){
  b.plane(s*(half-.21),top+.002,front/2,.16,front,'#988267','stone')
  b.plane(0,top+.002,front/2+s*(front/2-.36),2*half-.58,.11,'#988267','stone')
 }
 b.plane(0,top+.003,1.49,9.48,1.22,'#57504b','concrete')
 for(let i=-4;i<=4;i++)b.plane(0,top+.005,1.49+i*.13,9.41,.031,'#847965','metal')
 // Return fascia and coping run the full depth of both exposed ends.
 for(const s of sides){
  b.box(s*(L*.5+.1),y+.497,z*.5,.109,.943,z+.22,'#ccb99b','stone')
  for(let k=1;k<5;k++)b.front(s*(L*.5+.162),y+.497,k*z/5,.027,.934,joint,'plain',s*pi/2)
  b.box(s*(L*.5-.136),y+1.607,z*.5,.287,.824,z-.11,buff,'limestone')
  b.box(s*(L*.5-.136),y+2.036,z*.5,.354,.094,z-.08,stone,'stone')
  b.plane(s*(L*.5-.136),y+2.093,z*.5,.357,z-.078,snow,'snow')
 }
 // Downlights set into the underside of each entry canopy.
 for(const s of sides)for(const j of [-1,0,1]){
  const x=j*L*.27,t=z*.48+s*(z*.5-.98)
  b.box(x,y-.201,t,.638,.064,.293,smoke,'metal')
  b.box(x,y-.237,t,.544,.021,.218,'#ffebc8','light')
 }
 // Recessed soffit and the stone fascia.
 b.box(0,y-.167,z*.48,L-.39,.043,z-.48,trim,'limestone')
 for(let s of sides){
  b.box(0,y-.20,z*.48+s*(z*.5-.72),L-1.37,.071,.111,stone,'stone')
  b.box(s*(L/2-.68),y-.20,z*.48,.11,.071,z-1.44,stone,'stone')
 }
 for(let j=-9;j<=9;j++)b.front(j*L/20,y+.55,z+.25,.023,.83,joint)
 const rail=L/6
 for(let k=-3;k<=3;k++){
  const x=k*rail
  b.box(x,y+1.57,z-.14,.37,1.04,.46,buff,'limestone')
  b.box(x,y+2.09,z-.14,.51,.13,.59,stone,'stone')
  b.plane(x,y+2.162,z-.14,.51,.59,snow,'snow')
  if(k===3)continue
  for(let h of [1.32,1.85,1.96])b.box(x+rail/2,y+h,z-.14,rail,.066,.081,'#54493f','metal')
  for(let j=1;j<18;j++)b.box(x+rail*j/18,y+1.59,z-.14,.034,.55,.043,'#6c5b4c','metal')
 }
 for(let s of sides)for(let h of [1.32,1.85,1.96])b.box(s*L/2,y+h,z*.49,.071,.066,z,'#54493f','metal')
}
function bandDoor(b,doors,core,rise){
 glazing(b,0,2.07,.236,core+.07,3.762,18)
 doors(b,0,rise,.339,4,2.39)
 if(rise){
  for(let i=-4;i<=4;i++)b.box(i*1.195,3.43,.402,.056,1.01,.066,'#596363','metal')
  b.box(0,3.996,.412,9.91,.126,.203,'#59544d','metal')
  for(let s of sides)for(let i=0;i<4;i++){
   const x=s*(4.929+(i+.5)*(core-9.858)/8)
   b.front(x,1.41,.303,(core-9.858)/8-.06,.068,'#dbbd8e','metal')
  }
 }
 for(let s of sides)b.box(s*4.929,1.919,.56,.267,3.838,.732,'#a29586','stone')
 b.rect(0,.314,core,.318,'门廊玻璃门',3.91,-.41)
}
