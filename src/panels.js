import {$,roleNames,pad,details,seal,scenePhoto,stampCard,listLabel,stampAt} from './destinations.js'
import {teachingAt,teachingSites,gateAt,gates} from './features.js'
import {sites} from './sites.js'
import {seasons,sceneLabel} from './climate.js'
import {getZone} from './navigation.js'
import {icon,itemIcons} from './icons.js'
import {nearReadingRoom} from './reading-room.js'
import {mapDialog} from './atlas-panel.js'
const btn=(id,txt,style='',k='')=>`<button class="${style}" data-act="${id}">${k?icon(k):''}${txt}</button>`
const hint=(t,txt)=>'<div class="keyGroup"><b>'+t+'</b><p>'+txt+'</p></div>'
const bindings=[
 ['W A S D','移动'],['Shift','奔跑 / 加速'],['鼠标','移动环视'],['空格','跳跃'],['M','校园地图'],['E','拾取旧物'],['K','盖章'],['J','校园回忆'],['V','校园骑行'],['C','第一 / 第三人称'],['R','建筑巡游'],['G','全校地形'],['B','无人机'],['O','专业相机'],['P','快拍'],['T','环境与音乐'],['I','地点介绍'],['Esc','设置 / 返回']
]
export function panels(s,p,atlas,api,pics,save){
 const overlay=$('overlay'),panel=$('panel'),content=$('content')
 let dispose=null,timeout=0,lastLoc='',lastAction=-1,lastStamp=-1
 function toast(t,delay=2100){
  clearTimeout(timeout);$('toast').textContent=t;$('toast').hidden=false
  timeout=setTimeout(()=>$('toast').hidden=true,delay)
 }
 function show(type,title,html){
  if(s.climate)api.command('weather')
  dispose?.();dispose=null;api.clear()
  overlay.className=type;overlay.hidden=false;s.panel=type
  $('toast').hidden=true;$('title').textContent=title;content.innerHTML=html;panel.scrollTop=0
  $('startMenu').inert=true;panel.focus({preventScroll:true})
 }
 function close(){
  if(!s.panel)return
  dispose?.();dispose=null;api.clear()
  overlay.hidden=true;overlay.className='';content.replaceChildren()
  s.panel='';$('startMenu').inert=s.climate
  if(s.kind!=='menu')$('view').focus({preventScroll:true})
  sync()
 }
 function map(id){
  dispose=mapDialog(s,api.point(),atlas,show,(k,j)=>{close();api.command(k,j)},id)
 }
 // The journal can browse all four seasons without changing the scene outside it.
 let album=-1
 const storySeasons=[0,3,1,2,2,1]
 const selectedSeason=id=>album<0?storySeasons[id]:album
 function journal(keep=false){
  if(!keep)album=-1
  const all=s.picked.size===6
  const cards=sites.map((o,i)=>{
   const got=s.picked.has(i)
   return `<button data-act="note:${i}" class="memory ${got?'got':''}"><img alt="${o.name} · ${seasons[selectedSeason(i)]}季" src="${scenePhoto(i,selectedSeason(i))}"><i>${got?'✓':pad(i+1)}</i>
   <span>${listLabel(i)}<small>${icon(got?itemIcons[i]:'pin')}${got?o.item:'查看地点线索'}</small></span></button>`
  }).join('')
  show('journal','校园回忆　'+s.picked.size+' / 6',
   '<p>'+(all?'六件旧物都回到了手册里。选一张照片，重读那段往事。':'走近金色标记，按 E 拾取旧物。点一张照片，查看地点线索。')+'</p>'+
   '<div id="albumSeasons" role="group" aria-label="按季节查看照片">'+['回忆',...seasons].map((name,i)=>
     '<button aria-pressed="'+((i-1)===album)+'" data-act="album:'+(i-1)+'">'+(i?icon(['bloom','sun','leaf','flake'][i-1]):'')+name+'</button>').join('')+'</div><div class="memories">'+cards+
   '</div><div class="buttons">'+btn('records','集章册 · '+s.stamps.size+'/6','','stamp')+btn('map','打开地图','primary','map')+'</div>')
 }
 function note(id,gained=false){
  const o=sites[id],got=s.picked.has(id)
  if(gained)album=-1
  const season=selectedSeason(id)
  show('note',got?o.item:'寻找'+o.item,
   `<div class="print"><img alt="${o.name} · ${seasons[season]}季" src="${scenePhoto(id,season)}">${got?seal(id):''}</div>
    <small>${pad(id+1)} / 06　·　${o.name}　·　${gained?s.picked.size===6?'六段回忆已集齐':'刚刚拾取':got?'校园回忆':'地点线索'}</small>
    <p>${got?o.story:o.hint}</p><div class="buttons">${got?btn('backToJournal','回忆手册','','book')+btn('close','继续漫游','primary'):btn('guide:'+id,'步行指引','','arrow')+btn('go:'+id,'前往附近','primary','pin')}</div>`)
 }
 function gateMenu(){
  show('gates','从校门进入','<div id="gateGrid">'+gates.map((g,i)=>
   '<button data-act="gateWalk:'+i+'"><img alt="" src="'+ASSETS['entry'+g.id]+'"><span>'+g.name+icon('arrow')+'</span></button>').join('')+
   '</div><small>选择入口，从门外向前走进校园。图为春季预览，门牌为漫游导视。</small>')
 }
 function currentGate(){
  if(s.kind==='walk'||s.kind==='drone')return gateAt(api.point())
 }
 function gateInfo(g){
  const i=gates.indexOf(g)
  show('info',g.name,'<div id="buildingCard"><img class="gateImage" alt="'+g.name+'校外视角" src="'+ASSETS['entry'+g.id]+'">'+
   '<p>'+g.gate+'</p><small>春季实机预览 · 校名与门牌为漫游导视设计</small></div>'+
   '<div class="buttons">'+btn('gates','换校门')+btn('gateAir:'+i,'俯瞰')+btn('gateWalk:'+i,'回到门外','primary')+'</div>')
 }
 function teaching(){
  if(s.kind==='walk'||s.kind==='drone')return teachingAt(api.point())
 }
 function teachingInfo(t){
  const {building:b,yard,path}=t,i=teachingSites.findIndex(q=>q.building===b)
  const copy=yard?'从广场登上三级台阶，穿过柱廊就到玻璃门前。内庭入口尚待核实，可俯瞰院内步道。台阶级数和绿化布局为影像推定。':
   b.id==='B06'?'导览图标为预留楼栋，现用途待核。建筑立面和门廊参照邻近教学楼推定。':
   '从正门望向两翼，可以看到转角玻璃窗和浅黄色外墙。门廊与窗格参考原址教学楼照片推定。'
  show('info',b.name,'<div id="buildingCard"><small>百川校区　·　导览图 '+b.item.planNo+'　·　'+b.id+'</small>'+
   '<p>'+copy+'</p><dl><div><dt>主体层数</dt><dd>'+b.item.n+' 层</dd></div><div><dt>主体估高</dt><dd>'+b.height.toFixed(1)+' m</dd></div>'+
   '<div><dt>'+(yard?'内庭步道':'楼间步道')+'</dt><dd>约 '+(yard||path).length.toFixed(1)+' m</dd></div></dl></div>'+
   '<div class="buttons">'+btn('front:'+i,'前往正门','','pin')+btn('yard:'+i,yard?'俯瞰内庭':'俯瞰楼群','primary','camera')+'</div>'+
   (path?btn('walkCourt:'+i,'漫步 · '+path.name,'primary roomEntry','arrow'):''))

 }
 function info(id){
  const o=sites[id],d=details[id]
  show('info',o.name,`<div id="buildingCard"><div class="print"><img alt="${o.name}" src="${scenePhoto(id,s.season)}"></div><small>${o.area}　 / 　${d.kind}</small><p>${d.text}</p>
   <dl><div><dt>校园回忆</dt><dd>${o.item}</dd></div><div><dt>拍摄主题</dt><dd>${['桥廊重檐','织纹屏风','弧形看台','玻璃幕墙','临水木桥','台阶合影'][id]}</dd></div></dl></div>
   <div class="buttons">${btn('tourTo:'+id,'建筑巡游','','eye')}${btn('go:'+id,'到这里','primary','pin')}</div>
   ${id===1&&s.kind!=='room'?btn('room','进入思雅阅览室','primary roomEntry','book'):''}`)
 }
 function roles(){
  show('roles','切换角色','<div id="roles">'+roleNames.map((name,i)=>`<button data-act="role:${i}" aria-pressed="${s.role===i}"><img alt="" src="${pics[s.season][i]}"><span>${name}</span></button>`).join('')+'</div>')
 }
 function rides(){
  show('rides','校园骑行','<div id="rides">'+[1,2,0].map(k=>`<button data-act="ride:${k}" aria-pressed="${s.ride===k}">${['步行','小黄','小蓝'][k]}</button>`).join('')+
   '</div><p>按 W 踩踏，A / D 转向，松开减速。按 S 刹车，按住 Shift 加速。按 C 切换第一人称，查看车把和实时车速。</p><small>手机向上推摇杆骑行，左右转向。再次点载具可下车。</small>')
 }
 function help(){
  show('help','漫游指南',`<div class="bindings">${bindings.map(([k,t])=>'<span><kbd>'+k+'</kbd>'+t+'</span>').join('')}</div>`+
    hint('鼠标环视','电脑进入漫游后，移动鼠标即可转动视角。单击场景释放鼠标，方便点击界面。再次单击场景恢复环视。按 Esc 释放鼠标并打开步行设置。')+
    hint('从风雨桥出发','朝红柱方向走，左手边有一封金色的信。按 J 看线索。点小地图可搜索和传送，选择步行指引后，还能点「自动走」跟随路线。手机用左侧摇杆移动，拖动画面环视，双指缩放。')+
    hint('查图和测距','地图中点「查图」，按名称或图号搜索，点建筑或道路查看尺寸。绿色箭头表示步行落点。点「到此步行」可到楼前或路侧。点「上空查看」可从无人机俯瞰，按 Esc 返回。点「测距」后依次点起点和终点。地图使用模型的水平距离，尺寸均为影像估算。')+
    hint('拍照与航拍','按 O 调焦距、画幅与曝光，P 保存照片。B 起飞后，E 上升，Q 下降，F 垂直俯拍。按 L 点选跟踪目标，A / D 绕拍。再次按 B 或 Esc 返回起飞处。')+
    hint('建筑与全景','R 开启巡游，用左右方向键切换地点，F 切换俯视。G 展开全景，拖动平移，按住 Shift 拖动旋转。滚轮或 + / − 缩放，0 复位。N 切换俯瞰楼名。')+
    hint('思雅阅览室','在思雅图书馆台阶前或入口处按 E 进入，也可以点地点介绍里的「进入思雅阅览室」。室内按 L 开关灯光，F 到窗边，Esc 或 E 回到门外。')+
    hint('校园集章','到达地标附近按 K 或点「盖章」。在设置或回忆手册中打开集章册，集齐六枚即可保存纪念卡。')+
    hint('四季与存档','主菜单点春、夏、秋、冬，或按数字 1–4 换季。漫游中按 T 或点时钟可调季节、天气和时间。下雪只在冬季开放。拖动时间条会暂停时钟，可选择流速继续。存档留在当前浏览器，移动网页前可从设置中导出。')+
    btn('close','知道了','primary'))
 }
 function about(){
  show('about','云上贵民 · '+APP_VERSION,
    '<div class="print"><img alt="贵州民族大学风雨桥" src="'+scenePhoto(0,s.season)+'"></div>'+
    '<p>春天去风雨桥看花，盛夏到球场跑两圈，秋天在近悦湖畔捡银杏叶，冬天去图书馆自习。沿途有六处地标、六件旧物和六枚纪念印章。</p>'+
    '<p>界面和部分玩法沿用 Star Yang 的《云上贵财》v0.1.7。场景、学生与回忆故事为民大版制作，背景音乐《贵山风铃》由浏览器合成。</p>'+
    '<small>非官方校园漫游。以米为单位，参照卫星影像、校方示意图及实拍重建。楼高、立面、坡度和遮挡处道路有估算，仅供漫游。阅览室内部、旧物和故事均为创作设定。</small>'+btn('close','返回','primary'))
 }
 function options(){
  const menu=s.kind==='menu'
  if(!menu)save.save()
  const current=gateAt(p)?.name||teachingAt(p)?.name||sites[getZone(p.x,p.z)].name
  show('options',menu?'漫游设置':'游戏设置',
   '<div id="pauseMenu"><div id="saveStatus"><b>'+current+'　·　'+roleNames[s.role]+'</b><small>'+sceneLabel(s)+'　 / 　'+(s.persistent?(save.canResume?'已在本机保存':'初次漫游'):'无法自动保存，请导出存档')+'</small></div>'+
   (menu?'':btn('close','继续漫游','primary resume'))+
   '<div id="pauseOptions">'+btn('weather','环境与音乐','','sun')+btn('records','集章册','','stamp')+btn('roles','切换角色','','eye')+btn('help','漫游指南','','book')+
   (menu?'':btn('map','校园地图','','map')+btn('journal','校园回忆','','mail'))+'</div>'+
   (!menu&&s.kind==='walk'?'<div id="views">'+['第三人称','第一人称','跟随鸟瞰'].map((t,i)=>`<button data-act="mode:${i}" aria-pressed="${i===s.view}">${t}</button>`).join('')+'</div>':'')+
   (menu?btn('close','返回主菜单','primary resume'):'<button id="toMenu" data-act="menu">返回主菜单</button>')+
   '<div class="saveBtns">'+btn('export','导出存档')+btn('import','导入存档')+'<input type="file" id="importFile" accept=".json,application/json" hidden></div><small id="saveHint"></small></div>')
  $('importFile').onchange=async e=>{
   const file=e.target.files[0];if(!file)return
   try{
    await save.loadFile(file)
    if(s.persistent)location.reload()
    else{close();api.command('restored')}
   }catch{if($('saveHint'))$('saveHint').innerText='读取失败，请使用本游戏导出的 JSON 存档。'}
  }
 }
 function records(newStamp=-1){
  const n=s.stamps.size
  show('records','校园集章册　'+n+' / 6','<div id="funPage"></div>')
  const html='<p>'+(newStamp>=0?('已盖上「'+listLabel(newStamp)+'」印章。'):'')+(n===6?'六枚印章已集齐，可以保存校园纪念卡了。':'到达地标附近按 K 盖章。点印章在地图上定位。')+'</p><div id="seals">'+sites.map((o,i)=>{
    const got=s.stamps.has(i)
    return `<button data-act="map:${i}" class="${got?'inked':''} ${newStamp===i?'newStamp':''}">${seal(i)}${listLabel(i)}<small>${got?'已盖章':'待探索'}</small></button>`
   }).join('')+'</div>'+(n===6?btn('stampCard','保存校园纪念卡','primary','save'):btn('map','去地图看看','primary','map'))
  $('funPage').innerHTML=html
 }
 function photo(src){
  let id=s.kind==='tour'?s.vIndex:getZone(api.point().x,api.point().z)
  const name=s.kind==='room'?'思雅阅览室':s.kind==='overview'?'全校风景':currentGate()?.name||teaching()?.name||listLabel(id)
  show('photo',name+' · '+sceneLabel(s),`<img id="snap" src="${src}" alt="本次漫游照片"><div class="buttons">${btn('close','返回漫游')}<a download="云上贵民_${seasons[s.season]}季_${name}_${Date.now()}.jpg" href="${src}">${icon('save')}保存照片</a></div>`)
 }


 function run(act){
  let [key,value]=act.split(':'),i=value!==undefined?Number(value):undefined
  switch(key){
   case 'close':close();return
   case 'role':close();api.command('role',i);return
   case 'map':map(i);return
   case 'journal':journal();return
   case 'backToJournal':journal(true);return
   case 'album':
    album=i
    content.querySelectorAll('#albumSeasons button').forEach((el,j)=>el.setAttribute('aria-pressed',String(j-1===i)))
    content.querySelectorAll('.memory img').forEach((el,j)=>{el.src=scenePhoto(j,selectedSeason(j));el.alt=sites[j].name+' · '+seasons[selectedSeason(j)]+'季'})
    return
   case 'note':note(i);return
   case 'options':options();return
   case 'walkCourt':{
    const path=teachingSites[i].path
    if(path?.spot){close();api.command('inspectWalk',path)}
    return
   }
   case 'front':case 'yard':{
    const {building,yard}=teachingSites[i]
    close()
    if(key==='front')api.command('inspectWalk',building)
    else api.command('inspectAir',yard||building)
    return
   }
   case 'gates':gateMenu();return
   case 'gateWalk':case 'gateAir':
    close();api.command(key==='gateAir'?'inspectAir':'inspectWalk',gates[i]);return
   case 'info':{
    const gate=i===undefined&&currentGate()
    if(gate){gateInfo(gate);return}
    const t=i===undefined&&teaching()
    if(t)teachingInfo(t)
    else info(i??(s.kind==='tour'?s.vIndex:getZone(api.point().x,api.point().z)))
    return
   }
   case 'records':records();return
   case 'roles':roles();return
   case 'rides':rides();return
   case 'about':about();return
   case 'help':help();return
   case 'stampCard':
    stampCard(s.season).then(src=>{
     let a=document.createElement('a');a.href=src;a.download='云上贵民_'+seasons[s.season]+'季_六站纪念卡.png';a.click()
    }).catch(()=>toast('纪念卡生成失败，请重试'))
    return
   case 'export':save.download();return
   case 'import':$('importFile').click();return
   default:close();api.command(key,i)
  }
 }
 function refresh(){
  if(s.kind==='menu'||s.camera)return
  const focus=api.point(),zone=getZone(focus.x,focus.z),id=s.kind==='tour'?s.vIndex:zone
  const gate=currentGate()
  const place=gate?.name||teaching()?.name||listLabel(id)
  const loc=s.kind==='room'?'思雅图书馆 · 阅览室':s.kind==='overview'?'贵州民族大学 · 全景':s.kind==='tour'?'建筑巡游 · '+listLabel(id):s.kind==='drone'?'航拍 · '+place:gate?gate.name:(id>=3?'百川':'贵山')+' · '+place
  if(lastLoc!==loc){
   lastLoc=loc;$('here').innerHTML=icon('pin')+'<span id="loc">'+loc+'</span>'
  }
  if(s.kind==='walk'||s.kind==='drone')atlas.mini($('radar'),focus,s)
  if(s.kind!=='walk')return
  $('goRoom').hidden=!nearReadingRoom(p)||s.near>=0||s.auto
  const near=s.near
  if(near!==lastAction){
   $('action').hidden=near<0
   if(near>=0)$('action').innerHTML=icon(itemIcons[near])+'拾起'+sites[near].item+'<kbd>E</kbd>'
   lastAction=near
  }
  const stamp=stampAt(p),id2=stamp<0||s.stamps.has(stamp)||s.auto?-1:stamp
  if(lastStamp!==id2){
   $('funButton').hidden=id2<0;$('funButton').classList.toggle('canStamp',id2>=0)
   $('funLabel').textContent=id2>=0?'盖章 · '+listLabel(id2):''
   lastStamp=id2
  }
  if(s.ride)$('kmh').textContent=String(Math.round(Math.abs(p.speed)*3.6))
  if(s.target>=0){
   let point=s.route[1]||{x:sites[s.target].token[0],z:sites[s.target].token[1]}
   let a=Math.atan2(point.x-p.x,p.z-point.z)-p.yaw
   $('steerIcon').style.transform='rotate('+a+'rad)'
   let d=0,last=p;for(let u of s.route.slice(1)){d+=Math.hypot(u.x-last.x,u.z-last.z);last=u}
   $('guideText').textContent=sites[s.target].short+(s.route.length>1?' · '+Math.round(d)+' m':' · 寻路中')
  }
 }
 function sync(){
  const walk=s.kind==='walk'
  $('avatarPic').src=pics[s.season][s.role];$('avatarPic').hidden=false;$('currentRole').textContent=roleNames[s.role]
  document.body.classList.toggle('handlebar',!!s.ride&&s.view===1)
  $('count').textContent=s.picked.size+' / 6'
  $('single').firstChild.nodeValue=save.canResume?'继续漫游':'单人漫游'
  $('rideLabel').textContent=['载具','小黄','小蓝'][s.ride]
  $('perspective').innerHTML=['第三人称','第一人称','跟随鸟瞰'][s.view]+' <kbd>C</kbd>'
  $('sprint').textContent=s.ride||s.kind==='drone'?'加速':'奔跑';$('sprint').classList.toggle('active',s.fast)
  $('jump').hidden=!walk||s.ride!==0
  $('rideSpeed').hidden=!(s.ride&&walk&&!s.camera&&!s.panel&&s.view!==1)
  $('steer').hidden=s.target<0||!walk||s.camera
  $('auto').textContent=s.auto?'停下':'自动走'
  const lookHint='<span>'+icon('mouse')+'<span id="mouseHint">'+(document.documentElement.classList.contains('looking')?'移动环视 · 单击释放':'单击画面环视')+'</span></span>'
  if(s.kind==='room')$('keys').innerHTML='<span><kbd>WASD</kbd> 移动</span>'+lookHint+'<span><kbd>P</kbd> 拍照</span><span><kbd>E</kbd> 出门</span>'
  else $('keys').innerHTML=(s.ride?
   '<span><kbd>W</kbd> 前进</span><span><kbd>A</kbd><kbd>D</kbd> 转向</span><span><kbd>S</kbd> 刹车</span><span><kbd>V</kbd> 下车</span>':
   '<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 移动</span><span><kbd>Shift</kbd> 奔跑</span><span><kbd>空格</kbd> 跳跃</span>')+
   lookHint+'<span><kbd>M</kbd> 地图</span>'
  $('returnHome').firstChild.nodeValue=s.ride?'返回骑行 ':'返回步行 '
  refresh()
 }
 for(let el of document.querySelectorAll('[data-i]'))el.innerHTML=icon(el.dataset.i)
 $('photo').innerHTML=icon('camera');$('fold').innerHTML=icon('map');$('close').innerHTML=icon('x')
 const control={
  goRoom:'room',deskLight:'track',windowSeat:'vertical',exitRoom:'return',single:'play',gateStart:'gates',tourStart:'tourStart',settings:'options',guide:'help',version:'about',profile:'roles',stagePrev:'stagePrev',stageNext:'stageNext',
  gameSettings:'options',here:'info',journal:'journal',mini:'map',perspective:'view',tour:'tour',overview:'overview',launch:'drone',rideBtn:'rides',
  photo:'camera',proFlight:'camera',action:'collect',funButton:'stamp',returnHome:'return',track:'track',camTrack:'track',gimbal:'vertical',
  viewZoomReset:'resetZoom',viewZoomIn:'zoomIn',viewZoomOut:'zoomOut',prev:'prevTour',nextView:'nextTour',mode:'vertical',terrainMap:'map',land:'land',info:'info',leave:'return',jump:'jump',sprint:'sprint',endGuide:'cancel',auto:'auto',close:'close'
 }
 for(let [id,key] of Object.entries(control))$(id).dataset.act=key
 overlay.addEventListener('click',e=>{if(e.target===overlay)close()})
 document.addEventListener('click',e=>{
  let el=e.target.closest('[data-act]');if(!el||el.disabled)return
  e.preventDefault();run(el.dataset.act)
  if(el.isConnected&&e.detail>0)el.blur()
 })
 return {close,show,refresh,sync,toast,note,map,photo,run,records,options,journal}
}

