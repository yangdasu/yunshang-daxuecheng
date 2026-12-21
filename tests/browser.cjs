const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
const {pathToFileURL}=require('url')

async function open({w=1440,h=900,touch=false,file='build/game.html',hash='',sw=!!process.env.SWIFT}={}){
 let bin=process.env.BROWSER_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
 const browser=await chromium.launch({executablePath:bin,headless:true,args:sw?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:[]})
 const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:touch,hasTouch:touch,acceptDownloads:true})
 const errors=[],consoleLog=[],requests=[]
 page.on('pageerror',x=>{errors.push(x.stack);console.error('PAGE',x.stack)})
 page.on('console',x=>{if(['error','warning'].includes(x.type())){if(x.type()==='error')errors.push(x.text());consoleLog.push(x.text());console.error(x.type(),x.text().slice(0,500))}})
 page.on('request',r=>{if(!/^(file:|blob:|data:)/.test(r.url()))requests.push(r.url().slice(0,100))})
 const shot=async(name,width,height)=>{
   if(width)await page.setViewportSize({width,height})
   await page.waitForTimeout(sw?630:270)
   await page.screenshot({path:'build/'+name+'.jpg',quality:95,timeout:32000})
  
 }
 try{
   await page.context().setOffline(true)
   await page.goto(pathToFileURL(path.resolve(file)).href+hash)
   await page.waitForSelector('#startMenu.ready',{state:'attached',timeout:32000})
 }catch(x){await shot('error');await browser.close();throw x}
 return{page,browser,shot,errors,requests,consoleLog,go:async(k,v)=>page.evaluate(([k,v])=>snowTest.command(k,v),[k,v])}
}
module.exports=open
