import {icon} from '../icons.js'
import {pad,range} from '../math.js'
import {tap,txn,pipe,label,note,sign,stat,same,sequence,eq,pack,ticket,txface,code,tabs,table} from './kit.js'
const keys=[['还 B','释放 S 锁'],['借 A','拿 X 锁并写 A'],['交工','提交 T1 并还锁'],['快艇过闸','T2 独占 B 后离开'],['还 A','提前释放 X 锁'],['借 B','拿 S 锁并读 B']]
function runLocks(seq){
 let a=false,b=false,shrink=false,read=false,wrote=false,gate=false,end=false,msg=''
 for(const [idx,x] of seq.entries()){
  if(end)msg='已经交工，T1 不能再操作。'
  else switch(x){
   case 5:
    if(shrink)msg='已经还过锁，T1 进入收缩期，不能再借。'
    else b=read=true
    break
   case 1:
    if(shrink)msg='B 还得太早。进入收缩期后，T1 不能再申请 A。'
    else if(!read)msg='先读 B 的图纸，才能写 A 的工单。'
    else a=wrote=true
    break
   case 4:
    msg=a?'严格两阶段锁要求 T1 把 A 的排他锁留到提交。':'还没有 A 的钥匙。';break
   case 0:
    if(!b)msg='手上没有 B 的共享锁。'
    else{b=false;shrink=true}
    break
   case 3:
    if(!read)msg='快艇得等 T1 看完 B 的图纸。'
    else if(b)msg='T1 还拿着 B 的共享锁，快艇的排他锁会被挡住。'
    else gate=true
    break
   case 2:
    if(!wrote)msg='工单 A 还没写好。'
    else if(!gate)msg='快艇还没有过闸。本趟它必须在 T1 提交前通过。'
    else{end=true;a=false}
  }
  if(msg){msg=`第 ${idx+1} 步 · ${msg}`;break}
 }
 return {a,b,shrink,read,wrote,gate,end,msg}
}
const locks={
 title:'铜钥匙交接班',tag:'Strict 2PL · S / X',tool:'维修间钥匙板',
 task:'T1 要先读图纸 B，再写工单 A。读完后、提交前，给快艇 T2 一次独占 B 的空当。T1 按严格两阶段锁办事。',
 how:'按顺序点操作牌。还过第一把锁就不能再借，X 锁必须留到提交。多余的牌不用点。',
 hint:'共享锁 S 能在收缩期归还。先想一想，第一次还锁前，之后会用到的锁是否都已经拿齐？',
 solve:'借 B → 借 A → 还 B → 快艇过闸 → 交工。不要提前还 A。交工会把 A 的排他锁一并交回。',
 why:'S 允许其他人共享读，X 要独占。拿完 S(B) 和 X(A) 才能开始释放。Strict 2PL 在本课的 S/X 模型里要求 X 留到事务结束，S 可以在收缩期提前放。若是 Rigorous 2PL，S 也得留到底。',
 reward:'快艇穿过闸口，工单也安全交接了。',
 init:()=>[],route:'51032'.split(''),
 move:(s,x)=>{x=+x;if(s.includes(x))return '这张牌已经用过了。';if(runLocks(s).msg)return '先撤销走不通的那一步。';s.push(x)},
 draw:s=>{
  const q=runLocks(s)
  return stat([['图纸 B',q.b?'S 锁':'空闲',q.b?'hot':''],['工单 A',q.a?'X 锁':'空闲',q.a?'hot':''],['快艇 T2',q.gate?'已过':'等待',q.gate?'good':'']])+
  label('T1 · '+(q.end?'已提交':q.shrink?'收缩期':'增长期'),'点牌执行')+
  pack(keys.map((x,i)=>tap(i,txface(x),'operation',undefined,s.includes(i)?'disabled':'')),'lockPack')+
  pipe(s.length?s.map(x=>txn(x===3?2:1,keys[x][0])):['在这里记录交接过程'])+
  note(q.msg||(q.end?'所有锁已归还。':q.shrink?'收缩期里只能继续放锁，不能再拿锁。':'第一次还锁前把 T1 要用的锁拿齐。'),q.msg?'warn':'')
 },
 grade:s=>{let q=runLocks(s);return q.msg||(q.end?'':'还没有交工。检查图纸、工单、快艇三个位置。')}
}
const walParts=[['输出数据页','盘上 X = 18'],['写更新日志','〈T, X, 18〉'],['刷日志','持久化到此处'],['写提交日志','〈COMMIT T〉']]
const logWrong=s=>{
 const a=s.indexOf(1),b=s.indexOf(3),c=s.indexOf(2),d=s.indexOf(0)
 if(b>=0&&(a<0||b<a))return '提交记录之前应该已有这次更新的日志。'
 if(c>=0&&(b<0||c<b))return '只有一次刷日志机会。要把 COMMIT 一起刷到稳定介质上。'
 if(d>=0&&(c<0||d<c))return '此处是纯 REDO。提交记录还没稳定，先输出数据页后，故障时拿什么撤销？'
 return ''
}
const wal={
 title:'停电前的最后一班',tag:'REDO logging · NO STEAL',tool:'日志装配架',
 task:'内存里的 X 已从 12 更新到 18。按纯 REDO 协议完成这次写入。只有一次刷日志机会，随时可能断电。',
 how:'排好四步。「写日志」只写到内存，「刷日志」才把前面的记录保存下来。数据页另算。',
 hint:'纯 REDO 的日志只记新值。不能撤销已经写到磁盘的未提交值，所以数据页要等提交记录也安全了再输出。',
 solve:'写更新日志 → 写提交日志 → 刷日志 → 输出数据页。第三步之后即使立刻断电，也能把 X 重做到 18。',
 why:'提交记录只在内存里还不算安全。刷日志后，更新和 COMMIT 已持久化，缺了数据页还能从新值重放。纯 UNDO 只记旧值，要求的数据页与提交先后顺序会不同。',
 reward:'闸灯灭了，账簿留住了最后一笔。',
 ...sequence(walParts,[1,3,2,0],{
  face:txface,source:'四个动作',caption:'纯 REDO · 记录新值',
  above:s=>stat([['内存 X','18'],['稳定日志',s.includes(2)?(s.slice(0,s.indexOf(2)).includes(3)?s.slice(0,s.indexOf(2)).includes(1)?'已提交':'只刷提交':s.slice(0,s.indexOf(2)).includes(1)?'更新':'无'):'无'],['盘上 X',s.includes(0)?18:12]]),
  below:s=>note(logWrong(s)||'刷日志保存记录，输出数据页才改盘上的 X。',logWrong(s)?'warn':''),
  grade:s=>logWrong(s)||(s.length===4?'':'还有动作未放入。')
 })
}

