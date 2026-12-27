import {range} from '../math.js'
import {dispatches} from './dispatch.js'
import {extraCoast} from './coastwork.js'
import {tap,esc,code,txn,pipe,label,note,sign,stat,same,sequence,eq,pack,ticket,txface,tabs,table,radiobank,rollway,flip,selecting,bar,dial,bumps,rollers,counter,dialset,rowstamp,cableSet} from './kit.js'

const troubles=[['甲','扣款后漏掉入账'],['乙','完成后违反余额约束'],['丙','并发改写丢一笔'],['丁','已确认的款重启消失']]
const duties=[['Isolation','隔离'],['Durability','持久'],['Atomicity','原子'],['Consistency','一致']]
const acid={
 title:'冰桥事故档案',tag:'ACID · Guarantees',tool:'故障归档板',
 task:'四张独立事故单分别强调一个承诺。甲是单笔转账只保留一半，乙是完整执行后仍破坏约束，丙只在交错时出错，丁在收到提交成功后丢失记录。',
 how:'每份档案连到最直接被违反的 ACID 承诺，每类只用一次。',
 hint:'先区分「整笔要么全成、要么全退」和「确认成功后要留下」。再区分并发干扰与合法状态约束。',
 solve:'甲接 Atomicity，乙接 Consistency，丙接 Isolation，丁接 Durability。',
 why:'原子性约束一次事务的完整成败。一致性关心事务是否保持完整性规则。隔离性约束并发产生的干扰。持久性要求兑现提交后的承诺。现实事故可能影响多项，这里按直接证据归档。',
 reward:'四名值班员都拿到了自己的事故单。',
 ...cableSet(troubles,duties,['02','13','20','31'],{
   leftTitle:'事故单',rightTitle:'ACID',face:txface,unique:true,
   above:()=>note('只按题面强调的直接后果归档。'),
   grade:s=>{
    const edge=s.edges.find(x=>!['02','13','20','31'].includes(x))
    return edge?['甲只执行了一笔事务的一半。','乙前后都是完整事务，但没有保持约束。','丙单独运行没有问题，重点是并发。','丁已经收到了成功确认。'][edge[0]]:s.edges.length<4?'还有一份未归档。':''
   }
 })
}

const view={
 title:'三次盲写的悖论',tag:'Conflict vs view equivalence',tool:'双轨核对仪',
 task:'固定历史 W₁(X=2)、W₂(X=7)、W₁(X=9)，没有任何读。标出全部直接冲突方向，再排一条与它视图等价的串行顺序。',
 how:'先点亮实际发生的方向。再依次点两段事务程序，每个程序整段执行。观察来源、初值读与最终写者。这里前两项都为空。',
 hint:'比较第 1、2 次写，再比较第 2、3 次写。冲突图有环也可以继续检查视图等价。原历史最后写 X 的是谁？',
 solve:'点亮 T1 → T2 和 T2 → T1。串行程序依次放 T2、T1，最终仍由 T1 的第二次写留下 9。',
 why:'两个方向的写写冲突使历史无法通过冲突可串行化检查。因为没有读，视图等价只剩最后一次写要保持。串行 T2、T1 做到了。有环不能直接推出不存在任何视图等价串行调度。',
 reward:'两条轨道给出了不同而不矛盾的结论。',
 init:()=>({edges:[],serial:[]}),route:['e:0','e:1','p:1','p:0'],
 move:(s,k,n)=>flip(k==='e'?s.edges:s.serial,+n),
 draw:s=>pipe([txn(1,'W₁','2'),txn(2,'W₂','7'),txn(1,'W₁','9')])+label('第一轨 · 所有直接冲突','允许双向')+
  pack(['T1 → T2','T2 → T1'].map((v,i)=>tap('e:'+i,v,'tile',s.edges.includes(i))))+
  label('第二轨 · 视图等价串行顺序','依次放入')+
  pack([['T1','写 2，再写 9'],['T2','写 7']].map((a,i)=>tap('p:'+i,txface(a),'tile',s.serial.includes(i))))+
  pipe(s.serial.length?s.serial.map(i=>txn(i+1,i?'T2 写 7':'T1 写 2, 9')):['等待整段程序'])+
  stat([['原历史最后值',9],['串行轨最后值',s.serial.length?s.serial.at(-1)?7:9:'—']]),
 grade:s=>s.edges.length<2?'T1 在 T2 前后各写了一次 X，比较两个方向。':s.serial.length<2?'给整段 T1 和整段 T2 都安排位置。':s.serial[1]!==0?'串行轨最后留下的必须是原历史中的那次写。':''
}

