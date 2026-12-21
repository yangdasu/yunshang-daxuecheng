// Exercise real input events in offline Chromium, including the fallback
// for browsers where the native pointer lock request is unavailable.
const open=require('./browser.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const {page:q,browser,errors,requests}=await open({})
 const click=sel=>q.locator(sel).click({timeout:6000}),key=k=>q.keyboard.press(k)
 const move=(x,y)=>q.mouse.move(x,y)
 const looking=()=>q.evaluate(()=>document.documentElement.classList.contains('looking'))
 const pose=()=>q.evaluate(()=>{const t=snowTest,p=t.state.kind==='room'?t.state.desk:t.player;return [p.yaw,p.pitch]})
 const delta=async(x,y)=>{
  const [yaw,pitch]=await pose()
  await move(745+x,470+y)
  const [a,b]=await pose()
  assert.ok(Math.abs(a-yaw-.0046*x)<1e-6&&Math.abs(b-pitch+.00368*y)<1e-6,JSON.stringify({yaw,pitch,a,b}))
 }
 try{
  await q.evaluate(()=>{document.getElementById('view').requestPointerLock=undefined})
  await click('#single')
  assert.equal(await looking(),true)
  await move(745,470);await delta(35,-10)
  await key('c');await move(745,470);await delta(-30,20)
  await q.mouse.click(715,490)
  assert.equal(await looking(),false)
  const fixed=await pose();await move(745,470);assert.deepEqual(await pose(),fixed)
  await q.mouse.down();await delta(15,-10);await q.mouse.up()
  assert.equal(await looking(),false)
  await q.mouse.click(745,470)
  assert.equal(await looking(),true)
  await delta(20,-10)
  for(const k of ['m','t','o','g','r','b','Escape']){
   await key(k);assert.equal(await looking(),false,k)
   const stopped=await pose()
   await move(751,477);await move(745,470);assert.deepEqual(await pose(),stopped)
   await key('Escape');assert.equal(await looking(),true,k)
  }
  await key('m');await q.fill('#q','思雅图书馆');await click('#goTo')
  assert.equal(await looking(),true)
  await key('i');await click('.roomEntry')
  assert.equal(await looking(),true)
  const inside=await pose();await move(702,385);assert.notDeepEqual(await pose(),inside)
  await key('e');await key('Escape');await click('#toMenu')
  assert.equal(await looking(),false)
  await click('#gateStart');await click('#gateGrid button:first-child')
  assert.equal(await looking(),true)
  await move(745,470);await delta(-20,-20)
  await q.evaluate(()=>window.dispatchEvent(new Event('blur')))
  assert.equal(await looking(),false)
  await q.mouse.click(740,430)
  assert.equal(await looking(),true)
  // Simulate a browser consuming Esc before it reaches the keyboard listener.
  await q.evaluate(()=>{
   const world=document.getElementById('view')
   Object.defineProperty(document,'pointerLockElement',{configurable:true,value:world})
   document.dispatchEvent(new Event('pointerlockchange'))
   delete document.pointerLockElement
   document.dispatchEvent(new Event('pointerlockchange'))
  })
  assert.equal(await looking(),false)
  await click('#pauseMenu .resume')
  assert.equal(await looking(),true)
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log('PASS 默认鼠标环视、单击切换、拖动、地图、天气、镜头、巡游、航拍、Esc、阅览室、校门与失焦')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
