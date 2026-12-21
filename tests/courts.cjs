// Exercise the actual offline map controls, including the two aerial-only walks.
const open=require('./browser.cjs'),assert=require('node:assert/strict')
const {catalogue,ground,teachingSites}=require('../tools/api.cjs')("export * from './src/features.js';export * from './src/survey.js'")
async function check(w,h,touch){
 const {page,browser,errors,requests,shot}=await open({w,h,touch})
 page.setDefaultTimeout(9000)
 const click=sel=>page.locator(sel)[touch?'tap':'click']()
 try{
  await click('#single')
  for(const id of ['B04','B05','B06','B07','B08','B09','B089b','B092b']){
   const f=catalogue.get(id)
   await click('#mini');await click('#inspectMap')
   await page.fill('#q',f.courtyard?f.name.slice(0,3)+'内院':id==='B06'?id:f.name)
   assert.equal(await page.textContent('#chosenName'),id+' · '+f.name)
   if(f.courtyard){
    assert.equal(await page.isVisible('#landHere'),false)
    assert.match(await page.textContent('#chosenHint'),/仅俯瞰/)
    await click('#goTo');await page.waitForSelector('#returnHome')
    const [x,y,z,yaw,vertical]=await page.evaluate(()=>{
     const {x,y,z,yaw,vertical}=snowTest.modes.air
     return [x,y,z,yaw,vertical]
    })
    assert.deepEqual([x,z,yaw,vertical],[f.x,f.z,w<h?Math.PI/2:0,true])
    assert.ok(y-ground(x,z)>=35.99&&y-ground(x,z)<49)
    await shot('court-'+id+'-'+w)
    assert.ok((await page.locator('#toast').boundingBox()).height<85)
    assert.equal(await page.textContent('#loc'),'航拍 · '+f.name.slice(0,5))
    await click('#returnHome')
   }else{
    await click('#landHere');await page.waitForSelector('#mini')
    const [x,z,yaw,kind]=await page.evaluate(()=>{
     const t=snowTest,p=t.player
     return [p.x,p.z,p.yaw,t.state.kind]
    })
    assert.deepEqual([x,z,yaw,kind],[...f.spot.slice(0,3),'walk'])
    await shot('court-'+id+'-'+w)
    assert.equal(await page.textContent('#loc'),'百川 · '+f.name)
    await click('#here')
    assert.equal(await page.textContent('#title'),f.name)
    if(id==='B04'||id==='B05'){
     await shot('card-'+id+'-'+w)
     await click('[data-act^="yard:"]')
     await page.waitForSelector('#returnHome')
     await page.waitForFunction(name=>document.querySelector('#loc').textContent==='航拍 · '+name+'内庭',f.name)
     await click('#here');await click('[data-act^="front:"]')
     await page.waitForSelector('#mini')
     assert.equal(await page.evaluate(()=>snowTest.player.x),x)
    }else{
     const {path}=teachingSites.find(q=>q.building===f)
     await click('[data-act^="walkCourt:"]')
     await page.waitForSelector('#mini')
     assert.deepEqual(await page.evaluate(()=>[snowTest.player.x,snowTest.player.z]),path.spot.slice(0,2))
     await shot('east-'+id+'-'+w)
     assert.equal(await page.textContent('#loc'),'百川 · '+f.name)
    }
   }
   console.log('PASS',w,id,f.name)
  }
  assert.deepEqual(requests,[]);assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
;(async()=>{await check(1440,900,false);await check(393,852,true)})().catch(e=>{console.error(e);process.exitCode=1})
