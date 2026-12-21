import {nearCrossing} from './crossings.js'
// Details follow the grade of the visible triangulation. Ornament, pole spacing
// and planting species are interpreted from street and aerial photography.
import {campusData as data,guishan as G,baichuan as B,localFrame,ground,surface,tileAt} from './survey.js'
import {pi,cs,sn} from './geometry.js'
const sides=[-1,1]
function ribbon(b,a,c,width,shade,offset=.019,mat='plain'){
 const dx=c[0]-a[0],dz=c[1]-a[1],d=Math.hypot(dx,dz)
 if(d<.07)return
 const n=Math.ceil(d/1.58),u=width*.5*dz/d,v=-width*.5*dx/d
 function at(t,s){
  const x=a[0]+dx*t+s*u,z=a[1]+dz*t+s*v
  return [x,surface(x,z)+offset,z]
 }
 let prev=[at(0,-1),at(0,1)]
 for(let k=1;k<=n;k++){
  const next=[at(k/n,-1),at(k/n,1)]
  b.quad(prev[0],next[0],next[1],prev[1],shade,mat,null,false,[0,1,0])
  prev=next
 }
}
function pole(b,f,i,v,scale=1,solar=false){
 const [x,z]=f.p(i,v)
 f=localFrame([x,z,f.a*180/pi,surface(x,z)])
 f.apply(b)
 const h=6.71*scale
 b.pole(0,h*.48,0,.092,h*1.04,'#c1c4c3','metal',.054,8)
 b.pole(0,.42,0,.176,.868,'#29564c','metal',.117,8)
 b.pole(0,.89,0,.14,.086,'#3f6151','metal',.123,8)
 b.rect(0,0,.314,.314,'挑臂路灯',h+.29)
 for(let s of sides){
  b.rod([0,h-.85,0],[s*.731,h-.573,0],.057,'#d6d5cd','metal')
  b.rod([s*.731,h-.573,0],[s*1.21,h-.552,0],.048,'#c8cac7','metal')
  b.box(s*1.374,h-.532,0,.837,.124,.343,'#667a7d','metal',0,0,.068*s)
  b.box(s*1.374,h-.61,0,.812,.049,.309,'#ffecd4','light')
  if(solar)b.box(s*.527,h+.081,0,.963,.092,.585,'#435d71','metal',.1,-.21)
 }
 b.worldLamp(0,h-.63,0,1,'post')
 b.frameAt(0,0,0)
}
export function streets(b){
 b.zone('10 贵山校区｜门前路、排水沟与停车线')
 // Warm granite joint bands along the Guishan axis.
 for(let z of [523,526,529,575,578])for(let s=0;s<8;s++){
  let x=448+s*26
  ribbon(b,G.p(x,z+.052*(x-448)),G.p(x+25.63,z+.052*(x+25.63-448)),.135,'#978977',.024)
 }
 for(let j=0;j<6;j++){
  const x=703+31.35*j,v=799+.066*(x-677)
  pole(b,G,x,v-6.89,1.13,true)
  if(j%2||j===0)pole(b,G,x+12.46,v+9.06,.984,true)
 }
 b.zone('10 双校区｜车道边带、雨水口和井盖')
 // Keep storm inlets and lane borders off paved bridge ramps and junctions.
 for(const d of data.lines){
  if(d.t||!['road','street','service'].includes(d.k)||['G014','G016','G179','G181'].includes(d.id))continue
  const primary=['G001','G017','G019','G020','B058','B059','B060','B061','B063','W111','W112'].includes(d.id)
  const service=d.k==='service'
  let distance=0,drain=24,manhole=31
  for(let j=1;j<d.p.length;j++){
   const [ax,az]=d.p[j-1],[cx,cz]=d.p[j],dx=cx-ax,dz=cz-az,l=Math.hypot(dx,dz)
   if(l<.02)continue
   const c=dx/l,s=dz/l
   function xy(t,off=0){return [ax+t*c-s*off,az+t*s+c*off]}
   const clear=(p,r)=>data.lines.every(o=>{
    if(o===d||o.t||o.k==='walk')return true
    for(let k=1;k<o.p.length;k++){
     const [x,z]=o.p[k-1],u=o.p[k][0]-x,v=o.p[k][1]-z,R=o.w*.5+r
     if(Math.abs(x-p[0])>Math.abs(u)+R||Math.abs(z-p[1])>Math.abs(v)+R)continue
     const t=Math.max(0,Math.min(1,((p[0]-x)*u+(p[1]-z)*v)/(u*u+v*v||1)))
     if((x+u*t-p[0])**2+(z+v*t-p[1])**2<R*R)return false
    }
    return true
   })
   for(;drain<=distance+l;drain+=primary?32.47:service?51.5:41.1){
    const t=drain-distance
    if(d.n==='北门内环路'&&drain<55)continue
    for(const side of sides){
     const u=side*(d.w*.5-.253),p=xy(t,u)
     if(!clear(p,1.63)||nearCrossing(...p,3.8))continue
     if(surface(...p,true)!=='asphalt')continue
     // Every corner follows the actual grade, including the slots.
     const point=(m,q,h)=>{
      const [x,z]=xy(t+m,u+q)
      return [x,surface(x,z)+h,z]
     }
     const panel=(x,len,r,h,col)=>b.quad(point(x-len,r,h),point(x+len,r,h),
      point(x+len,-r,h),point(x-len,-r,h),col,'metal')
     panel(0,.443,.192,.027,'#545859')
     for(let k=-5;k<=5;k++)panel(k*.072,.019,.147,.032,'#232a2a')
    }
   }
   for(;manhole<=distance+l;manhole+=93.343){
    const p=xy(manhole-distance,(j%2?-1:1)*d.w*.207)
    if(!clear(p,1)||nearCrossing(...p,3.8))continue
    if(surface(...p,true)!=='asphalt')continue
    const point=(r,k,h)=>{
     const x=p[0]+r*cs((k+.5)*pi/8),z=p[1]+r*sn((k+.5)*pi/8)
     return [x,surface(x,z)+h,z]
    }
    for(let k=0;k<16;k++){
     b.quad(point(.382,k,.021),point(.329,k,.022),point(.329,k+1,.022),point(.382,k+1,.021),'#88837b','metal')
     if(k<7)b.quad(point(.329,k,.022),point(.329,15-k,.022),point(.329,14-k,.022),point(.329,k+1,.022),'#575c5d','metal')
    }
   }
   for(let r of sides){
    const steps=Math.max(1,Math.ceil(l/4.8))
    for(let k=0;k<steps;k++){
     const t=k*l/steps,U=r*(d.w*.5-.132)
     if(d.n==='北门内环路'&&distance+t<52)continue
     if(!clear(xy(t+.5*l/steps,U),2.13))continue
     if(surface(...xy(t+.5*l/steps,U),true)!=='asphalt')continue
     ribbon(b,xy(t,U),xy(t+l/steps,U),service?.148:.221,service?'#858781':'#94928b',.014)
    }
   }
   distance+=l
  }
 }
 b.zone('10 百川广场｜红色石带与中轴铺地')
 // Pale stone and a sinuous red inlay cross two sections of the
 // pedestrian square. They terminate before each motor road.
 function axialBand(base,delta,k,r,w,col,h=0.022){
  for(let [a,d] of [[102.4,201.1],[212.8,301.7]]){
   for(let z=a;z<d;z+=1.223){
    const at=v=>B.p(base+delta*sn((v-k)*r),v)
    ribbon(b,at(z),at(Math.min(d,z+1.229)),w,col,h,'stone')
   }
  }
 }
 const dark='#8e8581',amber='#c8aca1',red='#bd8875'
 axialBand(1156.2,0,0,0,1.651,dark)
 axialBand(1156.2,0,0,0,.921,'#aaa39e',.031)
 for(let x of [1147.88,1164.16]){
  axialBand(x,0,0,0,.228,'#bfb7af')
  axialBand(x+.656,0,0,0,.125,'#b9b0a8')
 }
 for(let i=0;i<44;i++){
  const v=106.13+i*4.42
  if(v>198&&v<217)continue
  const x=1156.2+5.224*sn((v-147.4)*.057)
  const w=1.346+.55*cs(i*.61)
  ribbon(b,B.p(x,v-1.011),B.p(x,v+1.011),w,'#a38e7d',.033,'stone')
 }
 for(let d of [-1,1])axialBand(1156.2+d*1.314,5.224,147.4,.057,.38,amber,.037)
 axialBand(1156.2,5.224,147.4,.057,1.139,red,.043)
 for(let i of [106,136.96,164.08,193.6,218.4,246.25,274.12,301.43]){
  for(let v of [i,i+1.328])ribbon(b,B.p(1111.36,v),B.p(1192.854,v),.185,'#afa9a2',.036,'stone')
 }
 for(let x of [1135.3,1176.45]){
  for(let z of [111.75,140.15,167.27,221.68,249.46,277.28]){
   for(let s of sides){
    const xx=x+4.867*s,v=z+11.015*(1+s)
    ribbon(b,B.p(xx,z),B.p(xx,z+22.03),.345,'#c5bbad',.047,'stone')
    ribbon(b,B.p(x-4.99,v),B.p(x+4.99,v),.345,'#c5bbad',.047,'stone')
   }
  }
 }
 b.zone('05 近悦湖｜扇形观景平台与树池')
 // The inner landing is wider than the bridge. Dark inlays radiate
 // across the curved pavement, disappearing before the coping.
 const at=(a,r)=>B.p(1151.2+Math.sin(a)*r,424.1+Math.cos(a)*r)
 for(let i=-7;i<=7;i++){
  const a=i*.042
  ribbon(b,at(a,62.2),at(a,74.02),.32,'#b3b1ac',.022)
 }
 for(let r of [62.19,63.47,73.48]){
  for(let i=-20;i<20;i++)ribbon(b,at(i*.01474,r),at((i+1)*.01474,r),.316,'#aaa6a0',.032)
 }
 for(let k=-6;k<=6;k++){
  const a=k*.047,[x,z]=at(a,73.21),y=surface(x,z)
  if(y<-27.63)continue
  b.box(x,y+.413,z,.151,.831,.158,'#a9b4b4','metal')
  b.box(x,y+.854,z,.21,.091,.214,'#d2cfbb','stone')
  b.rect(x,z,.173,.18,'岸边石柱',y+.911,y-.21)
 }
 for(let q of [[1106,423],[1124,455],[1178,449],[1140,480],[1166,480],[1190,469]])pole(b,B,...q,1.05)
 // Pale kerb caps along the water-facing entrance garden.
 for(let s of sides)for(let j of [0,1]){
  const x=1149.9+s*(11.64+8.68*j)
  ribbon(b,B.p(x,451),B.p(x,474),.192,'#f1ebdc',.026)
 }
}