// Each magnet writes one logged value and advances a visible tape.
export function recovery({meta,disk,records,committed,logText}){
 const isWin=r=>committed.includes(r[0])
 const order=[...records.map((r,i)=>isWin(r)?'0:'+i:null).filter(Boolean),...records.map((r,i)=>isWin(r)?null:'1:'+i).filter(Boolean).reverse()]
 const display=(seq)=>{
  let pages={...disk}
  for(let [m,i] of seq){let [,name,old,newValue]=records[i];pages[name]=m?old:newValue}
  return pages
 }
 const checklist=seq=>{
  for(let i=0;i<seq.length;i++){
   let [m,k]=seq[i],r=records[k]
   if(m===0&&!isWin(r))return `第 ${i+1} 步重做了 ${r[0]}。稳定日志里找不到它的 COMMIT。`
   if(m===1&&isWin(r))return `第 ${i+1} 步撤销了已经提交的 ${r[0]}。`
   if(m+':'+k!==order[i])return order[i]?.startsWith('0:')?'先按时间正序重放全部已提交更新，别跳过盘值碰巧正确的那一笔。':'轮到撤销时要从最后一条未提交更新往回走。'
  }
  return ''
 }
 let mode=-1
 return {...meta,init:()=>({mode,seq:[]}),route:order.flatMap((op,i)=>(!i||op[0]!==order[i-1][0]?['m:'+op[0]]:[]).concat('r:'+op.split(':')[1])),
  move:(s,k,n)=>{
   if(k==='m'){s.mode=+n;return}
   if(s.mode<0)return '先拨到 REDO 或 UNDO，再点一条更新。'
   if(s.seq.some(x=>x[1]==+n))return '这条更新已处理，可以撤销上一步。'
   s.seq.push([s.mode,+n])
  },
  draw:s=>{
   let pages=display(s.seq)
   return stat(Object.entries(pages).map(([name,x])=>['盘上 '+name,x,x!==disk[name]?'hot':'']))+
    sign(logText)+tabs(s.mode,['REDO · 写新值','UNDO · 还旧值'],'m')+
    label('稳定日志里的更新','旧值 → 新值')+
    `<div class="logRows">${records.map(([t,name,old,value],i)=>{
     let done=s.seq.findIndex(x=>x[1]===i)
     return tap('r:'+i,`<small>${pad(i+1)}</small><b>${t}</b><b>${name}</b><span>${old} → ${value}</span><strong>${done<0?'＋':s.seq[done][0]?'UNDO':'REDO'}</strong>`,'logEntry',done>=0,done>=0?'disabled':'')
    }).join('')}</div>`+
    pipe(s.seq.length?s.seq.map(([m,i])=>txn(1+m,m?'U':'R','行 '+(i+1))):['等待写回磁盘'])
  },
  grade:s=>checklist(s.seq)||(s.seq.length===order.length?'':'每条更新都要经过一次磁头。先分清哪些有稳定提交。'),diskAfter:s=>display(s.seq)
 }
}
const restore=recovery({
 meta:{
  title:'倒转那卷磁带',tag:'UNDO / REDO recovery',tool:'磁盘修复器',
  task:'修复断电后的铜锚账簿。只有 T1 的提交记录已经落盘。本关用两遍法，正序只重做已提交者，再倒序撤销未提交者。',
  how:'先选 REDO 或 UNDO 磁头，再点一条更新写入。每一行都要处理一次。观察上方的盘值。',
  hint:'先圈出提交的 T1，按日志的正序写它的新值。T2 连续改了同一处，先还原哪次才能回到第一笔之前？',
  solve:'切到 REDO 点第 1、3 行。切到 UNDO 点第 4、2 行。盘上 X 回到 15，Y 回到 6。',
  why:'重做 T1 时把 X 先写成 12，再写成 15。撤销 T2 时让 Y 从 11 回到 8，再回到 6。若正着撤销会停在 8，多留下了一次未提交更新。',
  reward:'账簿恢复了。两盏指示灯都转绿了。'
 },disk:{X:9,Y:11},records:[['T1','X',9,12],['T2','Y',6,8],['T1','X',12,15],['T2','Y',8,11]],committed:['T1'],logText:'T1 已 COMMIT　·　T2 未提交'
})
export const brass=[locks,wal,restore]

