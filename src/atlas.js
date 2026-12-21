import {catalogue,nearestLine,places} from './features.js'
import {sites,ground} from './sites.js'
import {campusData as data,bridgeSite,woodSite} from './survey.js'
const Tau=2*Math.PI
const center={x:494,z:-154},extent=[2650,1650]
const font='"PingFang SC","Microsoft YaHei",sans-serif'
function dot(c,x,z,r,fill,stroke=null,line=1){
 c.beginPath();c.arc(x,z,r,0,Tau);c.fillStyle=fill;c.fill()
 if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
}
function rect(c,x,z,w,d,fill,rad=0){
 c.fillStyle=fill
 if(!rad)c.fillRect(x-w*.5,z-d*.5,w,d)
 else{c.beginPath();c.roundRect(x-w*.5,z-d*.5,w,d,rad);c.fill()}
}
function outline(rings,close=true){
 const path=new Path2D()
 for(const ring of rings){
  path.moveTo(...ring[0])
  for(let i=1;i<ring.length;i++)path.lineTo(...ring[i])
  if(close)path.closePath()
 }
 return path
}
const roads=data.lines.map(q=>({...q,path:outline([q.p],false)}))
const surfaceColor={island:'#b1d29c',promenade:'#e2e1d7',court:'#dfb09a',lawn:'#c1d8b6',water:'#72b5c7',slab:'#f7f3df',clay:'#f4d6bb',gravel:'#e9ddbc',sport:'#99c7a1',parking:'#d8dcd5'}
const lands=data.areas.map(([kind,rings])=>({kind,path:outline(rings)})).sort((a,b)=>+['lawn','water','island'].includes(a.kind)- +['lawn','water','island'].includes(b.kind))
const buildings=data.build.flatMap(b=>b.p.map(rings=>({path:outline(rings),b})))
const waterfront=new Map(data.sites.structures.filter(([name])=>places.some(p=>p.name===name))
 .map(([name,rings])=>[name,outline(rings)]))
