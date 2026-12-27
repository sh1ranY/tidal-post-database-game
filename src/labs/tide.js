import {icon} from '../icons.js'
import {pad,range} from '../math.js'
import {tap,txn,pipe,label,note,sign,txface,stat,same,selecting,cableSet,flip} from './kit.js'

export const sales=(tickets,amounts,meta)=>{
 const target=tickets-amounts[0]-amounts[1]
 function sim(q){
  let seats=tickets,pc=[0,0],local=[null,null],trace=[],dirty=false,lost=false,last=-1
  for(const k of q){
   let step=pc[k]++,op=['R','W','C'][step]
   if(step===0){
    if(last>=0&&pc[last]===2)dirty=true
    local[k]=seats
   }
   if(step===1){
    if(local[k]!==seats)lost=true
    seats=local[k]-amounts[k];last=k
   }
   trace.push(txn(k+1,op+(k+1),step===2?'':step===1?seats:local[k]))
  }
  return {pc,local,seats,trace,dirty,lost}
 }
 return {...meta,
  init:()=>[],route:'000111'.split(''),
  move:(s,k)=>{if(s.filter(x=>+k===x).length<3)s.push(+k)},
  draw:s=>{
   let {pc,local,seats,trace,dirty,lost}=sim(s)
   return `<div class="terminal">
    <div class="ticketWindow"><div><b>售票亭</b><small>全局余票</small></div><strong>${pad(seats)}</strong><span>${range(tickets,i=>`<i class="${i>=seats?'spent':''}"></i>`).join('')}</span><b>目标 ${target}</b></div>
    <div class="twin">${pc.map((step,i)=>{
     let op=['读余票 R','扣 '+amounts[i]+' 张并写回 W','提交 C','已提交'][step]
     return `<div class="ferry ferry${i}"><div>${icon('ship',29)}<b>${i?'蓝船 T2':'红船 T1'}</b><span>买 ${amounts[i]} 张</span></div>
     <p>本地读数 <b>${local[i]??'—'}</b></p>${tap(i,op,'advance',undefined,step>=3?'disabled':'')}</div>`
    }).join('')}</div></div>`+
    label('执行顺序','R 读 · W 写 · C 提交')+pipe(trace.length?trace:['点一艘船，执行它的下一步'])+
    note(lost?'后写入的船沿用了旧余票，前一笔扣款被覆盖了。':dirty?'有人读到了另一艘船还没提交的写入。':'写回时，只使用这艘船自己读到的数字。',lost||dirty?'warn':'')
  },
  grade:s=>{
   let r=sim(s)
   return r.lost?`两艘船曾拿着相同的旧读数。最后写回只剩一次扣减，售票亭显示 ${r.seats}。撤回到第二次读取之前。`:
   r.dirty?'数字可能正好对了，但第二艘船读了未提交的数据。让第一艘先按 C。':
   s.length<6?'两艘船都要读、写、提交。再看看谁还没走完。':r.seats!==target?'票数还不对。':''
  }
 }
}
const sale=sales(7,[2,1],{
 title:'两艘船，只扣了一次',tag:'Lost update · Dirty read',tool:'双船调度台',
 task:'售票亭只剩 7 张票。让红船买 2 张，蓝船买 1 张，最后余 4 张。两笔都要提交，禁止读取对方未提交的写入。',
 how:'每点一次船下的按钮，执行它的下一步。可以先让两艘都读，再看看写回时会发生什么。',
 hint:'两艘船如果都读到 7，各算各的，第二次写会覆盖第一次。就算余数对了，也要检查另一艘读时前船是否已提交。',
 solve:'连点红船三次，完成 R1、W1、C1，再点蓝船三次。也可先跑完蓝船。售票亭最终留下 4 张。',
 why:'读取会复制当时的余数。若两艘都读 7，它们写回的分别是 5 和 6，后写覆盖先写，出现 lost update。先提交再让另一艘读，还能避免 dirty read。',
 reward:'三位乘客都拿到了票。'
})

