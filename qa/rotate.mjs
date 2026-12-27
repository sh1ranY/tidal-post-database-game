import {start,gameURL} from './base.mjs'
import assert from 'node:assert/strict'
const {browser,p,capture,errors}=await start(1145,751,{touch:true})
const button=k=>p.locator(`[data-act="${k}"]:not([disabled])`).last()
const click=k=>button(k).tap()
const layouts=[[1366,768],[768,1024],[1024,768],[1180,820],[920,900],[834,1194],[844,390],[414,896],[667,375],[375,667],[320,568],[900,600],[1440,900]]
let place='',findings=[]
const check=async (name,selectors)=>{
 place=name
 for(const [width,height] of layouts){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(120)
  const issues=await p.evaluate(selectors=>{
   let out=[]
   for(const s of selectors){
    const n=document.querySelector(s)
    if(!n){out.push([s,'absent']);continue}
    if(getComputedStyle(n).display==='none')continue
    const r=n.getBoundingClientRect()
    if(r.right>innerWidth+1||r.left<-1||r.top<-1||r.bottom>innerHeight+1)out.push([s,...[r.left,r.right,r.top,r.bottom].map(Math.round)])
    else if(n.tagName==='BUTTON'&&!n.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2)))out.push([s,'occluded'])
   }
   return out
  },selectors)
  if(issues.length){
   findings.push([name,width,height,issues])
   await capture('bounds-'+name+width,160)
  }
 }
}
try{
 p.setDefaultTimeout(5000)
 await p.goto(gameURL)
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.reload()
 await check('home',['.departure','.route-tag','.shortcuts','[data-act="album"]','.meet','[data-act="settings"]'])
 await click('settings');await check('settings',['.dialog']);await p.keyboard.press('Escape')
 await click('ledger')
 await check('book',['.folio','.joblist'])
 await click('home');await click('chart');await click('port:8')
 await check('chart',['.chartview','.chartside'])
 assert.equal(await button('port:8').getAttribute('aria-pressed'),'true')
 await click('trial:8');await click('puzzle:0')
 await check('desk',['.work','[data-act="p:check"]','[data-act="p:hint"]'])
 await p.keyboard.press('Escape');await click('home')
 await click('chart');await click('signals');await click('gatego')
 await check('gates',['.radioCase','.channelSigns','#crossGate','.sailbadge','[data-act="pause"]'])
 await click('boost')
 await p.waitForSelector('.verdict')
 await check('feedback',['.radioCase','.channelSigns','#crossGate','.sailbadge','[data-act="pause"]'])
 await click('pause');await click('chart');await click('home')
 await click('start');await click('sail')
 await check('sail',['.sailbadge','.routemeter','[data-act="left"]','[data-act="right"]','#boost','#auto','[data-act="pause"]'])
 assert.deepEqual(errors,[])
 console.log('Layout sample',layouts.length,'sizes and 8 screens',JSON.stringify(findings))
 if(findings.length)process.exitCode=1
}catch(e){console.error(place,e.message.slice(0,420));process.exitCode=1}finally{await browser.close()}
