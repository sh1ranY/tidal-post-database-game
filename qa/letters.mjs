// Use the regular .tide import flow to check the longest postcards on small screens.
import {start,gameURL} from './base.mjs'
import {normalize,track,recordRun} from '../src/save.js'
import {goalFor} from '../src/voyage.js'
import assert from 'node:assert/strict'
const [w=320,h=568]=process.argv.slice(2)
const {browser,p,capture,errors}=await start(+w,+h,{touch:true})
const hit=k=>p.locator(`[data-act="${k}"]`).last().tap()
const info=[]
try{
 const s=normalize()
 s.prefs.sound=false;s.prefs.motion=false
 for(let i=0;i<13;i++){
  for(let j=0;j<3;j++)track(s,i,j)
  recordRun(s,i,{cargo:12+Math.floor(i/2),score:1440,assisted:false})
 }
 await p.goto(gameURL)
 await hit('settings')
 await p.locator('#fileInput').setInputFiles({name:'测试.tide',mimeType:'application/octet-stream',buffer:Buffer.from(JSON.stringify(s))})
 await hit('importConfirm');await hit('album')
 for(let i=0;i<13;i++){
  await hit('read:'+i)
  const label=await p.locator('.letterfoot small').textContent()
  assert.equal(label,'手动最佳 '+s.ports[i].bestMail+' 封 · '+goalFor(i)+' 封得星')
  const [x,y]=await p.locator('.postcard').evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
  assert(x<3)
  if(y>1)info.push({island:i+1,scroll:y})
  if(i===10||i===12)await capture('card'+(process.env.PW_BROWSER||'chrome')+'-'+w+'-'+(i+1))
  await hit('album')
 }
 assert.deepEqual(errors,[])
 console.log('Pass 13 reread best scores',w,h,'scroll heights',JSON.stringify(info))
}finally{await browser.close()}
