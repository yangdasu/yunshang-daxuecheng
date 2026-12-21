const {strict:assert}=require('node:assert')
const open=require('./browser.cjs')
;(async()=>{
 const {page,browser,errors,requests}=await open({w:1104,h:621})
 try{
  const all=await page.evaluate(async()=>{
   const t=snowTest, {state:s,actor,env,rig,go,cam,renderer,fx,command}=t
   const $=id=>document.getElementById(id)
   const body=new Set(),portraits=new Set()
   const assert=(v,msg)=>{if(!v)throw new Error(msg)}
   for(let season=0;season<4;season++){
    $('menuSeasons').children[season].click()
    for(let role=0;role<3;role++){
     command('role',role)
     await $('avatarPic').decode()
     portraits.add($('avatarPic').src)
     body.add(actor.palette.sleeve+actor.palette.cuff)
     assert(actor.palette.season===season&&actor.palette.role===role,'role')
     t.step(.017);t.draw()
    }
   }
   const fingerprints=[]
   for(let site=0;site<6;site++){
    const samples=[]
    for(let season=0;season<4;season++){
     go(site,false)
     command('tourTo',site)
     $('seasons').children[season].click()
     Object.assign(s,{minutes:630,choice:1});env.apply(true);t.step(.02);t.draw()
     const c=document.createElement('canvas');c.width=180;c.height=100
     const g=c.getContext('2d')
     g.drawImage(renderer.domElement,0,0,180,100)
     const d=g.getImageData(0,0,180,100).data
     samples.push(d)
     assert(rig.lib.get('snow').visible===(season===3),'snow')
     assert(!fx.snowfall.visible,'precipitation')
     assert(rig.lib.get('snowplaza').map.name===(season===3?'snowplaza':'plaza'),'plaza')
     assert(rig.lib.get('roof').map.name===(season===3?'roof':'tiled'),'roof')
     assert(rig.lib.get('redtrack').map.name===(season===3?'redtrack':'track'),'track')
     assert(rig.lib.get('meadow').map.name===(season===3?'meadow':'lawn'),'ground')
     assert($('clock').textContent.includes('春夏秋冬'[season]),'header')
    }
    let minDelta=1e9
    for(let i=0;i<3;i++)for(let j=i+1;j<4;j++){
     const a=samples[i],b=samples[j]
     let delta=0
     for(let n=0;n<a.length;n++)delta+=Math.abs(a[n]-b[n])
     minDelta=Math.min(minDelta,delta/(a.length*.75))
    }
    assert(minDelta>1.1,'near-identical seasonal views')
    fingerprints.push([site+1,+minDelta.toFixed(2)])
   }
   go(0,false)
   command('ride',1);command('mode',1)
   for(let season=0;season<4;season++)for(let role=0;role<3;role++){
    $('seasons').children[season].click();command('role',role)
    t.step(.016);t.draw()
    let matches=0
    t.bikes.get(1).root.traverse(o=>{
     if(o.isMesh&&['hand','sleeve','cuff'].includes(o.material.name)){
      assert('#'+o.material.color.getHexString()===actor.palette[o.material.name],'bike match')
      matches++
     }
    })
    assert(matches===3,'bike count')
   }
   Object.assign(s,{choice:0,season:0,minutes:0,rate:360,cycle:true});env.apply(true)
   const seq=[]
   for(let i=0;i<4;i++){
    let weather=new Set()
    for(let k=0;k<24;k++){
     weather.add(s.sky)
     assert(s.season===3||s.sky!==5,'snow out of season')
     env.tick(10)
    }
    assert(s.season===(i+1)%4,'next season')
    assert(actor.palette.season===s.season,'outfit rollover')
    seq.push([...weather].sort())
   }
   if(!seq[3].includes(5))throw Error('Missing snowfall')
   return {avatars:portraits.size,palettes:body.size,sceneDeltas:fingerprints,forecastDays:seq}
  })
  assert.equal(all.avatars,12);assert.equal(all.palettes,12)
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
  console.log('PASS 12 款换季头像和人物配色、12 组第一人称骑行袖口、24 处季节视图和完整四日天气轮换')
  console.log(JSON.stringify(all))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
