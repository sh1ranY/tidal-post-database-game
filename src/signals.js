import {rng,clamp,smooth,damp,range} from './math.js'
import {Voyage,laneW} from './voyage.js'

// Each buoy field is computed from fresh cargo, timestamps or node positions.
// The seed lets a captain race the same course again without storing its contents.
export function signalRoute(seed){
 const r=rng(seed)
 const course=[]
 function gate(week,subject,manifest,ask,values,right,explain){
  const signs=r.shuffle(values.map(String))
  if(signs.length!==3||new Set(signs).size!==3||!signs.includes(String(right)))throw Error('Invalid beacon '+week)
  course.push({week,subject,manifest,ask,signs,lane:signs.indexOf(String(right))-1,explain})
 }
 const n=(a,b)=>r.int(a,b)
 {
  const v=n(1,8),c=n(1,8),a=r.pick(['AND','OR'])
  const ok=v>=c,answer=a==='AND'?!ok?'FALSE':'UNKNOWN':ok?'TRUE':'UNKNOWN'
  const reason=answer==='UNKNOWN'?'另一边为未知，现有信息不足以确定结果。':answer==='TRUE'?'OR 一侧为真，整体就为真。':'AND 一侧为假，整体就为假。'
  gate(1,'SQL · 三值逻辑',`${v} >= ${c} ${a} NULL <> 0`,'这段条件的真值是什么？',['TRUE','FALSE','UNKNOWN'],answer,`左侧为 ${ok?'TRUE':'FALSE'}，NULL <> 0 为 UNKNOWN。${reason}`)
 }
 {
  const a=n(2,7),b=n(1,2),c=n(1,2),values=r.shuffle([0,a,...Array(b).fill(a),...Array(c).fill(null)])
  let q=n(0,2)
  const sizes=[values.length,values.length-c,2]
  gate(2,'SQL · 聚合','kg = ['+values.map(x=>x??'NULL').join(', ')+']',`${['COUNT(*)','COUNT(kg)','COUNT(DISTINCT kg)'][q]} 返回多少？`,sizes,sizes[q],`共 ${sizes[0]} 行，其中 ${sizes[1]} 行非空。0 也是值，去重后只有 0 和 ${a}。`)
 }
 {
  const order=r.shuffle([1,2]),data=r.pick(['A','B','X']),a=r.pick(['R','W']),b=r.pick(['R','W'])
  const same=n(1,5)>1
  const right=!same||a==='R'&&b==='R'?'无冲突':'T'+order[0]+' → T'+order[1]
  gate(3,'冲突图',`${a}${order[0]}(${data})　→　${b}${order[1]}(${same?data:'Y'})`,'这两个操作产生哪条冲突边？',['T1 → T2','T2 → T1','无冲突'],right,!same?'两个操作访问不同对象。':a==='R'&&b==='R'?'同一对象的两次读互不冲突。':'两事务访问同一对象，且有写。边从较早的事务指向较晚的事务。')
 }
 {
  const before=n(5,21),mid=before+n(2,5),after=mid+n(1,6),winner=r.pick([false,true])
  gate(4,'组合日志',`X　${before} → ${mid} → ${after}`,`同一事务写了两次，${winner?'COMMIT 已落盘':'COMMIT 只在内存'}。重启后 X 是多少？`,[before,mid,after],winner?after:before,winner?`稳定提交。正序重做，先写 ${mid}，再写 ${after}。`:`没有稳定提交。倒序撤销，先退到 ${mid}，再退到 ${before}。`)
 }
 {
  const x=n(3,7),y=x+n(2,7),z=y+n(3,7),t=n(x,z+4)
  const a=t>=z?z:t>=y?y:x
  gate(5,'MVCC',`WT　${x}　/　${y}　/　${z}`,`所有版本已提交。TS = ${t} 要读哪个 WT？`,[x,y,z],a,`在不超过 ${t} 的所有写时间戳中，选最大的 ${a}。`)
 }
 {
  const outer=n(7,23),room=n(3,6),rounds=Math.ceil(outer/room)
  gate(6,'块嵌套循环',`外表 ${outer} 页　·　缓冲 ${room+2} 页`,'内表和输出各留一页。内表要完整扫描几轮？',[rounds-1,rounds,rounds+1],rounds,`每批放 ${room} 页外表。${outer} ÷ ${room} 向上取整，得到 ${rounds} 批。`)
 }
 {
  const p=n(2,8),ack=r.pick([true,false]),rounds=ack?4:3
  gate(7,'两阶段提交',`${p} 个参与者　·　${ack?'有':'无'} ACK`,'全部投 YES。按点对点计算，2PC 发几条消息？',[2*p,3*p,4*p],p*rounds,`准备、投票、通知决定${ack?'、确认':''}，共 ${rounds} 轮，每轮 ${p} 条。`)
 }
 {
  const locals=r.pick([true,false]),counts=range(n(2,4),()=>n(2,4))
  const sum=counts.reduce((s,x)=>s+x,0)
  gate(8,'XPath 1.0',locals?'//mail[1]':'(//mail)[1]',`各港分别有 ${counts.join('、')} 封直属邮件。选中几封？`,[1,counts.length,sum],locals?counts.length:1,locals?'[1] 跟在 mail 后，每个父节点各自选出首封。':'括号先把所有 mail 合成节点集，[1] 只取文档中第一封。')
 }
 {
  const ring=[n(1,4),n(6,9),n(11,14)],key=n(0,15)
  const right=ring.find(x=>x>=key)??ring[0]
  gate(9,'一致性哈希',`顺时针　${ring.join(' → ')}　↻`,`键在 ${key}，顺时针遇到的第一个节点是？恰好命中也算。`,ring,right,right>=key?`从 ${key} 起，首个大于或等于它的节点是 ${right}。`:`越过末节点 ${ring[2]} 后回到环首的 ${right}。`)
 }
 {
  const both=n(1,4),a=both+n(1,3),b=a+n(1,3),total=a+b-both+n(0,3)
  const mode=n(0,2),d=[total,a,b],rule=mode===2?'橘 → 茶':'茶 → 橘'
  gate(10,'购物篮分析',`共 ${total} 篮　·　有茶 ${a}　·　有橘 ${b}`,`${rule} 的${mode?'置信度':'支持度'}用几篮当分母？`,d,d[mode],mode?`置信度只看买了前件「${mode===2?'橘':'茶'}」的篮子，这里有 ${d[mode]} 篮。`:`支持度的分母是全部 ${total} 篮，与规则方向无关。`)
 }
 return r.shuffle(course)
}

