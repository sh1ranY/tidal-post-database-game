// Visual review at chosen sizes, with fixtures in a brand new browser profile.
import {start,gameURL} from './base.mjs'
import {normalize,track,recordBottle,recordRun} from '../src/save.js'
import assert from 'node:assert/strict'
const [prefix='study',w='1340',h='814',range='home,chart,1,2,3,4,5,6,7,8,9,10,11,12,13,end',mode='webgl',scale='1']=process.argv.slice(2)
const {browser,p,capture,errors}=await start(+w,+h,{scale:+scale,touch:+w<600,args:mode.startsWith('paper')?['--disable-webgl']:[]})
const click=key=>p.locator(`[data-act="${key}"]:not([disabled])`).last().click()
try{
 p.setDefaultTimeout(5200)
 await p.goto(gameURL)
 await p.waitForSelector('#app[data-scene="home"]')
 assert.equal(await p.locator('body.paperSea').count(),mode.startsWith('paper')?1:0)
 const s=normalize()
 for(let i=0;i<13;i++){
  for(let j=0;j<3;j++)track(s,i,j,false,j===0?1:0,i===12&&j===2?239:0)
  for(let j=3;j<5;j++)recordBottle(s,i,j,false,0)
  recordRun(s,i,{cargo:12+Math.floor(i/2),score:1230,assisted:false})
 }
 s.ornament=4;s.paint=+process.env.PAINT||0;s.ending=true;s.prefs.sound=false;s.prefs.motion=!mode.endsWith('still')
 let seeded=false
 for(const key of range.split(',')){
  const k=Number.parseInt(key,10)
  const stop=(name,ms=610)=>capture(prefix+name,ms)
  if(key==='home'){await stop('cover',1290);continue}
  if(!seeded&&key!=='chart'&&key!=='book'){
   await p.evaluate(save=>localStorage.setItem('tidal.post.207-v1',JSON.stringify(save)),s)
   await p.reload();seeded=true
  }
  if(key==='chart'){await click('chart');await stop('map');await click('home');continue}
  if(key==='book'){await click('ledger');await stop('book');await click('home');continue}
  if(key==='dock'){await click('dock');await stop('dock');await click('home');continue}
  if(key==='end'){
   await click('album');await stop('stamps');await click('ending');await stop('ending',1640)
   await stop('ending2',1980);await click('home');continue
  }
  if(k>0&&k<=13){
   await click('chart');await click('port:'+(k-1))
   await click('revisit:'+(k-1))
   await stop('island'+k)
   if(key.includes('s')){
    await click('sail')
    await click('auto')
    const ms=Number(key.split('s')[1])||6050
    await stop('sail'+k,ms)
    await stop('sailB'+k,1540)
    await click('pause')
   }else if(key.includes('l')){
    await click('puzzle:0')
    await stop('lab'+k)
    await click('p:menu');await click('home');continue
   }
   await click('chart');await click('home')
  }
 }
 console.log('rendered',range,widthHeight(),errors)
 assert.deepEqual(errors,[])
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close()}
function widthHeight(){return [Number(w),Number(h)]}
