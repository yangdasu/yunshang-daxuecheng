// Presets, forecast cycle, clock UI and rates adapted from the owner's yunshang-guicai 0.1.7.
import {$,pad} from './destinations.js'
import {icon} from './icons.js'

export const seasons=['春','夏','秋','冬'],weather=['自动','晴天','多云','小雨','雾天','下雪']
const cycle=[[4,1,2,3,1,2],[1,1,2,3,2,1],[4,1,1,2,1,1],[4,2,5,5,2,1]]
const times=[405,740,1110,1290],rates=[0,1,60,360]
export const timeLabel=m=>[Math.floor(m/60),Math.floor(m%60)].map(pad).join(':')
export const sceneLabel=s=>seasons[s.season]+' · '+weather[s.sky]+'  '+timeLabel(s.minutes)
export function climate(s,rig,audio,api){
 let previous='',prevClock='',lastSeason=-1
 function entries(id,text,choose){
  $(id).replaceChildren(...text.map((name,i)=>{
   const m=document.createElement('button');m.textContent=name
   m.onclick=()=>{choose(i);apply();api.save()}
   return m
  }))
 }
 function mark(id,k){Array.from($(id).children).forEach((v,i)=>v.setAttribute('aria-pressed',i===k))}
 function apply(force=false){
  // Covers menu, autoplay, time jumps and imported saves in exactly the same way.
  if(s.season!==3&&s.choice===5)s.choice=1
  const t=Math.floor(s.minutes)
  s.sky=s.choice||cycle[s.season][Math.floor((t+120)%1440/240)]
  const key=[s.season,t,s.sky,s.choice,s.kind,s.quality,s.rate,s.names,s.cycle].join('/')
  if(key===previous&&!force)return
  previous=key
  rig.illuminate(s);s.mode=rig.mode
  if(lastSeason!==s.season){
   lastSeason=s.season
   const snow=$('weather').children[5]
   snow.disabled=s.season!==3
   snow.title=snow.disabled?'选择冬季可开启降雪':'下雪'
   mark('seasons',s.season);mark('menuSeasons',s.season)
   document.body.dataset.season=['spring','summer','autumn','winter'][s.season]
   api.seasonChanged()
  }
  const label=timeLabel(t)
  const key2=label+s.season+s.sky
  if(prevClock!==key2||force){
   $('clock').innerHTML=icon(s.sky===5?'flake':s.sky===3?'rain':s.sky===4?'mist':s.sky===2?'cloud':['sun','sunset','moon'][s.mode])+'<span class="brief">'+seasons[s.season]+' · '+weather[s.sky]+'</span><span>'+label+'</span>'
   prevClock=key2
  }
  $('clRead').textContent=label;$('clTime').value=t;$('clTime').setAttribute('aria-valuetext',label)
  $('forecast').textContent=s.choice?'已固定':'随季节和时段变化'
  $('duration').textContent=({0:'时间已暂停',1:'与现实等速',60:'24 分钟一天',360:'4 分钟一天'})[s.rate]
  $('cycle').checked=s.cycle;$('showNames').checked=s.names
  $('bgmEnabled').checked=s.sound;$('bgmVolume').value=s.volume;$('bgmLevel').textContent=s.volume+'%'
  mark('weather',s.choice);mark('rates',rates.indexOf(s.rate));mark('presets',times.indexOf(t));mark('quality',s.quality)
 }
 function show(v){
  if(s.camera)return
  s.climate=v;$('climate').hidden=!v;$('clock').setAttribute('aria-expanded',String(v))
  $('startMenu').inert=v
  api.clear()
  if(v){$('toast').hidden=true;apply(true);$('clClose').focus({preventScroll:true})}
  else{api.save();if(s.kind!=='menu')$('view').focus({preventScroll:true})}
 }
 function toggleSound(v){
  s.sound=v
  if(v)try{audio.level(s.volume/100);audio.start()}catch{s.sound=false;api.toast('此浏览器暂时无法播放声音')}
  else audio.stop()
  $('bgmEnabled').checked=s.sound;api.save()
 }
 const choose=i=>s.season=i
 entries('menuSeasons',seasons,choose)
 ;[...$('menuSeasons').children].forEach((el,i)=>{
  el.disabled=true
  el.title=seasons[i]+'季 · '+['花开','浓荫','金叶','白雪'][i]+' ('+(i+1)+')'
  el.setAttribute('aria-label',seasons[i]+'季')
  el.setAttribute('aria-keyshortcuts',String(i+1))
  el.innerHTML=icon(['bloom','sun','leaf','flake'][i])+seasons[i]
 })
 entries('seasons',seasons.map(a=>a+'季'),choose)
 entries('weather',weather,i=>s.choice=i)
 entries('presets',['清晨','正午','黄昏','夜晚'],i=>{s.minutes=times[i];s.rate=0})
 entries('rates',['暂停','1×','60×','360×'],i=>s.rate=rates[i])
 entries('quality',['流畅','均衡','高清'],i=>{s.quality=i;api.resize()})
 $('clTime').oninput=e=>{s.minutes=+e.target.value;s.rate=0;apply()}
 $('clTime').onchange=()=>api.save()
 $('cycle').onchange=e=>{s.cycle=e.target.checked;api.save()}
 $('showNames').onchange=e=>{s.names=e.target.checked;api.save()}
 $('bgmEnabled').onchange=e=>toggleSound(e.target.checked)
 $('bgmVolume').oninput=e=>{s.volume=+e.target.value;$('bgmLevel').textContent=s.volume+'%';audio.level(s.volume/100)}
 $('bgmVolume').onchange=()=>api.save()
 $('clClose').innerHTML=icon('x');$('clClose').onclick=()=>show(false)
 $('clock').onclick=()=>show(!s.climate)
 document.addEventListener('pointerdown',e=>{
  if(s.climate&&!$('climate').contains(e.target)&&!$('clock').contains(e.target)){
   show(false)
   if(s.kind==='menu'){e.preventDefault();e.stopPropagation()}
  }
 },true)
 function tick(dt){
  if(s.rate&&!s.panel&&s.kind!=='menu'){
   s.minutes+=dt*s.rate/60
   if(s.minutes>=1440){s.minutes%=1440;if(s.cycle)s.season=(s.season+1)%4}
  }
  apply()
 }
 apply()
 return {show,apply,toggleSound,tick}
}

