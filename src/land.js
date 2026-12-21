import {laneDashes} from './junctions.js'
import {paintCrossings} from './crossings.js'
import * as T from 'three'
import {unzlibSync} from 'three/examples/jsm/libs/fflate.module.js'
import vergeShade from '../spatial/verge-shade.json'
import {pi,cs,sn,rnd} from './geometry.js'
import {shoreDecks,plane,ridges,localFrame,campusData as data,ground,surface,guishan as G,baichuan as B,bendSite,northArm,eastArm,bendWidth,bendHalf,woodSite,woodEdge,woodFoot,woodEnd,rampY,bridgeSite,west as W} from './survey.js'
const white='#fff',stone='#c0bbb0',ink='#434849'
const landStyles={
 island:['meadow','#d1e89e',13],promenade:['promenade','#fffdfc',9.6],
 yard:['concrete','#cececc',13],distant:['asphalt','#e0e2e0',12],pondExt:['lake','#b6e0ea',11],
 arena:['redtrack','#d09280',11],pitchExt:['turf','#598958',16],
 gate:['walk','#faf8f7',6.55],meadow:['meadow','#dae3ce',23],water:['lake','#d5f7fa',9],base:['concrete','#b9b2a9',6],asphalt:['asphalt','#eeeae7',9.5],edge:['stone','#bdb8ad',2],
 walk:['walk','#fffdfa',5.2],sport:['turf','#649566',14],court:['redtrack','#df967b',6],lawn:['meadow','#ebf5ce',12],gravel:['meadow','#f6e0bd',9],parking:['asphalt','#fffcf7',7],clay:['brickwalk','#f6dfc3',4.5],plaza:['snowplaza','#fffcf6',6.7],slab:['walk','#f7f4ea',7.5],hard:['concrete','#dad1bc',4.5]
}
const up=[0,1,0], C=new T.Color()
export function terrain(b){
 const {V,T:cnt,pts,faces,ix,shade,mats}=plane
 const shadeTree=vergeShade.v===V?unzlibSync(Uint8Array.from(atob(vergeShade.data),c=>c.charCodeAt(0))):new Uint8Array(V)
 // Shared rim flags preserve continuity through curves and junctions.
 const rim=new Uint8Array(V),road=new Set(['asphalt','parking','distant'])
 const path=new Set(['walk','hard','gate','slab','promenade','plaza','clay'])
 const garden=new Set(['meadow','island','lawn','gravel'])
 // Blend neighbouring face normals on driveable surfaces. Steep cuts,
 // stair edges, buildings and bridge approaches retain their own normals.
 const normals=new Float32Array(3*V)
 for(let i=0;i<cnt;i++){
  const m=mats[ix[i]]
  if(!road.has(m)&&!path.has(m)&&m!=='edge')continue
  const a=faces[i*3],f=faces[i*3+1],d=faces[i*3+2]
  const e=pts[f]-pts[a],h=pts[f+V]-pts[a+V],l=pts[f+V*2]-pts[a+V*2]
  const s=pts[d]-pts[a],t=pts[d+V]-pts[a+V],u=pts[d+V*2]-pts[a+V*2]
  const x=h*u-l*t,y=l*s-e*u,z=e*t-h*s
  if(y<=0||x*x+z*z>.0484*y*y)continue
  const scale=1/Math.sqrt(y)
  for(const v of [a,f,d]){
   normals[v]+=x*scale;normals[v+V]+=y*scale;normals[v+2*V]+=z*scale
  }
 }
 const buckets=new Map()
 for(let i=0;i<cnt;i++){
  const a=faces[3*i],x=pts[a]/100,z=pts[2*V+a]/100
  const k=20*Math.floor((x+1000)/610)+Math.floor((z+1300)/540)
  if(!buckets.has(k))buckets.set(k,[])
  buckets.get(k).push(i)
  const kind=mats[ix[i]],flag=kind==='edge'?1:garden.has(kind)?2:0
  if(flag)for(let j=0;j<3;j++)rim[faces[3*i+j]]|=flag
 }
 let n=0
 for(const [key,list] of buckets){
  b.zone('09 地表分区 '+String(++n).padStart(2,'0')+' · 路面与地形')
  for(const i of list){
   let [id,co,r]=landStyles[mats[ix[i]]]
   // Paving is laid out in the local grid of each campus. Keep shared
   // vertices aligned instead of rotating the texture with every triangle.
   const ax=pts[faces[i*3]]*.01,az=pts[faces[i*3]+V*2]*.01
   const grid=id==='promenade'?B:(id==='snowplaza'||id==='walk'||id==='brickwalk'||id==='stone')?
      (ax>980?B:ax<383||az>79?G:W):null
   const street=road.has(mats[ix[i]]),paved=path.has(mats[ix[i]])
   const bt=b.batch(id),j=bt.pos.length/3
   C.set(co)
   const a=faces[i*3],f=faces[i*3+1],d=faces[i*3+2]
   let e=pts[f]-pts[a],h=pts[f+V]-pts[a+V],l=pts[f+V*2]-pts[a+V*2],s=pts[d]-pts[a],t=pts[d+V]-pts[a+V],u=pts[d+V*2]-pts[a+V*2]
   let nx=h*u-l*t,ny=l*s-e*u,nz=e*t-h*s
   let len=Math.hypot(nx,ny*1.6,nz)||1
   nx/=len;ny=ny*1.6/len;nz/=len
   for(let v of [a,f,d]){
    let x=pts[v]*.01,y=pts[v+V]*.01,z=pts[v+2*V]*.01,beta=shade[v]/255
    beta*=1-shadeTree[v]/255
    if(street||paved){
     const edge=street?rim[v]&1:rim[v]&2
     // Fine paving detail stays in the texture. These low-frequency
     // tones follow whole stretches of pavement, even at high altitude.
     const patch=.5*sn(.066*x+.041*z)+.31*cs(.12*z-.023*x)+.19*sn(.33*x-.29*z)
     beta*=(street?1.053+patch*.108:1+patch*.053)*(edge?(street?.84:.885):1)
    }
    if(id==='meadow')beta*=.89+.083*sn(x*.041+z*.021)+.038*sn(x*.13-z*.073)
    bt.pos.push(x,y,z)
    if(grid){
     const u=x-grid.x,v=z-grid.z
     bt.uv.push((u*grid.c+v*grid.s)/r,(u*grid.s-v*grid.c)/r)
    }else bt.uv.push(x/r,-z/r)
    bt.col.push(C.r*beta,C.g*beta,C.b*beta)
    if((street||paved||mats[ix[i]]==='edge')&&normals[v+V]>0&&ny>.99){
     const u=normals[v],w=normals[v+V]*1.6,r=normals[v+V*2],n=Math.hypot(u,w,r)
     bt.norm.push(u/n,w/n,r/n)
    }else bt.norm.push(nx,ny,nz)
   }
   bt.idx.push(j,j+1,j+2)
  }
 }
 b.zone('09 地平线｜花溪周边山脊')
 const {vertices:points,triangles:face,count}=ridges
 const g=new T.BufferGeometry()
 const xyz=Float32Array.from(points,v=>v*.01)
 g.setAttribute('position',new T.BufferAttribute(xyz,3))
 g.setIndex(new T.BufferAttribute(face,1));g.computeVertexNormals()
 const m=b.batch('forest')
 for(let i=0;i<count;i++){
  const x=xyz[i*3],h=xyz[i*3+1],z=xyz[i*3+2],N=g.attributes.normal
  const l=.73+.21*Math.min(1,Math.max(0,(h-23)/149))+.049*sn(x*.0087)*cs(z*.003)
  m.pos.push(x,h,z);m.uv.push(x/154,-z/154)
  m.norm.push(N.getX(i),N.getY(i),N.getZ(i))
  m.col.push(.39*l,.619*l,.529*l)
 }
 for(const v of face)m.idx.push(v)
 g.dispose()
}
function strip(b,one,two,width,color,id='plain',yOffset=.027){
 const dx=two[0]-one[0],dz=two[1]-one[1],l=Math.hypot(dx,dz)
 if(l<.01)return
 const sx=dz/l*width/2,sz=-dx/l*width/2
 function point(q,k){let x=q[0]+sx*k,z=q[1]+sz*k;return [x,surface(x,z)+yOffset,z]}
 // Split paint at changes of grade, keeping planar stretches as one quad.
 const middle=[one[0]+dx*.5,one[1]+dz*.5]
 const sag=k=>Math.abs(point(middle,k)[1]-.5*(point(one,k)[1]+point(two,k)[1]))
 const n=Math.max(sag(-1),sag(1))>.009?Math.ceil(l/1.55):1
 let a=point(one,-1),c=point(one,1)
 for(let i=1;i<=n;i++){
  const p=[one[0]+dx*i/n,one[1]+dz*i/n],d=point(p,-1),e=point(p,1)
  b.quad(a,d,e,c,color,id,null,false,up)
  a=d;c=e
 }
}
export function course(p){
 let L=[0],i=0
 for(let j=1;j<p.length;j++)L.push(L[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]))
 function pos(s,d=0,y=null){
  s=Math.max(0,Math.min(L.at(-1),s))
  while(i>0&&L[i]>s)i--
  while(i<p.length-2&&L[i+1]<s)i++
  let len=L[i+1]-L[i],dx=(p[i+1][0]-p[i][0])/len,dz=(p[i+1][1]-p[i][1])/len
  let r=[p[i][0]+dx*(s-L[i])-dz*d,p[i][1]+dz*(s-L[i])+dx*d]
  if(y!==null)return [r[0],y[i]+(s-L[i])/len*(y[i+1]-y[i]),r[1]]
  return r
 }
 return [L.at(-1),pos]
}
function viaduct(b,d){
 const [l,p]=course(d.p),step=5.8
 const at=(t,x,y=0)=>{let v=p(t,x,d.alt);v[1]+=y;return v}
 function line(t,k,x,w,h,co,id='plain'){
  b.quad(at(t,x+w/2,h),at(k,x+w/2,h),at(k,x-w/2,h),at(t,x-w/2,h),co,id,null,false,up)
 }
 const skyblock=[]
 for(let t=0;t<l-.01;t+=step){
  let k=Math.min(l,t+step),a=at(t,0),e=at(k,0)
  line(t,k,0,24,.01,'#eee9e1','asphalt')
  line(t,k,0,1.25,.034,'#848d70','concrete')
  b.quad(at(t,-12,-1.38),at(k,-12,-1.38),at(k,12,-1.38),at(t,12,-1.38),'#6f6860','concrete')
  for(let s of [-1,1]){
   let x=s*11.93
   const A=at(t,x,-1.45),D=at(k,x,-1.45),C=at(k,x,.78),B=at(t,x,.78)
   b.quad(A,D,C,B,'#c4bca9','stone',null,true)
   b.bar(B,C,.21,'#c8c4b7','stone')
   line(t,k,s*.75,.16,.07,'#faf2df')
   line(t,k,s*10.65,.14,.07,white)
   if(Math.round(t/step)%2===0)line(t,k,s*4.39,.145,.08,white)
   if(Math.round(t/step)%6===3){
    let v=at(t,6.7*s),h=surface(v[0],v[2])-1.1
    let [u,w]=G.local(v[0],v[2])
    if(v[1]-h>1&&Math.abs(u-659)>21){
     b.box(v[0],(v[1]+h)/2-.39,v[2],1.68,v[1]-h,1.7,'#bbb7ac','concrete')
    }
   }
  }
  // Expansion joints and inset reflective marker plates on the parapets.
  if(Math.round(t/step)%8===0&&k-t>.22){
   line(t,t+.14,0,23.76,.031,'#4b5053','metal')
   for(const s of [-1,1])line(t,t+.22,s*11.87,.232,.901,'#eab461')
  }
  if(Math.round(t/step)%3===0){
   b.frameAt(a[0],a[1],a[2],-Math.atan2(e[2]-a[2],e[0]-a[0]))
   b.rect(0,0,18.4,24,'高架',.87,-1.48)
   b.frameAt(0,0,0)
  }
 }
}
function buriedRoad(b){
 // Two carriageways and central divider beneath the walking surface. Follow the surveyed plan offsets.
 b.zone('10 思雅路｜地下段、检修道与导向灯')
 const road=data.lines.find(d=>d.n==='思雅路下穿段'),[l,pt]=course(road.p)
 const at=(s,u,h)=>{const [x,z]=pt(s,u);return [x,-2+3.65*s/l+h,z]}
 for(let a=0;a<l-.015;a+=4){
  const q=Math.min(l,a+4)
  const horizontal=(u,v,y,id,co,reverse=false)=>{
   const p=[at(a,v,y),at(q,v,y),at(q,u,y),at(a,u,y)]
   b.quad(...(reverse?p.reverse():p),co,id)
  }
  const wall=(u,y,h,co)=>b.quad(at(a,u,y),at(q,u,y),at(q,u,h),at(a,u,h),co,'concrete',null,true)
  horizontal(-15.3,15.3,-.011,'asphalt','#625d58')
  horizontal(-15.34,15.34,5.87,'concrete','#655d52',true)
  for(let j of [-1,1]){
   wall(14.75*j,-.08,6.03,'#786e60')
   wall(.4*j,-.04,5.96,'#766958')
   wall(13.73*j,-.09,.198,'#888071')
   wall(j*14.736,.82,1.47,'#b79760')
   wall(j*14.70,1.52,1.603,'#b8c9c6')
   for(const h of [.36,2.93])b.bar(at(a,j*14.64,h),at(q,j*14.64,h),.093,'#58585b','metal')
   if(a%12===0)b.bar(at(a,j*14.62,.21),at(a,j*14.62,5.84),.104,'#958875','metal')
   const x=14.26*j
   horizontal(x-.55,x+.55,.194,'concrete','#918675')
   for(let t of [.76,4.83,9.17,13.41]){
    if(t>1&&t<12&&a%8===0)continue
    horizontal(j*t-.072,j*t+.072,.022,'plain',t<1?'#d6af71':'#cec6a8')
   }
   if(a%8===0)horizontal(j*11.4-.14,j*11.4+.14,5.76,'light','#f6dbaf',true)
  }
 }
}
function tunnel(b,top){
 const y=top?-2:1.65,x=top?640:613,z=top?509:747
 let F=localFrame([...G.p(x,z),top?211.2:31.2,y])
 F.apply(b)
 for(let i of [-1,0,1]){
  b.box(i*15.4,3.77,0,i===0?1:1.9,7.65,2.7,'#a09f94','stone')
  for(let h of [-1,1])b.box(i*15.4+h*.29,1.22,1.39,.22,2.5,.08,'#f0c050')
 }
 b.box(0,top?6.9:6.7,0,32.55,top?2.24:1.85,3.68,'#a9a599','concrete')
 b.box(0,top?8.05:7.61,0,33.1,.21,3.7,'#e7dfca','stone')

 b.box(0,5.61,1.87,29,.21,.16,'#fbecd3','light')
 for(let s of [-1,1]){
  for(let i=0;i<6;i++)b.box(s*(1.58+i*2.33),5.95,1.876,.035,.414,.054,'#716e67','metal')
  for(let j=0;j<4;j++){
   b.box(s*15.38,.64+j*.97,1.386,1.37,.241,.059,'#393d3f','metal',0,0,s*.36)
   b.box(s*15.38,.94+j*.97,1.388,1.37,.218,.06,'#f2c45e','metal',0,0,s*.36)
  }
 }
 for(let j=-16;j<=16;j+=2)b.box(j,top?8.58:8.11,1.17,.082,1.31,.082,ink)
 for(let h of top?[8.46,8.78,9.05]:[8.01,8.33,8.63])b.box(0,h,1.17,32,.061,.07,ink)
 b.frameAt(0,0,0)
}
function retaining(b){
 b.zone('10 思雅路｜南口挡土墙与临空侧栏')
 const stem=data.lines.find(l=>l.n==='思雅路南段'),[L,p]=course(stem.p)
 const point=(s,k)=>{
  const a=p(s,k),f=p(s,Math.sign(k)*18.35),g=p(s,Math.sign(k)*14.8)
  return [a,surface(...g)-.31,surface(...f)+.103]
 }
 for(const side of [-1,1]){
  for(let i=0;i<57;i++){
   const t=.5+i*2.97,J=t+2.97
   const [a,al,ah]=point(t,side*16.16),[c,cl,ch]=point(J,side*16.16)
   const u=(pt,y)=>[pt[0],y,pt[1]]
   b.quad(u(a,al),u(c,cl),u(c,ch),u(a,ah),'#b9b6a8','concrete',null,true)
   let q=p(t,side*17.9),r=p(J,side*17.9)
   b.quad(u(a,ah),u(c,ch),u(r,ch),u(q,ah),'#c6c1b7','stone',null,true)
   b.bar(u(a,ah-.21),u(c,ch-.21),.34,'#968d80','concrete')
   b.bar(u(q,ah),u(q,ah+1.06),.083,ink,'metal')
   for(let h of [.51,1.04])b.bar(u(q,ah+h),u(r,ch+h),.073,ink,'metal')
   b.bar(u(q,ah+.12),u(r,ch+.12),.18,'#c8c1ad','stone')
   const a0=(q[0]+r[0])*.5,z=(q[1]+r[1])*.5
   b.frameAt(a0,.5*(ah+ch),z,-Math.atan2(r[1]-q[1],r[0]-q[0]))
   b.rect(0,0,3.01,.24,'临空侧栏',1.14,-1)
   b.frameAt(0,0,0)
  }
 }
}
export function roads(b){
 b.zone('10 思雅路｜斑马线、车道箭头与中央绿化带')
 for(let d of data.lines){
  if(d.k==='highway'){b.zone('11 贵阳南环高速｜高架桥');viaduct(b,d);b.zone('10 校外道路');continue}
  if(d.t||!['boulevard','street','road'].includes(d.k))continue
  const [len,pt]=course(d.p)
  if(d.k!=='boulevard'){
   for(const dash of laneDashes(d,len,pt)){
    for(let j=1;j<dash.length;j++)strip(b,dash[j-1],dash[j],.109,'#e6ca8d')
   }
   continue
  }
  for(let s=0;s<len-.1;s+=4.1){
   let end=Math.min(len,s+4.1),width=d.w
   const [mx,mz]=W.local(...pt((s+end)*.5))
   if(Math.abs(mx+60)<25&&Math.abs(mz+172)<22)continue
   if((d.n==='思雅路'||d.n==='思雅路南段')&&(d.n==='思雅路'?len-s<2.35:s<2.35))continue
   let w=width>=29?1.3:.91
   strip(b,pt(s),pt(end),w*2,'#8b9f67','meadow',.075)
   for(let j of [-1,1]){
    strip(b,pt(s,j*(w+.01)),pt(end,j*(w+.01)),.24,'#d9d6c9','stone',.123)
    strip(b,pt(s,j*(w+.44)),pt(end,j*(w+.44)),.148,'#f6df9c')
    strip(b,pt(s,j*(width/2-.41)),pt(end,j*(width/2-.41)),.13,white)
    if(Math.round(s/4.1)%2===0)for(let k=1;k<=2;k++)strip(b,pt(s,j*(w+k*(width/2-1-w)/3)),pt(end,j*(w+k*(width/2-1-w)/3)),.145,white)
   }
   if(Math.round(s/4.1)%2===0&&s>16&&s<len-15){
    let [x,z]=pt(s),y=surface(x,z)
    b.pole(x,y+1.18,z,.087,2.36,ink,'wood',.056,6)
    for(let j=0;j<3;j++)b.card(x,y+1.3,z,2.56,2.7,j*pi/3,'needles',.083)
   }
  }
 }
 // Crossing stripes are draped individually so that they remain flush to a grade.
 paintCrossings(b)
 b.zone('10 校外路口、校门铺装与停车线')
 const crossings=[[B,1286,34.36,0,38.46],[B,1454.9,427,90,39.78],[W,-58,-156,1,28.6]]
 for(let [F,x,z,t,w]of crossings){
  let m=localFrame([...F.p(x,z),F.a*180/pi+t])
  for(let k=-w/2+.39;k<w/2;k+=.82){
   const valid=[-2.26,0,2.26].every(v=>['gate','asphalt'].includes(surface(...m.p(k,v),true)))
   if(valid)strip(b,m.p(k,-2.26),m.p(k,2.26),.485,'#f7f6ee','plain',.044)
  }
 }
 b.zone('10 双校区｜停车位与车挡')
 // Validate the whole bay, including both lines. Previous rows continued
 // over paths and the access lane through the Guishan lot.
 function parking(place,count,spacing,depth){
  const lines=new Set()
  for(let i=0;i<count;i++){
   const start=i*spacing
   let safe=true
   for(let j=0;j<=6&&safe;j++)for(let k=0;k<=10;k++)
    if(surface(...place(start+spacing*j/6,k*depth/10),true)!=='parking'){safe=false;break}
   if(!safe)continue
   lines.add(i);lines.add(i+1)
   strip(b,place(start,0),place(start+spacing,0),.107,'#e5e1cb')
   for(const s of [.21,.79]){
    const u=start+s*spacing
    strip(b,place(u-.285,.78),place(u+.285,.78),.147,'#514e45','plain',.064)
    strip(b,place(u-.17,.78),place(u+.17,.78),.151,'#dab059','plain',.075)
   }
  }
  for(const i of lines)strip(b,place(i*spacing,0),place(i*spacing,depth),.111,'#e8e4d3')
 }
 for(let [x,z,t] of [[433,470,3],[482,471,3],[299,680,94],[740,825,4],[812,829,5]]){
  let a=localFrame([...G.p(x,z),25+t])
  parking((u,v)=>a.p(u-10,v),8,2.56,5.2)
 }
 for(let x of [945,968,990])for(let z of [341,369,394])
  parking((u,v)=>B.p(x+v,z+u),9,2.48,5.1)
 b.zone('10 思雅路｜下穿口')
 tunnel(b,true);tunnel(b,false);buriedRoad(b);retaining(b)
 // Road edge detailing on both approaches: longitudinal railing and curb support.
 for(let s of [-1,1]){
  const o=bridgeSite
  for(let start of [-46,12])for(let u=start;u<start+33.9;u+=2){
   let ps=o.p(u,20.3*s),pe=o.p(u+2,20.3*s)
   let a=surface(...ps),d=surface(...pe)
   const A=(h)=>[ps[0],a+h,ps[1]],D=(h)=>[pe[0],d+h,pe[1]]
   b.bar(A(.13),D(.13),.23,stone,'stone');b.bar(A(.11),A(1.11),.09,ink)
   for(let k of [.6,1.08])b.bar(A(k),D(k),.068,ink)
  }
 }
}
// Clip each retaining-wall segment to the outside of the timber steps.
// A centre-point test would drop the short return walls at both ends.
function bankSegments(a,d){
 const {frame,half,front}=shoreDecks[2]
 const start=frame.local(...a),end=frame.local(...d)
 let lo=0,hi=1
 for(const [i,min,max] of [[0,-half-.16,half+.16],[1,-.08,front+.16]]){
  const delta=end[i]-start[i]
  if(Math.abs(delta)<1e-8){
   if(start[i]<min||start[i]>max)return [[a,d]]
   continue
  }
  const q=(min-start[i])/delta,r=(max-start[i])/delta
  lo=Math.max(lo,Math.min(q,r));hi=Math.min(hi,Math.max(q,r))
  if(lo>=hi)return [[a,d]]
 }
 const at=t=>a.map((x,i)=>x+t*(d[i]-x))
 const parts=[]
 if(lo>.0001)parts.push([a,at(lo)])
 if(hi<.9999)parts.push([at(hi),d])
 return parts
}
export function pond(b){
 b.zone('05 近悦湖｜岸墙和木桥')
 for(let [index,[path]]of data.sites.water.entries()){
  const h=data.sites.waterHeights[index]
  for(let j=0;j<path.length;j++){
   for(const [a,d]of bankSegments(path[j],path[(j+1)%path.length])){
    b.quad([a[0],h-.48,a[1]],[d[0],h-.48,d[1]],[d[0],h+.29,d[1]],[a[0],h+.29,a[1]],'#aba594','stone',null,true)
    b.bar([a[0],h+.29,a[1]],[d[0],h+.29,d[1]],.29,'#c7bfb1','stone')
   }
  }
 }
 const A=woodSite;A.apply(b)
 for(const s of [-1,1]){
  const span=woodFoot-woodEnd
  const p=(a,u,h=0)=>[u,rampY(u,s*(woodEnd+span*a))-A.y+h,s*(woodEnd+span*a)]
  const f=x=>[x[0],x[1]-.16,x[2]]
  const v=[p(0,-woodEdge*s),p(1,-woodEdge*s),p(1,woodEdge*s),p(0,woodEdge*s)]
  for(let i=0;i<4;i++){const t=v[i],k=v[(i+1)%4];b.quad(f(k),f(t),t,k,'#78523c','wood',null,true)}
  for(let i=0;i<12;i++){
   const a=i/12,c=(i+1)/12
   b.quad(p(a,-woodEdge*s),p(c,-woodEdge*s),p(c,woodEdge*s),p(a,woodEdge*s),i%2?'#c99e7c':'#b78867','wood',null,true)
   b.bar(p(a,-woodEdge,.005),p(a,woodEdge,.005),.013,'#553e31','wood')
  }
  for(let i of [-1,1]){
   const x=2.52*i
   b.rect(x,s*(woodEnd+span*.49),.243,span,'木桥引栏',1.48,-.64)
   for(let j of [.47,.968])b.bar(p(j,x,-.06),p(j,x,1.22),.18,'#824a36','wood')
   for(let h of [.36,1.08]){
    b.bar(p(-.13,x,h),p(.989,x,h),.127,'#713f31','wood')
    b.bar(p(-.13,x,h+.077),p(.989,x,h+.077),.063,white,'snow')
   }
  }
 }
 b.box(0,-.072,0,5.36,.36,58.28,'#704631','wood')
 for(let i=0;i<163;i++){
  let z=-28.9+i*.3566;b.plane(0,.146,z,5.27,.341,i%2?'#bf916d':'#ad8163','wood')
  for(let s of [-1,1])b.plane(2.12*s,.152,z,.049,.049,'#624e3a','metal',pi/4)
 }
 for(let s of [-1,1]){
  let x=2.52*s
  b.rect(x,0,.234,58.24,'木栏',1.46)
  for(let h of [.51,1.23]){
   b.box(x,h,0,.124,.12,58.19,'#773e30','wood')
   b.box(x,h+.08,0,.138,.052,58.19,white,'snow')
  }
  for(let j=-14;j<=14;j++){
   let z=j*2.046
   b.box(x,.74,z,.201,1.28,.201,'#814935','wood')
   b.box(x,1.41,z,.29,.146,.29,'#593226','wood')
   if(j%3!==0)b.box(x,1.5,z,.31,.073,.31,white,'snow')
   if(j<14)for(let k of [-1,1])b.bar([x,.53,z+.99-k*.91],[x,1.18,z+.99+k*.91],.077,'#7b4632','wood')
   if(j%3===0){
    b.box(x,-.724,z,.32,1.8,.32,stone,'stone')
    const inner=x-s*.197
    b.box(inner,1.69,z,.144,.24,.19,'#ffe5b4','light')
    b.box(inner,1.84,z,.18,.06,.23,'#593226','wood')
    b.worldLamp(inner,1.69,z,.5,'post')
   }
  }
 }
 // Repeated red-brown portals visible on the campus aerial. The spacing
 // and height are estimates. Keep columns on the line of the existing rails.
 b.zone('05 近悦湖｜木桥门架')
 A.apply(b)
 for(let i=-4;i<=4;i++){
  const z=i*6.138
  for(const side of [-1,1]){
   const x=side*2.52
   b.box(x,2.73,z,.244,2.45,.25,'#914334','wood')
   b.bar([x,3.05,z],[x-side*.72,3.91,z],.135,'#71352c','wood')
   b.box(x,3.72,z,.284,.123,.289,'#b96c46','wood')
  }
  b.box(0,3.973,z,5.61,.262,.291,'#883b30','wood')
  b.box(0,4.127,z,5.69,.065,.32,white,'snow')
 }
 bentBridge(b)
 b.frameAt(0,0,0)
}

