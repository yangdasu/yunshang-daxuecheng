import {clamp} from './navigation.js'
import {ground} from './sites.js'
import {indoor} from './survey.js'
const progressKey='yunshang.guimin.v3',previousKey='yunshang.guimin.v2',legacyKey='gzmu.snow.v2',journalKey='gzmu.snow.journal.1'
const indices=values=>Array.isArray(values)?values.filter(n=>Number.isInteger(n)&&n>=0&&n<6):[]
const int=(v,lo,hi,def)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:def
export function progress(s,p,nav){
 let validPose=false
 const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
 function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{s.persistent=false}}
 function restore(a,legacy=[]){
  s.picked=new Set([...indices(a?.picked),...indices(legacy)])
  s.stamps=new Set(indices(a?.stamps))
  if(!a||![2,3].includes(a.version))return
  for(const [k,m] of Object.entries({role:2,quality:2,season:3,choice:5,volume:100,ride:2,view:2})){
   s[k]=int(a[k],0,m,s[k])
  }
  if([0,1,60,360].includes(a.rate))s.rate=a.rate
  if(Number.isFinite(a.minutes))s.minutes=clamp(a.minutes,0,1439.999)
  for(let k of ['cycle','names','sound','lamps'])if(typeof a[k]==='boolean')s[k]=a[k]
  if(a.version!==3||!a.position){s.view=s.ride=0;s.resumeInside=false;return}
  const {x,z,yaw,ry,pitch,distance,altitude}=a.position
  if([x,z,yaw,ry,pitch,distance,altitude].every(Number.isFinite)&&nav.test(x,z,.265)&&Math.abs(yaw)<1e6&&Math.abs(ry)<1e6){
   Object.assign(p,{x,z,yaw,ry,y:ground(x,z),pitch:clamp(pitch,-1.5,.93),distance:clamp(distance,2.43,10.9),altitude:clamp(altitude,19,255),jump:0,fall:0,phase:0,walk:0})
   validPose=true
   s.resumeInside=!!(a.inLibrary&&indoor(p))
   if(s.resumeInside&&a.desk){
    const {x,z,yaw,pitch}=a.desk
    if([x,z,yaw,pitch].every(Number.isFinite)&&Math.abs(yaw)<1e6)
     s.desk={x,z,yaw,pitch:clamp(pitch,-1.37,1.16)}
   }
  }else{s.view=s.ride=0}
 }
 const current=read(progressKey)
 if(current?.version===3)restore(current)
 else if(read(previousKey)?.version===2)restore(read(previousKey))
 else{
  const previous=read(legacyKey)
  // Only the old app's automatic winter opening is reset. Explicit file imports keep their season.
  const oldDefault=previous?.season===3&&previous?.choice===1&&previous?.minutes===570
  restore(oldDefault?{...previous,season:0}:previous,read(journalKey))
 }
 function data(){
  let {x,z,yaw,ry,pitch,distance,altitude}=p
  let a={project:"云上贵民",version:3,picked:[...s.picked],stamps:[...s.stamps],position:validPose?{x,z,yaw,ry,pitch,distance,altitude}:null}
  for(const k of ['role','quality','season','choice','minutes','rate','cycle','volume','names','sound','ride','view'])a[k]=s[k]
  a.lamps=s.lamps;a.inLibrary=s.resumeInside
  if(a.inLibrary&&s.desk)a.desk={...s.desk}
  return a
 }
 function save(){
  if(s.kind==='walk'||s.kind==='room')validPose=true
  write(progressKey,data())
 }
 function download(){
  const a=document.createElement('a');a.download='云上贵民_漫游存档.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data(),null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 async function loadFile(file){
  if(!file||file.size>256000)throw Error('请选择本游戏导出的存档文件')
  let a=JSON.parse(await file.text())
  if(![2,3].includes(a?.version)||!Array.isArray(a.picked)||!Array.isArray(a.stamps))throw Error('存档格式不符')
  const before=data()
  restore(a,before.picked)
  for(let i of before.stamps)s.stamps.add(i)
  save()
 }
 save()
 return {get canResume(){return validPose},save,data,download,loadFile}
}