const ops=[[1,'R','A'],[2,'R','B'],[3,'W','A'],[1,'W','B'],[3,'R','B']]
export function conflictEdges(stream){
 const pairs=[]
 stream.forEach(([a,u,x],i)=>stream.slice(i+1).forEach(([b,v,y])=>{
  const key=String(a-1)+(b-1)
  if(a!==b&&x===y&&(u==='W'||v==='W')&&!pairs.includes(key))pairs.push(key)
 }))
 return pairs
}
const edges=conflictEdges(ops),ts=[['T1'],['T2'],['T3']]
const signal={
 title:'逆风的航标',tag:'Precedence graph',tool:'先行图接线台',
 task:'根据操作时间线，接出先行图的全部有向边。只接直接冲突，方向从先操作的事务指向后操作的事务。重复边只接一次。',
 how:'左边选起点，右边选终点。冲突要同时符合三个条件：事务不同、对象相同、至少一边写。R 读，W 写。',
 hint:'先只看 A 的读写。换到 B 时，按时间顺序比较三次操作。两次纯读之间不用连线。',
 solve:'接 T1 → T3，再接 T2 → T1。B 上的 W1、R3 也产生 T1 → T3，这条不用再接。',
 why:'R1(A) 早于 W3(A)，W1(B) 早于 R3(B)，都给出 1 → 3。R2(B) 早于 W1(B) 给出 2 → 1。图无环，所以这段交错调度冲突可串行化，等价顺序为 T2、T1、T3。',
 reward:'信号顺着 T2、T1、T3 亮了起来。',
 ...cableSet(ts,ts,edges,{
  leftTitle:'较早的操作',rightTitle:'较晚的操作',face:txface,allowSelf:false,
  above:()=>label('时间线','从左往右')+pipe(ops.map(([i,v,x])=>txn(i,v+i+'('+x+')'))),
  grade:s=>{
   let e=s.edges.find(p=>!edges.includes(p))
   if(e){
    if(e==='12'||e==='21')return 'T2 与 T3 在 B 上都只读。先行图也不需要替间接路径多接一根线。'
    return '这根线方向可能反了。对照同一对象上的两次操作，哪一个先发生？'
   }
   return same(s.edges,edges)?'':'还有直接冲突没接入。把每个对象分别扫一遍。'
  }
 })
}

const deeds=[
 ['T1','写 A','故障回滚'],['T2','读 A，写 B','A 来自 T1'],['T3','读 C','C 是旧的已提交值'],['T4','读 B，写 D','B 来自 T2'],['T5','读 C，写 E','C 是旧的已提交值']
]
const wave={
 title:'被染蓝的邮袋',tag:'Cascading rollback',tool:'追溯读来源',
 task:'T1 写的 A 有误，已经回滚。其余船都没提交。找出必须跟着回滚的所有船，让无辜的船留在航线上。',
 how:'点选要追回的船。只沿真正读到未提交数据的路径追，注意还有间接影响。',
 hint:'从 T1 写过的 A 出发，找到拿走这个值的船，再检查它写的东西被谁读走了。相同字母的两次读并不会传播脏写。',
 solve:'追回 T2 和 T4。T2 读了 T1 的 A，T4 又读了 T2 的 B。T3 和 T5 都只读了已提交的 C。',
 why:'级联撤销会沿 reads-from 关系传播。T2 的结果依赖 T1，T4 又依赖 T2。要求读者晚于写者提交仅保证可恢复，若要完全避免这种级联，读者得等写者提交以后再读。',
 reward:'追回两只染色邮袋，另外两艘照常出发。',
 ...selecting(s=>sign('T1 → 写 A → ABORT','已撤回')+label('其余邮船','按读来源追回')+
  `<div class="fleet">${deeds.slice(1).map(([t,p,x],i)=>tap(i,`<span>${icon('ship',30)} ${t}</span><b>${p}</b><small>${x}</small><i>${s.includes(i)?'追回':'放行'}</i>`,'vessel',s.includes(i))).join('')}</div>`,
  s=>s.includes(1)||s.includes(3)?'读 C 的船读到的是已提交值。它们没有碰过受影响的值。':!s.includes(0)?'先找出谁直接读到了 A。':!s.includes(2)?'T2 的 B 也是基于脏数据得到的。谁读了这个 B？':'',[0,2])
}
export const tide=[sale,signal,wave]

