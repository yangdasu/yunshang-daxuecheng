const esbuild=require('esbuild')
module.exports=function api(contents) {
 const source=esbuild.buildSync({stdin:{contents,resolveDir:process.cwd()},format:'cjs',platform:'node',bundle:true,write:false,target:'node22'}).outputFiles[0].text
 const m={exports:{}};Function('module','exports','require',source)(m,m.exports,require)
 return m.exports
}
