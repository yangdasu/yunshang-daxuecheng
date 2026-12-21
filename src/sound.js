// Original short pentatonic fragments are combined at runtime. No external media.
export class Wind{
 constructor(){this.on=false;this.volume=.4;this.index=0;this.phrase=[0,7,12,14,16,14,12,7,4,7,9,12,7,4,2,0,2,9,14,16,19,16,14,9,4,7,9,4,2,0,7,-3]}
 start(){
  if(!this.ctx){
   const a=this.ctx=new (window.AudioContext||window.webkitAudioContext)()
   this.master=a.createGain();this.master.gain.value=.0001;this.master.connect(a.destination)
   this.echo=a.createDelay();this.echo.delayTime.value=.271
   const f=a.createGain();f.gain.value=.18;this.echo.connect(f);f.connect(this.master);f.connect(this.echo)
   const buf=this.noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate)
   const data=buf.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   let wind=a.createBufferSource();wind.buffer=buf;wind.loop=true
   let lp=a.createBiquadFilter(),volume=a.createGain();lp.type='lowpass';lp.frequency.value=488;volume.gain.value=.049
   wind.connect(lp);lp.connect(volume);volume.connect(this.master);wind.start()
  }
  this.ctx.resume().catch(()=>{});this.on=true;this.next=this.ctx.currentTime+.02;this.master.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.20)
 }
 level(v){this.volume=v;if(this.on)this.master.gain.setTargetAtTime(v,this.ctx.currentTime,.08)}
 stop(){this.on=false;this.master?.gain.setTargetAtTime(.00001,this.ctx.currentTime,.08)}
 note(m,at,vol=.12,len=2){
  const a=this.ctx
  for(let [f,v,duration] of [[1,1,1],[2.002,.222,.61],[3.991,.054,.36]]){
   const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=293.6648*2**(m/12)*f
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol*v,at+.025);g.gain.exponentialRampToValueAtTime(.0001,at+len*duration)
   o.connect(g);g.connect(this.master);g.connect(this.echo);o.start(at);o.stop(at+len+.05)
  }
 }
 step(){
  if(!this.on)return
  const a=this.ctx,t=a.currentTime,n=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter()
  n.buffer=this.noise;n.playbackRate.value=.6+Math.random()*.21;f.type='lowpass';f.frequency.setValueAtTime(2190,t);f.frequency.exponentialRampToValueAtTime(220,t+.14)
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.17,t+.013);g.gain.exponentialRampToValueAtTime(.001,t+.163)
  n.connect(f);f.connect(g);g.connect(this.master);n.start(t,Math.random());n.stop(t+.21)
 }
 collect(full){if(this.on)(full?[0,7,12,16,19,24]:[7,12,16]).forEach((n,i)=>this.note(n,this.ctx.currentTime+i*.116,.13,1.64))}
 tick(){
  if(!this.on)return
  let t=this.ctx.currentTime
  if(this.next<t-.4)this.next=t+.1
  if(t+.123>=this.next){
   let i=this.index++%this.phrase.length
   this.note(this.phrase[i],this.next,.068,2.82)
   if(i%4===0)this.note([0,-3,-5,-8,-10,-5,-8,-5][i/4]-12,this.next,.092,4.7)
   this.next+=[.87,.911,.469,1.34,.453,.959,.814,2.78][i%8]
  }
 }
}