const notIn={
 title:'黑名单上的空白',tag:'NOT IN · NOT EXISTS',tool:'三值逻辑验票口',
 task:'乘客号 1、2、3 都非空，黑名单里只有 2 和一个 NULL。先给每个 NOT IN 比较标出真值，再点亮改用相关 NOT EXISTS 后能通过的人。',
 how:'NOT IN 相当于和每个值分别做不等比较，再用 AND 串起来。NOT EXISTS 只排除确实找到相等记录的人。',
 hint:'对 2 而言，其中一项为 FALSE，另一项未知。对 1 和 3 而言，一项为 TRUE，另一项未知。WHERE 只保留 TRUE。',
 solve:'1 标未知，2 标假，3 标未知。NOT EXISTS 选 1 和 3，它们都没有能令名单号 = 乘客号为真的记录。',
 why:'TRUE AND UNKNOWN 还是 UNKNOWN，FALSE AND UNKNOWN 则为 FALSE。因此这里 NOT IN 不返回任何行，而相关 NOT EXISTS 返回 1 和 3。差异来自子查询里的 NULL。',
 reward:'两位守规矩的乘客终于领到了票。',
 init:()=>({truth:[-1,-1,-1],who:[]}),route:['0:2','1:1','2:2','w:0','w:2'],
 move:(s,k,n)=>{if(k==='w')flip(s.who,+n);else s.truth[k]=+n},
 draw:s=>sign('id NOT IN (2, NULL)')+
  [1,2,3].map((n,i)=>radiobank(i,['真','假','未知'],s.truth[i],'乘客 '+n)).join('')+
  sign('NOT EXISTS (SELECT 1 FROM Ban b WHERE b.id = p.id)')+
  label('NOT EXISTS 可通过的乘客')+pack([1,2,3].map((v,i)=>tap('w:'+i,'乘客 '+v,'tile',s.who.includes(i)))),
 grade:s=>s.truth[1]!==1?'2 不等于 2 为假。假 AND 未知的整体结果不可能为真或未知。':s.truth[0]!==2||s.truth[2]!==2?'不是 2 并不代表也能确定与 NULL 不相等。':same(s.who,[0,2])?'':'只排除在黑名单里能找到明确命中的乘客。'
}

