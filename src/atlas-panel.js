import {catalogue,filtered} from './features.js'
import {$,details,dist,listLabel,pad} from './destinations.js'
import {sites} from './sites.js'
import {getZone} from './navigation.js'
import {icon} from './icons.js'
export function mapDialog(s,point,atlas,modal,cmd,initial){
 const flying=s.kind==='drone'
 let selected=initial??getZone(point.x,point.z),region=0,filter=0,query='',map
 let active=sites.map((_,i)=>i)
 let inspecting=false,gateResults=false,measuring=false,objects=[],feature=null,category=0,previous=null
 const browsing=()=>inspecting||gateResults
 const seg=(id,arr)=>'<div id="'+id+'" class="zones">'+arr.map((k,i)=>'<button aria-pressed="'+!i+'" class="'+(i?'':'sel')+'">'+k+'</button>').join('')+'</div>'
 const btn=(id,name,label)=>'<button id="'+id+'" aria-label="'+label+'">'+name+'</button>'
 modal('map',flying?'航拍地图 · 选点俯拍':'校园地图',
  '<div id="mapbar">'+seg('districts',['全校','贵山','百川'])+seg('layers',['全部','待盖章','未拾取'])+
  '<div id="mapzoom">'+btn('expandMap','大图','切换大图')+btn('inspectMap','查图','查看建筑和道路模型尺寸')+btn('measureMap','测距','在地图上测量两点的水平距离')+btn('mapZoomOut','−','缩小地图')+btn('mapZoomReset','100%','重置地图')+btn('mapZoomIn','＋','放大地图')+'</div></div>'+
  '<div id="layout"><div class="mapwrap"><canvas id="big" aria-label="贵山、百川校区地图，可点击地点编号"></canvas>'+
  '<div id="legend"><span>方向箭头为当前'+(flying?'无人机':'角色')+'位置</span><span>滚轮或双指缩放 · 放大后拖动平移</span></div></div>'+
  '<div class="finder"><div class="query">'+icon('search')+'<input type="search" id="q" inputmode="search" placeholder="搜校门、地点或旧物" aria-label="搜索校园地点" autocomplete="off"><button id="gateFilter">校门</button></div>'+
  '<div id="list"></div></div></div>'+
  '<div id="mapPick"><div aria-live="polite"><strong id="chosenName"></strong><small id="chosenHint"></small></div><div id="mapActions"><button id="guideTo" '+(flying?'hidden':'')+'>'+icon('arrow')+'步行指引</button><button id="landHere" hidden>'+icon('pin')+'到此步行</button><button class="primary" id="goTo"></button></div></div>')
 $('overlay').classList.add('atlas')
 const layerNames=[['全部','待盖章','未拾取'],['全部','建筑','道路']]
 function actions(){
  $('guideTo').hidden=measuring||(!browsing()&&flying)
  $('goTo').hidden=measuring
  $('landHere').hidden=measuring||!browsing()||!feature?.spot
  $('mapPick').classList.toggle('metrics',browsing()||measuring)
  $('mapPick').classList.toggle('ruler',measuring)
  $('guideTo').innerHTML=browsing()?icon('pin')+'定位':icon('arrow')+'步行指引'
 }
 function reading(pts){
  measuring=!!pts
  $('measureMap').setAttribute('aria-pressed',String(measuring))
  $('measureMap').textContent=measuring?'结束':'测距'
  $('big').classList.toggle('measuring',measuring)
  actions()
  if(!pts){
   if(browsing())selectFeature(feature?.id,false)
   else update(selected,false)
   return
  }
  const d=pts.length===2?Math.hypot(pts[0].x-pts[1].x,pts[0].z-pts[1].z):null
  $('chosenName').textContent=d===null?(pts.length?'再点一下，选终点':'点选测距起点'):'约 '+d.toFixed(1)+' m'
  $('chosenHint').textContent=d===null?'模型水平距离 · 可缩放地图':'水平距离 · 再点地图重新测量'
 }
 function selectFeature(id,fit=false,scroll=false){
  feature=catalogue.get(id)||null
  map.inspect(objects,feature,fit)
  for(const row of document.querySelectorAll('#list [data-feature]')){
   const hit=row.dataset.feature===id
   row.classList.toggle('sel',hit);row.setAttribute('aria-pressed',hit)
   if(hit&&scroll&&!$('overlay').classList.contains('expanded'))row.scrollIntoView({block:'nearest'})
  }
  if(measuring)return
  $('landHere').hidden=!feature?.spot
  $('landHere').innerHTML=icon('pin')+(feature?.gate?'从门外进入':'到此步行')
  $('goTo').disabled=$('guideTo').disabled=!feature
  $('guideTo').innerHTML=icon('search')+'定位'
  $('chosenName').textContent=feature?feature.id+' · '+feature.name:objects.length?'点选建筑或道路':'没有匹配记录'
  $('chosenHint').textContent=feature?feature.summary:objects.length?'查看模型尺寸 · 影像估算':'换个名称或清空筛选'
  $('goTo').innerHTML=icon('camera')+'<span>上空查看</span>'
 }
 function showFeatures(){
  objects=filtered(region,inspecting?category:0,query)
  if(gateResults)objects=objects.filter(o=>o.gate)
  $('list').innerHTML=objects.map(f=>'<button class="row feature" data-feature="'+f.id+'"><i>'+f.id+'</i><div title="'+f.name+'">'+f.name+'<small>'+f.description+'</small></div><span>'+f.value+'</span></button>').join('')||'<div class="empty">未找到建筑或道路<button id="resetList">清空筛选</button></div>'
  if($('resetList'))$('resetList').onclick=()=>{query=$('q').value='';$('districts').firstChild.click();$('layers').firstChild.click()}
  const hit=query.trim()?objects[0]?.id:objects.includes(feature)?feature.id:null
  selectFeature(hit,!!query.trim())
  $('list').scrollTop=0
 }
 function update(id,center=true){
  selected=id;map?.choose(id,center)
  for(const node of document.querySelectorAll('#list button')){
   let hit=Number(node.dataset.site)===selected;node.classList.toggle('sel',hit);node.setAttribute('aria-pressed',hit)
  }
  if(measuring)return
  $('goTo').disabled=$('guideTo').disabled=selected<0
  $('chosenName').textContent=id<0?'没有匹配地点':listLabel(id)
  $('chosenHint').textContent=id<0?'试试其他名称或取消筛选':(s.picked.has(id)?'已拾取 · ':'寻找 · ')+sites[id].item
  $('goTo').innerHTML=icon(flying?'camera':'pin')+'<span>'+(flying?'移至上空':id<0?'前往':'前往'+sites[id].short)+'</span>'
 }
 function filterList(){
  const wasGate=gateResults
  gateResults=!inspecting&&filter===0&&/门/.test(query)&&filtered(0,0,query).some(o=>o.gate)
  if(wasGate!==gateResults){
   if(!gateResults){map.inspect(null,null);map.region(region)}
   $('legend').firstChild.textContent=browsing()?'橙色为所选轮廓，绿色为可步行落点':'方向箭头为当前'+(flying?'无人机':'角色')+'位置'
   actions()
  }
  if(browsing()){showFeatures();return}
  const match=query.trim().toLowerCase().replace(/\s+/g,'')
  active=sites.map((a,i)=>i).filter(i=>{
   const o=sites[i],d=details[i]
   if(region===1&&i>=3||region===2&&i<3)return false
   if(filter===1&&s.stamps.has(i)||filter===2&&s.picked.has(i))return false
   let all=[o.name,o.area,o.short,o.item,d.tags,d.kind,i<3?'贵山':'百川'].join('|').toLowerCase()
   return !match||(/^\d+$/.test(match)?Number(match)===i+1:all.includes(match))
  })
  s.visibleIds=active
  $('list').innerHTML=active.map(i=>{
    const o=sites[i],d=details[i],meter=Math.round(dist(point,...o.pose))
    return `<button class="row station" data-site="${i}"><i>${pad(i+1)}</i><div>${listLabel(i)}<small>${o.item}${s.stamps.has(i)?' · 已盖章':''}${s.picked.has(i)?' · 已拾取':''}</small></div><span>${meter<2?'附近':meter+' m'}</span></button>`
  }).join('')||'<div class="empty">没有符合条件的地点<button id="resetList">清空筛选</button></div>'
  if($('resetList'))$('resetList').onclick=()=>{
   $('q').value='';query='';$('districts').firstChild.click();$('layers').firstChild.click()
  }
  if(!active.includes(selected))selected=active[0]??-1
  update(selected)
 }
 for(let id of ['districts','layers']){
  const nodes=[...$(id).children]
  nodes.forEach((node,i)=>node.onclick=()=>{
   nodes.forEach((n,j)=>{n.classList.toggle('sel',i===j);n.setAttribute('aria-pressed',i===j)})
   if(id==='districts'){region=i;feature=null}
   else if(inspecting){category=i;feature=null}
   else filter=i
   filterList();if(id==='districts'&&(!browsing()||!query.trim()))map.region(i)
  })
 }
 $('gateFilter').onclick=()=>{
  if(measuring)map.measure(false)
  query=$('q').value='校门'
  $('layers').firstChild.click()
 }
 $('q').oninput=e=>{query=e.target.value;filterList()}
 $('q').onkeydown=e=>{
  if(e.isComposing)return
  if(e.code==='Enter')e.stopPropagation()
  if(measuring)return
  if(browsing()){
   if(e.code==='Enter'){e.preventDefault();if(feature)$(gateResults?'landHere':'guideTo').click()}
   if(['ArrowDown','ArrowUp'].includes(e.key)&&objects.length){
    e.preventDefault()
    const n=objects.length,index=objects.indexOf(feature)
    selectFeature(objects[index<0?0:(index+(e.key==='ArrowDown'?1:-1)+n)%n].id,true,true)
   }
   return
  }
  if(e.code==='Enter'&&selected>=0){e.preventDefault();$('goTo').click()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();let n=active.length
   if(n)update(active[(active.indexOf(selected)+(e.key==='ArrowDown'?1:-1)+n)%n])
  }
 }
 $('list').onclick=e=>{
  const row=e.target.closest('[data-site],[data-feature]');if(!row)return
  if(measuring)map.measure(false)
  if(browsing())selectFeature(row.dataset.feature,true)
  else update(+row.dataset.site)
 }
 function enlarge(){
  const big=$('overlay').classList.toggle('expanded');$('expandMap').textContent=big?'还原':'大图';$('expandMap').setAttribute('aria-pressed',big)
  $('panel').scrollTop=0;map.draw()
 }
 $('expandMap').onclick=enlarge
 $('measureMap').setAttribute('aria-pressed','false')
 $('inspectMap').setAttribute('aria-pressed','false')
 $('measureMap').onclick=()=>map.measure()
 $('inspectMap').onclick=()=>{
  if(measuring)map.measure(false)
  inspecting=!inspecting
  $('inspectMap').setAttribute('aria-pressed',String(inspecting))
  $('inspectMap').textContent=inspecting?'地标':'查图'
  $('inspectMap').setAttribute('aria-label',inspecting?'返回地标导航':'查看建筑和道路模型尺寸')
  $('title').textContent=inspecting?'校园查图 · 影像估算':flying?'航拍地图 · 选点俯拍':'校园地图'
  $('q').placeholder=inspecting?'搜楼名、道路、景点或图号':'搜校门、地点或旧物'
  $('q').setAttribute('aria-label',$('q').placeholder)
  $('legend').firstChild.textContent=inspecting?'橙色为所选轮廓，绿色为可步行落点':'方向箭头为当前'+(flying?'无人机':'角色')+'位置'
  for(let i=0;i<3;i++)$('layers').children[i].textContent=layerNames[Number(inspecting)][i]
  if(inspecting){previous={query,filter};query='';feature=null}
  else{query=previous.query;map.inspect(null,null)}
  $('q').value=query;actions()
  $('layers').children[inspecting?0:previous.filter].click()
  if(!gateResults)map.region(region)
 }
 $('mapZoomIn').onclick=()=>map.adjust(1.4)
 $('mapZoomOut').onclick=()=>map.adjust(1/1.4)
 $('mapZoomReset').onclick=()=>map.adjust(0)
 $('landHere').onclick=()=>{if(browsing()&&!measuring&&feature?.spot)cmd('inspectWalk',feature)}
 $('goTo').onclick=()=>{
  if(browsing()){if(feature)cmd('inspectAir',feature);return}
  if(selected>=0)cmd(flying?'flyTo':'go',selected)
 }
 $('guideTo').onclick=()=>{
  if(browsing()){if(feature)selectFeature(feature.id,true);return}
  if(selected>=0)cmd('guide',selected)
 }
 filterList()
 map=atlas.mount($('big'),point,s,selected,i=>{
  update(i,false)
  if(!$('overlay').classList.contains('expanded'))document.querySelector('#list .sel')?.scrollIntoView({block:'nearest'})
 },zoom=>{
  if(!$('mapZoomReset'))return
  $('mapZoomReset').textContent=Math.round(zoom*100)+'%'
  $('mapZoomIn').disabled=zoom>=32;$('mapZoomOut').disabled=zoom<=1
 },id=>selectFeature(id,false,true),reading)
 return ()=>{map.stop();delete s.visibleIds}
}

