import {PI,TAU,clamp,damp,rng,lerp} from './math.js'
export const laneW=3.05,shipZ=3.12
export const goalFor=i=>Math.ceil((12+Math.floor(i/2))*0.65)
export class Voyage{
 constructor(id,seed,emit,opts={}){
  this.id=id;this.seed=seed;this.emit=emit
  this.practice=opts.practice||false
  this.easy=opts.easy;this.auto=false;this.assisted=false;this.paused=false;this.done=false
  this.endless=!!opts.endless;this.hp=3
  this.speed=0;this.x=0;this.vx=0;this.goal=0;this.bank=0;this.dist=0;this.time=0;this.next=0
  this.score=0;this.streak=0;this.bestCombo=0;this.cargo=0;this.hits=0;this.charge=0;this.power=0;this.stun=0;this.near=0
  this.events=[];this.gap=8.25;this.count=this.endless?0:12+Math.floor(id/2)
  this.random=rng(seed);this.generate(this.endless?40:this.count)
  this.length=this.endless?Infinity:this.events.at(-1).d+1.65*this.gap
 }
 generate(count){
  const r=this.random
  for(let k=0;k<count;k++){
   const i=this.events.length,prev=this.events.at(-1)?.mail??0,level=this.endless?Math.floor(i/6):this.id
   let mail=prev
   if(i===0)mail=0
   else if(i===1)mail=-1
   else if(i===2)mail=0
   else {
    const chance=r()
    if(chance<.17)mail=prev
    else if(level>=3&&chance>.82)mail=-prev
    else if(prev===0)mail=r.pick([-1,1])
    else mail=0
    if(mail===prev&&this.events[i-2]?.mail===prev)mail=prev===0?1:0
   }
   const rest=[-1,0,1].filter(j=>j!==mail)
   let rocks=i<(level===0?3:2)?[]:r()<Math.min(.177+.044*level,.75)?rest:r()<.89?[r.pick(rest)]:[]
   this.events.push({i,mail,rocks,gold:(i+1)%5===0,d:(i+2)*this.gap})
  }
 }
 aim(k){
  if(this.done||this.paused||this.auto)return false
  const dest=clamp(k,-1,1)
  if(dest===this.goal)return false
  this.goal=dest
  this.emit('steer',dest)
  return true
 }
 shift(n){return this.aim(this.goal+n)}
 helm(){
  if(this.endless)return
  this.auto=!this.auto;if(this.auto)this.assisted=true
  this.emit('pilot',this.auto)
 }
 burst(){
  if(this.done||this.paused||this.charge<4||this.power>0)return false
  this.power=3;this.charge=0;this.emit('power');return true
 }
 cross(e){
  let boosted=this.power>0
  let catchIt=boosted||Math.abs(e.mail*laneW-this.x)<1.396
  let rock=e.rocks.some(k=>Math.abs(k*laneW-this.x)<1.376)
  if(catchIt){
   this.cargo++;this.streak++;this.bestCombo=Math.max(this.bestCombo,this.streak)
   if(!boosted)this.charge=Math.min(4,this.charge+1)
   let points=(e.gold?100:50)+Math.min(5,this.streak-1)*10
   if(boosted)points*=2
   this.score+=points
   this.emit('mail',{points,e,boosted})
  }else if(rock){
   this.hits++;this.hp--;this.streak=0;this.charge=Math.max(0,this.charge-1);this.stun=.534
   this.emit('rock',e)
  }else{
   this.streak=0;this.emit('miss',e)
  }
  if(boosted)this.power--
  e.outcome=catchIt?'good':rock?'rock':'miss'
  if(this.endless&&this.hp<=0)this.finish()
 }
 finish(){
  if(this.done)return
  this.done=true
  this.emit('finish',{time:this.time,score:this.score,cargo:this.cargo,hits:this.hits,combo:this.bestCombo,total:this.next,assisted:this.assisted})
 }
 tick(delta){
  while(delta>0&&!this.paused&&!this.done){
   const dt=Math.min(delta,1/90)
   this.step(dt);delta-=dt
  }
 }
 step(dt){
  this.time+=dt
  const r=this.length-this.dist,e=this.events[this.next]
  if(this.auto)this.goal=e?.mail??0
  let accel=(
   (this.goal*laneW-this.x)*91-this.vx*18.93
  )
  this.vx=clamp(this.vx+accel*dt,-13,13)
  this.x=clamp(this.x+this.vx*dt,-laneW*1.029,laneW*1.029)
  this.bank=damp(this.bank,this.vx*.021,7,dt)
  const base=this.endless?Math.min(11.7,6.04+this.dist*.0081):5.71+this.id*.217
  let target=base*((this.easy&&!this.endless)?.749:1)*(this.power>0?1.255:1)
  if(this.stun>0){this.stun=Math.max(0,this.stun-dt);target*=.31}
  if(r<this.gap)target*=.55+.45*r/this.gap
  this.speed=damp(this.speed,target,5,dt)
  this.dist+=this.speed*dt
  if(e&&this.dist>=e.d){
   this.next++
   this.cross(e)
   if(this.endless&&this.events.length-this.next<10)this.generate(50)
  }
  if(this.dist>=this.length){this.dist=this.length;this.finish()}
 }
}