const reports=[['A',2],['B',0],['C',3]]
const seqDials=[['for 行数',0,8,3],['let 行数',0,8,1],['B 的计数',0,8,1]]
const empty={
 title:'没有星星的那一夜',tag:'XQuery · Empty sequence',tool:'空序列计数器',
 task:'三个 star 分别有 2、0、3 份报告。两段表达式最外层都逐星循环。计算两段各返回几项，再拨出第二段在 B 上返回的计数。',
 how:'内层 for 逐一遍历报告。let 把整串报告绑定到变量，不会展开，即使绑定的是空序列。',
 hint:'B 没有报告。内层 for 没有迭代，let 仍会绑定空序列，让 count 算一次。',
 solve:'for 总共 5 项，let 总共 3 项。B 在第二段贡献一个值 0。注意输出 0 和没输出是两件事。',
 why:'两段都先执行外层 for。第一段每个报告返回一次。第二段每颗星只绑定一份完整序列，依次返回 2、0、3。count(()) 的结果是整数 0。',
 reward:'零份报告的那一夜也在星图里占了一行。',
 ...dialset(seqDials,[5,3,0],{
  draw:s=>pipe(reports.map(([n,v],i)=>txn(i+1,n,v+' 份')))+label('公共起始行')+sign('for $s in /sky/star')+label('① 接内层 for')+sign('for $r in $s/report return $r')+label('② 改接 let')+sign('let $r := $s/report return count($r)')+counter(s,seqDials),
  grade:s=>s[0]!==5?'内层 for 的次数跟报告走。':s[1]!==3?'let 不展开报告，外层每颗星仍然保留一次。':s[2]!==0?'B 的整份序列为空，count 会给出一个具体整数。':''
 })
}
const docRows=[['1','—','fleet','—'],['2','1','ship','—'],['3','2','name','雾灯'],['4','2','port','南'],['5','1','ship','—'],['6','5','name','海盐'],['7','5','port','北'],['8','1','name','北区']]
const shred={
 title:'拆成表的船队',tag:'XML shredding · Parent links',tool:'节点表追踪',
 task:'船队 XML 拆进了节点表。按 /fleet/ship[port="北"]/name，按顺序点出根、目标船、验证港口用的节点、最后返回的名字节点。用表中 value 作比较。',
 how:'parent 存父节点 id。port 用于验证同一条 ship。name 必须是这条 ship 的直接孩子。旁支里的同名元素也要排除。',
 hint:'先沿着「北」找 parent。以这个父编号再查 name。船队本身也有一个 name，注意过滤掉。',
 solve:'依次点 1、5、7、6。节点 7 证明第 5 行 ship 在北港。以 5 为 parent 的 name 是第 6 行「海盐」。',
 why:'沿 parent 自连接可以恢复树的层级。谓词中的 port 与最终的 name 都属于同一个 ship。第 8 行也是 name，父节点却是 fleet。这里按题设表中 value 列读每个节点的标量。',
 reward:'海盐号的名字从节点表里浮了出来。',
 init:()=>[],route:['0','4','6','5'],move:(s,k)=>{if(s.length>=4&&!s.includes(+k))return '先取下一枚已经选过的标记。';flip(s,+k)},
 draw:s=>sign('/fleet/ship[port="北"]/name')+rowstamp(['id','parent','tag','value'],docRows,s,'','跟踪')+
  pipe(s.length?s.map((v,i)=>txn(i+1,'#'+(v+1),docRows[v][2])):['根 → 船 → 港口 → 名字']),
 grade:s=>s[0]!==0?'从文档中的 fleet 根元素开始。':s[1]!==4?'先找「北」所在行的 parent。':s[2]!==6?'第三个位置记录提供筛选证据的 port。':s[3]!==5?'最后应返回 name，它的 parent 必须是这条船。':''
}
const networkFields=[['消息条数',0,16,5],['往返轮数',0,8,1],['完成秒数',1,20,8]]
const chain={
 title:'最后一班加急电报',tag:'Parallel messages · Critical path',tool:'并行发报计时器',
 task:'总部同时向三个分局发一条请求，各局收到后立即回一条。甲乙丙单程各用 1、2、3 秒，返程同速。必须收齐三份回执。求消息总数、并行往返轮数与完成时间。',
 how:'三条线路可以同时传，不争抢带宽。点一次各站「发报」接上三条时间线，然后拨出三个数。忽略处理开销。',
 hint:'每个分局一去一回，两条消息。并行的一轮往返都在同一刻起跑。最后一封回执什么时候到，才决定总耗时。',
 solve:'三个分局都按下发报。消息数 6，往返轮数 1，完成用时 6 秒。三条路径分别耗时 2、4、6 秒。',
 why:'消息数可以相加，共 3×2 条。并行往返只有一轮，关键路径走最慢的丙线。若改成逐站等回执再发，才会累加为 2+4+6=12 秒。延迟与总消息量是两个指标。',
 reward:'最远的回执到了，夜班电报室收工。',
 init:()=>({active:[],n:[5,1,8]}),route:['p:0','p:1','p:2','0:1','2:-1','2:-1'],
 move:(s,k,n)=>{if(k==='p')flip(s.active,+n);else s.n[k]+=+n},
 draw:s=>label('三线并发 · 同时起跑','每格 1 秒')+`<div class="timelineRows">${[1,2,3].map((v,i)=>tap('p:'+i,`<b>${['甲','乙','丙'][i]} · 发报</b><span>${range(6,k=>`<i class="${s.active.includes(i)?k<v?'outbound':k<2*v?'inbound':'':''}">${s.active.includes(i)&&k<2*v?k<v?'→':'←':'·'}</i>`).join('')}</span>`,'timeTrack',s.active.includes(i))).join('')}</div>`+counter(s.n,networkFields),
 grade:s=>s.active.length!==3?'三条线路都要接通。':s.n[0]!==6?'每个分局有一条请求和一条回执。':s.n[1]!==1?'同时出发的三条往返算同一轮。':s.n[2]!==6?'别把并行线路的秒数相加，找最后到达的回执。':''
}
export const bottles=[...dispatches,...extraCoast,[acid,view],[notIn,empty],[shred,chain]]
