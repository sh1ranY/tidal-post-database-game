// Clean full run in a new profile. Only public keyboard controls and UI clicks,
// no writing progress and no custom hooks. The route planner has the same seed.
import {start,gameURL} from './base.mjs'
import {Voyage} from '../src/voyage.js'
import {labs} from '../src/labs/index.js'
import {bottles} from '../src/labs/bottles.js'
import {total,bottleCount,stars} from '../src/save.js'
import {ports} from '../src/ports.js'
import assert from 'node:assert/strict'
const {browser,p,errors,capture}=await start(1340,817)
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tidal.post.207-v1')))
const button=k=>p.locator(`[data-act="${k}"]:not([disabled])`).last()
const hit=k=>button(k).click()
const wait=scene=>p.waitForSelector(`#app[data-scene="${scene}"]`)
const then=Date.now()
const info=(...s)=>console.log(Math.round((Date.now()-then)/1000)+'s',...s)
let where='begin',issued=0,mail=0,actions=0,beacons=0
async function solve(l){
 where=l.title
 for(let op of l.route){await hit('p:m:'+op);actions++}
 await hit('p:check')
 await p.waitForSelector('.success')
 assert((await p.locator('.success').innerText()).includes(l.why))
 await hit('p:next')
}
try{
 p.setDefaultTimeout(6400)
 await p.goto(gameURL);await wait('home')
 assert.equal(await state(),null)
 assert.equal(await p.locator('body.paperSea').count(),0)
 await hit('start')
 for(const [i,port] of ports.entries()){
  await wait('brief')
  await hit('sail');await wait('sail')
  const plan=new Voyage(i,2071+713*i,()=>{})
  let lane=0
  for(let [k,event] of plan.events.entries()){
   where=port.week+' letter '+(k+1)
   if(k===4||k===11){
    await p.keyboard.press('Space')
    beacons++
   }
   while(event.mail!==lane){
    const delta=Math.sign(event.mail-lane)
    await p.keyboard.press(delta<0?'ArrowLeft':'ArrowRight')
    issued++
    lane+=delta
   }
   if(i===9&&[0,2,4,6,9,13].includes(k))await capture('fullWhale'+k,120)
   if(i===7&&k===5||i===12&&k===4)await capture('fullIsland'+i,140)
   await p.waitForFunction(n=>Number(document.getElementById('mailCount')?.innerText)>=n,k+1,{timeout:9990})
   mail++
  }
  await wait('arrival')
  let s=await state()
  assert.equal(s.ports[i].bestMail,plan.events.length)
  assert.equal(s.ports[i].sailed,1)
  await hit('puzzle:0')
  for(let l of labs[i])await solve(l)
  await wait('letter')
  s=await state()
  assert.equal(s.cleared,i+1)
  assert.deepEqual(stars(s,i),[true,true,true])
  assert.equal(s.ports[i].recheck,0)
  assert.equal(await p.locator('.letterfoot .gold').count(),3)
  info(port.week,plan.events.length,'all letters, stars',total(s))
  if(i<12)await hit('go:'+(i+1))
 }
 await hit('ending');await wait('finale')
 await hit('home');await wait('home');await hit('ledger')
 for(let i=0;i<13;i++){
  await hit('ledger:'+i)
  for(let j=0;j<2;j++){
   await hit('take:'+i+':'+(j+3))
   await solve(bottles[i][j])
   await wait('ledger')
  }
 }
 await hit('ledger:12:again')
 assert.equal(await p.locator('.emptyLog').count(),1)
 await p.reload();await wait('home')
 const s=await state()
 assert.equal(s.cleared,13);assert.equal(s.ending,true)
 assert.equal(total(s),39);assert.equal(bottleCount(s),26);assert.equal(s.ornament,4)
 assert(s.ports.every(q=>q.bottles===3&&q.recheck===0&&q.assisted===0&&q.solo===7))
 await hit('album')
 assert.equal(await p.locator('.stampBox.inked').count(),13)
 await hit('ending');await wait('finale')
 const tally=await p.locator('.lastTally').innerText()
 assert.match(tally,/39 \/ 39 星/);assert.match(tally,/26 \/ 26 委托/)
 await capture('goldenFinale',1500)
 assert.deepEqual(errors,[])
 info('PASS FULL',JSON.stringify({mail,arrows:issued,boosts:beacons,actions,stars:total(s),bottles:bottleCount(s),errors}))
}catch(e){
 console.error(where,e.message.slice(0,430))
 await capture('fullIssue')
 process.exitCode=1
}finally{await browser.close()}
