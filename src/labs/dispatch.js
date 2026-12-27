// Independent bottle commissions, part I. None of the main letters is required.
import {icon} from '../icons.js'
import {range,pad} from '../math.js'
import {tap,esc,code,txn,pipe,label,note,sign,stat,same,sequence,eq,pack,ticket,txface,code as c,tabs,table,radiobank,rollway,flip,selecting,bar,dial,bumps,rollers,counter,dialset,rowstamp,cableSet} from './kit.js'

export function twoSided({info,probe,meta,rows,sets,drops,captions,check,measure}){
 return {...meta,
  init:()=>({side:0,hands:[[],[]]}),
  move:(s,k,n)=>{
   if(k==='t')s.side=+n
   else flip(s.hands[s.side],+k)
  },
  draw:s=>info(s)+tabs(s.side,drops)+
    rowstamp(captions,rows,s.hands[s.side],'','选')+
    stat(drops.map((d,i)=>[d,measure?measure(s.hands[i]):s.hands[i].map(k=>rows[k][0]).sort().join(' ')||'—']),'miniMeter'),
  route:sets.flatMap((list,i)=>[...i?['t:1']:[],...list.map(String)]),
  grade:s=>{
   const i=sets.findIndex((arr,k)=>!same(s.hands[k],arr))
   return i<0?'':check(i,s.hands[i])
  }
 }
}
const gates=twoSided({
 meta:{
  title:'安检门和分拣门',tag:'CHECK vs WHERE',tool:'双门验货台',
  task:'货物重量 kg 可以为空。两道门各自检查原来的四件货，条件都是 kg > 0。先选能通过 CHECK 的货，再选被 WHERE 捞出的行。',
  how:'点两扇门切换，分别给能通过本门的货盖章。CHECK 拒绝 FALSE，WHERE 只留下 TRUE。',
  hint:'先对重量 0 和 −1 做普通比较。最后单独想 NULL。它产生 UNKNOWN，对两扇门的影响不一样。',
  solve:'CHECK 选 A 和 C。WHERE 只选 A。NULL 的比较是 UNKNOWN，能过这条 CHECK，却不会被 WHERE 捞出。',
  why:'CHECK (kg > 0) 不会自动加上 NOT NULL。要拒收缺失重量的货，另设 NOT NULL。查询时可以用 IS NULL 专门找出那些重量未知的行。',
  reward:'未称重的包裹被留下补登记。'
 },info:()=>sign('kg &gt; 0','允许 NULL'),drops:['CHECK 入库','WHERE 查询'],rows:[['A',4],['B',0],['C',null],['D','−1']],captions:['包裹','kg'],sets:[[0,2],[0]],
 check:(i,s)=>s.includes(1)||s.includes(3)?'条件是严格大于零。两道门都拒绝明确为假的比较。':!s.includes(0)?'4 明确大于 0，两扇门都应该通过。':i?'WHERE 不会留下 UNKNOWN。':'没有 NOT NULL。对重量未知的那一行，CHECK 真的得到 FALSE 了吗？'
})
const cascadeRows=[['N','港口','根记录'],['S','港口','根记录'],['P','信箱','港 N'],['Q','信箱','港 S'],['a','邮件','箱 P'],['b','邮件','箱 Q'],['c','邮件','箱 P']]
const cascade={
 title:'撤掉北港之后',tag:'ON DELETE CASCADE',tool:'连锁撤站演练',
 task:'只演练删除北港 N。信箱引用港口，邮件引用信箱，两处外键都是 ON DELETE CASCADE。请标出最终消失的所有记录，包含最初那行。',
 how:'点记录盖上撤站标记。先找直接引用 N 的箱子，再找那些箱子装的信。这里仅操作虚构登记表。',
 hint:'级联方向沿着「被引用的父行 → 引用它的子行」传播。删除一行不会让同一张表的其他行一起消失。',
 solve:'标记 N、P、a、c。S 和 Q 那一支保留，b 也留在 Q。',
 why:'N 消失会让 P 失去父行，级联再沿 P 到 a 和 c。若外键改为 RESTRICT，在引用仍存在时原删除会被拒绝。SET NULL 则要求引用列允许为空。',
 reward:'北港的旧号码封存了，南港照常送信。',
 ...selecting(s=>rowstamp(['编号','类别','归属'],cascadeRows,s,'','撤站'),s=>s.some(x=>[1,3,5].includes(x))?'南港 S 那条链与 N 无关。':!s.includes(0)?'还要算入最初被撤销的北港行。':s.length<4?'沿两层外键接着走，P 还有哪些信？':'',[0,2,4,6])
}
const paymentSchemes=[
 ['订单表',['保留两行','先按户求和','按金额去重']],['付款表',['按金额去重','保留三行','先按户求和']]
]
const multiply={
 title:'凭空多出的船票',tag:'Join multiplicity',tool:'双账合并机',
 task:'同一个人有两张各 6 元的订单，付款三次，分别为 5、5、2 元。两张明细表只能按人连接。要求连接后每人恰好一行，两边合计都保真。',
 how:'给订单和付款分别装上前处理齿轮。按金额去重会把同金额的不同交易合成一笔。下方显示实际拼接结果。',
 hint:'两张订单各自都会配到三张付款。一对多再接一对多时，先把两边各做成每人一行。',
 solve:'订单和付款都选「先按户求和」。左边 12，右边 12，只剩 1 × 1 行。金额去重会吞掉真实的重复交易。',
 why:'原始连接会产生 2 × 3 = 6 行。订单总额被重复三次，付款总额重复两次。按各自业务主键保留交易，再按人汇总，才能安全地连接同粒度结果。',
 reward:'重复的票影消散，两边都是十二元。',
 init:()=>[0,1],route:['0:1','1:2'],move:(s,k,n)=>s[k]=+n,
 draw:s=>{
  const a=[[6,6],[12],[6]][s[0]],b=[[5,2],[5,5,2],[12]][s[1]]
  const joined=a.flatMap(x=>b.map(y=>[x,y]))
  return sign('订单 6、6　⋈　付款 5、5、2','按人相等配对')+
   rollway(paymentSchemes,s)+pipe(joined.map(([x,y])=>txn(2,'('+x+', '+y+')')))+
   stat([['行数',joined.length],['订单合计',joined.reduce((v,k)=>v+k[0],0)],['付款合计',joined.reduce((v,k)=>v+k[1],0)]])
 },
 grade:s=>s[0]===2||s[1]===0?'两笔同金额交易都有自己的编号，不能靠 DISTINCT 金额去重。':s[0]!==1||s[1]!==2?'还有多行匹配。把两边分别变成每人一行，再用相同的键对接。':''
}
const unionWheels=[['只留信号',0,6,1],['保留来源',0,6,2],['UNION ALL',0,6,3]]
const union={
 title:'同一封电报发了几遍',tag:'UNION · DISTINCT',tool:'两路电报并带器',
 task:'先算两路只输出信号时 UNION 有几行。再给输出加上各自的来源列，重新做 UNION。最后改成 UNION ALL，算第三个行数。',
 how:'读两路电报，拨三个轮子。UNION 将完整输出行相同的记录合并；UNION ALL 保留重复。',
 hint:'两路共同有一条 W。只选字母时它们是同一行。把来源也放进输出，(甲,W) 和 (乙,W) 就不同了。同一路重复仍然相同。',
 solve:'三个轮子分别为 3、4、6。信号共 W、N、S。含来源时为甲 W、甲 N、乙 W、乙 S。ALL 保留六行。',
 why:'去重的单位是整条投影结果，增加一列会改变哪些行相同。UNION ALL 不做去重。两支结果必须有相同列数和可对应的类型。',
 reward:'电台只消掉了真正重复的回声。',
 ...dialset(unionWheels,[3,4,6],{
  draw:s=>label('甲台')+pipe(['W','N','W'].map(x=>txn(1,x)))+label('乙台')+pipe(['S','W','S'].map(x=>txn(2,x)))+counter(s,unionWheels),
  grade:s=>s[0]!==3?'先遮住来源栏。两路合起来共有几种不同字母？':s[1]!==4?'保留来源时，同一台内部的重复也要去掉。':s[2]!==6?'ALL 保留每一条，包括同一台重复发送的。':''
 })
}
const observations=[['A','读未提交价格'],['B','同一行价格变了'],['C','相同条件多出一行']]
const kinds=[['Phantom','幻读'],['Dirty read','脏读'],['Non-repeatable','不可重复读']]
const isolation={
 title:'三位乘客的证词',tag:'Isolation anomalies',tool:'异常接线板',
 task:'三个独立事务分别遇到一种读异常。A 读到后来被撤销的价格。B、C 的第二次读发生在别人的更改提交之后。为每份证词接上术语。',
 how:'先点证词再点术语。留意未提交、同一行的值、满足条件的行集合，三种证据不能混用。',
 hint:'同一行前后不同看 non-repeatable read。按同一谓词再次查询，多出此前不存在的匹配行，看 phantom。',
 solve:'A 接 Dirty read，B 接 Non-repeatable，C 接 Phantom。只有 A 用到了别人还没提交的值。',
 why:'脏读看提交时点。不可重复读比较同一条既有记录前后的值。幻读比较重复条件查询的匹配集合。即使匹配总数不变，成员也可能发生变化。',
 reward:'三份证词被送进了正确的档案袋。',
 ...cableSet(observations,kinds,['01','12','20'],{face:txface,leftTitle:'证词',rightTitle:'异常类型',unique:true,mismatch:'先找价格后来被回滚的那一份。再区分是原有行变化，还是多了一个成员。'})
}
const ships=[['D','卸货'],['A','引航'],['C','加油'],['B','领票']]
const charting={
 title:'让两条支流汇合',tag:'Topological sort',tool:'拓扑调度队列',
 task:'给先行图找一条合法串行顺序。A 要先于 B 和 C。B、C 都必须先于 D。允许不同答案。',
 how:'依次点四艘船。每次只发走没有未满足前驱的船。中间两艘有没有直接的先后限制？',
 hint:'先从入度为 0 的结点开始。删掉它和它发出的边。若同时出现两个零入度结点，任选一个都可以。',
 solve:'A、B、C、D 或 A、C、B、D 都可以。B 和 C 之间没有约束。',
 why:'先行图的拓扑序给出冲突等价的串行顺序。有多个零入度结点时可能有多个合法答案。尚有结点但谁都没有零入度时，图里存在环。',
 reward:'四艘船分头出发，在码头汇合。',
 ...sequence(ships,[1,3,2,0],{face:txface,caption:'发船次序',source:'待命的船',above:()=>sign('A → B → D　　A → C → D','保持四条有向边'),
  grade:s=>s[0]!==1?'只有一艘船没有任何前驱。':s.length!==4?'四艘船都要安排。':s.at(-1)!==0?'D 要等待 B 和 C 两个前驱。':''})
}
const lockOpts=[['S 后来 U',['放行','等待']],['U 后来 S',['放行','等待']],['IX 后来 IX',['放行','等待']],['IX 后来 S',['放行','等待']]]
const upgrade={
 title:'借钥匙要看方向',tag:'Update & intention locks',tool:'四道锁闸',
 task:'每行独立，已有锁在左，新请求在右，持有者和请求者是不同事务。按课内规则分别给新请求放行或挂起。后两行只检查同一张表的表级权限。',
 how:'U 是更新锁，IX 预告要写子节点。既有 S 时可以再发一个 U，既有 U 会阻止新读者。表级 IX 之间可共存。',
 hint:'U 与 S 的兼容性有方向。表上的两个 IX 可以指向两条不同的行，而整表 S 必须覆盖每一行。',
 solve:'从上到下依次放行、等待、放行、等待。表级 IX 放行之后还得继续检查实际行锁。',
 why:'U 让已有读者逐步离开，拿 U 的事务还要升 X 才能写。IX 代表计划在更低层写，不是已经独占整张表。整表 S 与 IX 冲突。',
 reward:'四盏许可灯各自亮到了正确颜色。',
 ...rollers(lockOpts,[0,1,0,1],{draw:s=>label('现有锁 → 新请求','四个独立瞬间')+rollway(lockOpts,s)+note('前两行是同一行的数据锁，后两行是表上的意向锁与表锁。'),
  grade:s=>s.includes(-1)?'还有一扇闸没处理。':s[0]||!s[1]?'留意请求方向。已有的 S 读者不被赶走，持有 U 后也不再让新的 S 插队。':s[2]||!s[3]?'意向写只预告低层的写，不能同时准许别人持有整表读锁。':''})
}
const policies=[
 ['A','STEAL','FORCE'],['B','NO STEAL','NO FORCE'],['C','NO STEAL','FORCE'],['D','STEAL','NO FORCE']
]
const buffers=twoSided({
 meta:{
  title:'断电应急箱',tag:'STEAL · FORCE',tool:'两套恢复工具',
  task:'给四套独立的缓冲策略配置最少的数据页恢复工具。先选必须支持 UNDO 的系统，再选必须支持 REDO 的系统。',
  how:'分别装两类工具。STEAL 允许未提交更新先写盘，FORCE 要求提交时相关数据都已落盘。一个系统可以两类都要。',
  hint:'盘上可能多出未提交的数据就要有办法撤回。盘上可能缺少已提交的数据就要有办法补写。',
  solve:'UNDO 给 A、D。REDO 给 B、D。C 只有已提交的更新能写盘且提交时必须落盘，在题设模型下两类都不需要。',
  why:'STEAL 决定需不需要 UNDO。NO FORCE 决定需不需要 REDO。这里比较课内崩溃模型下的数据页恢复，不等于实际数据库可以没有任何日志。',
  reward:'应急箱里一件工具也没装错。'
 },info:()=>sign('缓冲策略','逐套判定'),drops:['配 UNDO','配 REDO'],rows:policies,captions:['系统','提前写盘','提交刷页'],sets:[[0,3],[1,3]],
 check:i=>i?'只看最后一列。哪些系统不强制在提交时把相关数据页都写盘？':'只看 STEAL 一列。哪些系统允许尚未提交的页提前上盘？'
})
const recoveryFlags=[
 ['① W₁ R₂ C₂ C₁',['不可恢复','仅可恢复','无级联','严格']],
 ['② W₁ R₂ C₁ C₂',['不可恢复','仅可恢复','无级联','严格']],
 ['③ W₁ W₂ C₁ C₂',['不可恢复','仅可恢复','无级联','严格']],
 ['④ W₁ C₁ R₂ C₂',['不可恢复','仅可恢复','无级联','严格']]
]
const recoverable={
 title:'四班车的安全界线',tag:'Recoverability · ACA · Strict',tool:'调度分级尺',
 task:'四行独立，所有读写都作用于 X，读最新一次写，C 表示提交。给每行盖上能满足的最强标签。③ 是两次不先读的盲写。',
 how:'读者先于来源提交会不可恢复。无级联要求只读已提交写。严格还不允许其他事务覆盖未提交写。无级联和严格分开标时取更强者。',
 hint:'①② 都读了脏数据，只差提交顺序。③ 没有读，不会有读依赖，但 W₂ 是否覆盖了未提交的 W₁？',
 solve:'① 不可恢复，② 仅可恢复，③ 无级联但不严格，④ 严格。第三行没有任何读，却有脏写。',
 why:'Strict ⊆ Cascadeless ⊆ Recoverable。可恢复约束提交顺序，无级联约束读的时刻，严格还约束覆盖写的时刻。不能单看先行图是否有环。',
 reward:'四班车贴好了各自的安全标签。',
 ...rollers(recoveryFlags,[0,1,2,3],{
  draw:s=>rollway(recoveryFlags,s).replaceAll('class="switchlane ','class="switchlane wideSwitch '),
  grade:s=>s.includes(-1)?'每行各选一个最强标签。':s[0]!==0?'第一行 T2 读了 T1，却先于 T1 提交。':s[1]!==1?'第二行只把提交顺序修好了，脏读仍然发生。':s[2]!==2?'第三行没有读，但是后一次写覆盖了前一笔未提交的值。':s[3]!==3?'最后一行等到 T1 提交以后才读，连最强要求也满足。':''
 })
}
const basicTimes=[
 ['① T12 读 X',['放行','重启']],['② T10 写 X',['放行','重启']],['③ T18 写 X',['放行','重启']],['④ T15 读 X',['放行','重启']]
]
function stampTrace(s){
 let r=5,w=8,out=[]
 for(let i=0;i<4&&s[i]!==-1;i++){
  let time=[12,10,18,15][i]
  if(!s[i]){if(i===0||i===3)r=Math.max(time,r);else w=time}
  out.push(txn(s[i]+1,s[i]?'重启':'通过','('+r+', '+w+')'))
 }
 return out
}
const basic={
 title:'回拨的单版本时钟',tag:'Basic timestamp ordering',tool:'读写时钟',
 task:'只有一个版本的 X。起始 RT=5、WT=8。T 后的数字就是 TS。按顺序审批四个请求，重启者不在本段重试。采用基本时间戳协议。',
 how:'读要求 TS ≥ WT，放行后 RT 取原值与 TS 的较大值。写要求 TS ≥ RT 且 TS ≥ WT，放行后将 WT 改为 TS。被拒时两个时钟都不动。',
 hint:'第一步读 12 比上一次写 8 要晚，记住它会提高 RT。没有旧版本供最后一个迟来的读者查阅。',
 solve:'按顺序放行、重启、放行、重启。最终 RT=12、WT=18。重启后会另取更大的时间戳。',
 why:'T12 先把 RT 提高到 12，所以更老的写者 T10 必须重启。T18 安全写入，WT 升为 18。单版本中 T15 读不到被覆盖的旧值，也必须重启。',
 reward:'时钟按正确的方向走了。'
 ,...rollers(basicTimes,[0,1,0,1],{
  draw:s=>sign('初始 (RT, WT) = (5, 8)')+rollway(basicTimes,s)+pipe(stampTrace(s).length?stampTrace(s):['按已完整选择的前缀推演 (RT, WT)']),
  grade:s=>s.includes(-1)?'还有请求没有批。':s[0]!==0?'第一次读只需比较 TS 和 WT。':s[1]!==1?'第一次读取已经把 RT 提高，后来这笔写能插进那次读取之前吗？':s[2]!==0?'T18 没有落后于任何一个时钟。':s[3]!==1?'检查最新的 WT。现在只有一个版本可读。':''
 })
}
export const dispatches=[[gates,cascade],[multiply,union],[isolation,charting],[upgrade,buffers],[recoverable,basic]]

