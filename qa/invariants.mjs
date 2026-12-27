// Independent calculators use only visible question wording for the moving signal gates.
import {SignalRun,signalRoute} from '../src/signals.js'
import {labs} from '../src/labs/index.js'
import {bottles} from '../src/labs/bottles.js'
import {normalize,parseSave,total,recordBottle,bottleCount,track,stars} from '../src/save.js'
import {range} from '../src/math.js'
import assert from 'node:assert/strict'
import initSqlJs from 'sql.js'
const SQL=await initSqlJs(),db=new SQL.Database()
const scalar=s=>db.exec(s)[0].values[0][0]
const nums=s=>[...s.matchAll(/\d+/g)].map(x=>Number(x[0]))
function bySigns({week,manifest:m,ask:q}){
 const [a,b,c]=nums(m)
 switch(week){
 case 1:{
  let n=scalar('SELECT '+m)
  return n===null?'UNKNOWN':n?'TRUE':'FALSE'
 }
 case 2:{
  const kg=m.slice(m.indexOf('[')+1,-1).split(', ')
  return scalar('WITH data(kg) AS (VALUES '+kg.map(x=>'('+x+')').join(',')+') SELECT '+q.split(' 返回')[0]+' FROM data')
 }
 case 3:{
  const [first,next]=m.split('　→　')
  return first[3]===next[3]&&(first[0]==='W'||next[0]==='W')?'T'+a+' → T'+b:'无冲突'
 }
 case 4:return q.includes('已落盘')?c:a
 case 5:return Math.max(...[a,b,c].filter(x=>x<=nums(q)[0]))
 case 6:{
  let rounds=0
  for(let i=a;i>0;i-=b-2)rounds++
  return rounds
 }
 case 7:return m.includes('无')?a+a+a:a*4
 case 8:return m[0]==='('?1:nums(q).length
 case 9:{
  const t=nums(q)[0]
  for(let i=t;i<t+16;i++)if([a,b,c].includes(i%16))return i%16
  throw Error('clockwise successor missing')
 }
 case 10:return q.includes('支持度')?a:q[0]==='橘'?c:b
 }
}
const diversity=range(10,()=>new Set())
for(let seed=1;seed<=2000;seed++){
 const route=signalRoute(seed)
 assert.equal(route.length,10);assert.equal(new Set(route.map(g=>g.week)).size,10)
 for(const g of route){
  const ans=String(bySigns(g))
  assert.equal(g.signs[g.lane+1],ans,JSON.stringify(g))
  diversity[g.week-1].add(g.manifest+g.ask)
 }
}
assert(diversity.every(s=>s.size>=12))
for(const seed of range(75)){
 const calls=[],v=new SignalRun(seed,(n,x)=>calls.push(n),seed%2===0)
 assert.deepEqual(v.course,signalRoute(seed))
 v.paused=true;v.tick(.3);assert.equal(v.elapsed,0);assert(!v.burst())
 v.paused=false
 let correct=0
 for(let i=0;i<10;i++){
  assert.equal(v.phase,'pick')
  assert.equal(v.next,i)
  const lane=v.event.lane
  const hit=seed%3===1||seed%2===0&&i%4===1
  if(hit)correct++
  v.tick(i===0?v.cap+.52:.05)
  if(!i)assert.equal(v.bonus,0)
  v.aim(hit?lane:lane===1?-1:lane+1)
  assert(v.burst())
  assert(!v.aim(-1));assert(!v.burst())
  v.tick(1.12)
  assert.equal(v.feedback.correct,hit)
  assert.equal(v.phase,'result')
  assert.equal(v.cargo,correct)
  assert.equal(v.missed.length,1+i-correct)
  const oldScore=v.score;v.tick(.55);assert.equal(v.score,oldScore)
  v.burst()
 }
 assert.equal(calls.filter(x=>x==='signal').length,10)
 assert.equal(calls.filter(x=>x==='finish').length,1)
 assert(v.done)
}
db.close()
function subsets(n){return range(1<<n,i=>range(n).filter(k=>i&(1<<k)))}
function reorder(ids){
 if(ids.length<2)return [ids]
 return ids.flatMap((x,i)=>reorder(ids.filter((_,j)=>j!==i)).map(t=>[x,...t]))
}
function passing(lab,inputs,expected){
 const ok=inputs.filter(v=>lab.grade(v)==='')
 assert.equal(ok.length,expected,lab.title+' : '+JSON.stringify(ok).slice(0,120))
 return ok
}
passing(labs[0][0],subsets(4),1)
passing(labs[0][1],reorder(range(5)),4)
passing(labs[0][2],subsets(5),1)
passing(labs[3][0],reorder(range(6)).flatMap(o=>[o,o.slice(0,5)]),1)
passing(labs[3][1],reorder(range(4)),1)
passing(labs[7][0],reorder(range(5)).map(p=>p.slice(0,4)),2)
passing(labs[7][2],subsets(5),1)
passing(labs[9][2],subsets(4),1)
passing(bottles[2][1],reorder(range(4)),2)
passing(bottles[8][0],subsets(5).filter(a=>a.length===3).flatMap(a=>reorder(a)),1)
passing(bottles[9][0],subsets(4),2)
passing(labs[12][2],range(3,x=>range(3,y=>range(9,z=>range(3,a=>[x,y,z+1,a])))).flat(3),1)
const recoveries=[[labs[3][2],{X:15,Y:6}],[labs[10][1],{A:60,B:60}],[labs[12][1],{S:207,B:7}]]
for(let [lab,final] of recoveries){
 const states=reorder(range(4)).flatMap(order=>subsets(4).map(undo=>({mode:1,seq:order.map(j=>[+undo.includes(j),j])})))
 const [solved]=passing(lab,states,1)
 assert.deepEqual(lab.diskAfter(solved),final)
}
const s=normalize()
for(let i=0;i<13;i++){
 for(let j=0;j<3;j++){
  track(s,i,j,true,1)
  assert(s.ports[i].recheck&1<<j)
  track(s,i,j,false,0)
  assert(!(s.ports[i].recheck&1<<j))
 }
 for(let j=3;j<5;j++){
  recordBottle(s,i,j,false,1);assert(s.ports[i].recheck&1<<j)
  recordBottle(s,i,j,false,0);assert(!(s.ports[i].recheck&1<<j))
 }
 assert.deepEqual(stars(s,i),[true,false,true])
}
s.ornament=4
const imported=parseSave(JSON.stringify(s))
assert.equal(bottleCount(imported),26)
assert.equal(imported.ornament,4)
assert.equal(total(imported),26)
console.log('PASS independent: 20,000 beacons, 75 timed sets, all orderings for 3 recovery tapes, 13 finite puzzles, 65 review markers. Distinct prompts by week:',diversity.map(x=>x.size).join(', '))
