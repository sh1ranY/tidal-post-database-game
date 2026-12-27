import {start,gameURL} from './base.mjs'
import assert from 'node:assert/strict'
import {signalRoute} from '../src/signals.js'
const [name='test',w='1280',h='792',opt='']=process.argv.slice(2)
const mobile=+w<600||+h<500
const {browser,p,capture,errors}=await start(+w,+h,{touch:mobile,args:opt==='software'?['--disable-webgl']:[]})
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tidal.post.207-v1')))
const button=k=>p.locator(`[data-act="${k}"]:not([disabled])`).last()
const click=k=>mobile?button(k).tap():button(k).click()
const shot=(s,ms=480)=>capture('radio'+name+s,ms)
const submit=()=>mobile?click('boost'):p.keyboard.press('Space')
const manifest=()=>p.locator('.radioCase h3').innerText()
const labels=()=>p.locator('.channelLabel>b').allTextContents()
let stage=0
const bounds=async()=>{
 let list=await p.evaluate(()=>{
  const visible=[...document.querySelectorAll('.channelLabel,.radioCase,.radioCase p,.radioCase h3,.radioCase>div:first-child,#crossGate,.sailbadge')]
  return visible.map(n=>[n.className,n.scrollWidth-n.clientWidth,Math.ceil(n.getBoundingClientRect().right)-innerWidth]).filter(([,w,x])=>w>3||x>1)
 })
 assert.equal(list.length,0,JSON.stringify(list))
}
try{
 p.setDefaultTimeout(5350)
 await p.goto(gameURL);await click('chart');await shot('map')
 await click('signals');await shot('intro');await click('gatego')
 await shot('first',1530)
 await bounds()
 const prev=await manifest()
 const bonus=()=>p.locator('#clockBonus').textContent()
 await click('pause');const b=await bonus()
 await p.waitForTimeout(1146)
 assert.equal(b,await bonus())
 await click('reseed');assert.equal(await manifest(),prev)
 const log=[]
 for(let i=0;i<10;i++){
  stage=i+1
  const lane=i%3-1
  await bounds()
  assert.equal(Number(await p.locator('#gN').innerText()),i+1)
  log.push([await manifest(),await labels(),lane])
  await click('lane:'+lane)
  assert.equal(await button('lane:'+lane).getAttribute('aria-pressed'),'true')
  if(i===1)await shot('pick',1771)
  await submit();await p.waitForSelector('.verdict')
  await bounds()
  if(i<2)await shot('result'+i)
  await submit()
 }
 await p.waitForSelector('.radioEnd');await shot('firstscore')
 const seed=Number((await p.locator('.landreport>small').innerText()).match(/\d{6}$/)[0])
 const course=signalRoute(seed)
 let correct=0
 for(let [i,c] of course.entries()){
  assert.equal(log[i][0].replace(/\s+/g,''),c.manifest.replace(/\s+/g,''));assert.deepEqual(log[i][1],c.signs)
  if(c.lane===log[i][2])correct++
 }
 const s=await state()
 assert.equal(s.beaconCount,correct);assert.equal(s.high,0);assert.equal(s.cleared,0)
 assert.equal(await p.locator('.radioReview button').count(),10-correct)
 stage='replay'
 await click('reseed')
 for(let [i,c] of course.entries()){
  stage='replay '+i
  assert.deepEqual(await labels(),c.signs)
  if(mobile)await click('lane:'+c.lane)
  else await p.keyboard.press(String(c.lane+2))
  if(i===1){await p.keyboard.press('Escape');await click('dismiss')}
  await submit();await p.waitForSelector('.verdict.ok')
  if(i===0)await shot('perfect')
  await submit()
 }
 await p.waitForSelector('.radioEnd')
 assert.equal((await state()).beaconCount,10)
 assert((await state()).beaconScore>=1370)
 await shot('best');await click('gatego')
 await click('pause');await click('chart');await click('home');await p.reload()
 await click('chart');await click('signals')
 assert((await p.locator('.dialog').innerText()).includes('10 / 10'))
 assert.deepEqual(errors,[])
 console.log('PASS signal',w,h,seed,'hits',correct,'then 10, saved', (await state()).beaconScore)
}catch(e){console.error(stage,String(e).slice(0,465));await shot('fail').catch(()=>{});process.exitCode=1}finally{await browser.close()}
