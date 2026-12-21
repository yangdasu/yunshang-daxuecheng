// Generate the complete static scene on the CPU. Runtime distance culling never
// determines exports. The browser only reports seasonal material choices.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const open=require('../tests/browser.cjs')
const {gateViews,campus,sites,guishan,baichuan,localFrame,details,gallery,pier,seatSteps}=require('./api.cjs')("export * from './src/gate-views.js';export * from './src/world.js';export * from './src/sites.js';export * from './src/destinations.js';export * from './src/survey.js'")
const html=process.env.HTML||'build/game.html',out=process.env.GLB_OUT||path.resolve('build/云上贵民.glb')
const json=(p,q)=>fs.writeFileSync(p,JSON.stringify(q,null,2))
async function materials(){
 const {browser,page,requests,errors}=await open({file:html,w:864,h:536})
 try{
  const data=await page.evaluate(()=>{
   window.requestAnimationFrame=()=>0
   const t=window.snowTest,manifest=[]
   for(let i=0;i<4;i++){
    Object.assign(t.state,{season:i,minutes:691,choice:1});t.env.apply(true)
    const row={}
    for(const [name,m]of t.rig.lib){
     row[name]={texture:m.map?.name||null,linear:[m.color.r,m.color.g,m.color.b,1],visible:m.visible,metal:name==='metal',opacity:m.opacity,cut:m.alphaTest,double:m.side===2,light:m.emissive?m.emissive.toArray().map(x=>x*m.emissiveIntensity):[0,0,0]}
    }
    manifest.push(row)
   }
   return manifest
  })
  if(requests.length||errors.length)throw Error('Browser errors: '+errors)
  return data
 }finally{await browser.close()}
}
const packed=n=>{const buf=Buffer.alloc(4);buf.writeUInt32LE(n);return buf}
function serialize(city,manifest,images,season,filename){
 const doc={asset:{version:'2.0',generator:'云上贵民 · 校园米制模型'},scene:0,
  scenes:[{name:'云上贵民 · '+'春夏秋冬'[season],nodes:[0]}],nodes:[{name:'贵州民族大学',children:[],extras:{units:'metres',east:'+X',north:'-Z',up:'+Y',datum:1180,origin:city.records.sites.project.wgs}}],
  materials:[],textures:[],images:[],samplers:[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}],
  meshes:[],accessors:[],bufferViews:[],buffers:[]}
 let size=0,chunks=[],table=new Map(),tex=new Map()
 function write(buf,target){
  const view={buffer:0,byteOffset:size,byteLength:buf.byteLength}
  if(target)view.target=target
  const i=doc.bufferViews.push(view)-1
  chunks.push(buf);size+=buf.byteLength
  if(size%4){const d=4-size%4;chunks.push(Buffer.alloc(d));size+=d}
  return i
 }
 function material(key){
  if(table.has(key))return table.get(key)
  const v=manifest[season][key]
  const factor=v.linear.slice();factor[3]=v.opacity
  const smooth=key==='lake'||key.toLowerCase().endsWith('glass')
  const pbr={baseColorFactor:factor,metallicFactor:v.metal?.46:smooth?.18:0,roughnessFactor:smooth?.22:v.metal?.41:.84}
  const mat={name:key,pbrMetallicRoughness:pbr,doubleSided:v.double,extras:{surface:key,texture:v.texture||''}}
  if(v.cut>0){mat.alphaMode='MASK';mat.alphaCutoff=v.cut}
  else if(v.opacity<1)mat.alphaMode='BLEND'
  if(v.texture){
   if(!tex.has(v.texture)){
    const f=images[v.texture],mimeType=f.endsWith('.png')?'image/png':'image/jpeg'
    const bufferView=write(fs.readFileSync(f))
    const source=doc.images.push({name:v.texture,mimeType,bufferView})-1
    tex.set(v.texture,doc.textures.push({source,sampler:0,name:v.texture})-1)
   }
   pbr.baseColorTexture={index:tex.get(v.texture)}
  }
  if(v.light.some(n=>n>0)){
   mat.emissiveFactor=v.light.map(x=>Math.min(1,x))
   if(v.texture&&key!=='light')mat.emissiveTexture=pbr.baseColorTexture
  }
  const i=doc.materials.push(mat)-1;table.set(key,i);return i
 }
 function acc(arr,n,target,min,max,normalized=false){
  const bufferView=write(Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength),target)
  const componentType=arr instanceof Float32Array?5126:arr instanceof Uint8Array?5121:arr instanceof Uint16Array?5123:5125
  const a={bufferView,componentType,count:arr.length/n,type:['','SCALAR','VEC2','VEC3','VEC4'][n]}
  if(min){a.min=min;a.max=max}
  if(normalized)a.normalized=true
  return doc.accessors.push(a)-1
 }
 let verts=0,faces=0,degenerate=0,backfaces=0
 for(const group of city.scene.children){
  const node={name:group.name,children:[]}
  if(!group.children.length)continue
  for(const m of group.children){
   const g=m.geometry,k=m.material.name,meta=manifest[season][k]
   if(!meta)throw Error(k)
   if(!meta.visible)continue
   const {position,normal,color,uv}=g.attributes,vertices=position.count
   const xyz=position.array,texCoord=uv.array.slice(),norm=normal.array.slice()
   const rgba=new Uint16Array(vertices*4),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
   for(let i=0;i<vertices;i++){
    const j=i*3
    texCoord[i*2+1]=1-texCoord[i*2+1]
    const d=Math.hypot(norm[j],norm[j+1],norm[j+2])
    if(d<.000001)norm.set([0,1,0],j)
    else if(Math.abs(1-d)>1e-6)for(let t=j;t<j+3;t++)norm[t]/=d
    for(let t=0;t<3;t++){
     rgba[4*i+t]=Math.round(Math.max(0,Math.min(1,color.array[j+t]))*65535)
     min[t]=Math.min(min[t],xyz[j+t]);max[t]=Math.max(max[t],xyz[j+t])
    }
    rgba[4*i+3]=65535
   }
   const indices=g.index.array,idx=indices.slice()
   let n=0
   const mat=material(k)
   for(let i=0;i<indices.length;i+=3){
    // Three's two-sided detail quads are explicit reverse triangles. Blender
    // drops duplicate polygons, so represent that winding using glTF's flag.
    if(i>=6&&indices[i]===indices[i-4]&&indices[i+1]===indices[i-5]&&indices[i+2]===indices[i-6]){
     doc.materials[mat].doubleSided=true;backfaces++;continue
    }
    let a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
    const u=xyz[b]-xyz[a],v=xyz[b+1]-xyz[a+1],w=xyz[b+2]-xyz[a+2],x=xyz[c]-xyz[a],y=xyz[c+1]-xyz[a+1],z=xyz[c+2]-xyz[a+2]
    if((v*z-w*y)**2+(w*x-u*z)**2+(u*y-v*x)**2<1e-15){degenerate++;continue}
    idx[n++]=a/3;idx[n++]=b/3;idx[n++]=c/3
   }
   if(!n)continue
   faces+=n/3;verts+=vertices
   const primitive={attributes:{POSITION:acc(xyz,3,34962,min,max),NORMAL:acc(norm,3,34962),...(meta.texture?{TEXCOORD_0:acc(texCoord,2,34962)}:{}),COLOR_0:acc(rgba,4,34962,null,null,true)},indices:acc(idx.subarray(0,n),1,34963),material:mat}
   const mesh=doc.meshes.push({name:m.name,primitives:[primitive]})-1
   node.children.push(doc.nodes.push({name:m.name,mesh,extras:{zone:group.name,surface:k}})-1)
  }
  if(node.children.length)doc.nodes[0].children.push(doc.nodes.push(node)-1)
 }
 doc.buffers=[{byteLength:size}]
 let data=Buffer.from(JSON.stringify(doc))
 if(data.length%4)data=Buffer.concat([data,Buffer.alloc(4-data.length%4,32)])
 const header=Buffer.concat([Buffer.from('glTF'),packed(2),packed(size+data.length+28),packed(data.length),Buffer.from('JSON'),data,packed(size),Buffer.from('BIN\u0000')])
 const fd=fs.openSync(filename,'w')
 try{fs.writeFileSync(fd,header);for(const chunk of chunks)fs.writeFileSync(fd,chunk)}finally{fs.closeSync(fd)}
 const stats={season,bytes:fs.statSync(filename).size,vertices:verts,faces,degenerate,backfaces,meshes:doc.meshes.length,groups:doc.nodes[0].children.length,materials:doc.materials.length,images:doc.images.length}
 console.log(JSON.stringify(stats));return stats
}
;(async()=>{
 fs.mkdirSync(path.dirname(out),{recursive:true})
 const manifest=await materials()
 json(out+'.json',manifest)
 execFileSync(process.env.PYTHON||'python3',['tools/encode-textures.py',out+'.json'],{stdio:'inherit'})
 const city=campus(),images=JSON.parse(fs.readFileSync('build/textures/index.json'))
 const gate=localFrame([...city.records.build.find(b=>b.id==='G23').b[0].slice(0,3),9.2],90)
 const cameras=sites.map((s,i)=>[s.name,details[i].eye,details[i].aim,26])
 cameras[0]=['风雨桥',sites[0].frame.v(.4,1.88,59),sites[0].frame.v(0,5.19,0),24]
 cameras[1]=['思雅图书馆',sites[1].frame.v(3.5,2.17,148),sites[1].frame.v(0,12.4,52),25]
 cameras[2]=['贵山足球场',guishan.v(576,58,776),guishan.v(460,9,673),22]
 cameras.push(['贵山 3 号门',gate.v(-9.4,2.17,-29),gate.v(0,5,0),22],
  ['双校区全景',[495,2420,570],[495,0,-160],25],['贵山校区',guishan.v(644,837,1173),guishan.v(646,1,524),23],
  ['百川校区',baichuan.v(1087,675,921),baichuan.v(1034,-15,271),22],
  ['思雅路',guishan.v(730,90,447),guishan.v(649,1,295),25])
 cameras.push(['近悦廊',gallery.v(-12.6,2.7,-15.42),gallery.v(.1,1.56,0),25],
  ['木平台',pier.v(8.59,3.01,-15.07),pier.v(0,1.39,1.6),22],
  ['临水台阶',seatSteps.v(13.68,2.16,13.11),seatSteps.v(0,1.12,0),24])
 const [dao,yu]=['B04','B05'].map(id=>localFrame(city.records.build.find(b=>b.id===id).court))
 cameras.push(['弘道楼门廊',dao.v(11.9,1.86,10),dao.v(-2,5.26,3.06),16],
  ['弘语楼正门',yu.v(-26,8,33),yu.v(-5,10,1),21],
  ['弘道楼内庭',baichuan.v(1086,7,169),baichuan.v(1067,-23,157),18],
  ['弘语楼内庭',baichuan.v(1083,9,276),baichuan.v(1066,-23,266),19])
 const [hd,sz,sx]=['B07','B08','B09'].map(id=>localFrame(city.records.build.find(b=>b.id===id).court))
 cameras.push(['弘德楼正门',hd.v(-23,3,17),hd.v(-6,8.2,1),17],
  ['尚知楼门廊',sz.v(-15,4,17),sz.v(0,7,2),17],
  ['尚新楼柱廊',sx.v(12,2.1,9),sx.v(-2,4,3),18],
  ['百川东路街角',baichuan.v(1285,-23.9,213),baichuan.v(1256,-13,188),18],
  ['弘德楼庭院',baichuan.v(1310,-24.6,155),baichuan.v(1344,-18,155),18],
  ['尚知楼至尚新楼步道',baichuan.v(1240,-24.6,257.24),baichuan.v(1317,-19.2,257.6),19])
 for(const [id,name,lens] of [['G23','贵山三号门外',22],['G22','贵山二号门外',22],['P06','百川北门外',22],['P07','百川东门外',24]]){
  const {eye,aim}=gateViews[id]
  cameras.push([name,eye,aim,lens])
 }
 json('build/cameras.json',cameras)
 const stats=[serialize(city,manifest,images,3,out)]
 if(!process.env.ONLY_WINTER)stats.push(serialize(city,manifest,images,0,out.replace(/\.glb$/,'_春季.glb')))
 json('build/glb-metrics.json',stats)
})().catch(e=>{console.error(e);process.exitCode=1})
