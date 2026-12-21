// Inferred finish details inside the existing surveyed wall frames.
// Keep the ground-floor jambs within the collider tolerance. Canopies and
// sunshades sit above walking height. These are exterior doors only.
const steel='#44535b',pearl='#e3e4df',zinc='#929e9f'
export function bayUV(kind,i){
 const x=(i&3)*.25+.001,y=(3-kind)*.25+.001
 return [x,y,x+.248,y,x+.248,y+.248,x,y+.248]
}
export function exteriorBay(b,x,y,w,h,style,level,index,warm){
 const living=['red','dorm','high'].includes(style),hall=style==='gym',lab=style==='lab'
 const kind=living?0:lab?1:hall||style==='dining'?2:3
 const u=level*13+index*7+Math.floor(Math.abs(x)*4)
 const bottom=y-h/2,top=y+h/2
 const tint=['#f3f5fb','#f9f5ed','#eef3fc','#ffffff'][(u>>2)&3]
 b.front(x,y,.081,w,h,tint,warm?'warmglass':'bayglass',0,warm?[0,0,.75,0,.75,.5,0,.5]:bayUV(kind,u),.09)
 // Folded sill including its return under the window. Only draw the
 // visible surfaces so long dormitory wings stay cheap on phones.
 const wide=w+.164,lip=hall?.29:.215
 b.plane(x,bottom,.5*(lip+.059),wide,lip-.059,pearl,'stone')
 b.front(x,bottom-.061,lip,wide,.124,living?'#c3bfb4':'#919797','concrete')
 if(!level||hall||lab&&level%2===0){
  const reach=hall?.58:lab?.424:.246
  b.plane(x,top+.085,reach*.5,wide,reach,'#d7d8ce','concrete')
  b.front(x,top+.029,reach,wide,.114,lab||hall?steel:'#bcb6a8','metal')
  b.quad([x-wide/2,top-.028,.045],[x+wide/2,top-.028,.045],[x+wide/2,top-.028,reach],[x-wide/2,top-.028,reach],'#847e76')
 }
 if(living&&level&&w>1.75){
  // Rail and return brackets stand off the glass. Avoid adding a
  // walkable balcony where the plan only supports a shallow guard.
  const rail=bottom+.77
  b.front(x,rail,.347,w+.17,.071,steel,'metal')
  b.plane(x,rail+.036,.316,w+.17,.066,zinc,'metal')
  for(const s of [-1,1]){
   const a=x+s*(w*.5+.036)
   b.front(a,rail-.38,.339,.056,.79,steel,'metal')
   b.plane(a,rail+.035,.193,.055,.293,zinc,'metal')
   b.plane(a,bottom+.017,.193,.055,.293,zinc,'metal')
  }
 }
}
export function foyer(b,x,w,H,def){
 const style=def.k
 const start=b.place(x,0,0),front=b.place(x,0,1)
 b.entries.push({campus:def.c,id:def.id,x:start.x,y:start.y,z:start.z,dx:front.x-start.x,dz:front.z-start.z})
 const dining=style==='dining',hall=style==='gym',living=['dorm','red','high'].includes(style)
 const head=Math.min(3.62,H*.875),leaf=Math.min(2.52,head-.38),n=Math.max(2,2*Math.round(w/2.48))
 const unit=w/n,reach=hall?2.86:dining?2.51:2.08,top=head+.21
 const trim=dining?'#92583b':living?'#70443b':hall?'#365566':'#505957'
 const width=w+.92
 b.front(x,head*.5,.154,w,head,'#c6d5db','skyglass',0,[0,0,1,0,1,1,0,1],.24)
 for(let i=0;i<n;i++){
  const X=x-w/2+(i+.5)*unit
  b.front(X,leaf*.5,.17,unit-.058,leaf,'#aac6d0','glass',0,[0,0,.24,0,.24,.5,0,.5],.24)
  b.front(X,1.16,.194,unit-.08,.083,pearl)
  b.box(X+(i%2?-1:1)*(unit/2-.159),1.14,.253,.048,.631,.061,'#e2cd9d','metal')
 }
 for(let i=0;i<=n;i++)b.box(x-w/2+i*unit,head/2,.182,.081,head,.123,steel,'metal')
 for(let y of [.167,leaf,head])b.box(x,y,.188,w+.143,y<1?.27:.11,.114,steel,'metal')
 for(let s of [-1,1]){
  b.box(x+s*(w/2+.215),top/2,.086,.349,top,.35,trim,'stone')
  b.box(x+s*(w/2+.215),.327,.108,.389,.73,.362,'#878684','concrete')
 }
 b.box(x,top,reach/2,width,.284,reach,trim,'metal')
 b.box(x,top+.152,reach/2,width+.134,.068,reach+.102,pearl,'stone')
 b.plane(x,top+.195,reach/2,width+.14,reach+.11,'#ffffff','snow')
 for(let k=0;k<3;k++){
  b.box(x,top-.15,.62+k*.52,width-.17,.045,.072,'#a6a393','metal')
  b.box(x+(k-1)*width*.285,top-.168,reach-.39,.793,.062,.172,'#ffe9bf','light')
 }
 b.front(x,top-.012,reach+.005,width-.08,.041,'#dccba6')
 // Return the frame around both sides of the canopy and wall lights.
 for(const s of [-1,1]){
  const post=x+s*(w/2+.215)
  b.box(post,1.914,.304,.214,.638,.128,steel,'metal')
  b.box(post,1.914,.378,.157,.516,.059,'#fce6c1','light')
  b.box(post,1.914,.414,.174,.034,.024,trim,'metal')
  if(!living)for(let j=0;j<2;j++)
   b.bar([post,top-.12,.482+j*.756],[post,top-.64,.176],.066,zinc,'metal')
 }
 if(dining){
  for(let a=-3;a<=3;a++)b.box(x+a*width*.133,top-.043,reach+.044,.206,.18,.069,'#dfbb8d','metal',0,0,Math.PI/4)
 }else if(hall){
  for(let a=-2;a<=2;a++)b.box(x+a*width*.181,top+.09,reach+.12,.124,.153,.39,steel,'metal')
 }
}
export function runoff(b,w,h,style){
 const tint=style==='red'||style==='high'?'#855044':'#adb3b3'
 for(const s of [-1,1]){
  const x=(w/2-.383)*s
  b.box(x,h/2-.146,.14,.119,h-.184,.128,tint,'metal')
  b.box(x,h-.61,.22,.19,.27,.271,zinc,'metal')
  for(let y=.65;y<h-.67;y+=3.85)b.front(x,y,.209,.163,.063,steel,'metal')
 }
}
// Thin folded copings on parapets, and a roof-access louvre assembly.
// No assumed floor space, machinery or new access on unfinished wings.
export function roofTrim(b,w,d,h,kind,lower){
 for(const s of [-1,1]){
  b.box(0,h+.758,s*d*.5,w+.36,.072,.356,'#727d7e','metal')
  b.box(s*w*.5,h+.758,0,.356,.072,d-.36,'#727d7e','metal')
 }
 if(lower||kind==='change'||Math.min(w,d)<9)return
 if(Math.max(w,d)>38){
  for(const s of [-1,1]){
   const x=s*w*.32,z=-d*.25+Math.min(6,d*.3)/2,width=Math.min(7,w*.26)*.65
   b.front(x,h+.91,z+.012,width,1.04,steel)
   for(let i=-4;i<=4;i++)b.box(x,h+.91+i*.108,z+.067,width,.057,.16,zinc,'metal')
   b.box(x,h+1.76,-d*.25,Math.min(7.4,w*.265),.123,Math.min(6.3,d*.316),zinc,'metal')
  }
 }
}

