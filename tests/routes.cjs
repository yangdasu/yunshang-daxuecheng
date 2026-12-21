const open=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const {browser,page,errors}=await open({w:870,h:526})
 try{
  let results=await page.evaluate(()=>{
   const t=snowTest,s=t.state,p=t.player,out=[]
   for(let origin=0;origin<6;origin++)for(let dest=0;dest<6;dest++){
    t.go(origin,false);t.command('guide',dest)
    const points=s.route.length
    t.command('auto')
    const dt=[.03,.094,.0166,.055][(origin+dest)%4]
    let i=0
    for(;s.auto&&i*dt<950;i++)t.walker.step(dt,t.clock()+dt*i,{x:0,z:0,fast:false})
    out.push({from:origin+1,to:dest+1,points,seconds:Math.round(i*dt),ok:s.near===dest&&s.target===-1})
   }
   return out
  })
  fs.writeFileSync('build/paths.json',JSON.stringify(results,null,2))
  assert.equal(results.length,36)
  assert.deepEqual(results.filter(r=>!r.ok),[])
  assert.deepEqual(errors,[])
  console.log('PASS 36/36 种出发点与旧物目的地组合')
 }finally{await browser.close()}
})().catch(x=>{console.error(x);process.exitCode=1})
