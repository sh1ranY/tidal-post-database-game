// Meter the game's own audio graph in an isolated headless tab.
// No system audio recording or microphone access.
import {start,gameURL} from './base.mjs'
import assert from 'node:assert/strict'
const {browser,p,errors}=await start(1080,720)
const btn=k=>p.locator(`[data-act="${k}"]`).last()
const hit=k=>btn(k).click()
try{
 p.setDefaultTimeout(4500)
 await p.addInitScript(()=>{
  const native=AudioNode.prototype.connect
  window.createdNotes=0
  const osc=OscillatorNode.prototype.start
  OscillatorNode.prototype.start=function(...args){
   window.createdNotes++
   return osc.apply(this,args)
  }
  AudioNode.prototype.connect=function(target,...args){
   if(target===this.context.destination){
    const m=this.context.createAnalyser()
    m.fftSize=2048
    const buf=new Float32Array(m.fftSize)
    native.call(this,m)
    window.level=()=>{
     m.getFloatTimeDomainData(buf)
     return Math.max(...buf.map(Math.abs))
    }
   }
   return native.call(this,target,...args)
  }
 })
 await p.goto(gameURL)
 assert.equal(await p.evaluate(()=>window.createdNotes),0)
 await hit('start');await hit('sail')
 await p.waitForFunction(()=>window.level?.()>.004&&window.createdNotes>6)
 const sample=()=>p.evaluate(()=>[window.level(),window.createdNotes])
 const active=await sample()
 await hit('sound')
 await p.waitForTimeout(820)
 const muted=await sample()
 assert.ok(muted[0]<.0001)
 await p.waitForTimeout(550)
 assert.equal((await sample())[1],muted[1])
 await hit('sound')
 await p.waitForFunction(n=>window.level?.()>.001&&window.createdNotes>n,muted[1])
 await hit('pause');await hit('skip');await hit('settings')
 await hit('setting:music');await hit('setting:fx');await hit('dismiss')
 const before=await sample()
 await hit('p:hint');await hit('dismiss')
 await p.waitForTimeout(750)
 assert.equal((await sample())[1],before[1])
 await hit('sound');await p.reload()
 assert.equal(await btn('sound').getAttribute('aria-label'),'开启声音')
 await hit('start');await hit('puzzle:0')
 assert.equal(await p.evaluate(()=>window.createdNotes),0)
 assert.deepEqual(errors,[])
 console.log('PASS per-page audio, toggles and persistent mute',{active,muted})
} catch(e){console.error(e.message.slice(0,500));process.exitCode=1}finally{await browser.close()}
