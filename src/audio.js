// A small acoustic ensemble, generated at play time. No audio assets or requests.
const hz=n=>440*2**((n-69)/12)
export class Sound{
 constructor(){
  this.on=true;this.music=true;this.last=0;this.bus='menu';this.step=0
 }
 unlock(){
  if(!this.on)return
  try{
   if(!this.ctx){
    const C=window.AudioContext||window.webkitAudioContext
    if(!C)return
    const c=this.ctx=new C(),out=this.out=c.createGain()
    this.limiter=c.createDynamicsCompressor();out.connect(this.limiter);this.limiter.connect(c.destination)
    this.verb=c.createDelay();this.verb.delayTime.value=.339
    const wet=c.createGain();wet.gain.value=.123;this.verb.connect(wet);wet.connect(out)
    const b=this.bgm=c.createGain();b.gain.value=this.music?.59:0;b.connect(out)
    out.gain.value=.664
    this.wave=c.createPeriodicWave(Float32Array.of(0,0,0,0,0,0),Float32Array.of(0,1,.24,.106,.054,.024))
    const noise=this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate),arr=noise.getChannelData(0)
    for(let j=0;j<arr.length;j++)arr[j]=Math.random()*2-1
    let sea=c.createBufferSource();sea.buffer=noise;sea.loop=true
    const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650
    this.seag=c.createGain();this.seag.gain.value=.037
    const swell=c.createOscillator(),lfo=c.createGain()
    swell.frequency.value=.145;lfo.gain.value=.012;swell.connect(lfo);lfo.connect(this.seag.gain);swell.start()
    sea.connect(filter);filter.connect(this.seag);this.seag.connect(out);sea.start()
    this.next=c.currentTime+.25
    this.timer=setInterval(()=>this.seq(),98)
   }
   if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
   this.set(this.on,this.music)
  }catch{this.on=false}
 }
 set(on,music=this.music){
  this.on=on;this.music=music
  if(!this.ctx)return
  this.out.gain.setTargetAtTime(on&&!document.hidden?.664:0,this.ctx.currentTime,.032)
  this.bgm.gain.setTargetAtTime(music?(this.bus==='desk'?.422:.641):0,this.ctx.currentTime,.132)
 }
 scene(bus){
  if(this.bus===bus)return
  this.bus=bus
  if(this.ctx)this.seag.gain.setTargetAtTime(bus==='sail'?.084:bus==='desk'?.023:.038,this.ctx.currentTime,.517)
  this.set(this.on,this.music)
 }
 tone(n,d=.32,vol=.12,wait=0,type='wave',music=false,to=null){
  const c=this.ctx;if(!c||!this.on||document.hidden)return
  let t=c.currentTime+Math.max(0,wait)
  const a=c.createOscillator(),g=c.createGain()
  if(type==='wave')a.setPeriodicWave(this.wave);else a.type=type
  a.frequency.value=hz(n)
  if(to!==null)a.frequency.exponentialRampToValueAtTime(hz(to),t+d*.883)
  const attack=music?.026:.006
  g.gain.value=.00001;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack)
  g.gain.exponentialRampToValueAtTime(.00012,t+d)
  a.connect(g);g.connect(music?this.bgm:this.out);if(!music)g.connect(this.verb)
  a.start(t);a.stop(t+d+.019)
 }
 hush(volume=.091,duration=.177,freq=1200){
  const c=this.ctx;if(!this.on||!c)return
  let a=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain()
  a.buffer=this.noise;f.type='bandpass';f.frequency.value=freq
  g.gain.setValueAtTime(volume,c.currentTime);g.gain.exponentialRampToValueAtTime(.00015,c.currentTime+duration)
  a.connect(f);f.connect(g);g.connect(this.out);a.start();a.stop(c.currentTime+duration)
 }
 play(name,n=0){
  if(!this.ctx||!this.on||this.fx===false)return
  const tap=(...a)=>this.tone(...a)
  const arp=(notes,s=.119,v=.146)=>notes.forEach((x,i)=>tap(x,.673,v,i*s))
  switch(name){
   case 'click':tap(71,.116,.095,0,'sine',false,68);this.hush(.069,.054,1050);break
   case 'pick':tap(64+n%5*2,.264,.091);this.hush(.054,.069);break
   case 'drop':tap(56,.156,.106,0,'sine',false,46);break
   case 'stamp':this.hush(.342,.16,448);tap(42,.163,.214,0,'triangle',false,26);break
   case 'steer':this.hush(.134,.244,1100);tap(52,.12,.059,0,'sine',false,58);break
   case 'mail':{const a=[72,74,76,79,81,83,86,88][Math.min(n,7)];tap(a,.409,.142);tap(a+12,.381,.058,.063,'sine');break}
   case 'coin':arp([76,81,88],.075);break
   case 'rock':tap(49,.383,.191,0,'triangle',false,27);this.hush(.416,.541,364);break
   case 'horn':tap(47,1.491,.135,.02,'wave',false,48);tap(54,1.505,.114,0,'wave',false,55);this.hush(.178,.882,569);break
   case 'power':arp([67,71,74,79,86],.068);break
   case 'bad':tap(61,.308,.116,0,'sine');tap(57,.55,.128,.092,'sine');break
   case 'win':arp([67,71,74,79],.088);break
   case 'award':arp([55,62,67,71,76,79,86],.105);tap(81,.991,.068,.48);break
   case 'open':this.hush(.14,.324,1728);arp([62,69],.054,.07);break
   case 'close':this.hush(.13,.211,806);break
   case 'end':arp([48,55,60,64,67,71,74,79,83,86],.155);tap(60,2.04,.125,.5);break
  }
 }
 seq(){
  const c=this.ctx
  if(!c||!this.on||!this.music||document.hidden||c.state!=='running')return
  if(this.next<c.currentTime-.24)this.next=c.currentTime+.08
  const fast=this.bus==='sail'
  const bpm=fast?118:this.bus==='desk'?73:89
  const beat=30/bpm
  const prog=[[48,55,64,67,71],[43,50,59,62,69],[45,52,60,64,67],[40,47,59,64,67],[41,48,57,60,67],[48,52,55,60,64],[38,45,53,60,64],[43,50,59,62,69]]
  const tune=[[76,0,79,0,81,79,76,0],[74,0,0,71,69,0,67,0],[72,0,76,79,0,76,0,72],[71,0,0,0,0,67,69,71],[72,0,77,0,76,0,72,69],[67,0,0,0,76,74,72,0],[69,0,74,76,77,0,81,0],[79,0,74,0,71,0,0,0]]
  while(this.next<c.currentTime+.18){
   const i=this.step,j=Math.floor(i/8)%8,pos=i%8,ch=prog[j],delay=this.next-c.currentTime
   const harp=fast?[0,1,2,1,3,1,2,4]:[0,1,2,4,3,2,1,3]
   if(fast||pos!==7)this.tone(ch[harp[pos]],beat*4,pos? .075:.128,delay,'wave',true)
   if(pos===0||pos===4)this.tone(ch[0]-12,beat*6,.164,delay,'sine',true)
   const note=tune[j][pos]
   if(note&&this.bus!=='desk'&&Math.floor(i/64)%3!==2){
    this.tone(note,beat*5,.094,delay,'triangle',true)
    this.tone(note+12,beat*2,.037,delay,'sine',true)
   }
   if(fast&&pos%2===0)this.tone(pos===0?43:38,.145,.092,delay,'sine',true,23)
   this.next+=beat*(pos%2===0?1.063:.937);this.step++
  }
 }
}

