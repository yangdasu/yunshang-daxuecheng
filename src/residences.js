// The two tall blocks east of the lake are visible in the Baichuan
// panorama. Retain the current footprint, ground-floor entrances and height
// datum. The window pitch and the hidden elevation are estimates.
import {bayUV} from './facade.js'
const sides=[-1,1],white='#fff8ed',gray='#465660',clay='#ffe3cb'
export function towerStorey(b,w,y,H,level,bays,warm){
 const bottom=y-.54*H,z=1.09,unit=w/21
 const band=(x,width,tint,mat)=>b.front(x,bottom+H/2,.13,width,H,tint,mat)
 if(w<24){
  band(0,w,clay,'bricks')
  for(const s of sides){
   const x=s*(w/2-1.89)
   b.front(x,y,.149,1.46,H*1.001,'#863f37','stone')
   b.front(x,y,.169,1.13,1.87,'#b8d7eb','glass',0,[0,0,.25,0,.25,.5,0,.5])
   b.front(x,y+.32,.183,1.13,.067,gray,'metal')
   b.front(s*w*.48,y-.04*H,.192,.29,H,white,'stone')
  }
  return
 }
 band(0,w,'#f2ae93','stone')
 for(let i=-10;i<=10;i++){
  const x=i*unit,k=Math.abs(i),loggia=k>=3&&k<=8
  if(loggia){
   const split=k===5||k===6
   if(split){
    b.box(x,bottom+H/2,.464,unit,H,.69,'#ffdbcc','bricks')
    b.front(x,y,.832,unit*.56,H*.55,'#889ba4','bayglass',0,bayUV(0,i+level))
    b.front(x,y-H*.29,.862,unit*.61,.103,white,'stone')
    continue
   }
   b.front(x,bottom+H/2,.154,unit,H,'#513b39','bricks')
   b.front(x,y-.124,.176,unit-.35,H*.76,'#bfcbd8',warm[(i+10)%bays]?'warmglass':'bayglass',0,bayUV(0,i+level))
   b.box(x,bottom,.662,unit,.184,1.163,'#eedccf','stone')
   b.box(x,bottom+.475,z,unit,.837,.146,white,'stone')
   b.front(x,bottom+1.097,z+.023,unit,.063,gray,'metal')
   b.plane(x,bottom+1.131,z,unit,.073,'#c6cccf','metal')
   for(const s of [-1,0,1])b.front(x+s*unit*.427,bottom+.981,z,.04,.23,gray,'metal')
   b.box(x-Math.sign(i)*(unit/2-.099),bottom+H/2,.677,.192,H,1.127,'#ece1d4','stone')
   continue
  }
  b.front(x,y,.153,unit*.681,H*.587,'#e0b39e','stone')
  b.front(x,y,.177,unit*.602,H*.502,'#c4d7e1','bayglass',0,bayUV(0,i+level*3))
  b.front(x,y-H*.269,.28,unit*.66,.12,'#eac7b5','stone')
  b.plane(x,y-H*.25,.218,unit*.66,.153,'#f2e0d2','stone')
 }
 for(const s of sides)for(const k of [2.5,4.5,6.5,8.5]){
  b.box(unit*k*s,bottom+H/2,.655,.249,H,1.161,'#b85142','stone')
  b.front(unit*k*s,bottom+H/2,1.246,.076,H,'#f9d8bf','stone')
 }
}
export function residenceTrim(b,w,h,style){
 if(style==='dorm'){
  // Pale return piers and recessed ground-storey belt on Guishan housing.
  b.box(0,1.296,.134,w,.176,.292,'#e1e1d7','stone')
  b.box(0,h-.48,.235,w+.24,.219,.652,'#f8f7ef','stone')
  for(const s of sides){
   b.box(s*(w/2-.163),h*.5,.127,.302,h,.261,'#e8e7de','limestone')
   b.front(s*(w/2-.163),h*.5,.265,.073,h,'#b7b6b1','concrete')
  }
 }else if(style==='red'&&w>=16&&w<24){
  // Narrow vertical strips on exposed gable ends, below the white attic.
  for(const side of sides){
   const x=side*w*.332
   b.box(x,h*.5,.123,.251,h,.271,white,'stone')
   b.front(x+side*.213,h*.5,.163,.102,h,'#eddcc7','stone')
  }
  b.front(0,h-.795,.284,w,1.538,white,'stone')
  b.box(0,h-1.594,.155,w,.161,.422,'#e2cdc1','stone')
 }
}
