import {start,gameURL} from './base.mjs'
import {fieldNotes} from '../src/ports.js'
import {bottles} from '../src/labs/bottles.js'
import {bottleCount} from '../src/save.js'
import {labs} from '../src/labs/index.js'
import assert from 'node:assert/strict'
const [lbl='d',w='1280',h='792',d='shots']=process.argv.slice(2)
const {browser,p,capture,errors}=await start(+w,+h,{touch:+w<600,args:d==='software'?['--disable-webgl']:[]})
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tidal.post.207-v1')))
const ctl=k=>p.locator(`[data-act="${k}"]:not([disabled])`).last()
const go=async k=>w<600?ctl(k).tap():ctl(k).click()
const pic=async k=>d==='none'?null:capture('log'+lbl+k,380)
const verify=async (q='#board')=>{
 let dims=await p.evaluate(q=>{let b=document.querySelector(q);return [b.scrollWidth-b.clientWidth,b.scrollHeight-b.clientHeight]},q)
 assert(dims[0]<4,`${q} width ${dims[0]}`)
}
let phase='intro'
try{
 p.setDefaultTimeout(5500)
 await p.goto(gameURL);await go('ledger');await pic('cover')
 await go('ledger:7')
 await go('take:7:1')
 assert.equal(await p.locator('.labHeading h2').textContent(),labs[7][1].title)
 await p.keyboard.press('Escape');await go('ledger:7')
 for(const [i,port] of bottles.entries()){
  await go('ledger:'+i)
  await verify('.folio');await verify('.joblist')
  for(const [k,l] of port.entries()){
   phase=i+':'+(k+3)+' '+l.title
   await go('take:'+i+':'+(k+3))
   assert.equal(await p.locator('.labHeading h2').textContent(),l.title)
   await verify('.work')
   if(k===1){
    await go('p:check')
    if(await p.locator('.dialog').count())await go('dismiss')
    assert((await p.locator('#reply').innerText()).length>0)
   }
   if(k===0&&i===0){
    await go('p:hint');await go('p:solution');await go('dismiss')
   }
   const move=async a=>go('p:m:'+a)
   await move(l.route[0]);await go('p:undo')
   for(let a of l.route)await move(a)
   await verify();await pic('step'+(i*2+k));await go('p:check')
   assert(await p.locator('.success').count(),phase)
   const note=p.locator('#modal .success .fieldCard')
   assert.equal(await note.getAttribute('data-port'),String(i))
   assert.equal(await note.locator('p').textContent(),fieldNotes[i][1])
   assert.equal(await p.locator('#modal a[href]').count(),0)
   await go('p:next')
   const s=await state()
   assert.equal(s.cleared,0);assert.equal(s.ports[i].arrived,false)
   assert.equal(bottleCount(s),i*2+k+1)
  }
  console.log('ok',i+1,port.map(l=>l.title))
 }
 await pic('all')
 assert.equal((await state()).ornament,4)
 await go('ledger:12:again')
 await pic('missed')
 assert.equal(await p.locator('.errRows .indexRow').count(),14)
 await go('take:0:3')
 for(const a of bottles[0][0].route)await go('p:m:'+a)
 await go('p:check');await go('p:next')
 assert.equal(await p.locator('.errRows .indexRow').count(),13)
 await p.reload();await go('dock');await pic('relic')
 assert.equal(await ctl('relic:2').count(),1)
 {
  await go('relic:2');await pic('relic2');assert.equal((await state()).ornament,2)
 }
 assert.equal(errors.length,0)
 console.log('PASS',lbl,'26 + replay')
} catch(e){
 console.error(phase,String(e).slice(0,600))
 await p.waitForTimeout(350)
 await pic('problem');process.exitCode=1
} finally {await browser.close()}

