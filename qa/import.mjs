import {start,gameURL} from './base.mjs'
import {normalize,track,recordBottle,bottleCount} from '../src/save.js'
import assert from 'node:assert/strict'
const {browser,p,errors,capture}=await start(1130,765)
const button=n=>p.locator(`[data-act="${n}"]`).last(),go=n=>button(n).click()
const send=data=>p.locator('#fileInput').setInputFiles({name:'航海记录.tide',mimeType:'application/octet-stream',buffer:Buffer.from(data)})
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tidal.post.207-v1')))
let elapsed=0,long=0
async function confirm(data,cancel=false){
 const then=Date.now()
 await send(data)
 await button('importConfirm').waitFor({state:'visible'})
 long=Math.max(long,Date.now()-then);elapsed+=Date.now()-then
 await go(cancel?'dismiss':'importConfirm')
}
try{
 p.setDefaultTimeout(4200)
 await p.goto(gameURL)
 const broken=normalize()
 broken.ports[2].step=3
 let s=normalize()
 for(let i=0;i<13;i++){
  for(let j=0;j<3;j++)track(s,i,j,false,j===1?1:0)
  for(let j=3;j<5;j++)recordBottle(s,i,j,false,0)
 }
 s.paint=5;s.ornament=4;s.ending=true
 const full=JSON.stringify(s)
 await go('settings')
 for(const invalid of ['not my file',JSON.stringify({v:1,ports:[]}),JSON.stringify(broken),full.repeat(92)]){
  await send(invalid)
  await p.waitForFunction(()=>document.querySelector('#notices').innerText.includes('无法识别'))
  assert.equal(await button('importConfirm').count(),0)
 }
 await confirm(full,true)
 assert.equal(await state(),null)
 await go('settings');await confirm(full)
 for(let i=0;i<12;i++){
  if(i===1)await p.reload()
  const data=await state()
  assert.equal(data.cleared,13);assert.equal(data.paint,5);assert.equal(data.ornament,4)
  assert.equal(bottleCount(data),26)
  await go('settings')
  const pending=p.waitForEvent('download')
  await go('export')
  const download=await pending,stream=await download.createReadStream(),chunks=[]
  for await(const c of stream)chunks.push(c)
  const file=Buffer.concat(chunks)
  assert.deepEqual(JSON.parse(file),data)
  await confirm(file)
 }
 assert.deepEqual(errors,[])
 console.log('Passed 12 completed save round trips incl. download, import, 4 invalid files and cancel. Average read + dialog', Math.round(elapsed/14),'ms, slowest',long,'ms')
} catch(e){console.error(String(e));await capture('importIssue');process.exitCode=1}finally{await browser.close()}
