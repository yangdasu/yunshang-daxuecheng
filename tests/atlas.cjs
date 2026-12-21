const open=require('./browser.cjs'),assert=require('node:assert/strict')
const fs=require('node:fs')
const {features,catalogue}=require('../tools/api.cjs')("export * from './src/features.js'")
const results=[]
async function check(touch,sizes){
 const {page:q,browser,requests,errors,shot}=await open({touch,w:sizes[0][0],h:sizes[0][1]})
 q.setDefaultTimeout(5000)
 const press=sel=>q.locator(sel)[touch?'tap':'click'](),click=id=>press('#'+id),wait=n=>q.waitForTimeout(n)
 const big=()=>q.locator('#big').boundingBox(),pin=(x,y)=>touch?q.touchscreen.tap(x,y):q.mouse.click(x,y)
 const label=id=>q.locator('#'+id).innerText()
 const valid=async tag=>{
  const a=await q.evaluate(()=>{
   const root=document.getElementById('panel')
   const nodes=[...document.querySelectorAll('#mapbar button,#mapActions button,#chosenName,#chosenHint,#big,#q')].filter(n=>n.getClientRects().length)
   const errors=nodes.flatMap(n=>{
    const r=n.getBoundingClientRect(),c=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
    if(r.x<-.1||r.y<-.1||r.right>innerWidth+.5||r.bottom>innerHeight+.5||!n.contains(c))return [n.id||n.textContent]
    return []
   })
   if(root.clientWidth<root.scrollWidth-1)errors.push('Horizontal overflow')
   if(root.clientHeight<root.scrollHeight-2)errors.push('Vertical overflow '+(root.scrollHeight-root.clientHeight))
   return errors
  })
  assert.deepEqual(a,[],tag+' '+JSON.stringify(q.viewportSize())+' '+JSON.stringify(a))
 }
 try{
  await click('single')
  for(const [width,height] of sizes){
   await q.setViewportSize({width,height});await wait(100);await click('mini')
   await valid('stations')
   await click('inspectMap');await valid('inspect')
   assert.equal(await q.locator('.feature').count(),features.length)
   await press('#layers button:nth-child(2)');assert.equal(await q.locator('.feature').count(),features.filter(f=>f.category===1).length)
   await q.fill('#q','思雅图书馆')
   assert.match(await label('chosenName'),/GS/);assert.match(await label('chosenHint'),/120 × 104/)
   await valid('library');await wait(60)
   if(process.env.ATLAS_PHOTOS)await shot('catalogue-'+width)
   await click('measureMap');await valid('begin')
   const r=await big()
   const x=Math.floor(r.x+r.width/2),z=Math.floor(r.y+r.height/2)
   const unit=Math.min(Math.round(r.width)/2650,Math.round(r.height)/1650)*parseFloat(await label('mapZoomReset'))/100
   await pin(x-42,z);assert.match(await label('chosenName'),/终点/);await pin(x+42,z)
   const meters=parseFloat((await label('chosenName')).match(/[\d.]+/)[0])
   assert.ok(Math.abs(meters-84/unit)<Math.max(.22,.009*meters))
   await click('mapZoomIn');assert.match(await label('chosenName'),new RegExp(String(meters)))
   await pin(x+12,z);assert.match(await label('chosenName'),/终点/);await pin(x+12,z+31)
   assert.match(await label('chosenName'),/m/);await click('measureMap');await valid('end')
   await press('#layers button:first-child');await q.fill('#q','风雨桥');await press('[data-feature="G015"]')
   assert.match(await label('chosenHint'),/66 m .*17.5 m/)
   await click('expandMap');await wait(40);await valid('expanded')
   if(process.env.ATLAS_PHOTOS)await shot('span-'+width)
   await click('expandMap');await q.fill('#q','');await click('mapZoomReset');await wait(50)
   const bounds=await big(),base=Math.min(Math.round(bounds.width)/2650,Math.round(bounds.height)/1650)
   const pt=(u,v)=>pin(bounds.x+bounds.width/2+(u-494)*base,bounds.y+bounds.height/2+(v+154)*base)
   await pt(...catalogue.get('G01').item.b[1].slice(0,2))
   assert.match(await label('chosenName'),/G01/)
   const road=catalogue.get('G135')
   await press('#layers button:last-child');await pt(...road.item.p[1])
   const chosen=await label('chosenName')
   assert.match(chosen,/G13[4-6]/)
   await q.fill('#q','校史馆');await press('#layers button:first-child');await click('goTo')
   const pos=await q.evaluate(()=>[snowTest.state.kind,snowTest.modes.air.x,snowTest.modes.air.z,snowTest.modes.air.vertical])
   const target=catalogue.get('BM')
   assert.deepEqual(pos,['drone',target.x,target.z,true])
   await click('returnHome')
   results.push({width,height,touch,meters});console.log('PASS',width,height,meters,'m')
  }
  assert.deepEqual(requests,[]);assert.deepEqual(errors,[])
 }catch(e){console.error(e);await shot('catalogue-error');throw e}finally{await browser.close()}
}
;(async()=>{
 assert.equal(catalogue.size,features.length)
 await check(false,[[1440,900],[1280,720],[920,560]])
 await check(true,[[393,852],[360,640],[320,568],[844,390],[667,375],[568,320],[768,1024]])
 fs.writeFileSync('build/atlas.json',JSON.stringify(results,null,2))
})().catch(e=>{console.error(e);process.exitCode=1})
