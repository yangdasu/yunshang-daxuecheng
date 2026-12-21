// The exterior at the former Huaxi site shows two independent volumes:
// a circular shell behind the stone entry and a raised, narrow auditorium.
// The present-day names are drawn separately from the historic photographs.
import {dossier,localFrame,baichuan as B,ground} from './survey.js'
import {pi,sn,cs} from './geometry.js'
const S=[-1,1],ivory='#f3f2ec',pearl='#fcfbf9',shadow='#a9a8a4',brown='#68504a',snow='#ffffff',stone='#c9c3b5',metal='#707574'

function cap(b,x,y,z,w,d,col=stone){
 b.box(x,y-.135,z,w,.28,d,col,'stone')
 b.box(x,y+.043,z,w+.14,.077,d+.14,snow,'snow')
}
function band(b,x,y,z,w,h,n,rows=1,tex='atriumglass',shade=pearl){
 b.front(x,y,z,w+.11,h+.119,'#38444c')
 b.front(x,y,z+.016,w,h,shade,tex,0,[0,0,n/8,0,n/8,rows*.5,0,rows*.5],.22)
 for(let i=0;i<=n;i++)b.front(x+(i/n-.5)*w,y,z+.038,.077,h,'#44575e')
 for(const s of S)b.box(x+s*w*.5,y,z+.052,.097,h+.102,.163,metal,'metal')
 b.plane(x,y-h/2,z+.153,w+.15,.289,stone,'stone')
 b.front(x,y-h/2-.048,z+.297,w+.15,.096,'#89918f','metal')
 for(let j=0;j<=rows;j++)b.front(x,y+(j/rows-.5)*h,z+.046,w,.117,'#94a0a4','metal')
}
function drum(b){
 const H=15.97,R=31.57,count=84
 function slice(y,r,h,t,mat){
  const at=(i,k)=>[(r)*sn(i*2*pi/count),y+k*h/2,Math.min(29.91,r*cs(i*2*pi/count))]
  const top=[0,y+.5*h,0],bot=[0,y-.5*h,0]
  for(let i=0;i<count;i++){
   const l=at(i,-1),a=at(i,1),c=at(i+1,1),d=at(i+1,-1)
   b.quad(l,d,c,a,t,mat)
   b.quad(top,a,c,c,t,mat)
   b.quad(bot,d,l,l,t,mat)
  }
 }
 slice(H*.5-.52,R,H+1.04,'#efeeeb','limestone')
 slice(.11,R+.05,1.39,'#777476','stone')
 for(let i=0;i<count;i++){
  const a=(i+.5)*pi*2/count,dx=sn(a),dz=cs(a)
  if(dz>.44&&Math.abs(dx)<.864||dz<-.79&&Math.abs(dx)<.507)continue
  b.frameAt(R*dx,0,R*dz,a)
  for(let j=0;j<2;j++){
   let y=3.22+j*5.52
   band(b,0,y,.014,1.51,3.37,2,1,'glass')
   b.box(0,y-1.751,.053,1.84,.16,.26,ivory,'limestone')
  }
  if(i%3===0)b.box(1.042,6.64,.009,.21,13.206,.291,ivory,'stone')
  b.front(0,13.038,.026,2.409,1.71,'#deddda','skyglass')
 }
 b.frameAt(0,0,0)
 for(let [y,h,r,c] of [[11.74,.54,.428,ivory],[14.062,.474,.553,pearl],[15.249,.266,.768,pearl],[15.529,.52,.38,'#bababa'],[16.11,.331,.37,'#898782']])slice(y,R+r,h,c,'stone')
 slice(16.308,R+.39,.096,snow,'snow')
 // Inscribed cells follow the wall. A thin tangential ring closes the
 // curved external faces for walking and drone collision.
 for(let k=0;k<29;k++){
  const r=R/14.5,x=(k-14)*r,z=Math.min(29.9,Math.sqrt(R*R-(Math.abs(x)+r*.5)**2))
  if(z>.1)b.rect(x,0,r,2*z,'群学讲堂圆翼',H+.27,-1.24)
 }
 for(let k=0;k<count;k++){
  const a=(k+.5)*pi*2/count
  if(cs(a)>.94)continue
  b.frameAt((R-.45)*sn(a),0,(R-.45)*cs(a),a)
  b.rect(0,0,2.411,.93,'群学讲堂弧墙',H+.28,-1.31)
 }
 b.frameAt(0,0,0)
}
function hall(b,def,doors){
 b.origin(localFrame(dossier.lecture))
 drum(b)
 const H=def.h
 b.box(.75,10.18,-1.957,33,21.78,64.49,'#c9bdb5','stone')
 b.rect(.75,-1.957,33,64.49,'群学讲堂舞台及观众厅',23.18,-1)
 // Back service wall and high windows above the side shell.
 for(let s of S){
  b.frameAt(.75+s*16.53,0,-2.05,s*pi*.5)
  for(let i=-6;i<=6;i++){
   let x=i*4.72
   b.front(x,18.49,.056,3.59,2.32,ivory,'skyglass')
   b.box(x+2.184,18.54,.061,.375,4.7,.397,pearl,'stone')
   if(Math.abs(i)>5)for(let j=0;j<3;j++)band(b,x,3.4+j*4.51,.043,2.66,2.82,3)
  }
 }
 b.frameAt(.75,0,-34.219,pi)
 for(let i=-3;i<=3;i++)for(let k=0;k<3;k++){
  if(i===0&&k===0)continue
  band(b,i*4.21,3.19+k*5.47,.052,2.43,2.75,3)
 }
 doors(b,0,0,.075,2,2.04)
 cap(b,0,4.372,.92,7.39,2.56)
 b.frameAt(0,0,0)
 b.box(.75,20.99,-.91,33.64,.26,66.6,'#c3b4a7','stone')
 cap(b,.75,21.15,-.91,33.77,66.894,'#6a6860')
 for(let s of S){
  b.plane(.75+s*11.441,21.196,-.91,8.69,64.16,'#af5f44','stucco')
  b.box(.75+s*16.43,21.361,-.91,.241,.82,66.1,pearl,'limestone')
 }
 b.box(.51,21.666,-.858,13.89,1.01,65.6,'#564f4a','metal')
 b.rect(.51,-.858,13.94,65.6,'群学讲堂采光顶',23.28,20.63)
 for(let k=-2;k<=2;k++){
  const z=1.44+k*4.52
  for(let s of S){
   b.box(.61,22.536,z+s*1.055,13.68,.19,2.256,pearl,'skyglass',0,s*.402)
   b.box(.61,22.616,z+s*1.055,13.718,.113,2.23,snow,'snow',0,s*.402)
  }
  b.box(.61,23.011,z,13.87,.114,.181,ivory,'metal')
 }
 // Secondary front wall, expressed in the photograph as a line of slits.
 b.box(0,9.2,18.385,54.62,19.44,15.77,pearl,'limestone')
 b.rect(0,18.385,54.62,15.77,'群学讲堂侧厅',19.16,-1.12)
 cap(b,0,19.04,18.385,55.13,16.3)
 for(const s of S){
  for(let k=0;k<5;k++){
   const x=s*(21.806+k*1.081)
   band(b,x,10.821,26.301,.512,11.69,1,4,'skyglass')
   b.box(x+.479*s,10.613,26.472,.281,12.34,.426,pearl,'limestone')
  }
  b.frameAt(s*27.34,0,18.31,s*pi/2)
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)band(b,(i-1)*4.521,3.171+j*5.2,.021,2.327,3.21,3,1,'glass')
 }
 b.frameAt(0,0,0)
 b.box(0,10.231,27.53,42.018,22.381,5.72,pearl,'limestone')
 b.rect(0,27.53,42.018,5.72,'群学讲堂主墙',21.694,-1.1)
 for(let s of S){
  let x=s*15.258
  b.box(x,10.271,31.16,11.509,22.54,4.901,pearl,'limestone')
  b.rect(x,31.16,11.509,4.901,'群学讲堂正立面',21.817,-1.08)
  band(b,x-s*.891,9.214,33.65,4.884,13.579,4,4,'atriumglass','#d6ebe6')
  for(let j of [-1,1])b.box(x-s*.891+j*2.5,9.21,33.772,.133,13.693,.37,'#acb2a9','metal')
  // Stone surround with a recessed inscription panel.
  b.box(s*8.999,10.22,31.862,1.09,22.565,3.522,'#aba9a6','tilewall')
  b.rect(s*8.999,31.862,1.09,3.522,'群学讲堂门框',21.84,-1.1)
 }
 b.box(0,19.749,31.86,18.81,3.526,3.486,'#b7b6b4','tilewall')
 b.box(0,14.189,30.869,16.867,7.451,2.682,pearl,'limestone')
 b.front(0,13.748,32.226,9.765,2.624,snow,'hallType')
 cap(b,0,21.617,29.535,42.077,8.183,ivory)
 b.box(0,-.093,31.792,16.98,.232,3.844,'#b9b5ac','stone')
 band(b,0,5.563,30.469,16.87,9.814,14,3,'atriumglass','#d2e1dd')
 doors(b,0,.11,30.544,6,2.153)
 b.rect(0,30.43,17,.21,'群学讲堂玻璃门',11.71,-1.2)
 for(let i of [-6.75,-3.47,3.47,6.75]){
  b.pole(i,5.259,32.215,.458,10.494,'#dedbd6','stone',.447,14)
  for(let t of [.247,10.13])b.pole(i,t,32.215,.572,.443,'#e2ddd4','stone',.56,14)
  b.rect(i,32.215,1.02,1.02,'群学讲堂圆柱',10.72,-.32)
 }
 for(let i=-2;i<=2;i++)b.box(i*2.957,10.421,31.706,.428,.091,.441,'#ffeecc','light')
 b.origin(null)
}
function admin(b,def,doors){
 b.origin(localFrame(dossier.admin))
 const H=def.h,step=3.445
 // 12 rows on the principal face, shorter east annex, high central bay.
 b.box(0,H/2-.54,0,72.46,H+1.08,12.8,ivory,'limestone')
 b.rect(0,0,72.46,12.8,'崇实楼',H+.8,-1.52)
 b.box(0,.477,0,72.541,1.51,12.88,'#867d77','stone')
 cap(b,0,H+.046,0,72.84,13.315)
 b.box(0,H+.168,0,71.96,.46,12.69,'#aaa59d','concrete')
 b.plane(0,H+.438,0,71.96,12.69,snow,'snow')
 for(let s of S){
  let x=22.049*s
  b.box(x,18.44,6.981,14.79,39.22,1.226,'#675350','tilewall')
  b.rect(x,6.981,14.79,1.34,'崇实楼石材立面',38.11,-1)
  band(b,x,17.277,7.605,7.61,32.54,9,9,'atriumglass','#ceddfa')
  b.box(x,35.872,7.61,3.451,3.486,.18,'#afb2b2','tilewall')
  for(let j=0;j<10;j++)b.box(x,j*3.56+1.377,7.721,7.71,.091,.159,'#6591a3','metal')
  for(let z of [6.524,-6.524])for(let j=0;j<12;j++){
   const y=1.899+j*step
   let xs=j<11?[11.78,32.44]:[3.77,8.95,14.26,19.63,24.71,30.216]
   if(z<0)xs=[11.38,15.966,20.48,25.008,29.62,34.122]
   for(let t of xs){
    const width=z<0?3.22:j<11?3.92:3.293
    b.front(t*s,y,z,width,2.409,ivory,'glass',z>0?0:pi,[0,0,.5,0,.5,.5,0,.5],.071)
    b.front(t*s,y,z*1.004,.137,2.425,'#fffcef','metal',z>0?0:pi)
   }
  }
  b.box(s*35.72,19.1,6.74,.91,38.2,1.07,'#e8e9e6','limestone')
  cap(b,s*22.35,38.093,6.891,27.269,1.33,'#e6e2d5')
  b.frameAt(s*36.26,0,0,s*pi*.5)
  for(let k=0;k<3;k++)for(let j=0;j<12;j++)band(b,(k-1)*3.69,j*step+1.928,.027,2.417,2.58,3,1,'glass')
  b.frameAt(0,0,0)
 }
 // Vertical central bay and the independent canopy.
 b.box(0,21.742,.318,17.28,45.368,13.76,'#c5cdd0','tilewall')
 b.rect(0,0,17.28,14.396,'崇实楼中部塔楼',45.029,-1.15)
 b.box(0,H+1.3,-.291,17.324,2.988,18.848,'#c1c9cd','tilewall')
 b.box(0,20.899,-7.853,17.28,43.797,3.33,'#e5e3e1','stone')
 b.rect(0,-7.853,17.28,3.33,'崇实楼后塔',45.011,-1.15)
 cap(b,0,44.563,-.29,17.49,19.12,'#b4bdc0')
 b.frameAt(0,0,-9.545,pi)
 for(let j=-1;j<=1;j++)band(b,j*4.66,21.775,.066,3.81,40.821,3,11)
 b.frameAt(0,0,0)
 for(let s of S){
  const x=s*6.516
  b.box(x,21.717,8.134,4.32,44.98,2.564,'#c2c9cf','limestone')
  b.rect(x,8.134,4.32,2.564,'崇实楼门厅',44.98,-1.27)
  band(b,3.099*s,22.547,7.227,1.988,30.862,2,9,'glass')
  for(let k=0;k<9;k++)b.box(s*3.042,7.44+k*step,7.371,2.31,.626,.313,'#ced1d3','tilewall')
  b.box(s*2.836,40.694,7.727,1.914,4.673,1.22,'#c3c7cb','tilewall')
  for(let i of [1,2,3,4,5,6])b.front(x,i*6.181,9.439,4.231,.103,'#9da7ae')
  b.box(s*5.338,3.763,9.381,1.674,7.63,1.745,'#969996','stone')
  b.rect(s*5.338,9.381,1.674,1.745,'门廊柱',7.63)
 }
 for(let s of S){
  b.box(10.436*s,3.038,11.559,.863,6.192,.894,'#b9afa2','stone')
  b.rect(10.436*s,11.559,.863,.894,'崇实楼雨棚柱',6.227,-.41)
 }
 b.box(0,24.713,8.054,3.866,36.319,2.23,'#48464a','stone')
 band(b,0,24.621,9.185,3.064,35.31,4,10,'atriumglass','#c9dbf8')
 b.box(0,42.405,9.177,7.5,.581,1.71,'#c8b590','metal')
 b.box(0,42.822,9.177,7.7,.239,1.827,snow,'snow')
 b.box(0,6.856,9.814,23.43,1.71,5.781,'#806961','stone')
 cap(b,0,7.851,9.811,23.66,5.826,stone)
 b.rect(0,9.814,23.55,5.781,'崇实楼雨棚',8,6.011)
 b.front(0,8.581,12.63,6.07,1.71,pearl,'chongType')
 band(b,0,3.127,7.226,8.95,5.9,9,2,'skyglass')
 doors(b,0,.045,7.325,4,2.184)
 b.rect(0,7.31,9.98,.21,'崇实楼玻璃门',7.71,-.326)
 for(let x of [-8,-4,0,4,8]){
  b.box(x,5.965,11.015,1.76,.095,.236,'#fff3cf','light')
  b.worldLamp(x,5.8,11,.69,'post')
 }
 b.origin(null)
 // The roof to the southeast is at lower level in the aerial view.
 for(const [x,z,a,w,d,n]of def.b.slice(2)){
  const f=localFrame([x,z,a,def.y])
  b.origin(f)
  b.box(0,5.125,0,w,11.51,d,'#dedcd1','limestone')
  cap(b,0,11.053,0,w+.781,d+.781,'#b8afa5')
  b.rect(0,0,w,d,'崇实楼附楼',11.19,-1.27)
  for(let s of S)for(let k=0;k<2;k++){
   b.frameAt(k?s*w*.5:0,0,k?0:s*d*.5,k?s*pi*.5:s>0?0:pi)
   for(let j=0;j<3;j++)band(b,0,1.898+3.504*j,.052,(k?d:w)-2.07,2.193,Math.ceil((k?d:w)/1.574),1,'glass')
  }
  b.origin(null)
 }
}
export function civic(b,def,doors){
 if(def.id==='B01')hall(b,def,doors)
 else admin(b,def,doors)
}