export class SignalRun extends Voyage{
 constructor(seed,emit,easy=false){
  super(8,seed,emit,{easy})
  this.race=true;this.seed=seed;this.course=signalRoute(seed)
  this.length=Infinity;this.count=this.course.length;this.events=[]
  this.missed=[];this.beginRound()
 }
 beginRound(){
  this.event=this.course[this.next]
  this.phase='pick';this.elapsed=0;this.gateDist=8.681;this.feedback=null
  this.cap=this.easy?16:9
 }
 get bonus(){return Math.ceil(50*clamp(1-this.elapsed/this.cap))}
 aim(k){
  if(this.phase!=='pick')return false
  return super.aim(k)
 }
 helm(){}
 burst(){
  if(this.paused||this.done||this.phase==='pass')return false
  if(this.phase==='result'){
   if(this.next===this.count)this.finish()
   else this.beginRound()
   return true
  }
  this.phase='pass';this.delay=0;this.from=this.gateDist
  this.emit('send');return true
 }
 step(dt){
  if(this.phase==='result')return
  this.time+=dt
  this.vx=clamp(this.vx+((this.goal*laneW-this.x)*101-this.vx*18.96)*dt,-14,14)
  this.x+=this.vx*dt
  this.bank=damp(this.bank,this.vx*.0174,8,dt)
  if(this.phase==='pick'){
   this.elapsed+=dt
   this.gateDist=4.174+4.507*Math.exp(-.846*this.elapsed)
   this.speed=2.024
  }else{
   this.delay+=dt;this.speed=13.884
   this.gateDist=this.from-(this.from+6.46)*smooth((this.delay-.247)/.819)
   if(this.delay>=1.07)this.grade()
  }
  this.dist+=this.speed*dt
 }
 grade(){
  const e=this.event,correct=this.goal===e.lane
  let points=0
  if(correct){
   this.cargo++;this.streak++;this.bestCombo=Math.max(this.streak,this.bestCombo)
   points=100+this.bonus+Math.min(5,this.streak-1)*10
   this.score+=points
  }else{
   this.missed.push(e.week);this.streak=0;this.hits++
  }
  this.next++
  this.phase='result'
  this.feedback={points,correct}
  this.emit('signal',this.feedback)
 }
}