// The two deck runs share a single square corner. The open ends meet
// the terrain pads already levelled by survey/bake.py.
function bentBridge(b){
 b.zone('05 砚湖｜折桥')
 bendSite.apply(b)
 const r=bendHalf,rail=r-.09
 const timber='#85543e',dark='#593d32'
 function deck(a,c,alongX){
  const count=Math.ceil((c-a)/.24),step=(c-a)/count
  for(let i=0;i<count;i++){
   const at=a+(i+.5)*step
   for(const s of [-1,1]){
    const offset=s*(r-.274)
    b.plane(alongX?at:offset,.007,alongX?offset:at,.045,.045,'#564232','metal',pi/4)
   }
   b.box(alongX?at:0,-.031,alongX?0:at,alongX?step-.005:bendWidth,.062,alongX?bendWidth:step-.005,i%2?'#b28767':'#bf9270','wood')
  }
  b.box(alongX?(a+c)/2:0,-.15,alongX?0:(a+c)/2,alongX?c-a:bendWidth,.18,alongX?bendWidth:c-a,dark,'wood')
 }
 deck(-northArm,r,false)
 deck(r,eastArm,true)
 function side(x,z,u,v){
  const length=Math.hypot(u-x,v-z),n=Math.ceil(length/1.8)
  b.rect((x+u)/2,(z+v)/2,Math.abs(u-x)+.1,Math.abs(v-z)+.1,'砚湖桥栏',1.12,-.3)
  for(let h of [.21,.65,1.04,1.116])b.bar([x,h,z],[u,h,v],h>1.1?.042:h>1?.11:.067,h>1.1?white:timber,h>1.1?'snow':'wood')
  for(let j=0;j<=n;j++){
   const a=x+(u-x)*j/n,c=z+(v-z)*j/n
   if(j===0&&u!==x)continue
   b.box(a,.49,c,.121,1.29,.121,dark,'wood')
   b.box(a,1.16,c,.165,.068,.165,timber,'wood')
   if(j%2===0)b.box(a,-.76,c,.21,1.14,.21,stone,'stone')
  }
 }
 for(const sign of [-1,1]){
  const a=sign*rail
  side(a,-northArm,a,-a)
  side(a,-a,eastArm,-a)
 }
}
