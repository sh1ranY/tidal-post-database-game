// Public browser APIs only. Playwright always starts with a fresh profile.
import {start,gameURL} from './base.mjs'
import assert from 'node:assert/strict'
import {labs} from '../src/labs/index.js'
import {parseSave} from '../src/save.js'
const {browser,p,capture,errors}=await start(1160,780)
const action=k=>p.locator(`[data-act="${k}"]:not([disabled])`).last()
const go=k=>action(k).click(),press=k=>p.keyboard.press(k)
const keyActivate=async k=>{await action(k).focus();await press('Enter')}
const wait=s=>p.waitForSelector(s)
const pos=async k=>assert.equal(await p.getAttribute('#app','data-scene'),k)
const first=labs[0][0]
let step='Reduced motion'
try{
 p.setDefaultTimeout(6500)
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.goto(gameURL)
 await wait('body.reduced')
 await go('settings')
 assert.equal(await action('setting:motion').getAttribute('aria-checked'),'false')
 await keyActivate('setting:easy')
 await press('Escape')
 await keyActivate('start');await pos('brief')
 await keyActivate('sail');await pos('sail')
 step='WebGL context lost'
 await go('auto');await p.waitForFunction(()=>Number(document.querySelector('#mailCount').textContent)>0)
 const canLose=await p.evaluate(()=>{
  const gl=document.querySelector('#ocean')?.getContext('webgl2')
  const ext=gl?.getExtension('WEBGL_lose_context')
  if(ext)ext.loseContext()
  return !!ext
 })
 if(canLose){
  await wait('body.paperSea')
  await wait('.dialog')
  const before=await p.locator('#mailCount').textContent()
  assert.ok(Number(before)>0)
  await p.waitForTimeout(850)
  assert.equal(before,await p.locator('#mailCount').textContent())
  await press('Escape')
  await p.waitForFunction(x=>Number(document.querySelector('#mailCount').textContent)>x,Number(before))
 }
 step='Keyboard, dialog, undo and resumption'
 await press('Escape');await keyActivate('skip');await pos('desk')
 await keyActivate('p:m:'+first.route[0])
 await press('z')
 assert(await p.locator('[data-act="p:undo"]').isDisabled())
 await press('h');await wait('.dialog')
 assert.equal(await p.locator('.dialog a[href]').count(),0)
 await p.locator('.fieldCard summary').click()
 assert(await p.locator('.fieldCard p').isVisible())
 await p.locator('.fieldCard summary').click()
 await press('Shift+Tab')
 assert(await p.evaluate(()=>!!document.activeElement.closest('.dialog')))
 await press('Tab');assert(await p.evaluate(()=>!!document.activeElement.closest('.dialog')))
 await press('Escape')
 for(const k of first.route)await keyActivate('p:m:'+k)
 await p.reload()
 assert(await p.locator('body.reduced').count())
 await keyActivate('start');await keyActivate('puzzle:0')
 await keyActivate('p:check');await wait('.success')
 step='Private session without local persistence'
 await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Storage unavailable','SecurityError')}}))
 await p.reload();await go('start');await go('skip')
 for(const k of first.route)await go('p:m:'+k)
 await go('p:check');await go('p:next')
 await go('p:menu');await go('settings')
 assert.match(await p.locator('.dialog').innerText(),/不能自动保存/)
 const download=p.waitForEvent('download')
 await go('export')
 const stream=await (await download).createReadStream(),chunks=[]
 for await(const b of stream)chunks.push(b)
 const saved=parseSave(Buffer.concat(chunks).toString())
 assert.equal(saved.ports[0].step,1)
 assert.equal(saved.ports[0].solo,1)
 assert.deepEqual(errors,[])
 console.log('PASS',JSON.stringify({canLose,keyboard:true,reducedMotion:true,privateExport:true}))
}catch(e){console.error(step,e.message.slice(0,680));await capture('compat-'+(process.env.PW_BROWSER||'chrome'));process.exitCode=1}finally{await browser.close()}
