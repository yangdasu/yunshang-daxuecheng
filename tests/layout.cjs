const open=require('./browser.cjs')
const widths=[[320,568],[360,640],[375,667],[393,852],[428,926],[540,720],[600,960],[768,1024],[820,1180],[1024,768],[1180,820],[932,430],[852,393],[667,375],[640,360],[568,320],[720,540],[896,512]]
const issues=[]
async function geometry(q,scene,sel,opt={}){
 const result=await q.evaluate(({sel,scene,opt})=>{
  let nodes=[...document.querySelectorAll(sel)].filter(el=>el.getClientRects().length&&!el.hidden)
  const desc=n=>n.id||n.className||n.localName
  let failures=[],visible=[]
  for(let n of nodes){
   const a=n.getBoundingClientRect(),x=(a.left+a.right)*.5,y=(a.top+a.bottom)*.5
   let hit=document.elementFromPoint(x,y)
   if(a.left<-.6||a.top<-.6||a.right>innerWidth+.6||a.bottom>innerHeight+.6)failures.push('offscreen '+desc(n))
   else if(!opt.ignore&&!n.contains(hit)&&getComputedStyle(n).pointerEvents!=='none')failures.push('covered '+desc(n)+' by '+(hit?desc(hit):'null'))
   else visible.push([n,a])
  }
  for(let i=0;i<visible.length;i++)for(let j=i+1;j<visible.length;j++){
   let [a,m]=visible[i],[b,n]=visible[j]
   if(a.contains(b)||b.contains(a))continue
   const overlap=Math.max(0,Math.min(m.right,n.right)-Math.max(m.left,n.left))*Math.max(0,Math.min(m.bottom,n.bottom)-Math.max(m.top,n.top))
   if(overlap>60)failures.push('overlap '+desc(a)+' '+desc(b)+' '+Math.round(overlap))
  }
  if(scene==='map'){
   if(document.querySelector('#panel').scrollWidth>document.querySelector('#panel').clientWidth+1)failures.push('map horizontal scroll')
   const a=document.querySelector('#big').getBoundingClientRect()
   if(a.width<180||a.height<105)failures.push('map too small')
  }
  return failures
 },{sel,scene,opt})
 if(result.length)issues.push([q.viewportSize(),scene,result])
}
const hud='header,#tools,#stick,#sprint,#mini,#journal,#funButton,#launch,#tour,#perspective,#overview,#rideBtn,#jump,#action,#steer,#goRoom,#rideSpeed,#instrument,#lift,#flightMenu,#keys,#flightKeys,#viewInfo,#roomControls'
async function test(touch){
 const {page:q,browser,shot,go,errors}=await open({touch,w:393,h:852})
 try{
 const cmd=k=>q.evaluate(k=>snowTest.ui.run(k),k)
 const sizes=touch?widths:[[741,534],[840,615],[860,600],[1040,685],[1366,650],[1280,720],[1600,900],[1920,1200],[2560,1080],[960,460],[800,480]]
 for(const [w,h] of sizes){
  await q.setViewportSize({width:w,height:h});await go('menu');await q.waitForTimeout(50)
  await geometry(q,'menu','.brand,nav,nav > button,#menuSeasons,#menuSeasons button,.menuFoot,#profile,.stageSwitch')
  await go('play');await q.evaluate(()=>snowTest.go(0,false))
  await geometry(q,'walk',hud)
  await go('guide',0);await geometry(q,'guide',hud);await go('cancel')
  await cmd('map');await geometry(q,'map','#mapbar,#mapPick,#layout')
  await q.evaluate(()=>document.getElementById('expandMap').click());await geometry(q,'big','#mapbar,#mapPick,#big');await cmd('close')
  await go('tour');await geometry(q,'tour',hud)
  await go('overview');await geometry(q,'overview',hud)
  await go('return');await go('drone');await geometry(q,'drone',hud)
  await go('camera');await geometry(q,'cam','#camTop,#camDock,#lift,#stick')
  await go('camera');await go('return');await go('room');await geometry(q,'room',hud);await go('return')
 }
 if(errors.length)throw new Error(JSON.stringify(errors))
 console.log('Checked',sizes.length,touch?'touch':'desktop','sizes')
 }finally{await browser.close()}
}
;(async()=>{await test(true);await test(false);if(issues.length)throw new Error(JSON.stringify(issues));console.log('PASS 桌面与触控布局')})().catch(e=>{console.error(e);process.exitCode=1})
