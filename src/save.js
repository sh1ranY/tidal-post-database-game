import {range,clamp,sum} from './math.js'
import {goalFor} from './voyage.js'
import {skins} from './ports.js'
const slot='tidal.post.207-v1'
const num=(n,max=1e7)=>Number.isFinite(n)&&n>=0&&n<=max?Math.floor(n):0
const bit=(x,def=false)=>typeof x==='boolean'?x:def
const obj=o=>o&&typeof o==='object'?o:{}
export function stars(s,i){
 const p=s.ports[i];return [p.step>=3,p.bestMail>=goalFor(i),p.solo===7]
}
export function total(s){return sum(s.ports.map((p,i)=>stars(s,i).filter(Boolean).length))}
export const unlocked=(s,skin)=>total(s)>=skins[skin][3]
export function normalize(source={}){
 const o=obj(source),pf=obj(o.prefs)
 let out={
  v:1,beaconScore:num(o.beaconScore),beaconCount:num(o.beaconCount,10),ornament:num(o.ornament,4),seen:bit(o.seen),ending:bit(o.ending),paint:num(o.paint,skins.length-1),high:num(o.high),bestRun:num(o.bestRun),stamp:num(o.stamp,9e12),cleared:0,
  prefs:{sound:bit(pf.sound,true),fx:bit(pf.fx,true),music:bit(pf.music,true),motion:bit(pf.motion,!(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)),easy:bit(pf.easy),detail:bit(pf.detail,true),timed:bit(pf.timed,true)},
  ports:range(13,i=>{
   let p=obj(o.ports?.[i])
   const d=obj(p.draft)
   const draft=Number.isInteger(d.j)&&d.j>=0&&d.j<3&&Array.isArray(d.ops)&&d.ops.length<=100&&d.ops.every(x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,12}(:[a-zA-Z0-9_-]{1,12})?$/.test(x))?{j:d.j,ops:d.ops,errors:num(d.errors),revealed:bit(d.revealed)}:null
   return {draft,step:num(p.step,3),arrived:bit(p.arrived),bestMail:num(p.bestMail,18),bestScore:num(p.bestScore),fail:range(5,j=>num(p.fail?.[j])),bottles:num(p.bottles,3),recheck:num(p.recheck,31),assisted:num(p.assisted,7),solo:num(p.solo,7),sailed:num(p.sailed),elapsed:num(p.elapsed,9999999),bestTime:num(p.bestTime,9999999)}
  })
 }
 for(const p of out.ports){
  if(p.step>0)p.arrived=true
  if(p.step<3)break
  out.cleared++
 }
 if(!unlocked(out,out.paint))out.paint=0
 if(bottleCount(out)<relics[out.ornament][1])out.ornament=0
 return out
}
export const parseSave=t=>{
 const raw=JSON.parse(t)
 if(!raw||raw.v!==1||!Array.isArray(raw.ports)||raw.ports.length!==13||!raw.ports.every(p=>p&&typeof p.step==='number'&&p.step>=0&&p.step<=3&&Number.isInteger(p.step)))throw new Error('不是潮汐邮局的存档')
 const first=raw.ports.findIndex(p=>p.step<3)
 if(first>=0&&raw.ports.slice(first+1).some(p=>p.step!==0))throw new Error('主线进度不连续')
 return normalize(raw)
}
export function readSave(){
 try{return normalize(JSON.parse(localStorage.getItem(slot)||'{}'))}catch{return normalize()}
}
export function persist(s){
 s.stamp=Date.now()
 try{localStorage.setItem(slot,JSON.stringify(s));return true}catch{return false}
}
export function track(s,i,j,assisted=false,errors=0,seconds=0){
 const p=s.ports[i];p.arrived=true
 p.fail[j]+=errors
 if(assisted||errors)p.recheck|=1<<j;else p.recheck&=~(1<<j)
 if(assisted)p.assisted|=1<<j
 else p.solo|=1<<j
 if(i===s.cleared&&p.step===j)p.step++
 if(p.step===3&&s.cleared===i)s.cleared++
 if(j===2&&seconds>0&&(!p.bestTime||p.bestTime>seconds))p.bestTime=seconds
 return stars(s,i)
}
export const relics=[['无挂饰',0],['瓶中信',1],['水手星',6],['新月灯',13],['极光之冠',26]]
export const bottleCount=s=>sum(s.ports.map(p=>(p.bottles&1)+((p.bottles>>1)&1)))
export function recordBottle(s,i,j,assisted,errors){
 const p=s.ports[i]
 p.fail[j]+=errors
 if(assisted||errors)p.recheck|=1<<j;else p.recheck&=~(1<<j)
 p.bottles|=1<<(j-3)
}
export function recordRun(s,i,run){
 const p=s.ports[i];p.arrived=true;p.sailed++
 if(!run.assisted){
  p.bestMail=Math.max(p.bestMail,run.cargo)
  p.bestScore=Math.max(p.bestScore,run.score)
 }
}
export function exportSave(s){
 const blob=new Blob([JSON.stringify(s)],{type:'application/octet-stream'})
 const url=URL.createObjectURL(blob)
 let a=document.createElement('a');a.download='潮汐邮局-'+new Date().toISOString().slice(0,10)+'.tide';a.href=url;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),8000)
}

