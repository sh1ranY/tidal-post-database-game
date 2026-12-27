import {fieldNotes} from '../src/ports.js'
import {bottles} from '../src/labs/bottles.js'
import assert from 'node:assert/strict'
import initSqlJs from 'sql.js'
import {Voyage,goalFor,laneW} from '../src/voyage.js'
import {normalize,track,stars,total,recordRun,parseSave,unlocked} from '../src/save.js'
import {labs} from '../src/labs/index.js'
import {blockCost} from '../src/labs/jade.js'
import {conflictEdges} from '../src/labs/tide.js'
import {installEngine,schema} from '../src/labs/query.js'
import {ports} from '../src/ports.js'
import {range,rng} from '../src/math.js'
import {readFileSync} from 'node:fs'

const all=[...labs.flat(),...bottles.flat()]
const rand=rng(491207),stats={proofs:0,alternatives:0,sql:0,interactions:0,sea:0,manual:0}
function run(lab,keys=lab.route,check=true){
 const s=lab.init()
 for(const key of keys){
  if(check){
   const ctl=actions(lab.draw(s))
   assert(ctl.includes(key),lab.title+' missing '+key+' from '+ctl)
  }
  assert.notEqual(typeof lab.move(s,...key.split(':')),'string',lab.title+' '+key)
 }
 return s
}
const actions=html=>[...html.matchAll(/<button [^>]*data-act="p:m:([^"]+)"[^>]*>/g)].filter(([tag])=>!tag.includes('disabled')).map(x=>x[1])
const product=arr=>arr.reduce((a,b)=>a.flatMap(r=>b.map(x=>[...r,x])),[[]])
const permutations=arr=>arr.length===0?[[]]:arr.flatMap((x,i)=>permutations(arr.filter((_,j)=>j!==i)).map(y=>[x,...y]))
function pass(idx,moves){const l=all[idx-1];assert.equal(l.grade(run(l,moves)),'',l.title);stats.alternatives++}
function fail(idx,moves){const l=all[idx-1];assert(l.grade(run(l,moves)),l.title+' should not pass')}
function exercise(){
 assert.equal(labs.length,13);assert(labs.every(a=>a.length===3));assert.equal(new Set(all.map(l=>l.title)).size,65)
 assert.equal(new Set(fieldNotes.map(x=>x[0])).size,13)
 assert.equal(fieldNotes.length,ports.length)
 assert(all.every(l=>!('ref' in l)) && ports.every(p=>!('refs' in p)))
 for(const l of all){
  const begin=l.init(),end=run(l)
  for(const key of ['title','task','how','hint','why','solve','reward','tag','tool'])assert(l[key]?.length>1,l.title+' '+key)
  assert(l.grade(begin),'Premature success '+l.title)
  assert.equal(l.grade(end),'',l.title)
  for(const s of [begin,end]){
   assert(!l.draw(s).match(/undefined|NaN|Infinity/),l.title+' invalid render')
   assert.equal(JSON.stringify(JSON.parse(JSON.stringify(s))),JSON.stringify(s))
  }
  for(let p=0;p<l.route.length;p++){
   const prefix=run(l,l.route.slice(0,p))
   assert(l.grade(prefix),l.title+' accepted prefix '+p)
  }
  stats.proofs++
 }
}
exercise()
pass(1,['1','0'])
pass(2,['3','1','4','2','0'])
pass(2,['1','3','4','2','0'])
pass(7,['1','1','1','0','0','0'])
fail(7,['0','1','0','0','1','1'])
fail(7,['1','1','0','1','0','0'])
pass(22,['3','0','2','1'])
pass(33,['0','3','4'])
fail(33,['1'])
fail(33,['2'])
fail(33,['4'])
fail(11,['1','3','0','2'])
pass(4,['L:2','R:3','L:1','R:0','L:0','R:2','L:0','R:1'])
fail(8,['L:0','R:2','L:1','R:0','L:1','R:2'])
fail(12,['m:0','r:0','r:2','m:1','r:1','r:3'])
fail(13,['r:8','r:1','r:1'])
fail(14,['0:3','1:0','2:2'])
fail(35,['p:0','k:1','k:2','p:1','k:1','k:2'])
fail(36,['b:0','b:2','b:3','b:4','0:1','1:1','2:2'])
assert.deepEqual(all[11].diskAfter(run(all[11])),{X:15,Y:6})
assert.deepEqual(all[31].diskAfter(run(all[31])),{A:60,B:60})
assert.deepEqual(all[37].diskAfter(run(all[37])),{S:207,B:7})
assert.deepEqual(blockCost(12,7,8),{rounds:2,cost:26})
assert.deepEqual(blockCost(7,12,8),{rounds:2,cost:31})
assert.deepEqual(conflictEdges([[1,'R','X'],[2,'R','X'],[1,'W','Y'],[2,'W','Z']]),[])
assert.deepEqual(conflictEdges([[1,'R','X'],[2,'R','X'],[1,'W','X'],[2,'W','X']]).sort(),['01','10'])
for(const [n,valid] of [[2,4],[11,1]]){
 const l=all[n-1],ok=permutations(l.route).filter(a=>!l.grade(run(l,a,false)))
 assert.equal(ok.length,valid,l.title)
}
let allorders=product(range(6,()=>['0','1'])).filter(a=>a.filter(x=>x==='0').length===3)
assert.equal(allorders.length,20)
assert.equal(allorders.filter(a=>!all[6].grade(run(all[6],a,false))).length,2)
for(const l of all){
 for(let n=0;n<7;n++){
  let s=l.init()
  for(let i=0;i<25;i++){
   let keys=actions(l.draw(s))
   if(!keys.length)break
   const prev=structuredClone(s)
   const action=rand.pick(keys).split(':')
   let x=l.move(s,...action)
   if(typeof x==='string')s=prev
   else{
    const rewound=JSON.parse(JSON.stringify(prev))
    l.move(rewound,...action)
    assert.deepEqual(rewound,s,l.title+' did not replay cleanly')
   }
   assert.equal(typeof l.grade(s),'string',l.title)
   assert(!l.draw(s).match(/undefined|NaN|Infinity/),l.title+' random render')
   stats.interactions++
  }
 }
}

