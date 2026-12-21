const assert=require('node:assert/strict'),open=require('./browser.cjs')
const {catalogue}=require('../tools/api.cjs')("export * from './src/features.js'")
async function check(w,h,touch){
 const {page,browser,errors,requests,shot}=await open({w,h,touch})
 page.setDefaultTimeout(6200)
 const click=sel=>page.locator(sel)[touch?'tap':'click']()
 try{
  await click('#single')
  for(const id of ['P05','P11','P12']){
   const {name,spot}=catalogue.get(id)
   await click('#mini')
   await click('#inspectMap')
   await page.fill('#q',name)
   assert.equal(await page.textContent('#chosenName'),id+' · '+name)
   await click('#landHere')
   await page.locator('#mini').waitFor({state:'visible'})
   const result=await page.evaluate(()=>{
    const {player:p,state:s}=window.snowTest
    return [p.x,p.z,p.y,s.kind]
   })
   assert.deepEqual([result[0],result[1],result[3]],[spot[0],spot[1],'walk'])
   assert.ok(result[2]>-27.5)
   await shot('shore-'+id+'-'+w)
   console.log('PASS',w,name,result)
  }
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
 }finally{await browser.close()}
}
;(async()=>{await check(1440,900,false);await check(393,852,true)})().catch(e=>{console.error(e);process.exitCode=1})
