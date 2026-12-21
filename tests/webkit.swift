import Foundation
import WebKit
import AppKit

let app=NSApplication.shared
app.setActivationPolicy(.prohibited)
let file=URL(fileURLWithPath:CommandLine.arguments[1])
let config=WKWebViewConfiguration()
config.websiteDataStore = .nonPersistent()
let js = """
window.uiTestLog=[];
addEventListener('error',e=>uiTestLog.push(e.message));
addEventListener('unhandledrejection',e=>uiTestLog.push(String(e.reason)));
"""
config.userContentController.addUserScript(WKUserScript(source:js,injectionTime:.atDocumentStart,forMainFrameOnly:true))
let web=WKWebView(frame:NSRect(x:0,y:0,width:1280,height:800),configuration:config)
let window=NSWindow(contentRect:web.frame,styleMask:[.borderless],backing:.buffered,defer:false)
window.contentView=web
window.alphaValue=0.0
window.ignoresMouseEvents=true
window.orderBack(nil)
let initialTime=Date()
let stages=[
"""
(()=>{let menu=document.querySelector('#startMenu')
 if(!menu?.classList.contains('ready'))return false
 const s=document.querySelector('#menuSeasons button[aria-pressed=true]').textContent
 if(s!=='春')throw Error(s)
 document.querySelector('#menuSeasons button:nth-child(2)').click()
 document.getElementById('single').click()
 return document.title})()
""",
"""
(()=>{if(!document.querySelector('#clock').textContent.includes('夏'))throw Error('no summer')
 document.getElementById('clock').click()
 document.querySelector('#seasons button:nth-child(3)').click()
 document.getElementById('clClose').click()
 document.getElementById('journal').click()
 document.querySelector('[data-act="album:3"]').click()
 return document.querySelector('#clock').textContent})()
""",
"""
(()=>{const imgs=[...document.querySelectorAll('.memory img')]
 if(imgs.length!==6||imgs.some(i=>i.naturalWidth<600))return false
 document.getElementById('close').click()
 document.getElementById('clock').click()
 document.querySelector('#seasons button:nth-child(4)').click()
 document.querySelector('#weather button:nth-child(6)').click()
 document.getElementById('clClose').click()
 const clock=document.querySelector('#clock').textContent
 if(!clock.includes('下雪'))throw Error(clock)
 return clock})()
""",
"""
(()=>{const v=document.getElementById('view')
 if(!v.getContext('webgl2'))throw Error('WebGL2')
 if(window.uiTestLog?.length)throw Error(uiTestLog.join(';'))
 return navigator.userAgent})()
"""]
var index=0
func inspect(){
 if Date().timeIntervalSince(initialTime)>28{
  web.evaluateJavaScript("document.querySelector('#resource')?.textContent + ' / '+JSON.stringify(window.uiTestLog)"){msg,_ in
   print("Timed out",String(describing:msg));exit(1)
  };return
 }
 web.evaluateJavaScript(stages[index]){response,error in
  if let error=error{
    print("WebKit check failed",error,String(describing:response));exit(2)
  }
  if let label=response as? String{print("step",index+1,label);index+=1}
  if index==stages.count{print("PASS WebKit");exit(0)}
  DispatchQueue.main.asyncAfter(deadline:.now()+0.35){inspect()}
 }
}
web.loadFileURL(file,allowingReadAccessTo:file.deletingLastPathComponent())
DispatchQueue.main.asyncAfter(deadline:.now()+1.5){inspect()}
app.run()
