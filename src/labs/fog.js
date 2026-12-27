import {icon} from '../icons.js'
import {pad,range} from '../math.js'
import {tap,txn,pipe,label,note,sign,stat,same,sequence,eq,pack,ticket,txface,code,tabs,table,radiobank,rollway} from './kit.js'
const records=['START A','START B','COMMIT A','CHECKPOINT (B)','B, X, 7 → 9','END CHECKPOINT','START C','COMMIT C','CHECKPOINT (B)']
const titles=['完整检查点起行','未提交者起行','最早查看行']
const light={
 title:'只剩半页的日志',tag:'Checkpoint · Loser',tool:'灯塔回溯尺',
 task:'第 9 行后断电。标出最后一个完整检查点的起行、未提交事务的起行，再按本课简化规则，标出恢复最早要查看的行。',
 how:'选一面旗，再点日志行。插好会自动切到下一面。同一行可以插多面旗。检查点必须有对应的 END。',
 hint:'先从末尾倒着配对 CHECKPOINT 和 END。再扫 START、COMMIT。取完整检查点起行和最早未提交者起行中较小的行号。',
 solve:'第一面旗插第 4 行，它和第 6 行配对。第二面插第 2 行，B 没提交。第三面也插第 2 行，min(4, 2) = 2。',
 why:'第 9 行没有 END，不能当作有效检查点。A 和 C 都已提交，B 从第 2 行开始并跨过了完整检查点。按课内规则，恢复得追到 B 的 START，不是它第一次更新的第 5 行。',
 reward:'找到了起点，雾中的航标开始闪烁。',
 init:()=>({active:0,flags:[-1,-1,-1]}),route:['r:3','r:1','r:1'],
 move:(s,k,n)=>{
  if(k==='f')s.active=+n
  else{s.flags[s.active]=+n;let next=s.flags.indexOf(-1);if(next!==-1)s.active=next}
 },
 draw:s=>`<div class="flags">${titles.map((t,i)=>tap('f:'+i,`<span>${t}</span><b>${icon('flag',17)} ${s.flags[i]<0?'—':s.flags[i]+1}</b>`,'marker flag'+i,s.active===i)).join('')}</div>`+
  `<div class="tape">${records.map((x,i)=>tap('r:'+i,`<small>${pad(i+1)}</small><span>${x}</span><b>${s.flags.map((v,j)=>v===i?`<i class="flag${j}">${icon('flag',16)}${j+1}</i>`:'').join('')}</b>`,'logTick')).join('')}</div>`+
  `<div class="stopLine">${icon('cross',15)} 断电 · CRASH</div>`,
 grade:({flags:[a,b,c]})=>a===8?'第 9 行下面只剩断电了。这个检查点有配对的 END 吗？':a===5?'找到了 END。现在把第一面旗放回它对应的起行。':a!==3?'在断电前找一对完整的 CHECKPOINT 和 END，标前者。':b!==1?'只有 B 没有 COMMIT。标记的是它的 START，并非写 X 的那一行。':c!==1?'两条起点取较早的一条。要倒查未提交的 B，就得看到它从何处开始。':''
}