const crowns=new Path2D()
for(const [x,z,h,k,detail] of data.trees){
 if(detail<0)continue
 const r=h*(detail?.39:.44)
 crowns.moveTo(x+r,z);crowns.arc(x,z,r,0,Tau)
}
function base(c,trees=true){
 c.lineCap='round';c.lineJoin='round'
 for(const q of lands){
  c.fillStyle=surfaceColor[q.kind]||'#f4f2e2';c.fill(q.path,'evenodd')
 }
 if(trees){c.fillStyle='#b8d4bb';c.fill(crowns)}
 const ink=(d,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.stroke(d.path)}
 for(const q of roads)if(q.t<0){
  c.setLineDash([6,6]);ink(q,3.4,'#8fa59e');c.setLineDash([])
 }
 for(const q of roads)if(!q.t&&q.k!=='walk')ink(q,q.w+q.s*2+1.2,'#bbccc0')
 for(const q of roads)if(!q.t)ink(q,q.w+q.s*2,q.k==='walk'?'#fffcec':'#fffcf3')
 for(const q of roads)if(!q.t&&q.k==='boulevard'){
  ink(q,q.w,'#f6e5bd');ink(q,2.16,'#a9c69f')
 }
 for(const q of data.track){
  c.save();c.translate(...q.f.slice(0,2));c.rotate(q.f[2]*Math.PI/180)
  const r=q.r+q.n*q.s
  rect(c,0,0,2*r,q.l+2*r,'#dd9984',r)
  rect(c,0,0,2*q.r,q.l+2*q.r,'#86b98e',q.r)
  c.lineWidth=1;c.strokeStyle='#f3f1d9'
  c.strokeRect(-q.field[0]*.5,-q.field[1]*.5,...q.field)
  dot(c,0,0,9.15,'#86b98e','#fffce5',1.1)
  rect(c,0,0,q.field[0],1.2,'#fffce5')
  if(q.id!=='W')rect(c,-r-11,0,19,q.id==='G'?134:107,'#afbbba',3.6)
  c.restore()
 }
 c.save();c.translate(2.4,3.7);c.fillStyle='#8ba99e'
 for(const q of buildings)c.fill(q.path,'evenodd')
 c.restore()
 for(const {path,b}of buildings){
  c.fillStyle=({red:'#dfa18d',high:'#dfab94',siya:'#6a9395',dong:'#68939d',history:'#c69261',change:'#cac7bb',gym:'#a3bac8'})[b.k]||'#a4bfba'
  c.fill(path,'evenodd')
  c.strokeStyle='#728f8e';c.lineWidth=.81;c.stroke(path)
 }
 for(const q of roads)if(q.t>0){
  ink(q,q.w+2.3,'#afb9ae');ink(q,q.w,q.k==='bridge'?'#a36a4e':'#f1d6ac')
  if(q.k==='highway')ink(q,1.86,'#b5ac95')
 }
 for(const [name,path] of waterfront){
  c.fillStyle=name==='近悦廊'?'#ac634a':'#d0a578'
  c.fill(path);c.strokeStyle='#8e6049';c.lineWidth=.44;c.stroke(path)
 }
 c.save();c.translate(bridgeSite.x,bridgeSite.z);c.rotate(bridgeSite.a)
 rect(c,0,0,17.48,66,'#b75742')
 rect(c,0,0,9.4,66,'#f7e6c4')
 for(const j of [-28.2,0,28.2])rect(c,0,j,18.3,6.62,'#8e4039')
 c.restore()
}
function playerArrow(c,p,x,z,scale,cone){
 c.save();c.translate(x,z);c.rotate(p.yaw)
 if(cone){
  let g=c.createRadialGradient(0,0,5,0,0,140);g.addColorStop(0,'#3b6e9eab');g.addColorStop(1,'#538bb305')
  c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,140,-2.20,-.94);c.closePath();c.fill()
 }
 c.scale(scale,scale);c.beginPath()
 c.moveTo(0,-21);c.lineTo(13,15);c.lineTo(0,9);c.lineTo(-13,15);c.closePath()
 c.fillStyle='#20547c';c.lineJoin='round';c.lineWidth=4.25;c.strokeStyle='#fff';c.stroke();c.fill();c.restore()
}
export function atlas(){
 // Use cached cartography on the walking HUD. The expanded map is drawn directly from metre vectors.
 const bmp=document.createElement('canvas'),ratio=1.2
 bmp.width=Math.round(3100*ratio);bmp.height=Math.round(2220*ratio)
 const ctx=bmp.getContext('2d');ctx.setTransform(ratio,0,0,ratio,1050*ratio,1250*ratio)
 ctx.fillStyle='#deead9';ctx.fillRect(-1050,-1250,3100,2220)
 base(ctx)
 const paint=(c,player,zoom,focus,wh,pins,sel,state,ruler,inspection)=>{
  const [w,h]=wh
  const X=x=>w/2+(x-focus.x)*zoom,Z=z=>h/2+(z-focus.z)*zoom
  c.save();c.fillStyle='#deead9';c.fillRect(0,0,w,h)
  if(pins&&zoom>.96){
   c.save();c.translate(X(0),Z(0));c.scale(zoom,zoom);base(c,zoom<7);c.restore()
  }else c.drawImage(bmp,X(-1050),Z(-1250),zoom*3100,zoom*2220)
  if(state.kind!=='drone'&&state.route?.length&&!ruler&&!inspection){
   c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(X(player.x),Z(player.z))
   for(const n of state.route.slice(1))c.lineTo(X(n.x),Z(n.z))
   c.strokeStyle='#fff';c.lineWidth=pins?8:14;c.stroke();c.strokeStyle='#d87b2d';c.lineWidth=pins?4.8:7;c.setLineDash([10,7]);c.stroke();c.restore()
  }
  let hits=[]
  const p=X(player.x),q=Z(player.z)
  if(!pins){
   playerArrow(c,player,p,q,1.29,true)
   sites.forEach((o,i)=>{
    const x=X(o.token[0]),z=Z(o.token[1])
    if(!state.picked.has(i)&&Math.hypot(x-p,z-q)>28){
     dot(c,x,z,18,'#fff5cd9c')
     c.save();c.translate(x,z);c.rotate(Math.PI*.25);rect(c,0,0,20,20,'#8f5537',3);rect(c,0,0,15,15,'#fcbf65',2);c.restore()
    }
   })
   c.restore();return hits
  }
  c.textAlign='center';c.textBaseline='middle'
  const label=(text,x,z,size,ink,bg)=>{
   c.font='600 '+size+'px '+font
   if(bg)rect(c,x,z,c.measureText(text).width+19,size+12,bg,10)
   c.fillStyle=ink;c.fillText(text,x,z+1)
  }
  if(zoom<1.15&&!ruler&&!inspection){
   label('贵 山 校 区',X(-262),Z(-530),24,'#3c6e5f','#e6f1deeb')
   label('百 川 校 区',X(1100),Z(-711),24,'#3c6e5f','#e6f1deeb')
  }
  if(zoom>1.32){
   const seen=[]
   for(const def of data.build){
    if(!ruler&&!inspection&&['siya','dong','history'].includes(def.k))continue
    const pts=def.p.flatMap(a=>a[0])
    const cx=pts.map(p=>p[0]),cz=pts.map(p=>p[1])
    const x=X((Math.min(...cx)+Math.max(...cx))*.5),z=Z((Math.min(...cz)+Math.max(...cz))*.5)
    if(x<-100||x>w+100||z<-25||z>h+25)continue
    const name=zoom>2.67?def.name:def.id
    c.font='600 19px '+font
    const width=c.measureText(name).width+15
    if(seen.some(([u,v,r])=>Math.abs(z-v)<27&&Math.abs(x-u)<r+width*.5))continue
    seen.push([x,z,width*.5]);label(name,x,z,19,'#2a5454','#fffef2ca')
   }
   if(inspection||zoom>2.52)for(const f of places){
    const x=X(f.x),z=Z(f.z),size=16,dx=f.name.length*size*.5+11
    if(x<dx||x>w-dx||z<24||z>h-24||seen.some(([a,b,r])=>Math.abs(z-b)<28&&Math.abs(x-a)<r+dx))continue
    seen.push([x,z,dx]);label(f.name,x,z,size,'#126455','#e7fff3e8')
   }
   for(const [name,x,z,theta]of [['思 雅 路',222,-552, -1.115],['贵阳南环高速',610,-142,.45],['栋 青 南 路',842,-709,.42]]){
    const d=roads.find(q=>q.n===name.replaceAll(' ',''))
    if(!d)continue
    const a=d.p.reduce((a,b)=>Math.hypot(a[0]-x,a[1]-z)<Math.hypot(b[0]-x,b[1]-z)?a:b)
    c.save();c.translate(X(a[0]),Z(a[1]));c.rotate(theta);label(name,0,0,17,'#7e6442','#fff4ddbc');c.restore()
   }
  }
  const reserved=[]
  const collides=(x,z,ww,hh)=>reserved.some(([a,b,u,v])=>Math.abs(a-x)<(ww+u)*.5+5&&Math.abs(b-z)<(hh+v)*.5+6)
  if(inspection?.current){
   const a=inspection.current
   c.save();c.translate(X(0),Z(0));c.scale(zoom,zoom)
   c.lineCap='round';c.lineJoin='round'
   if(a.category===3){
    const path=waterfront.get(a.name)
    if(path){
     c.fillStyle='#fbb367aa';c.fill(path)
     c.strokeStyle='#c3502a';c.lineWidth=3/zoom;c.stroke(path)
    }else dot(c,a.x,a.z,Math.min(a.w*.25,22),'#e187444d','#cf6541',3.5/zoom)
    dot(c,a.x,a.z,6/zoom,'#c3502a','#fff9df',2/zoom)
   }else if(a.category===1){
    for(const {b,path} of buildings)if(b.id===a.id){
     c.fillStyle='#fba35e9f';c.fill(path,'evenodd')
     c.lineWidth=7/zoom;c.strokeStyle='#fff8db';c.stroke(path)
     c.lineWidth=4/zoom;c.strokeStyle='#9f4326';c.stroke(path)
    }
   }else{
    const r=roads.find(r=>r.id===a.id)
    c.lineCap='butt'
    const width=Math.max(r.w,5/zoom)
    c.strokeStyle='#fff9df';c.lineWidth=width+5/zoom;c.stroke(r.path)
    if(r.t<0)c.setLineDash([10,6])
    c.strokeStyle='#c3502aea';c.lineWidth=width;c.stroke(r.path)
   }
   c.restore()
  }
  if(inspection&&!ruler){
   if(inspection.current){
    const f=inspection.current
    if(f.spot){
     const [x,z,yaw]=f.spot,px=X(x),pz=Z(z)
     c.save();c.translate(px,pz);c.rotate(yaw)
     c.beginPath();c.moveTo(0,-21);c.lineTo(-9,-4);c.lineTo(9,-4);c.closePath()
     c.fillStyle='#206956';c.strokeStyle='#fffdf0';c.lineWidth=4;c.stroke();c.fill()
     dot(c,0,0,11,'#206956','#fffdf0',3)
     dot(c,0,0,3.2,'#fffdf0')
     c.restore()
    }
    const text=f.id+'  ·  '+f.name
    label(text,w/2,39,Math.min(23,1.44*(w-45)/text.length),'#fff9ea','#244450f5')
   }else label('点选楼宇或道路，查看尺寸',w/2,39,22,'#fff9ea','#244450ef')
  }else if(!ruler){
   if(state.kind==='drone'&&state.home)dot(c,X(state.home.x),Z(state.home.z),13,'#ffc045','#fff',3)
   const ids=sites.map((_,i)=>i).filter(i=>!state.visibleIds||state.visibleIds.includes(i)).sort((a,b)=>(b===sel)-(a===sel))
   for(const i of ids){
    const e=sites[i],a=X(e.x),b=Z(e.z),got=state.picked.has(i)
    if(a< -40||a>w+40||b< -55||b>h+55)continue
    const opts=i<3?[[0,-54],[0,55],[-73,0],[73,0]]:i===3?[[78,0],[34,-52],[33,51],[-75,0]]:i===4?[[-47,57],[-72,8],[40,58],[0,-53]]:[[-39,-58],[-96,-20],[0,-74],[-94,22]]
    let x=a,z=b
    if(collides(x,z,43,43)||Math.hypot(x-p,z-q)<32){
     const offsets=i===3?[[48,-32],[39,-54],[0,-47]]:i===4?[[-19,45],[-51,49],[-74,2]]:[[0,-48],[-45,-43],[-48,1],[45,-43]]
     for(const [dx,dy] of offsets)if(!collides(a+dx,b+dy,46,46)){x=a+dx;z=b+dy;break}
    }
    if(x!==a||z!==b){
     c.beginPath();c.moveTo(a,b);c.lineTo(x,z);c.strokeStyle='#385969cc';c.lineWidth=2.7;c.stroke()
     dot(c,a,b,5.2,'#254e5b','#fff',2)
    }
    reserved.push([x,z,46,46])
    hits.push({x,z,i,got,opts})
   }
   for(const hit of hits){
    const {x,z,i,got,opts}=hit
    const text=sites[i].short
    c.font='600 23px '+font
    const ww=c.measureText(text).width+21
    for(const [dx,dy]of opts){
     const xx=x+(Math.abs(dx)>68?Math.sign(dx)*(ww/2+28):dx),zz=z+dy
     if(xx<ww/2||xx>w-ww/2||zz<18||zz>h-18||collides(xx,zz,ww,34))continue
     reserved.push([xx,zz,ww,34]);hit.tag=[xx,zz,ww]
     label(text,xx,zz,23,'#173948','#fffdf1f2')
     break
    }
    if(sel===i)dot(c,x,z,30,'#f7b65975','#cc7c36',2.5)
    dot(c,x,z,22,sel===i?'#ac4737':got?'#2b7e72':'#233f51','#fffef9',3)
    label(String(i+1),x,z,25,'#fff')
   }
   playerArrow(c,player,p,q,.96,false)
  }else{
   if(ruler.length===2){
    const [a,b]=ruler
    c.lineCap='round';c.beginPath();c.moveTo(X(a.x),Z(a.z));c.lineTo(X(b.x),Z(b.z))
    c.lineWidth=8;c.strokeStyle='white';c.stroke()
    c.lineWidth=4.5;c.strokeStyle='#aa4932';c.stroke()
   }
   for(const pt of ruler)dot(c,X(pt.x),Z(pt.z),10,'#aa4932','white',4)
   const msg=ruler.length<2?(ruler.length?'点击终点':'点击起点'):'约 '+Math.hypot(ruler[0].x-ruler[1].x,ruler[0].z-ruler[1].z).toFixed(1)+' m  ·  点击重测'
   label(msg,w/2,39,23,'#fdf9e8','#244450ef')
  }
  // The scale bar is expressed in the same local metres as the rendered mesh.
  const unit=[1,2,5,10,20,25,50,100,200,250,500,1000].filter(n=>n*zoom<Math.min(175,w*.25)).at(-1)||1
  const len=unit*zoom
  rect(c,23+len/2,h-35,len+25,54,'#fffef2dc',10)
  label(unit+' m',23+len/2,h-44,19,'#244551')
  c.fillStyle='#284955';c.fillRect(23,h-27,len,4)
  for(const t of [0,.5,1])c.fillRect(23+len*t-1,h-32,2.6,9)
  dot(c,w-46,52,34,'#fffef2cc')
  label('北',w-46,34,17,'#244450')
  c.beginPath();c.moveTo(w-46,45);c.lineTo(w-36,75);c.lineTo(w-46,69);c.lineTo(w-56,75);c.closePath();c.fill()
  c.restore();return hits
 }
 return {
  mini(el,p,state){
   const z=state.kind==='drone'?Math.min(2.7,215/(Math.max(1,p.y-ground(p.x,p.z))+31)):2.55
   paint(el.getContext('2d'),p,z,p,[el.width,el.height],false,null,state)
  },
  mount(el,player,state,sel,click,report,pick,points){
   let zoom=1,focus={...center},hits=[],dist=1,w,h,focusId=sel,scale=1,ratio=1,ruler=null,inspection=null
   let pointers=new Map(),dragged=false
   const midpoint=()=>{let [a,b]=pointers.values();return b?[Math.hypot(a.x-b.x,a.y-b.y),(a.x+b.x)/2,(a.y+b.y)/2]:[0,a.x,a.y]}
   function draw(){
    let r=el.getBoundingClientRect();if(!r.width||!r.height)return
    ratio=Math.min(2,Math.max(1,devicePixelRatio))
    w=Math.round(r.width*ratio);h=Math.round(r.height*ratio)
    const size=Math.min(w/extent[0],h/extent[1])*zoom
    if(el.width!==w||el.height!==h){el.width=w;el.height=h}
    const magnification=Math.min(r.width/575,r.height/380)
    scale=ratio*Math.max(.72,Math.min(1.22,magnification))*.5
    dist=size/ratio
    const ctx=el.getContext('2d');ctx.setTransform(scale,0,0,scale,0,0)
    hits=paint(ctx,player,size/scale,focus,[w/scale,h/scale],true,focusId,state,ruler,inspection)
    report(zoom)
   }
   function limit(){
    focus.x=Math.max(-933,Math.min(1830,focus.x));focus.z=Math.max(-1160,Math.min(870,focus.z))
   }
   function adjust(factor,cx,cy){
    if(factor===0){zoom=1;focus={...center}}
    else{
     const prev=zoom,r=el.getBoundingClientRect()
     zoom=Math.min(32,Math.max(1,zoom*factor))
     if(cx!==undefined){
      focus.x+=(cx-r.x-r.width/2)/dist*(1-prev/zoom)
      focus.z+=(cy-r.y-r.height/2)/dist*(1-prev/zoom)
     }else if(prev===1&&focusId>=0&&!ruler&&!inspection)focus={x:sites[focusId].x,z:sites[focusId].z}
     if(zoom===1)focus={...center}
    }
    limit();draw()
   }
   function region(id){
    zoom=[1,1.65,1.61][id]
    focus=[{...center},{x:93,z:2},{x:990,z:-407}][id];draw()
   }
   function choose(i,centerPoint=true){
    focusId=i
    if(zoom>1&&centerPoint&&i>=0)focus={x:sites[i].x,z:sites[i].z}
    draw()
   }
   const pickContext=document.createElement('canvas').getContext('2d')
   function queryAt(x,z){
    const allow=inspection.allowed
    if(!allow.size)return null
    for(const {b,path} of buildings)if(allow.has(b.id)&&pickContext.isPointInPath(path,x,z,'evenodd'))return b.id
    for(const f of places){
     const path=waterfront.get(f.name)
     if(path&&allow.has(f.id)&&pickContext.isPointInPath(path,x,z))return f.id
    }
    let best=Infinity,id=null
    for(const r of roads){
     if(!allow.has(r.id))continue
     const f=catalogue.get(r.id),rad=r.w/2+Math.min(18,6/dist)
     if(Math.abs(f.x-x)>f.w/2+rad||Math.abs(f.z-z)>f.d/2+rad)continue
     const d=nearestLine(r.p,x,z)
     if(d<rad&&d-2*r.t<best){best=d-2*r.t;id=r.id}
    }
    for(const f of places)if(allow.has(f.id)){
     const d=Math.hypot(x-f.x,z-f.z)
     if(d<Math.min(55,f.w*.42)+3/dist&&(!id||d<6/dist))return f.id
    }
    return id
   }
   function inspect(items,feature,fit=false){
    inspection=items?{allowed:new Set(items.map(o=>o.id)),current:feature}:null
    if(feature&&fit){
     const rect=el.getBoundingClientRect()
     const base=Math.min(rect.width/extent[0],rect.height/extent[1])
     const extentX=Math.max(26,feature.w,feature.spot?2*Math.abs(feature.spot[0]-feature.x):0)
     const extentZ=Math.max(26,feature.d,feature.spot?2*Math.abs(feature.spot[1]-feature.z):0)
     const aim=.64*Math.min(rect.width/extentX,rect.height/extentZ)
     zoom=Math.max(1,Math.min(32,aim/base))
     focus=zoom===1?{...center}:{x:feature.x,z:feature.z};limit()
    }
    draw()
   }
   el.onwheel=e=>{e.preventDefault();adjust(Math.exp(-e.deltaY*.002),e.clientX,e.clientY)}
   el.onpointerdown=e=>{
    el.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,start:e.clientX,top:e.clientY})
    dragged=pointers.size>1
   }
   el.onpointermove=e=>{
    const u=pointers.get(e.pointerId);if(!u)return
    const [d,x,y]=midpoint()
    u.x=e.clientX;u.y=e.clientY
    const [D,X,Y]=midpoint()
    if(Math.hypot(u.start-u.x,u.top-u.y)>4)dragged=true
    if(d>0&&D>0)adjust(D/d,X,Y)
    if(dragged&&zoom>1){focus.x-=(X-x)/dist;focus.z-=(Y-y)/dist;limit();draw()}
   }
   el.onpointercancel=el.onlostpointercapture=e=>pointers.delete(e.pointerId)
   el.onpointerup=e=>{
    if(!pointers.has(e.pointerId))return
    pointers.delete(e.pointerId)
    if(dragged)return
    const r=el.getBoundingClientRect(),xx=e.clientX-r.left,yy=e.clientY-r.top
    if(ruler){
     if(ruler.length===2)ruler.length=0
     ruler.push({x:focus.x+(xx-r.width/2)/dist,z:focus.z+(yy-r.height/2)/dist})
     points(ruler);draw();return
    }
    if(inspection){
     const id=queryAt(focus.x+(xx-r.width/2)/dist,focus.z+(yy-r.height/2)/dist)
     pick(id);return
    }
    const x=xx*ratio/scale,z=yy*ratio/scale
    const tag=hits.find(h=>h.tag&&Math.abs(x-h.tag[0])<h.tag[2]/2&&Math.abs(z-h.tag[1])<20)
    if(tag){click(tag.i);return}
    const near=hits.map(h=>[Math.hypot(x-h.x,z-h.z),h.i]).sort((a,b)=>a[0]-b[0])[0]
    if(near&&near[0]<Math.max(29,18*ratio/scale))click(near[1])
   }
   const sizeWatch=new ResizeObserver(draw)
   sizeWatch.observe(el);draw()
   return {draw,choose,adjust,region,inspect,measure(on=!ruler){ruler=on?[]:null;points(ruler);draw();return !!ruler},stop:()=>sizeWatch.disconnect()}
  }
 }
}
