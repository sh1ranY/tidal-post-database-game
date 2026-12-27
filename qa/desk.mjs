import {start,gameURL} from './base.mjs'
import {labs} from '../src/labs/index.js'
import assert from 'node:assert/strict'
const [sz='d',w='1280',h='792',jump='0',n='6']=process.argv.slice(2)
const {browser,p,capture,errors}=await start(+w,+h,{touch:+w<550})
try{
 p.setDefaultTimeout(4500)
 const c=async a=>p.locator(`[data-act="${a}"]:not([disabled])`).last().click()
 const shot=async name=>{await capture('desk'+sz+name,320)}
 await p.goto(gameURL)
 const j=Number(jump),cnt=Number(n)
 if(j){
  await p.evaluate(k=>{
   const s={v:1,ports:Array.from({length:13},(_,i)=>({step:i<Math.floor(k/3)?3:i===Math.floor(k/3)?k%3:0,arrived:i<=Math.floor(k/3)})),prefs:{motion:false,sound:false}}
   localStorage.setItem('tidal.post.207-v1',JSON.stringify(s))
  },j)
  await p.reload()
 }
 await c('start');await c(j?'puzzle:'+j%3:'skip')
 for(let i=j;i<j+cnt;i++){
  let lab=labs.flat()[i];console.log(i+1,lab.title)
  if(!i){
   await shot('a')
   await c('p:m:1');await c('p:check')
   await shot('b')
   if(await p.locator('#modal .dialog').count())await c('dismiss')
   await p.reload();await c('start');await c('puzzle:0')
   assert.equal(await p.locator('#board .chosen').count(),1)
   await c('p:undo')
  }
  for(let a of lab.route)await c('p:m:'+a)
  await shot(String(i+1))
  const measure=await p.evaluate(()=>{const b=document.querySelector('#board'),h=document.querySelector('.work');return [b.scrollWidth-b.clientWidth,h.scrollWidth-h.clientWidth,h.scrollHeight-h.clientHeight,b.innerText.includes('SQLite')]})
  console.log('measures',measure)
  await c('p:check')
  if(!await p.locator('.success').count())throw Error('Miss: '+await p.locator('#reply').textContent())
  if(!i)await shot('c')
  await c('p:next')
  if(i%3===2&&i<j+cnt-1){
   await c('go:'+Math.floor((i+1)/3));await c('skip')
  }
 }
 console.log('done',errors)
}finally{await browser.close()}

