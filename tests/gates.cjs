// Real controls in the offline page. Collision tests live in entries.cjs.
const open=require('./browser.cjs'),assert=require('node:assert/strict')
const {gates}=require('../tools/api.cjs')("export * from './src/features.js'")
async function check(w,h,touch){
 const {page:q,browser,requests,errors,shot}=await open({w,h,touch,file:process.argv[2]||'build/game.html'})
 const click=s=>q.locator(s)[touch?'tap':'click']({timeout:5000})
 const label=s=>q.textContent(s)
 try{
  await shot('menuGate-'+w)
  await click('#gateStart')
  assert.equal(await q.locator('#gateGrid button').count(),4)
  await shot('gateGrid-'+w)
  assert.ok(await q.evaluate(()=>[...document.querySelectorAll('#gateGrid img')].every(im=>im.naturalWidth>400)))
  for(const [i,f] of gates.entries()){
   await click('#gateGrid [data-act="gateWalk:'+i+'"]')
   await q.waitForSelector('#mini')
   assert.equal(await label('#loc'),f.name)
   if(!process.argv[2])assert.deepEqual(await q.evaluate(()=>[snowTest.player.x,snowTest.player.z,snowTest.player.yaw]),f.spot.slice(0,3))
   await shot('gate-'+f.id+'-'+w)
   if(!process.argv[2]){
    const n=f.id==='P06'?175:100
    const [distance,follow]=await q.evaluate(n=>{
     const t=snowTest,p=t.player,{x,z}=p
     for(let i=0;i<n;i++)t.step(.06,{x:0,z:1,fast:false})
     const c=t.cam.position
     return [Math.hypot(x-p.x,z-p.z),Math.hypot(c.x-p.x,c.z-p.z)]
    },n)
    assert.ok(distance>n*.18&&follow<6.1,f.name+' '+[distance,follow])
   }
   await click('#here')
   assert.equal(await label('#title'),f.name)
   await click('[data-act^="gateAir:"]')
   assert.equal(await label('#loc'),'航拍 · '+f.name)
   await click('#here')
   if(i===3)await click('[data-act^="gateWalk:"]')
   else await click('#content [data-act="gates"]')
  }
  await click('#mini')
  await click('#gateFilter')
  assert.equal(await q.locator('.feature').count(),4)
  await shot('gatemap-'+w)
  await click('#districts button:last-child')
  assert.equal(await q.locator('.feature').count(),2)
  await click('#districts button:first-child')
  for(const [qtext,n] of Object.entries({'贵山校门':2,'校园大门':4,'大门':4,'北门':1,'东门':1,'三号门':1,'2号门':1,'':0})){
   await q.fill('#q',qtext)
   assert.equal(await q.locator('.feature').count(),n,qtext)
  }
  assert.equal(await q.locator('.station').count(),6)
  assert.equal(await label('#mapZoomReset'),'100%')
  await q.fill('#q','3号门')
  await click('#landHere')
  assert.equal(await label('#loc'),'贵山 3 号门')
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log('PASS',w,h,'四处校门、地图、地面和航拍')
 }finally{await browser.close()}
}
;(async()=>{await check(1440,900,false);await check(393,852,true)})().catch(e=>{console.error(e);process.exitCode=1})