const SQL=await initSqlJs()
const db=new SQL.Database();db.run(schema);db.run('PRAGMA query_only = ON');installEngine(db)
exercise()
for(let lab of all.filter(l=>l.sql)){
 let opts=product(lab.slots.map(x=>range(x[1].length)))
 for(let opt of opts){
  const fromDB=lab.compute(opt)
  assert.deepEqual(lab.model(opt),fromDB,lab.title+opt)
  let win=JSON.stringify(fromDB)===JSON.stringify(lab.goal)
  assert.equal(!lab.grade(opt),win,lab.title+JSON.stringify(opt))
  stats.sql++
 }
}
db.close()
let saved=normalize()
assert.deepEqual(stars(saved,0),[false,false,false])
for(let i=0;i<13;i++){
 assert.equal(saved.cleared,i)
 const goal=goalFor(i)
 recordRun(saved,i,{cargo:goal,score:600,assisted:true})
 assert(!stars(saved,i)[1]);recordRun(saved,i,{cargo:goal-1,score:600,assisted:false});assert(!stars(saved,i)[1])
 recordRun(saved,i,{cargo:goal,score:610,assisted:false});assert(stars(saved,i)[1])
 track(saved,i,0,true,3);track(saved,i,1,false,0);track(saved,i,2,false,0,i===12?201:0)
 assert.equal(saved.cleared,i+1);assert.deepEqual(stars(saved,i),[true,true,false])
 track(saved,i,0,false,0)
 assert.equal(total(saved),3*(i+1))
 assert.equal(saved.ports[i].fail[0],3)
 saved=parseSave(JSON.stringify(saved))
}
assert(unlocked(saved,5));assert.equal(saved.ports[12].bestTime,201)
assert.equal(saved.cleared,13)
assert.throws(()=>parseSave('null'));assert.throws(()=>parseSave('{"v":1,"ports":[]}'))
assert(!normalize({ports:[{draft:{j:0,ops:['x"']}}]}).ports[0].draft)
assert.equal(normalize({paint:5}).paint,0)
for(const id of range(13))for(const seed of range(32)){
 const log=[]
 const v=new Voyage(id,id+seed*553,(name,o)=>log.push([name,o]),{easy:seed%4===0})
 const manual=seed%2!==0
 assert(v.count>=goalFor(id));assert.equal(v.events.length,v.count)
 assert(!v.burst());v.paused=true;v.tick(.8);assert.equal(v.dist,0);assert(!v.aim(1));v.paused=false
 if(!manual)v.helm()
 while(!v.done&&v.time<46){
  if(manual){v.aim(v.events[v.next]?.mail??0);if(v.charge===4)v.burst()}
  v.tick(rand.r(.012,.095))
  assert(Math.abs(v.x)<laneW*1.04)
 }
 assert(v.done);assert.equal(v.cargo,v.count)
 assert.equal(v.hits,0);assert.equal(log.filter(([n])=>n==='finish').length,1);assert.equal(v.assisted,!manual)
 if(manual)stats.manual++
 stats.sea++
}
for(const i of range(15)){
 const v=new Voyage(8,131+i,()=>{},{endless:true})
 v.helm();assert(!v.auto)
 while(!v.done&&v.time<180)v.tick(.067)
 assert.equal(v.hp,0);assert(v.done)
}
const html=readFileSync(process.env.TIDAL_FILE||'docs/index.html','utf8')
assert(!html.match(/<script[^>]+src=|window\.__qa|file:\/\/\/Users|\/\.codex|\/tmp\/|sk-[A-Za-z0-9]{30}/))
console.log('PASS',stats)

