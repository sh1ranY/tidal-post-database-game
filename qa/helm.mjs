// Play the actual controls in the generated file. No game script injection.
import {start,gameURL} from './base.mjs'
import {Voyage} from '../src/voyage.js'
import {normalize,recordBottle,bottleCount,stars} from '../src/save.js'
import assert from 'node:assert/strict'
const opts=new Set(process.argv.slice(2)),mobile=opts.has('phone'),software=opts.has('software')
const [width,height]=mobile?[390,844]:[1366,817]
const {browser,p,errors,capture}=await start(width,height,{touch:mobile,args:software?['--disable-webgl']:[]})
const button=k=>p.locator(`[data-act="${k}"]`).last()
const click=k=>mobile?button(k).tap():button(k).click()
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tidal.post.207-v1')))
const shot=(nm,ms=470)=>capture('wheel'+(mobile?'M':'D')+(software?'P':'')+nm,ms)
const seq=new Voyage(0,2071,()=>{}).events.map(e=>e.mail)
let stage='intro',target=0
try{
 p.setDefaultTimeout(5900)
 await p.goto(gameURL)
 await shot('title',1250)
 await click('dock')
 assert(await button('relic:1').isDisabled())
 await click('home')
 let s=normalize()
 for(let i=0;i<13;i++)for(let j=3;j<5;j++)recordBottle(s,i,j,false,0)
 s.ornament=4
 await click('settings')
 await p.locator('#fileInput').setInputFiles({name:'委托.tide',mimeType:'application/octet-stream',buffer:Buffer.from(JSON.stringify(s))})
 await click('importConfirm');await click('dock')
 assert.equal(bottleCount(await state()),26)
 for(let n=1;n<=4;n++){
  await click('relic:'+n)
  await shot('bow'+n)
  assert.equal((await state()).ornament,n)
 }
 if(!software){
  stage='turntable'
  await click('turn:1')
  await p.keyboard.press('ArrowRight')
  await shot('turn')
  const y=height*(mobile?.26:.56),x=width*(mobile?.5:.68)
  await p.mouse.move(x,y)
  await p.mouse.down()
  await p.mouse.move(x+width*.231,y,{steps:12})
  await p.mouse.up()
  await shot('drag')
 }else assert(await button('turn:1').isHidden())
 await click('home')
 await click('start');await click('sail')
 await p.keyboard.press('p');await p.waitForSelector('.dialog')
 const bar=()=>p.locator('#travelbar').getAttribute('style')
 const before=await bar()
 await p.waitForTimeout(1060);assert.equal(await bar(),before)
 await p.keyboard.press('p')
 stage='navigation'
 for(let i=0;i<seq.length;i++){
  const goal=seq[i]
  if(i===4)await (mobile?click('boost'):p.keyboard.press('Space'))
  if(i===8&&mobile){
   const x=width*.5+goal*width*.315
   await p.touchscreen.tap(x,height*.549);target=goal
  }else{
   while(target!==goal){
    const k=Math.sign(goal-target)
    if(mobile)await click(k<0?'left':'right')
    else await p.keyboard.press(k<0?i%2?'ArrowLeft':'a':i%2?'d':'ArrowRight')
    target+=k
   }
  }
  if(i===1)await shot('steer',165)
  if(i===5)await shot('power',188)
  stage='mail '+(i+1)
  await p.waitForFunction(j=>Number(document.getElementById('mailCount')?.textContent)>=j,i+1)
  if(i===4)assert((await p.locator('#sailPower').textContent()).includes('×'))
 }
 await p.waitForSelector('.landreport',{timeout:15000})
 const score=await state()
 assert.equal(score.ports[0].bestMail,12)
 assert(stars(score,0)[1])
 await shot('arrive')
 console.log('Manual full capture + turn + boost',width,score.ports[0].bestScore)
 stage='night sailing'
 await click('chart');await click('night');await click('nightgo')
 await shot('night',4800)
 await p.waitForSelector('.landreport',{timeout:97000})
 const n=await state()
 assert(n.high>0);assert.equal(n.ports[0].sailed,1)
 await shot('nightEnd')
 await click('nightgo');await p.keyboard.press('Escape')
 await click('chart');await click('home')
 await shot('afterExit')
 assert.deepEqual(errors,[])
 console.log('PASS night',n.high,n.bestRun)
}catch(e){
 console.error(stage,String(e).slice(0,660));await shot('problem').catch(()=>{});process.exitCode=1
}finally{await browser.close()}
