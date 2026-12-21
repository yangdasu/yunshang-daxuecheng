const {sites,details}=require('../tools/api.cjs')("export * from './src/sites.js';export * from './src/destinations.js'")
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),open=require('./browser.cjs')
const logs=[]
async function main(){
 const {page:q,browser,go,shot,errors,requests}=await open({w:1440,h:900})
 q.setDefaultTimeout(5800)
 const key=k=>q.keyboard.press(k),click=sel=>q.locator(sel).click(),btn=id=>click('#'+id)
 const exec=fn=>q.evaluate(fn)
 const active=async(type,attr='kind')=>{const value=await q.evaluate(k=>snowTest.state[k],attr);assert.equal(value,type,attr+' '+value+' != '+type)}
 const panel=type=>active(type,'panel')
 const action=(n)=>click('[data-act="'+n+'"]')
 const wait=(m=115)=>q.waitForTimeout(m)
 const style=async(name)=>q.locator(name).isVisible()
 const br=()=>q.waitForSelector('#startMenu.ready',{state:'attached',timeout:18000})
 async function save(name,trigger){
  const [dl]=await Promise.all([q.waitForEvent('download',{timeout:10000}),trigger()])
  const file=path.resolve('build/'+name)
  assert.match(dl.suggestedFilename(),/^云上贵民[-_]/)
  await dl.saveAs(file)
  assert.equal(await dl.failure(),null)
  assert.ok(fs.statSync(file).size>200)
  if(name.endsWith('.json'))return JSON.parse(fs.readFileSync(file,'utf8'))
  let dim=await q.evaluate(async data=>{
   const img=new Image();img.src=data;await img.decode()
   const x=document.createElement('canvas').getContext('2d');x.drawImage(img,0,0,100,100)
   let vals=x.getImageData(0,0,100,100).data.filter((a,i)=>i%4===0)
   return [img.width,img.height,Math.max(...vals)-Math.min(...vals)]
  },'data:image/'+(name.endsWith('jpg')?'jpeg':'png')+';base64,'+fs.readFileSync(file).toString('base64'))
  assert.ok(dim[2]>27,'image has contrast')
  return dim.slice(0,2)
 }
 async function check(label,fn){
  const start=Date.now(),res=await fn()
  logs.push({label,ms:Date.now()-start,result:res||'OK'})
  console.log('PASS',label,res||'')
 }
 try{
 await check('云上贵民标题、春季开场、换季、服装与天气联动',async()=>{
  assert.match(await q.title(),/^云上贵民/)
  assert.equal((await q.textContent('.wordmark')).trim(),'云上贵民')
  await active(0,'season');await active(1,'sky')
  const portraits=new Set()
  for(let j=0;j<4;j++){
   await click('#menuSeasons button:nth-child('+(j+1)+')')
   await active(j,'season')
   await wait()
   const values=await exec(()=>{
    const {state:s,actor:a,rig:r,fx}=snowTest
    const {hat,scarf,cap,springClip}=a.wardrobe
    return [
     document.body.dataset.season,r.lib.get('snow').visible,r.lib.get('blossom').map.name,
     a.palette.season,hat.visible,scarf.visible,cap.visible,springClip.visible,
     fx.nature.petals.visible,document.querySelector('#weather button:last-child').disabled,
     document.getElementById('avatarPic').src]
   })
   portraits.add(values.pop())
   assert.deepEqual(values,[['spring','summer','autumn','winter'][j],j===3,['bloom','newleaf','maple','leaf'][j],j,j===3,j>=2,j===1,j===0,j===0||j===2,j!==3])
   assert.equal(await q.textContent('#menuSeasons [aria-pressed=true]'),'春夏秋冬'[j])
   assert.equal(await q.textContent('#seasons [aria-pressed=true]'),'春夏秋冬'[j]+'季')
  }
  assert.equal(portraits.size,4)
  await key('t');await click('#weather button:last-child');await active(5,'sky')
  await click('#seasons button:nth-child(2)');await active(1,'choice');await active(1,'sky')
  await btn('clClose');await wait()
  assert.equal(await exec(()=>snowTest.fx.snowfall.visible),false)
  await q.reload();await br();await active(1,'season')
  await key('3');await active(2,'season');await key('1');await active(0,'season')
 })
 await check('首屏、三个角色和六处展示场景',async()=>{
  await active('menu')
  assert.ok((await q.textContent('#single')).includes('单人漫游'))
  await btn('profile');await panel('roles')
  assert.equal(await q.locator('#roles button').count(),3)
  const sizes=await exec(()=>[...document.querySelectorAll('#roles img')].map(x=>x.naturalHeight))
  assert.ok(sizes.every(x=>x===444))
  await action('role:1');await active(1,'role')
  const names=[]
  for(let j=0;j<6;j++){names.push(await q.textContent('#stageName'));await key('ArrowRight')}
  assert.equal(new Set(names).size,6)
  await key('ArrowRight');await btn('tourStart');await active('tour');await active(1,'vIndex')
  await btn('prev');await active(0,'vIndex');await btn('land');await active('walk')
  return names.join('、')
 })
 await check('地图筛选、搜索、缩放与传送',async()=>{
  await key('m');await panel('map')
  assert.equal(await q.locator('#list button').count(),6)
  await click('#districts button:nth-child(3)');assert.equal(await q.locator('#list button').count(),3)
  await q.fill('#q','借书卡');assert.equal(await q.locator('.station').count(),0)
  await btn('resetList');await q.fill('#q','银杏');assert.equal(await q.locator('.station').count(),1)
  await btn('mapZoomIn');assert.equal(await q.textContent('#mapZoomReset'),'140%')
  await btn('expandMap');assert.ok(!await style('#q'))
  await btn('mapZoomReset');await key('Escape');await panel('map')
  await btn('goTo');await active('walk')
  assert.equal(await exec(()=>snowTest.player.x),sites[4].pose[0])
  await btn('mini');await q.fill('#q','01');await key('Enter');await wait()
  assert.equal(await exec(()=>snowTest.player.z),sites[0].pose[1])
 })
 await check('24 张实机照片与相册独立预览',async()=>{
  await key('j');await panel('journal')
  const names=new Set()
  for(let i=0;i<4;i++){
   await action('album:'+i)
   const info=await exec(async()=>Promise.all([...document.querySelectorAll('.memory img')].map(async img=>{
      await img.decode()
      return [img.naturalWidth,img.alt,img.src.length+img.src.slice(-200)]
   })))
   assert.equal(info.length,6)
   for(const [w,alt,hash] of info){
    assert.ok(w>=768);assert.ok(alt.endsWith('春夏秋冬'[i]+'季'));names.add(hash)
   }
   await active(0,'season')
  }
  assert.equal(names.size,24);await action('album:-1');await key('Escape')
 })
 await check('角色移动、跑步、跳跃、视角和旧物指引',async()=>{
  const start=await exec(()=>[snowTest.player.x,snowTest.player.z])
  await q.keyboard.down('Shift');await q.keyboard.down('w');await wait(450);await q.keyboard.up('w');await q.keyboard.up('Shift')
  assert.ok(await q.evaluate(([x,z])=>Math.hypot(snowTest.player.x-x,snowTest.player.z-z)>.75,start))
  await key('Space');await wait(130);assert.ok(await exec(()=>snowTest.player.jump>.13))
  await key('c');await active(1,'view');await key('c');await active(0,'view')
  await key('j');await panel('journal');await action('note:0');await panel('note');await action('guide:0')
  await active(0,'target');await btn('auto');await active(true,'auto')
  await exec(()=>snowTest.advance(12));await active(0,'near')
  await active(false,'auto');await active(-1,'target')
  await key('e');await panel('note')
  assert.equal(await exec(()=>snowTest.state.picked.size),1)
  await key('Escape')
 })
 await check('自动步行逐站收集与集章纪念卡',async()=>{
  for(let i=0;i<6;i++){
   if(i>0){
    await go('go',i);await go('guide',i);await btn('auto');await exec(()=>snowTest.advance(32))
    await active(i,'near');await btn('action');await panel('note');await btn('close')
   }
   await key('k');await panel('records')
   assert.equal(await q.locator('#seals .inked').count(),i+1)
   if(i===5)assert.deepEqual(await save('stamp.png',()=>action('stampCard')),[1800,1200])
   await key('Escape')
  }
  assert.equal(await q.textContent('#count'),'6 / 6')
  await key('m');await click('#layers button:nth-child(2)');assert.equal(await q.locator('.station').count(),0)
  await click('#layers button:nth-child(3)');assert.equal(await q.locator('.station').count(),0)
  await key('Escape')
 })
 await check('两种自行车、第一人称车速与刹车',async()=>{
  await key('x');await key('v');await panel('rides');await action('ride:1');await active(1,'ride')
  await q.keyboard.down('w');await exec(()=>snowTest.advance(1.8));await q.keyboard.up('w')
  assert.ok(await exec(()=>snowTest.player.speed>5.7))
  await key('c');await wait();await active(1,'view');assert.ok(!await style('#rideSpeed'))
  const heading=await exec(()=>snowTest.player.yaw)
  await q.keyboard.down('a');await q.keyboard.down('s');await exec(()=>snowTest.advance(1));await q.keyboard.up('a');await q.keyboard.up('s')
  assert.equal(await exec(()=>snowTest.player.speed),0)
  assert.ok(await exec(()=>snowTest.player.yaw)<heading-.34)
  await btn('rideBtn');await action('ride:2');await active(2,'ride')
  await btn('rideBtn');await action('ride:0');await active(0,'ride')
 })
 await check('无人机升降、选点跟踪、绕拍、地图直达与返航',async()=>{
  await key('x');await key('b');await active('drone')
  const lift=await exec(()=>snowTest.modes.air.y)
  await q.keyboard.down('e');await exec(()=>snowTest.advance(1.2));await q.keyboard.up('e');await wait()
  assert.ok(await exec(()=>snowTest.modes.air.y)>lift+16)
  await key('l');await q.mouse.click(720,490);await wait()
  assert.ok(await exec(()=>!!snowTest.modes.air.tracking))
  const start=await exec(()=>[snowTest.modes.air.x,snowTest.modes.air.z])
  await q.keyboard.down('d');await exec(()=>snowTest.advance(.65));await q.keyboard.up('d')
  assert.ok(await q.evaluate(([x,z])=>Math.hypot(snowTest.modes.air.x-x,snowTest.modes.air.z-z)>1,start))
  await btn('gimbal');assert.ok(await exec(()=>snowTest.modes.air.vertical&&!snowTest.modes.air.tracking))
  await key('m');await click('.station[data-site="3"]');await btn('goTo');assert.equal(await exec(()=>snowTest.modes.air.x),details[3].air[0])
  await key('o');await wait();assert.equal(await q.textContent('#camSource'),'无人机');await key('Escape')
  await btn('returnHome');await active('walk');assert.equal(await exec(()=>snowTest.player.z),sites[0].pose[1])
 })
 await check('建筑巡游、全景缩放与可点击楼名',async()=>{
  await key('r');await active('tour')
  for(let j=1;j<=6;j++){await key('ArrowRight');await active(j%6,'vIndex')}
  await key('f');await wait();assert.ok(await style('#airNames'))
  await key('g');await wait();await active('overview')
  await btn('viewZoomIn');await wait();assert.notEqual(await q.textContent('#viewZoomReset'),'100%')
  await btn('viewZoomReset');await wait();assert.equal(await q.textContent('#viewZoomReset'),'100%')
  await key('n');await wait();assert.ok(!await style('#airNames'));await key('n');await wait()
  await click('[data-tour="1"]');await active('tour');await active(1,'vIndex')
  await btn('info');await panel('info');await btn('close');await btn('leave');await active('walk')
 })
 await check('季节、天气、时钟、画质与音乐',async()=>{
  await key('t');await active(true,'climate')
  for(let j=1;j<=4;j++){await click('#seasons button:nth-child('+j+')');await active(j-1,'season');assert.equal(await exec(()=>snowTest.rig.lib.get('snow').visible),j===4)}
  for(let j=1;j<=6;j++){await click('#weather button:nth-child('+j+')');await active(j-1,'choice')}
  await click('#quality button:first-child');await active(0,'quality')
  await click('#quality button:last-child');await active(2,'quality')
  await btn('bgmEnabled');await active(true,'sound');await btn('bgmEnabled');await active(false,'sound')
  await btn('cycle');await q.locator('#clTime').evaluate(e=>{e.value=1439;e.dispatchEvent(new Event('input'))})
  await click('#rates button:nth-child(4)');await exec(()=>snowTest.advance(.45));await active(0,'season')
  await active(1,'sky');assert.equal(await exec(()=>snowTest.actor.palette.season),0)
  assert.equal(await exec(()=>snowTest.rig.lib.get('snow').visible),false)
  await click('#presets button:nth-child(3)');await active(0,'rate')
  await click('#weather button:nth-child(2)');await btn('clClose')
 })
 await check('无界面快拍与专业相机导出',async()=>{
  await key('p');await panel('photo')
  assert.deepEqual(await save('quick.jpg',()=>click('#panel a[download]')),[2400,1500])
  await key('Escape');await btn('photo');await active(true,'camera')
  await btn('camGrid');assert.equal(await q.locator('#camGrid').getAttribute('aria-pressed'),'false')
  await btn('camActor');await wait();assert.ok(await exec(()=>snowTest.actor.root.visible))
  await click('#camStops button[data-value="35"]');assert.equal(await q.textContent('#camMM'),'35 mm')
  await click('[data-tab="ratio"]');assert.equal(await q.locator('#camStops button').count(),7)
  await click('#camStops button[data-value="3:4"]');await click('[data-tab="ev"]');await btn('camMore')
  assert.equal(await q.textContent('#camEV'),'+0.3 EV')
  assert.deepEqual(await save('pro.png',()=>btn('camShutter')),[1800,2400])
  await btn('camReset');await key('Escape');await active(false,'camera')
  assert.equal(await exec(()=>snowTest.renderer.domElement.width),1440)
 })
 await check('导出、刷新恢复、错误存档与有效存档导入',async()=>{
  await go('go',3);await key('Escape');await panel('options')
  let file=await save('pass.json',()=>action('export'))
  assert.equal(file.project,'云上贵民');assert.equal(file.position.x,sites[3].pose[0]);assert.equal(file.picked.length,6);assert.equal(file.stamps.length,6)
  assert.equal(file.role,1)
  await action('menu');await active('menu')
  assert.ok((await q.textContent('#single')).includes('继续漫游'))
  await q.reload();await br();await btn('single')
  assert.equal(await exec(()=>snowTest.player.x),sites[3].pose[0]);await active(1,'role')
  assert.equal(await exec(()=>snowTest.state.stamps.size),6)
  await key('x');await key('Escape');await q.setInputFiles('#importFile',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('not json')})
  await q.waitForFunction(()=>document.querySelector('#saveHint')?.textContent.includes('失败'))
  await Promise.all([q.waitForEvent('load'),q.setInputFiles('#importFile',path.resolve('build/pass.json'))])
  await br();await btn('single')
  assert.equal(await exec(()=>snowTest.player.x),sites[3].pose[0])
 })
 await check('思雅阅览室、窗边视角、灯光与返回',async()=>{
  await go('go',1);await key('i');await click('.roomEntry');await active('room')
  await key('l');await active(false,'lamps')
  await q.keyboard.down('w');await exec(()=>snowTest.advance(2));await q.keyboard.up('w')
  assert.ok(await exec(()=>snowTest.state.desk.z>-4))
  await key('f');assert.ok(await exec(()=>snowTest.state.desk.z>6))
  await key('o');assert.equal(await q.textContent('#camSource'),'阅览室');await key('Escape')
  await q.reload();await br();await btn('single');await active('room');await active(false,'lamps')
  await btn('exitRoom');await active('walk');await btn('goRoom');await active('room')
  await key('e');await active('walk');assert.ok(await exec(()=>snowTest.nav.test(snowTest.player.x,snowTest.player.z)))
 })
 await check('湖边夏夜、下雨与冬季降雪',async()=>{
  await go('go',4)
  await key('t');await click('#seasons button:nth-child(2)');await click('#presets button:last-child')
  await wait();assert.ok(await exec(()=>snowTest.fx.nature.lights.visible))
  await click('#weather button:nth-child(4)');await wait()
  assert.ok(await exec(()=>!snowTest.fx.nature.lights.visible&&snowTest.fx.snowfall.visible))
  await click('#seasons button:last-child');await click('#weather button:last-child');await wait()
  assert.ok(await exec(()=>snowTest.fx.snowfall.visible&&snowTest.fx.snowfall.material.uniforms.rain.value===0))
  await btn('clClose');await q.reload();await br()
  await active(3,'season');await active(5,'sky')
  await key('1');await active(0,'season');await active(1,'sky')
 })
 await check('旧版存档继承角色、集章、旧物和天气，同时重置旧坐标',async()=>{
  await q.addInitScript(()=>{if(sessionStorage.getItem('migrationDone'))return;sessionStorage.setItem('migrationDone','1');localStorage.clear();localStorage.setItem('yunshang.guimin.v2',JSON.stringify({version:2,role:2,picked:[3,1],stamps:[2,3,4],season:2,choice:2,minutes:723,ride:1,view:1,position:{x:119,z:130,yaw:.1,ry:2,pitch:0,distance:4.9,altitude:49}}))})
  await q.reload();await br()
  const file=await exec(()=>snowTest.save.data())
  assert.equal(file.version,3);assert.equal(file.role,2);assert.equal(file.season,2);assert.equal(file.choice,2)
  assert.deepEqual(file.stamps,[2,3,4]);assert.deepEqual(file.picked,[3,1]);assert.equal(file.ride,0);assert.equal(file.view,0)
  assert.equal(file.position,null);await btn('single');assert.equal(await exec(()=>snowTest.player.x),sites[0].pose[0])
 })
 await check('旧版回忆进度兼容和存储不可用时的降级',async()=>{
  await q.addInitScript(()=>{try{localStorage.clear();localStorage.setItem('gzmu.snow.journal.1',JSON.stringify([0,3,5,8,-1]))}catch{}})
  await q.reload();await br();assert.equal(await exec(()=>snowTest.state.picked.size),3)
  await q.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('off')}})})
  await q.reload();await br();await btn('single');await active(false,'persistent')
  await key('Escape');await panel('options');assert.ok((await q.innerText('#saveStatus')).includes('无法自动保存'))
 })
 await check('离线、无脚本错误',async()=>{assert.deepEqual(errors,[]);assert.deepEqual(requests,[])})
 }catch(e){console.error(e);await shot('test-error');console.log('console and page errors',errors);throw e}
 finally{fs.writeFileSync('build/integration.json',JSON.stringify(logs,null,2));await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1})