const pts=[[48,58],[180,58],[312,58],[180,164]]
const edges=[[0,1],[1,0],[1,2],[2,1],[3,1]]
function waitChart(dead){
 const positions=pts.map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="28" stroke="#173b4e" stroke-width="2.7" fill="${i===dead?'#eda487':['#ffcf72','#8ed7c5','#ffcf72','#e3dbbe'][i]}"/>
  <text text-anchor="middle" y="7" fill="#17394b" font-size="20" font-weight="800">T${i+1}</text>
  ${i===dead?'<path d="M-22-22l44 44M22-22l-44 44" stroke="#bd412f" stroke-width="5" stroke-linecap="round"/>':''}</g>`)
 const wires=edges.map(([a,b],i)=>{
  let [x,y]=pts[a],[nx,ny]=pts[b],dir=Math.sign(nx-x),from=x+dir*29,to=nx-dir*36,z=y-dir*10
  let d=i===4?'M180 135 V95':`M${from} ${z} Q${(from+to)/2} ${z-dir*31} ${to} ${z}`
  return `<path d="${d}" fill="none" stroke="#235267" stroke-width="3.5" stroke-linecap="round" marker-end="url(#harp)" opacity="${[a,b].includes(dead)?.1:1}"/>`
 })
 return `<div class="wg"><svg viewBox="0 0 360 201" role="img" aria-label="T1 和 T2 互等，T2 和 T3 互等，T4 等 T2"><defs><marker id="harp" viewBox="0 0 8 8" refX="6.6" refY="4" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path fill="#235267" d="M0 0 8 4 0 8Z"/></marker></defs>${wires.join('')}${positions.join('')}<g font-size="12.8" fill="#315464" text-anchor="middle" font-weight="700"><text x="76" y="139">箭头指向</text><text x="76" y="157">挡住我的船</text><text x="282" y="139">松开一把锁</text><text x="282" y="157">让两环都消失</text></g></svg></div>`
}
const stopChoices=['请求者等','请求者撤','持有者撤']
const rescue={
 title:'两道缠住的锚链',tag:'Deadlock · Wait-for graph',tool:'锚链绞盘',
 task:'先在等待图中只撤回一艘船，拆掉全部死锁环。再独立演练两种预防规则，情境相同，都是老船向年轻船要锁。',
 how:'点 T 编号试着剪断它的连线。箭头从等待者指向持锁者。下方两次演练互不影响，老船的时间戳更小。',
 hint:'找出两条闭合道路共享的船。预防规则的第一个词描述老船要年轻船的锁时怎么做，Wait 是等，Wound 会让年轻船回滚。',
 solve:'撤 T2。下方 Wait-Die 选「请求者等」，Wound-Wait 选「持有者撤」。这两个预防演练都让老船发起请求。',
 why:'T1 ↔ T2 和 T2 ↔ T3 共享 T2，T4 只在环外排队。老事务向年轻事务要锁，Wait-Die 让老的等，Wound-Wait 让年轻的持锁者撤。若年龄对调，前者让年轻请求者撤，后者让它等。',
 reward:'雾里响起三声短笛，锚链松开了。',
 init:()=>[-1,-1,-1],route:['0:1','1:0','2:2'],move:(s,k,n)=>s[+k]=+n,
 draw:s=>waitChart(s[0])+radiobank(0,['T1','T2','T3','T4'],s[0],'撤回一艘')+
  label('独立演练','老 → 年轻 · 请求不兼容的锁')+
  radiobank(1,stopChoices,s[1],'Wait-Die')+radiobank(2,stopChoices,s[2],'Wound-Wait'),
 grade:s=>s[0]===3?'T4 只等别人，别的船没有等它。它走了，两道环都还在。':s[0]!==1?'看看左右两个小环。只解开一边，另一边仍然在互等。':s[1]!==0?'Wait-Die 让更老的请求者等待。资历小的是时间戳更大的船。':s[2]!==2?'Wound-Wait 中老船不会等年轻船，它会让挡路的年轻船回滚。':''
}
const versions=[[0,12,4],[6,15,7],[14,19,16],[21,23,21]]
const photo={
 title:'在两个时刻之间',tag:'MVCC · Read timestamp',tool:'多版本底片箱',
 task:'按课内多版本时间戳协议，让 TS=12 的船先读 X。随后，另一艘 TS=9 的船想写 X。选准底片、更新它的 RT，再处理第二艘船。',
 how:'底片角上是写时间戳 WT。先选要读的版本，再选该版本读后的 RT 和写请求的命运。所有旧版本均已提交。',
 hint:'读取选 WT ≤ 12 中最新的一张，RT 取原值与 12 的较大值。写者也找自己的前驱。如果前驱 RT 比写者 TS 大，写者就要重启。',
 solve:'选 X₆（值 15），把 RT 调到 12。TS=9 的写者前驱仍是 X₆，但此时 12 > 9，所以选「重启换 TS」。',
 why:'读者看不见 WT 为 14 或 21 的版本。读取 X₆ 后，它的 RT 从 7 变成 12。此时插入一个 X₉，会让本应由 12 读到的历史发生变化，因此 TS=9 被迫重启。',
 reward:'留住了那一刻真正能看见的灯光。',
 init:()=>[-1,-1,-1],route:['0:1','1:2','2:1'],move:(s,k,n)=>s[k]=+n,
 draw:s=>`<div class="frames">${versions.map(([wt,v,rt],i)=>tap('0:'+i,`<small>WT ${wt}</small><strong>${v}</strong><span>原 RT ${rt}</span>`,'film',s[0]===i)).join('')}</div>`+
  sign('① 读 TS = 12','读到的值　'+(versions[s[0]]?.[1]??'—'))+radiobank(1,['6','7','12','14'],s[1],'读后 RT')+
  sign('② 写 TS = 9','按更新后的 RT 判定')+radiobank(2,['建 X₉','重启换 TS','排队等锁'],s[2],'写入处理'),
 grade:s=>s[0]>1?'TS=12 看不见写在它之后的版本。':s[0]!==1?'在能看见的版本中找 WT 最大的那一个。':s[1]!==2?'这次读会留下痕迹。RT 取原值和本次 TS 中的较大者。':s[2]!==1?'TS=9 也会找 X₆。比较更新后的 RT 和 9。这里没有等锁的步骤。':''
}
export const fog=[light,rescue,photo]