// Paired balconies and brick utility bays on the former Huaxi campus.
// The wall frame is the back of the recess. Only upper floors project.
export function residenceBay(b,x,y,span,H,index,level,warm,last,end){
 const hand=index%2?1:-1,low=y-.54*H,high=low+H,z=1.17
 const pierWidth=span*.352,opening=span-pierWidth
 const inner=x+hand*pierWidth/2,pier=x-hand*opening/2
 const back=0.09,left=inner-opening/2,right=inner+opening/2
 b.front(inner,low+H/2,back,opening,H,'#8b837a','concrete',0,null,.32)
 b.front(inner,low+H*.462,.109,opening-.24,H*.794,warm?'#dec6aa':'#acbcc9',warm?'warmglass':'bayglass',0,bayUV(0,index+level*3),.25)
 b.front(inner,low+H*.462,.127,.063,H*.794,pearl,'metal')
 b.front(inner,low+H*.717,.133,opening-.24,.065,pearl,'metal')
 // Each pair shares a partition. Close the free end of an odd run too.
 if(hand<0){
  b.front(left+.055,low+H/2,z+.017,.11,H,pearl,'stone')
  b.front(left+.11,low+H/2,z/2,z,H,'#deddd5','stone',Math.PI/2)
  b.front(left,low+H/2,z/2,z,H,'#deddd5','stone',-Math.PI/2)
 }
 if(end&&hand>0)b.box(right-.051,low+H/2,z/2,.102,H,z+.02,pearl,'stone')
 b.plane(inner,low+.13,z/2,opening,z,'#afa6a0','stone')
 b.quad([left,high-.06,back],[right,high-.06,back],[right,high-.06,z],[left,high-.06,z],'#beb6a7')
 b.front(inner,low+.034,z,opening,.192,'#d2cfc3','concrete')
 b.front(inner,low+.565,z-.012,opening,.883,'#fffef6','stone',0,null,.11)
 b.plane(inner,low+1.009,z-.067,opening,.183,pearl,'stone')
 b.front(inner,low+1.217,z-.049,opening,.052,'#c1c5bf','metal')
 b.plane(inner,low+1.245,z-.067,opening,.059,pearl,'metal')
 for(let k of [-1,0,1])b.front(inner+k*opening*.395,low+1.11,z-.072,.042,.222,zinc,'metal')
 const material=last?'stone':'bricks'
 b.front(pier,low+H*.5,z+.026,pierWidth,H,last?'#fffcf4':'#fff4ea',material)
 for(const side of [-1,1]){
  const a=pier+side*pierWidth/2
  b.front(a,low+H*.5,(z+.026)/2,z+.026,H,last?pearl:'#e4d4c7',material,side*Math.PI/2)
 }
 b.front(pier,y+.137,z+.041,.589,1.56,'#ede2ce','stone')
 b.front(pier,y+.143,z+.055,.438,1.411,'#bac9d4','glass',0,[0,0,.21,0,.21,.5,0,.5])
 b.front(pier,y+.456,z+.068,.445,.05,pearl,'metal')
 b.plane(pier,y-.566,z+.107,.612,.169,pearl,'stone')
 b.front(pier,y-.603,z+.191,.612,.076,'#d6d5d0','stone')
}
