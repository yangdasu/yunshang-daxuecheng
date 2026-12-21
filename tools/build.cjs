// Bundle a completely offline page with inline textures, runtime, notices and styles.
const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild')
const version='v'+require('../package.json').version
const test=process.env.TESTMODE==='1'||process.argv.includes('--debug')
const dist=process.env.OUT||'build'
fs.mkdirSync(dist,{recursive:true})
const assets={}
for(const file of fs.readdirSync('tex').sort()){
 if(!/\.(jpg|png|webp)$/.test(file))continue
 const {name,ext}=path.parse(file)
 // Superseded paving stays available to the historical generation tools.
 if(name==='grains'||name==='piazza')continue
 if(assets[name])throw new Error('Texture name conflict '+name)
 const type=ext==='.jpg'?'jpeg':ext.slice(1)
 assets[name]='data:image/'+type+';base64,'+fs.readFileSync(path.join('tex',file)).toString('base64')
}
const result=esbuild.buildSync({
 bundle:true,format:'iife',entryPoints:['src/main.js'],target:['safari16','chrome112'],
 write:false,minify:true,legalComments:'none',define:{DEV:String(test),APP_VERSION:JSON.stringify(version)}
})
const page=fs.readFileSync('src/index.html','utf8')
const code=result.outputFiles[0].text.replace(/<\/script/ig,'<\\/script')
const styles=['guicai','style','dialog','responsive'].map(n=>fs.readFileSync('src/'+n+'.css','utf8')).join('\n')
const license=fs.readFileSync('node_modules/three/LICENSE','utf8')+'\nfflate 0.8.2\n'+fs.readFileSync('licenses/fflate.txt','utf8')
const html=page
 .replace('<!--APP_VERSION-->',version)
 .replace('/*ASSEMBLY*/',()=> 'const ASSETS='+JSON.stringify(assets)+';\n'+code)
 .replace('/*THEME*/',()=>styles)
 .replace('<!--LICENSE-->',()=> '<!-- Three.js\n'+license+'\n-->')
if(!test&&html.includes('snowTest'))throw new Error('Unexpected test hooks')
if(/(钓鱼|挑战成绩|网球接力|校园拼图|鱼图鉴|鱼竿|#racePrompt|#playUI|fishPrompt)/.test(html))throw new Error('Unexpected extra game content')
const file=path.join(dist,test?'game.html':'云上贵民.html')
fs.writeFileSync(file,html,'utf8')
console.log(file,fs.statSync(file).size+' bytes',Object.keys(assets).length+' textures')
