// Roof geometry in each wing's local metre grid. The overhead reference
// resolves outlines, not equipment type, operability or exact heights.
const zinc='#a7aca8',rim='#686e6b',cream='#efe7d9',snow='#ffffff'
const ends=[-1,1]
function lantern(b,x,y,z,w,d,cols,rows,tint='#bdcfcd'){
 b.box(x,y+.32,z,w+.44,.68,d+.44,rim,'metal')
 b.box(x,y+.69,z,w+.26,.126,d+.26,zinc,'metal')
 b.plane(x,y+.76,z,w,d,tint,'skyglass')
 for(let k=0;k<=cols;k++)b.box(x+w*(k/cols-.5),y+.796,z,.096,.087,d+.13,zinc,'metal')
 for(let k=0;k<=rows;k++)b.box(x,y+.795,z+d*(k/rows-.5),w+.12,.091,.085,zinc,'metal')
 b.plane(x,y+.853,z,w+.25,d+.25,snow,'snow')
}
function hip(b,x,y,z,w,d,r,red=false){
 const tile=red?'terra':'roof',color=red?'#ebc5b4':'#c4d1d3'
 const X=Math.max(0,(w-d)*.5),Z=Math.max(0,(d-w)*.5)
 const corners=[[-1,1],[1,1],[1,-1],[-1,-1]]
 const base=([u,v])=>[x+u*w/2,y,z+v*d/2]
 const peak=([u,v])=>[x+u*X,y+r,z+v*Z]
 b.box(x,y-.106,z,w,.21,d,red?'#663d34':rim,'metal')
 for(let i=0;i<4;i++){
  const a=corners[i],q=corners[(i+1)%4]
  b.quad(base(a),base(q),peak(q),peak(a),color,tile)
  b.bar(base(a),peak(a),.148,red?'#a74e3b':rim,'stone')
 }
 b.bar(peak(corners[0]),peak(corners[2]),.184,red?'#a74e3b':rim,'stone')
}
// The original Huaxi aerial shows light open galleries and raised square
// caps at the ends of the red-tile dormitory bars. Keep the court open.
export function dormEnds(b,w,d,h,rise){
 if(w<54||d>24)return
 const side=Math.min(11.2,d*.59)
 for(const sign of ends){
  const x=sign*(w/2-side*.54),z=0
  const y=h+rise+.39
  b.box(x,h+rise*.48,z,side-.45,rise+.39,side-.45,cream,'limestone')
  b.box(x,y-.208,z,side+.22,.43,side+.22,'#f9f2e6','stone')
  b.box(x,y+.76,z,side-2.31,1.58,side-2.31,'#6d5a4d','wood')
  for(const u of ends)for(const v of ends){
   b.box(x+u*(side*.5-.47),y+.739,v*(side*.5-.47),.51,1.54,.51,cream,'stone')
   b.box(x+u*(side*.5-.46),y+.16,v*side*.232,.256,.31,side*.47,cream,'stone')
  }
  b.box(x,y+1.52,z,side+.37,.31,side+.37,cream,'stone')
  hip(b,x,y+1.91,z,side+1.22,side+1.22,2.19,true)
 }
 // Pairs of small white pipe ends visible along the low eaves.
 for(const s of ends)for(let i=-2;i<=2;i++)for(const u of [-.23,.23]){
  const x=i*w*.123+u,z=s*(d*.5-1.78)
  b.pole(x,h+rise*3.56/d+.264,z,.087,.73,'#ddd5c7','metal',.087,6)
 }
}
export function museumRoof(b,y){
 for(const s of ends)for(const v of ends){
  const x=s*14.07,z=v*15
  b.box(x,y+.29,z,12.02,.63,13.58,cream,'stone')
  hip(b,x,y+.81,z,12.67,14.18,2.23)
 }
 lantern(b,0,y,0,14.91,13.63,8,7)
 for(const s of ends){
  b.box(s*7.52,y+.25,0,.216,.56,44.25,zinc,'metal')
  b.box(0,y+.25,s*7.516,41.42,.56,.206,zinc,'metal')
 }
}
function sportsRoof(b,id,w,d,h){
 if(id==='B11'){
  // Four parallel strips between two darker perimeter bands.
  b.box(0,h+.484,0,w-.7,.82,d-11.48,'#f3eee2','metal')
  b.plane(0,h+.927,0,w-.65,d-11.47,snow,'snow')
  for(const s of ends)b.plane(0,h+.087,s*(d*.5-3.03),w-.76,5.11,'#807970','concrete')
  for(let k=-1.5;k<=1.5;k++)lantern(b,k*11.47,h+.895,0,2.55,34.7,2,13,'#a7b2b5')
  for(let k=-19;k<=19;k++)b.box(k*1.249,h+.909,0,.063,.086,d-11.54,'#c3c3bb','metal')
  return
 }
 // Paired canopy bays on the three covered pitches. The folded sheet
 // is continuous at every seam and returns down to the fascia.
 const cols=2,rows=id==='B12'?3:2
 const pt=(i,j)=>{
  const u=i/12,v=j/8
  const y=h+.73+2.54*Math.sin(Math.PI*u)**2+.51*Math.sin(Math.PI*v)**2
  return [(w+.86)*(u/cols-.5),y,(d+.86)*(v/rows-.5)]
 }
 for(let i=0;i<cols*12;i++)for(let j=0;j<rows*8;j++){
  const a=pt(i,j+1),q=pt(i+1,j+1),r=pt(i+1,j),s=pt(i,j)
  b.quad(a,q,r,s,'#fff9ec','stucco')
  const edge=(a,q)=>{
   const down=p=>[p[0],h-.235,p[2]]
   b.quad(down(a),down(q),q,a,'#d6d1c7','metal',null,true)
   b.bar(a,q,.113,zinc,'metal')
  }
  if(!i)edge(s,a)
  if(!j)edge(r,s)
  if(i===cols*12-1)edge(q,r)
  if(j===rows*8-1)edge(a,q)
  if(j&&j%8===0)b.bar(s,r,.132,rim,'metal')
  if(i&&i%12===0)b.bar(a,s,.132,rim,'metal')
 }
}
export function flatDetail(b,id,i,w,d,h,kind){
 if(kind==='gym'){sportsRoof(b,id,w,d,h);return true}
 if(id==='G03'||id==='G06'){
  if(i===0){
   lantern(b,-w*.245,h+.24,-6,13.36,9.68,7,5)
   lantern(b,w*.218,h+.24,1.81,16.04,16.17,8,8)
  }
  return true
 }
 if(id==='G04'){
  if(i===0){
   for(let k=-2;k<=2;k++)hip(b,k*13.74,h+.95,0,13.76,49.35,2.33)
  }
  return true
 }
 if((id==='G19'||id==='G20')&&i<2){
  const count=Math.floor((w-5)/3.16)
  for(let k=0;k<count;k++){
   const x=(k-(count-1)*.5)*3.16,z=-d*.326
   b.box(x,h+.49,z,2.84,.131,3.14,'#5c6063','metal',0,-.19)
   for(const s of ends){
    b.box(x+s*1.28,h+.402,z+.93,.113,.806,.104,rim,'metal')
    b.box(x+s*.697,h+.59,z,1.31,.108,2.95,'#666d72','glass',0,-.19)
   }
  }
  return true
 }
 if(id==='G21'){
  hip(b,0,h+.94,0,w+.86,d+.91,4.04)
  lantern(b,0,h+4.87,0,34,13.8,21,2,'#849ea4')
  return true
 }
 if(id==='G11'||id==='G12'){
  // Both long wings have a clear gap between the two panel arrays.
  if(i<2){
   for(const side of ends){
    const count=id==='G11'?17:6
    for(let k=0;k<count;k++)for(const s of ends){
     const x=side*(7.3+k*(w*.49-7.3)/count),z=s*d*.221
     b.box(x,h+1.637,z,(w*.49-7.3)/count-.17,.16,d*.36,'#554c48','glass',0,-.158)
     b.box(x,h+1.74,z,.067,.071,d*.36,zinc,'metal',0,-.158)
     b.box(x,h+1.677,z,(w*.49-7.3)/count-.11,.142,.107,zinc,'metal')
    }
   }
  }
  return true
 }
 return false
}
// Flush, pitched rooflights set on each side of the ridge. Their exact
// partitioning is inferred from the bright bands in the west precinct.
export function roofLights(b,id,i,w,d,y,rise){
 if(i||!['BW10','BW11','BW12'].includes(id))return
 const dense=id==='BW12',slope=(rise-.06)*2/d
 for(const s of ends){
  const z=d*s*.261,angle=Math.atan(s*slope),h=y+rise-Math.abs(z)*slope+.147
  for(const k of dense?[-3,-2,-1,1,2,3]:[-2,2]){
   b.box(k*w*.128,h,z,3.82,.34,2.53,zinc,'metal',0,angle)
   b.box(k*w*.128,h+.151,z,3.52,.17,2.21,'#7c929a','skyglass',0,angle)
   b.box(k*w*.128,h+.267,z,.077,.069,2.37,zinc,'metal',0,angle)
  }
 }
}

