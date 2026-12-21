// Render the in-game seasonal album directly from the metric campus.
const open=require('../tests/browser.cjs'),fs=require('node:fs')
const {sites,guishan}=require('./api.cjs')("export * from './src/sites.js';export * from './src/survey.js'")
const out='build/postcards'
const times=[[585,628,662,791,634,624],[675,600,684,834,593,696],[967,954,987,914,990,990],[589,616,582,749,620,572]]
const views=[
 [[.4,1.84,59],[0,5.44,0],46],
 [[3.5,2.17,148],[0,12.4,52],46.2],
 [[576,58,776],[460,9,673],50],
 [[4,2.3,57],[0,8.05,28],48.5],
 [[.91,2.28,27],[7,4.22,-22.72],47],
 [[11,4.65,177],[0,18.38,57],45.3]
].map(([eye,aim,fov],i)=>{
 const frame=i===2?guishan:sites[i].frame
 return [frame.v(...eye),frame.v(...aim),fov]
})
;(async()=>{
 fs.mkdirSync(out,{recursive:true})
 const {page,browser,errors,requests}=await open({w:1920,h:1080})
 try{
  await page.evaluate(()=>{window.requestAnimationFrame=()=>0})
  await page.waitForTimeout(150)
  for(let season=0;season<4;season++)for(let i=0;i<6;i++){
   const data=await page.evaluate(([season,i,minutes,[eye,aim,angle]])=>{
    const t=window.snowTest,s=t.state,c=t.cam
    t.command('tourTo',i)
    Object.assign(s,{season,choice:1,minutes,rate:0})
    t.env.apply(true);t.step(.016)
    c.position.fromArray(eye);c.up.set(0,1,0);c.lookAt(...aim)
    c.fov=angle;c.near=.201;c.updateProjectionMatrix()
    t.rig.frame(aim[0],aim[2],true);t.fx.tick(13.1,t.player,s,true)
    t.renderer.render(t.rig.scene,t.cam)
    return t.renderer.domElement.toDataURL('image/jpeg',.976).split(',')[1]
   },[season,i,times[season][i],views[i]])
   const name=i+'-'+season+'-'+sites[i].name+'-'+('春夏秋冬'[season])+'.jpg'
   for(const f of fs.readdirSync(out))if(f!==name&&f.startsWith(i+'-'+season+'-')&&f.endsWith('.jpg'))fs.unlinkSync(out+'/'+f)
   fs.writeFileSync(out+'/'+name,Buffer.from(data,'base64'))
  }
  if(requests.length||errors.length)throw new Error(JSON.stringify([requests,errors]))
  console.log('Rendered 24 seasonal scenes.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
