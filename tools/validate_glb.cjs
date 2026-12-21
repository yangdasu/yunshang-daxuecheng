const fs=require('fs')
const validator=require('gltf-validator')
;(async()=>{
 const results=[]
 for(const f of process.argv.slice(2)){
  const b=fs.readFileSync(f),v=await validator.validateBytes(new Uint8Array(b.buffer,b.byteOffset,b.byteLength),{maxIssues:75,uri:f.split('/').at(-1)})
  const i=v.issues
  console.log(f,i.numErrors,i.numWarnings,i.numInfos,i.numHints);console.log(i.messages.slice(0,3))
  results.push(v)
  if(i.numErrors||i.numWarnings)process.exitCode=1
 }
 fs.writeFileSync('build/gltf-validation.json',JSON.stringify(results,null,2))
})().catch(e=>{console.error(e);process.exitCode=1})