// Two dark pavilions rise above the low parapet. The inset roof between
// them stays flat. The low structures beside them are modelled as housings.
export function towerCrown(b,w,d,h){
 b.box(0,h-.13,0,w+2.1,.46,d+2.1,'#804437','stone')
 b.box(0,h+.163,0,w+2.31,.183,d+2.27,'#49464a','metal')
 b.plane(0,h+.27,0,w+2.25,d+2.22,snow,'snow')
 for(const s of ends){
  const z=s*d*.263,x=-w*.183
  b.box(x,h+2.077,z,10.36,3.737,11.31,'#e4ab91','stone')
  b.box(x,h+3.946,z,11.21,.27,12.12,'#efdec9','stone')
  for(const v of ends){
   for(let k=-1;k<=1;k++){
    b.front(x+v*5.203,h+2.287,z+k*2.661,1.984,1.749,'#98b1c3','glass',v*Math.PI/2)
    b.box(x+v*5.3,h+1.349,z+k*2.661,.314,.126,2.126,cream,'stone')
   }
   b.box(x+v*5.024,h+2.11,z+5.67,.355,3.642,.183,cream,'stone')
  }
  hip(b,x,h+4.235,z,13.28,14.21,2.784)
  b.box(3.47,h+1.182,z,3.76,1.94,14.17,cream,'stone')
  b.box(3.47,h+2.187,z,4.13,.163,14.61,zinc,'metal')
  b.plane(3.47,h+2.278,z,4.18,14.62,snow,'snow')
  b.box(0,h+.528,s*d/2,w,.684,.291,rim,'metal')
  b.box(s*w/2,h+.532,0,.263,.691,d,rim,'metal')
 }
}
// Repeated light rectangles on the north slope of long red roofs.
// Their function is unknown. Place only the visible gridded surfaces.
export function dormGrids(b,w,d,h,rise){
 if(w<66||d>24)return
 const slope=(rise-.06)*2/d,tilt=-Math.atan(slope),z=-d*.303
 const y=h+rise+z*slope+.154
 const run=w-24,count=Math.round(run/7.25),pitch=run/count
 for(let i=0;i<count;i++){
  const x=(i-(count-1)*.5)*pitch,width=pitch*.821
  b.box(x,y,z,width,.171,3.52,'#5d6363','metal',0,tilt)
  b.box(x,y+.109,z,width-.188,.061,3.33,'#a0b5b9','metal',0,tilt)
  for(let j=-2;j<=2;j++){
   const dz=j*.775
   b.box(x,y+.158+dz*slope,z+dz,width,.044,.085,'#dddace','metal',0,tilt)
  }
  for(const s of ends)b.box(x+s*width*.222,y+.173,z,.087,.05,3.48,'#c4caca','metal',0,tilt)
  b.box(x,y+.241,z,width,.102,3.592,snow,'snow',0,tilt)
 }
}
