// Exercise the shipped file, no test hooks inside the game or persistent browser profile.
import {start,gameURL} from './base.mjs'
import {labs} from '../src/labs/index.js'
import {ports,fieldNotes} from '../src/ports.js'
import {total} from '../src/save.js'
import {strict as assert} from 'node:assert'
const modes=new Set(process.argv.slice(2)),on=k=>modes.has(k)
const [w,h]=on('phone')?[390,844]:on('tiny')?[320,630]:[1260,778]
const {browser,p,errors,capture}=await start(w,h,{touch:w<550,args:on('software')?['--disable-webgl']:[]})
const where=async()=>await p.evaluate(()=>document.querySelector('#app').dataset.scene)
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tidal.post.207-v1')))
const btn=key=>p.locator(`[data-act="${key}"]:not(:disabled)`).last()
const waitScene=async(name,timeout=6000)=>p.waitForSelector(`#app[data-scene="${name}"]`,{timeout})
const click=async key=>{
 if(w<550)await btn(key).tap()
 else await btn(key).click()
}
const image=async(id,delay=420)=>{if(on('shots'))await capture((w<550?'mobile':'trip')+(on('software')?'safe':'')+id,delay)}
const n=async(selector)=>p.locator(selector).count()
const visible=async(selector)=>p.locator(selector).isVisible()
const hasWords=async(sel,text)=>assert((await p.locator(sel).innerText()).includes(text),sel+' missing '+text)
let elapsed=Date.now(),nMoves=0,sails=0,done=0,nChecks=0,active='boot'
const step=(message)=>console.log(Math.floor((Date.now()-elapsed)/1000)+'s',message)
const verifySize=async target=>{
 let bad=await p.evaluate(target=>{
  let b=document.querySelector(target)
  return b&&b.scrollWidth-b.clientWidth>3?[b.scrollWidth,b.clientWidth]:null
 },target)
 if(bad)throw Error([active,target,'horizontal overflow',...bad].join(' '))
}
const gameStep=async a=>{nMoves++;await click('p:m:'+a)}
try{
 p.setDefaultTimeout(7000)
 if(on('noWasm'))await p.addInitScript(()=>{globalThis.WebAssembly=undefined})
 await p.goto(gameURL)
 await waitScene('home')
 assert.equal(await state(),null)
 await image('Title',940)
 await click('guide')
 await hasWords('.dialog','三道')
 await click('dismiss')
 await click('chart');await waitScene('chart')
 await click('port:8')
 await click('trial:8')
 await click('puzzle:0')
 for(const a of labs[8][0].route)await gameStep(a)
 await click('p:check');assert(await visible('#modal .success'))
 assert(!(await state())?.cleared)
 await click('dismiss')
 await p.keyboard.press('Escape');await click('home')
 await click('start')
 for(let i=0;i<13;i++){
  active=ports[i].week
  await waitScene('brief')
  await hasWords('.envelope-panel h1',ports[i].name)
  await image('Land'+i)
  await verifySize('.envelope-panel')
  if(on('sail')||on('sample')&&i===0){
   await click('sail');await waitScene('sail')
   if(i===0){
    await p.keyboard.press('ArrowLeft');await p.keyboard.press('d')
    await click('pause');await hasWords('.dialog','暂停')
    await p.waitForTimeout(425);await p.keyboard.press('Escape')
   }
   await click('auto')
   if(on('shots')){
    await p.waitForTimeout(5600)
    await image('Sail'+i)
   }
   await waitScene('arrival',85000)
   let record=await state()
   assert.equal(record.ports[i].sailed,1)
   assert.equal(record.ports[i].bestMail,0)
   await hasWords('.landreport','本趟收信不计航行星')
   assert.equal(await p.locator('.runscore>div:first-child b').innerText(),[12+Math.floor(i/2),12+Math.floor(i/2)].join(' / '))
   await click('puzzle:0')
   sails++
  }else await click('skip')
  for(let j=0;j<3;j++){
   const lab=labs[i][j];active=ports[i].week+' #'+(1+j)+' '+lab.title
   await waitScene('desk')
   await hasWords('.labHeading',lab.title);await verifySize('.work')
   if(i===12){
    const lap=await p.locator('#lap').textContent();assert.match(lap,/^\d+:\d{2}$/)
    if(!j){
     await click('p:menu')
     await p.waitForTimeout(1300)
     assert.equal(await p.locator('#lap').textContent(),lap)
     await click('dismiss')
    }
   }
   if(on('wrongs')){
    await click('p:check');nChecks++
    assert(!(await visible('.success')))
    if(await n('#modal .dialog'))await click('dismiss')
    assert((await p.locator('#reply').textContent()).length>2)
    await click('p:hint')
    await hasWords('#modal',lab.hint)
    await click('dismiss')
    await gameStep(lab.route[0]==='p:0'?lab.route[1]:lab.route[0])
    await click('p:undo')
    await gameStep(lab.route[0]==='p:0'?lab.route[1]:lab.route[0])
    await click('p:reset')
   }
   if(i===1&&j===0){
    await click('p:hint');await click('p:solution')
    await hasWords('#modal',lab.solve)
    await click('dismiss')
   }
   for(const [k,a] of lab.route.entries()){
    await gameStep(a)
    if(i===1&&j===0&&k===2){
     await p.reload();await click('start');await click('puzzle:0')
     assert.equal(await n('#board .routewire'),1)
     assert.equal(await n('.socket.chosen'),1)
     await hasWords('.underKeys','已看步骤')
    }
   }
   if(lab.sql){
    await hasWords('.readout',on('noWasm')?'本地推演':'SQLite')
   }
   await verifySize('#board');await verifySize('.work')
   await click('p:check')
   if(!await visible('#modal .success'))throw Error('Incorrect: '+await p.locator('#reply').textContent())
   await hasWords('.explain',lab.why)
   const note=p.locator('#modal .success .fieldCard')
   assert.equal(await note.getAttribute('data-port'),String(i))
   assert.equal(await note.locator('p').textContent(),fieldNotes[i][1])
   assert.equal(await p.locator('#modal a[href]').count(),0)
   let s=await state()
   assert.equal(s.ports[i].step,j+1)
   assert.equal(s.cleared,i+(j===2?1:0))
   assert.equal(!!s.ports[i].draft,false)
   if(on('wrongs'))assert(s.ports[i].fail[j]>0)
   await click('p:next');done++
  }
  await waitScene('letter')
  await hasWords('.postcard',ports[i].to)
  if(i<12)await hasWords('.letterfoot','手动最佳 0 封')
  await verifySize('.letterfoot')
  await image('Letter'+i)
  step(ports[i].week+' '+ports[i].name+' delivered')
  if(i!==12)await click('go:'+(i+1))
 }
 assert.equal(total(await state()),25)
 await click('ending');await waitScene('finale')
 await image('Final',980)
 await click('album');await waitScene('album')
 assert.equal(await n('.stampBox.inked'),13)
 await image('Album')
 await click('read:1');await click('revisit:1');await click('single:0')
 for(const a of labs[1][0].route)await gameStep(a)
 await click('p:check');await click('p:next');await waitScene('brief')
 assert.equal(total(await state()),26)
 await click('chart');await click('home');await click('dock')
 await click('paint:5');await click('apply:5')
 assert.equal((await state()).paint,5)
 await p.reload();await waitScene('home')
 await hasWords('.departure','重游')
 assert((await state()).ending)
 await click('settings')
 let pending=p.waitForEvent('download')
 await click('export')
 let download=await pending,steam=await download.createReadStream(),buf=[]
 for await(const b of steam)buf.push(b)
 let data=JSON.parse(Buffer.concat(buf))
 assert.equal(data.cleared,13)
 await p.locator('#fileInput').setInputFiles({name:'test.tide',mimeType:'application/octet-stream',buffer:Buffer.concat(buf)})
 await btn('importConfirm').waitFor({state:'visible'})
 await hasWords('.dialog','载入存档')
 await click('importConfirm')
 await waitScene('home')
 assert.equal((await state()).ports[1].solo,7);assert.equal((await state()).paint,5)
 assert.equal(errors.length,0,'Browser errors')
 assert.equal(done,39)
 step(JSON.stringify({done,nMoves,nChecks,sails,w,h,errors,stars:total(await state()),exportImport:'pass',trial:'pass',replay:'pass'}))
}catch(e){
 console.error(active,await where().catch(()=>''),String(e).slice(0,880))
 await capture('fail-'+active.split(' ')[0]+'-'+w,100).catch(()=>null)
 console.error((await p.locator('#app').innerText()).slice(-450))
 process.exitCode=1
}finally{await browser.close()}
