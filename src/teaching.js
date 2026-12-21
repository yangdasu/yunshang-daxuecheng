// Public side faces of the teaching bars in front of Siya Library.
// Meter dimensions come from the plan. The sash divisions, belt colours,
// pitched transverse dormers and corridor detail are photograph estimates.
import {localFrame} from './survey.js'
import {pi,cs,sn} from './geometry.js'
const sides=[-1,1],plaster='#fff9e8',warm='#fff1d2',sill='#d39776',
      frame='#495056',buff='#bfb7a1',lattice='#e6a386',tile='#ccd4d9',
      red='#b14e42',dark='#4a4242',shade='#8e9390',white='#ffffff'
function sash(b,x,y,z,w,h,i,extra=0){
 const j=(Math.abs(i)%4)*.25,v=(Math.abs(i)%2)*.5
 b.front(x,y,z,w+.17,h+.14,'#564f4c','plain')
 b.front(x,y,z+.014,w,h,extra?'#f4eee8':'#e6e4df',i%37===18?'warmglass':'atriumglass',0,[j,v,j+.25,v,j+.25,v+.487,j,v+.487],.08)
 if(w>1.61){
  b.front(x,y+h*.203,z+.025,w,.064,frame)
  b.front(x,y,z+.027,.067,h,frame)
 }
 if(w>3.08)for(let s of sides)b.front(x+s*w*.25,y,z+.032,.049,h,frame)
 if(extra){
  b.box(x,y-h*.5-.051,z+.11,w+.26,.095,.262,'#adaea6','concrete')
  b.box(x,y+h*.5+.059,z+.072,w+.27,.109,.179,'#e2d6bb','limestone')
 }
}
function bay(b,x,base,z,w,H,j,i,deep=false,end=false){
 const y=base+H*(j+.56),tall=H*(j?.506:.55)
 // Returns around the window and a recessed head below the lintel.
 const outer=z+.217,back=z+.071
 for(const side of sides){
  const edge=x+side*(w/2+.034)
  b.front(edge,y,(back+outer)/2,outer-back,tall+.055,'#b6aa98','stone',-side*pi/2)
  b.front(edge+side*.044,y,outer,.091,tall+.108,plaster,'limestone')
  b.front(edge+side*.089,y,(back+outer)/2,outer-back,tall+.065,'#d2c9b4','stone',side*pi/2)
 }
 const top=y+tall/2+.027,l=x-w/2-.123,r=x+w/2+.123
 b.quad([l,top,back],[r,top,back],[r,top,outer],[l,top,outer],'#a69c90','stone')
 b.front(x,top+.044,outer,w+.247,.09,plaster,'limestone')
 if(j!==0){
  b.front(x,y-tall*.5-.426,z+.024,w+.07,.86,red,'stucco',0,[0,0,w/2,0,w/2,.7,0,.7],.195)
  b.front(x,y-tall*.5-.836,z+.049,w+.12,.073,'#d59273')
 }
 sash(b,x,y,z+.054,w,tall,17*j+i,deep&&!end)
 if(!deep||end){
  b.plane(x,y-tall/2,z+.147,w+.198,.237,'#e4d7c4','stone')
  b.front(x,y-tall/2-.063,z+.265,w+.198,.126,'#c6b8a2','stone')
 }
 if(!j&&deep){
  b.box(x,.61,z+.122,w+.132,.176,.284,'#d6d3bd','stone')
  b.box(x,.726,z+.122,w+.193,.073,.303,white,'snow')
 }
}
// Short hipped lower slopes, with the top triangle closed by a red
// spandrel. The white lattice follows the incline of the triangular panel.
export function gablePanel(b,A,B,C){
 b.quad(A,B,C,C,'#bc433b','stucco',null,true)
 const blend=(a,d,t)=>a.map((q,i)=>q+(d[i]-q)*t)
 const mid=blend(A,B,.5),n=Math.max(2,Math.floor(Math.hypot(A[0]-B[0],A[2]-B[2])/4.6))
 for(let k=1-n;k<n;k++){
  const pt=blend(A,B,.5+.5*k/n)
  b.bar(pt,blend(C,k<0?A:B,Math.abs(k/n)),.088,lattice,'stone')
 }
 for(let k of [.05,.49])b.bar(blend(A,C,k),blend(B,C,k),.092,lattice,'stone')
 b.bar(A,C,.186,frame,'metal')
 b.bar(B,C,.186,frame,'metal')
 b.bar(A,B,.153,sill,'stone')
 b.bar(mid,C,.116,lattice,'stone')
}
function crossRoof(b,x,y,z,w,d,r,deep){
 const front=z+1.87,back=z-d,S=w*.5
 const a=[x-S,y,front],c=[x+S,y,front],top=[x,y+r,front-.88],left=[x-S,y,back],right=[x+S,y,back],rear=[x,y+r,back]
 const l=[x-S*.83,y+.26*r,front-.88],q=[x+S*.83,y+.26*r,front-.88]
 b.box(x,y-.301,(front+back)*.5,w+.18,.565,front-back,'#e7d9bd','limestone')
 b.box(x,y-.137,(front+back)*.5,w+.27,.218,front-back+.17,'#bd5342','stucco')
 b.box(x,y-.005,(front+back)*.5,w+.31,.096,front-back+.21,frame,'metal')
 b.quad(a,c,q,l,tile,'roof',null,true)
 gablePanel(b,l,q,top)
 b.quad(left,a,l,rear,tile,'roof',null,true);b.quad(l,top,rear,rear,tile,'roof',null,true)
 b.quad(c,right,rear,q,tile,'roof',null,true);b.quad(q,rear,top,top,tile,'roof',null,true)
 b.quad(right,left,rear,rear,'#d1bc9d','stone',null,true)
 for(let [u,v] of [[a,l],[c,q],[top,rear]])b.bar(u,v,.158,frame,'metal')
 if(deep)b.box(x,y+r+.045,front-.866,.273,.257,.418,frame,'metal')
}
function teachingFront(b,def,doors){
 const [x,z,a,w,d]=def.b[0]
 const f=localFrame([x,z,a,def.y]);f.apply(b,0,d/2)
 const H=def.h/5,hand=def.id==='G13'?1:-1
 const half=w*.5,port=6.38,span=(half-port-.78)/6
 b.box(0,.51,.187,w-.062,1.23,.389,'#a6a7a1','stone')
 for(let s of sides){
  const run=span*6
  b.box(s*(port+run*.5),H*.512,.213,run,.987*H,.416,'#b9bab3','stone')
  for(let k=0;k<6;k++){
   let X=s*(port+span*(k+.5))
   for(let j=0;j<5;j++)bay(b,X,0,j?0:.415,span*(k===5?.647:.655),H,j,k+12+s,true)
   b.front(X,def.h-.708,.071,span*.691,.733,'#463a33','wood')
   for(let i of [-1,0,1])b.front(X,def.h-.691+.196*i,.093,span*.672,.044,'#90765c')
  }
  for(let k=0;k<=6;k++){
   let X=s*(port+span*k)
   b.box(X,def.h*.493,.278,k===6?1.041:.832,def.h*.987,.61,plaster,'limestone')
   b.box(X,H*.48,.43,k===6?1.086:.918,.98*H,.618,'#abaa9e','stone')
   b.box(X,.439,.451,k===6?1.102:1.024,.9,.733,'#8d9294','stone')
   b.box(X,H+.014,.51,1.17,.261,.75,'#c8c4b6','stone')
  }
  for(let y of [H,def.h-1.27]){
   b.box(s*(port+run*.5),y+.031,.39,run+.81,.246,.432,plaster,'limestone')
  }
 }
 // A projecting frame makes the two stacks of railings read as an
 // open gallery even though the classrooms have no modelled interior.
 const rampart=-hand*2.98,landing=hand*2.28
 b.box(0,def.h*.492,.123,12.47,def.h*.984,.254,'#787673','stucco')
 for(let a of [-5.72,-.68,5.63]){
  let x=hand*a
  b.box(x,def.h*.51,1.225,1.176,def.h*1.02,2.463,plaster,'limestone')
  b.box(x,.552,1.3,1.202,1.106,2.447,'#a4a6a0','stone')
  b.rect(x,1.225,1.18,2.47,'教学楼门廊',def.h)
 }
 b.box(rampart,H*3.02,1.194,4.14,H*3.82,2.35,warm,'limestone')
 b.front(rampart,H*3.03,2.39,2.663,H*3.48,'#9d3630','stucco')
 for(let i=-6;i<=6;i++)b.box(rampart+i*.205,H*3.03,2.455,.089,H*3.46,.107,i%3?'#ab3835':'#ba493d','metal')
 for(let k=1;k<5;k++){
  let y=H*k
  b.box(landing,y,1.38,5.32,.31,2.79,warm,'stone')
  b.box(landing,y+.171,1.38,5.32,.051,2.79,white,'snow')
  b.box(landing,y+1.203,2.392,5.51,.1,.119,frame,'metal')
  b.box(landing,y+.49,2.36,5.63,.1,.103,shade,'metal')
  for(let i=-12;i<=12;i++)b.front(landing+i*.211,y+.721,2.374,.042,.967,'#5c5956')
  sash(b,landing,y+1.637,.263,3.09,2.56,k*11)
 }
 doors(b,0,.001,.289,4,2.31)
 b.rect(0,.13,10.51,.28,'教学楼入口玻璃门',4.03,-.61)
 b.box(0,4.065,1.681,12.92,.338,3.561,'#d5cbbb','stone')
 b.box(0,4.282,1.681,13.03,.091,3.68,white,'snow')
 b.box(0,3.832,3.199,12.836,.193,.651,'#bb9e7e','metal')
 for(let t=-2;t<=2;t++){
  b.box(t*1.91,3.859,1.907,1.14,.135,.221,'#fee3bb','light')
  if(!(t%2))b.worldLamp(t*1.92,3.68,2.7,.711,'post')
 }
 b.rect(0,1.691,12.92,3.573,'教学楼雨棚',4.38,3.659)
 b.box(0,def.h-.343,1.317,12.79,.922,2.733,plaster,'limestone')
 crossRoof(b,0,def.h+.545,1.851,14.774,12.92,2.57,true)
 b.frameAt(0,0,0)
}
export function mainTeaching(b,def,doors){
 if(def.id==='G13'||def.id==='G14')teachingFront(b,def,doors)
}
export function teachingWall(b,def,a,d,lo,hi,w,H,doors){
 const [ox,oz,ang,width,depth]=def.b[0]
 const [u,v]=localFrame([ox,oz,ang]).local((a[0]+d[0])*.5,(a[1]+d[1])*.5)
 const axis=def.id==='G13'||def.id==='G14'
 if(axis&&Math.abs(u)<.16&&Math.abs(v-depth*.5)<.13&&Math.abs(w-width)<.07)return
 const count=Math.max(1,Math.round((w-1.33)/(w>57?4.76:w>38?4.91:5.04)))
 const span=(w-1.37)/count,h=(hi-lo)*H
 const end=w<24.2,door=count>6&&!lo,deep=axis&&lo===0&&v>4.93&&end
 if(!lo)b.box(0,1.576,.061,w-.092,3.49,.133,'#b5b7b3','stone')
 for(let k=0;k<count;k++){
  const x=(k+.5-count*.5)*span
  const narrow=end&&(k===1||count>3&&k===count-2)
  let W=span*(narrow?.354:k%4===1?.733:end?.748:.682)
  for(let j=lo;j<hi;j++){
   if(!j&&door&&Math.abs(x)<span*.883)continue
   bay(b,x,-lo*H,j?0:.134,W,H,j,k+Math.round(ox),deep,end)
  }
 }
 if(door){
  let n=count%2===0?4:2
  doors(b,0,0,.178,n,span*.41)
  let breadth=n*span*.45+1.69
  b.box(0,3.93,1.125,breadth,.36,2.45,'#d4c4aa','stone')
  b.box(0,4.141,1.125,breadth+.14,.091,2.51,white,'snow')
  b.rect(0,1.125,breadth,2.45,'教学楼次入口顶',4.2,3.68)
 }
 if(w>9.3){
  for(let k=0;k<=count;k++){
   const x=(k-count*.5)*span
   b.box(x,h*.5,.139,k===0||k===count?.791:.59,h,.29,plaster,'limestone')
   if(!lo)b.box(x,1.889,.149,.721,3.812,.324,'#b4b9b9','stone')
  }
 }
 if(hi===def.n||hi===4&&end)b.box(0,h-.331,.21,w,.334,.473,'#e7dbc2','stone')
}
