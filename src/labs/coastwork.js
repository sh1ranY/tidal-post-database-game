import {icon} from '../icons.js'
import {range,pad,TAU} from '../math.js'
import {tap,esc,code,txn,pipe,label,note,sign,stat,same,sequence,eq,pack,ticket,txface,tabs,table,radiobank,rollway,flip,selecting,bar,dial,bumps,rollers,counter,dialset,rowstamp,cableSet} from './kit.js'
import {twoSided} from './dispatch.js'
import {xpathIds} from './bells.js'

const R=[['A','北'],['A','南'],['B','北']],S=[['A','北'],['A','西'],['B','南']]
const keys=side=>R.flatMap((r,i)=>S.flatMap((s,j)=>r[0]===s[0]&&(!side||r[1]===s[1])?[3*i+j]:[]))
const natural={
 title:'同名的港口列',tag:'Natural join · Rename ρ',tool:'自然连接棋盘',
 task:'先让 R(sid,H) 和 S(sid,Z) 做自然连接。再把 S 的 Z 改名为 H，做第二次自然连接。在两个棋盘分别标出所有能拼在一起的行对。',
 how:'R 在左，S 在上。点两条记录交叉的格子。自然连接要求所有同名列上的值都相同。换棋盘保留上次的结果。',
 hint:'第一轮只有 sid 是共同列。第二轮 H 也同名，两个位置都得相同。改名不会改掉任何数据值。',
 solve:'原棋盘勾左上角 2×2 的四格，再勾右下角，共 5 对。改名后只留左上角的 A 北 对 A 北。',
 why:'H 和 Z 虽然原来都描述港口，列名不同，自然连接不会自动拿它们比较。重命名后出现两个共同列，必须在 sid、H 上同时相等，输出从五行变成一行。',
 reward:'两张海图里只剩一座真正重合的码头。',
 init:()=>({page:0,marks:[[],[]]}),move:(s,k,n)=>{if(k==='t')s.page=+n;else flip(s.marks[s.page],+k)},
 route:[...keys(0).map(String),'t:1',...keys(1).map(String)],
 draw:s=>tabs(s.page,['原表 ⋈','改名后 ⋈'])+
  `<div class="joinmatrix"><b>R ↓　S →</b>${S.map(x=>`<span><small>sid · ${s.page?'H':'Z'}</small>${x.join(' ')}</span>`).join('')}${R.map(([x,y],i)=>`<span><small>sid · H</small>${x} ${y}</span>${S.map((_,j)=>tap(3*i+j,s.marks[s.page].includes(3*i+j)?icon('check',21):'·','cell',s.marks[s.page].includes(3*i+j),`aria-label="R${i+1} 与 S${j+1}"`)).join('')}`).join('')}</div>`+
  stat([['原表',s.marks[0].length+' 对'],['改名后',s.marks[1].length+' 对']]),
 grade:s=>!same(s.marks[0],keys(0))?'第一轮只比较 sid。同一个 A 可以匹配右表里的多个 A。':!same(s.marks[1],keys(1))?'第二轮港口也要相等。改名后 B 北 还能和 B 南 拼吗？':''
}
const fields=[['mid','邮件号'],['note','备注'],['kg','重量'],['port','港口'],['addr','地址']]
const covering={
 title:'一本够用的索引',tag:'B+ tree · Covering index',tool:'索引装订机',
 task:'查询只要北港且 kg≥5 的邮件号。设计一个最短的有序复合索引，先定位等值前缀，再连续扫描重量范围，最后从索引直接取邮件号。',
 how:'从左到右排三个字段。假定索引不会额外自带 mid，输出字段也得放进去。键按字典序排列。',
 hint:'如果把范围列放在最前面，各港的记录会混在重量范围中。先固定港口，再在这个港口内部寻找重量起点。',
 solve:'依次装订 port、kg、mid。前两列定位连续范围，最后一列给出邮件号，不用再查数据页。',
 why:'索引 (port, kg, mid) 把北港中 kg≥5 的键放在连续区间里，且覆盖 SELECT 和条件所需的列。覆盖性取决于查询读哪些列。若要再取 addr，这本索引就不够了。',
 reward:'制图师只翻目录就找到了邮件号。',
 ...sequence(fields,[3,2,0],{
  face:txface,source:'可用字段',caption:'有序键 · 从左到右',
  above:()=>sign("SELECT mid FROM Mail WHERE port='北' AND kg &gt;= 5"),
  grade:s=>s[0]!==3?'先放一个能用等号确定的字段。':s[1]!==2?'接下来要在北港里面沿哪一列扫一段连续范围？':s[2]!==0?'筛选可以做了，但索引里还缺要输出的那一列。':''
 })
}

const copies=[['N01','北主站',10],['S04','南主站',15],['N01','备站',10],['N02','北主站',10],['N02','备站',10],['S05','南主站',20]]
const replicas={
 title:'备份不是第二次买票',tag:'Replication · Reconstruction',tool:'备用航线开关',
 task:'北主站停机，南主站和备站在线。全表按南北水平分片，北片有完整同步副本。标出参与收入汇总的实际记录，不能漏单或重复。',
 how:'点行取数。订单号全局唯一，同号来自同一笔交易。金额相同不一定是同一单。北主站已不可达。',
 hint:'先认清每一个逻辑订单号，再选一份在线记录。北方两张 10 元票的编号不同。',
 solve:'取 S04、备站 N01、备站 N02、S05 四行。只读可达副本，收入 15+10+10+20=55。',
 why:'水平分片把行分开，复制为同一个事实增加物理副本。恢复全表时先保证逻辑行完整且只出现一次。按金额去重会丢掉确实不同的订单。',
 reward:'停机的北站没有少报一笔收入。',
 ...selecting(s=>rowstamp(['订单','来源','金额'],copies,s,'','取数')+
   sign('已选 '+s.length+' 行','合计 '+s.reduce((v,i)=>v+copies[i][2],0)+' 元'),
  s=>s.some(i=>copies[i][1]==='北主站')?'北主站现在已停机，需要从仍在线的站点拿数据。':s.length<4?'每个不同编号都要保留。两笔 10 元可以是真的两单。':'',[1,2,4,5])
}
const waits=[['T1'],['T2'],['T3'],['T4']]
const globalWait={
 title:'看不见的跨海死结',tag:'Distributed deadlock',tool:'全局等待图',
 task:'只合并同一时刻仍然存在的等待边。两个站点分别上报当前请求和一条已经撤销的历史请求，接出现在的全局等待图。',
 how:'先点等待者，再点实际挡住它的持锁者。每条有效等待都要接入，不在环中的分支也要保留。',
 hint:'单看任一站都找不到环，把当前两站的边合起来才能发现它。历史请求已经获准，不再贡献边。',
 solve:'接 T1 → T2、T2 → T3、T3 → T1、T4 → T2。T1、T2、T3 形成跨站环。不要接已经解除的 T3 → T4。',
 why:'本地无环不保证全局无环。必须合并一致时间点的等待图，否则过期的边可能制造假环。T4 虽在等，却不在环里，只让它退出无法打破这个死锁。',
 reward:'远端的两张图终于拍在了同一秒。',
 ...cableSet(waits,waits,['01','12','20','31'],{
  face:txface,leftTitle:'等待者',rightTitle:'持锁者',allowSelf:false,
  above:()=>note('甲站　T1 等 T2，T3 等 T1。乙站　T2 等 T3，T4 等 T2。旧报文「T3 等 T4」已经解除。'),
  mismatch:'对照两站的当前请求。先完全划掉旧报文，再看等待方向。'
 })
}

const refs=['p1','p2','p3']
const badges={
 title:'信使的旧门牌',tag:'DTD · ID & IDREFS',tool:'引用修复台',
 task:'三位信使依次使用 p1、p2、p3。只有第二位的 ID 被误改。名册必须恢复三名信使，值班组只邀请第一和第三位。修好 ID 和引用列表。',
 how:'上排改第二个 ID，下排点亮要放进 IDREFS 的值。ID 在文档中必须唯一。每个引用都需要实际存在的目标。',
 hint:'p1 已被第一位占用。光通过 DTD 检查还不够，值班组不能把第二位也叫来。',
 solve:'把第二位 ID 设为 p2，值班组只勾 p1 与 p3。组的声明即使出现在人员列表之前，也能引用后面的 ID。',
 why:'ID 是整个 XML 文档内唯一的标识。IDREFS 要求每个引用能解析到某个 ID，但 DTD 不会替你判断它指的是哪种角色，或值班组是否请了对的人。',
 reward:'两张夜班请柬都送对了人。',
 init:()=>({who:0,refs:[]}),route:['w:1','r:0','r:2'],move:(s,k,n)=>{if(k==='w')s.who=+n;else flip(s.refs,+n)},
 draw:s=>`<div class="sqlcode">${esc(`<team members="${s.refs.map(i=>refs[i]||'p4').join(' ')}"/>\n<postman id="p1"/>\n<postman id="${refs[s.who]}"/>\n<postman id="p3"/>`)}</div>`+
  radiobank('w',refs,s.who,'第二位 ID')+
  label('值班组 members','IDREFS')+pack([...refs,'p4'].map((x,i)=>tap('r:'+i,x,'tile',s.refs.includes(i)))),
 grade:s=>s.who!==1?'有两名信使用了同一个 ID。先消除冲突。':s.refs.includes(3)?'p4 没有对应的信使。':s.refs.includes(1)?'DTD 可能认可这个引用，但它请来了不值班的人。':same(s.refs,[0,2])?'':'值班组还少一位。'
}
const siblings=['A','B','C','D']
const axRoot='<line>'+siblings.map(x=>`<bell id="${x}"/>`).join('')+'</line>'
const paths=["//bell[@id='D']/preceding-sibling::bell[1]","(//bell[@id='D']/preceding-sibling::bell)[1]"]
const backward={
 title:'钟声从哪里倒回来',tag:'XPath · Reverse axis',tool:'反向兄弟轴',
 task:'四只 bell 是同一个父元素的孩子，文档顺序为 A、B、C、D。以 D 为起点，分别给两条路径选择结果。',
 how:'两条路径都向前找 bell 兄弟。直接跟在反向轴上的位置从近处排，括号外的位置按文档顺序排。',
 hint:'想象站在 D 身边向左数。第一条问最近的前一位，第二条先收齐集合，再从整个文档开头找第一个。',
 solve:'Ⅰ 点 C，Ⅱ 点 A。D 自身不属于自己的 preceding-sibling。',
 why:'preceding-sibling 是反向轴。作为轴步骤一部分的 [1] 取最近的匹配兄弟。括号先完成整个节点集，再由外层 [1] 按文档顺序过滤。',
 reward:'最后一口钟找回了前一声回音。',
 init:()=>[-1,-1],route:['0:2','1:0'],move:(s,k,n)=>s[k]=+n,
 probes:[[paths[0],['C']],[paths[1],['A']]],xml:axRoot,
 draw:s=>pipe(siblings.map((v,i)=>txn(i+1,v,i===3?'起点':'bell')))+paths.map((p,i)=>sign(esc(p))+radiobank(i,siblings,s[i],i?'Ⅱ':'Ⅰ')).join(''),
 grade:s=>{
  let i=paths.findIndex((p,k)=>xpathIds(axRoot,p,k?['A']:['C'])[0]!==siblings[s[k]])
  return i===0?'第一条的 [1] 直接修饰反向轴，先看 D 左边最近的兄弟。':i===1?'第二条的 [1] 在括号外，从文档顺序最早的那一个开始数。':''
 }
}
const nodes=[['B',2],['B',5],['D',8],['A',11],['C',14]]
function hashRing(s){
 let ticks=range(16,i=>{
  let x=146+100*Math.sin(i*TAU/16),y=139-100*Math.cos(i*TAU/16)
  return `<circle cx="${x}" cy="${y}" r="${i===2?11:4.6}" fill="${i===2?'#ffaa4f':'#347e84'}"/>`
 })
 return `<div class="hashRing"><svg viewBox="0 0 292 278" aria-hidden="true"><circle cx="146" cy="139" r="100" fill="#d5eee4" stroke="#427777" stroke-width="3"/>
 ${ticks.join('')}<path d="M114 116 q36-32 68 0l-3-14m3 14-17-1" fill="none" stroke="#296a77" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><text x="146" y="154" font-size="21" font-weight="700" text-anchor="middle" fill="#164255">KEY = 2</text><text x="146" y="179" text-anchor="middle" font-size="13" fill="#3b626a">顺时针 · 共三份</text></svg>${nodes.map(([name,k],i)=>{
  let x=146+100*Math.sin(k*TAU/16),y=139-100*Math.cos(k*TAU/16)
  return tap(i,`<b>${name}</b><small>${k}</small>`,'hashNode '+(i===0?'exact':''),s.includes(i),`style="left:${100*x/292}%;top:${100*y/278}%"`)
 }).join('')}</div>`
}
const hash={
 title:'环上的第二个港口',tag:'Consistent hashing',tool:'哈希罗盘',
 task:'键落在 2，恰好命中也算。复制因子 3，包含主份。按顺时针点击主节点和另两个副本的位置，三份必须放在不同物理机器。',
 how:'大字母是物理机器，小数字是虚拟节点位置。沿环依次点选，碰到已经用过的机器就跳过。',
 hint:'位置 2 和 5 都是 B 这台机器。它们有两个虚拟位置，故障时却会一起掉线。',
 solve:'按顺序点 B₂、D₈、A₁₁。B₅ 必须跳过，三份中第一份就是主份。',
 why:'先沿题设方向选择第一个负责的虚拟位置，再沿同一方向补齐不同物理节点。副本数包括主份。哈希环只解决数据落点，不保证同步更新。',
 reward:'三枚副本安全落在三座不同的港口。',
 init:()=>[],route:['0','2','3'],move:(s,k)=>{if(s.length===3&&!s.includes(+k))return '三个位置都选满了，点一次已选节点就能取回。';flip(s,+k)},
 draw:s=>hashRing(s)+pipe(s.length?s.map((i,k)=>txn(k+1,nodes[i].join(' · '),k?'副本':'主份')):['等待选取主份']),
 grade:s=>s[0]!==0?'恰好命中也算，不用从目标之后再开始。':s.includes(1)?'两个 B 位置属于同一台物理机器。':eq(s,[0,2,3])?'':'顺时针找之后的两台新机器，不要跨过尚未用过的节点。'
}
const vectors=[['瓶甲',2,1,2],['瓶乙',4,1,3],['瓶丙',3,3,1]]
const clocks={
 title:'同时写来的两封信',tag:'Vector clocks · Merge',tool:'版本向量混合器',
 task:'先选出未被其他版本严格支配的信。将它们合并后在节点 B 写成一个新版本。坐标顺序是 A、B、C。',
 how:'三列全都不小于且至少一列更大，才叫严格支配。合并时逐列取最大，最后把本次写入节点那列加一。',
 hint:'甲和乙逐列比较。乙和丙则各有一列领先。不要把三个数加起来比大小。',
 solve:'选瓶乙和瓶丙。取逐列最大得到 (4,3,3)，再将 B 加 1，拨成 (4,4,3)。',
 why:'乙支配甲。乙与丙在不同的坐标领先，逻辑上并发。向量时钟记录因果先后，逐列取最大并增加本地分量形成新版本。信件内容冲突还需要另外的合并规则。',
 reward:'两份并发来信都有了去处。',
 init:()=>({chosen:[],w:[2,2,2]}),route:['b1','b2','0:1','0:1','1:1','1:1','2:1'],
 move:(s,k,n)=>{if(k[0]==='b')flip(s.chosen,+k[1]);else s.w[k]+=+n},
 draw:s=>rowstamp(['版本','A','B','C'],vectors,s.chosen,'b','合并')+label('合并后的新向量','写入节点 B')+counter(s.w,[['A',0,6],['B',0,6],['C',0,6]]),
 grade:s=>!same(s.chosen,[1,2])?'找出只落后、从未领先的版本，把它排除。':s.w[0]!==4||s.w[2]!==3?'A 和 C 都取两个保留版本中该列的最大值。':s.w[1]!==4?'别忘了本次写发生在 B，合并后这个坐标还要再走一步。':''
}
const fees=[['L1','A',8,3],['L2','A',6,3],['L3','B',9,3],['L4','C',4,2]]
const grain={
 title:'运费粘在了每一行',tag:'Fact grain · Measures',tool:'订单粒度核算',
 task:'报表一行是一条商品明细，但运费属于整张订单。点选需要计入运费的行，每个订单只取一个代表。相同金额可能属于不同订单。',
 how:'同一订单的任意一行都能代表它的运费。商品金额则按所有明细相加，不受选中状态影响。',
 hint:'A 有两条明细，可以取 L1 或 L2 的运费，不能两次都取。B 的运费碰巧也是 3。',
 solve:'选 L1、L3、L4，或 L2、L3、L4。商品款 27，运费 3+3+2=8，合计 35。',
 why:'商品金额可按明细求和，订单运费位于更粗的粒度，若在每条明细上都加一次会高估。按金额 DISTINCT 又会吞掉同额不同单。需要先按订单身份还原。',
 reward:'每张订单只交了一次运费。',
 ...selecting(s=>rowstamp(['明细','订单','商品','运费'],fees,s,'','计费')+
  stat([['商品款',27],['运费',3*s.length-Number(s.includes(3))],['合计',27+3*s.length-Number(s.includes(3))]]),
  s=>s.includes(0)&&s.includes(1)?'订单 A 的运费被收了两次。任取一条即可。':!s.includes(2)?'B 与 A 是不同订单，同额也要算。':s.length===3?'':'还没有让每张订单各出现一次。',[0,2,3])
}
const visits=[['甲','茶'],['乙','橘'],['甲','橘'],['丙','茶、盐'],['丁','橘、茶'],['丙','茶']]
const customer={
 title:'熟客的第二趟船',tag:'Customer-level baskets',tool:'按顾客重组篮子',
 task:'改用每人一篮。合并每位顾客所有购物记录，点出既买过茶又买过橘的人，再算「茶 → 橘」的顾客级支持度和置信度。',
 how:'同一人可以分两趟买齐。每个顾客只算一次。分母分别取所有人和买过茶的人。',
 hint:'检查甲的两趟购物。丙来过两次，却始终只是一位买茶的顾客。',
 solve:'选甲、丁。4 人里有 2 人都买过，支持度 2/4。3 人买过茶，其中 2 人买过橘，置信度 2/3。',
 why:'这里的单位是顾客。甲在不同交易中分别买茶和橘，合并后仍算同时包含。丙买两次茶只贡献一位前件顾客。分子与分母必须使用同一粒度。',
 reward:'分两趟购物的客人也收到了补给。',
 init:()=>({who:[],s:-1,c:-1}),route:['a:0','a:3','s:1','c:2'],
 move:(s,k,n)=>{if(k==='a')flip(s.who,+n);else s[k]=+n},
 draw:s=>table(['顾客','本次购物'],visits,'compact')+
  label('买过两种商品的人')+pack(['甲','乙','丙','丁'].map((x,i)=>tap('a:'+i,x,'tile',s.who.includes(i))),'peoples')+
  radiobank('s',['1/6','2/4','2/6'],s.s,'支持度')+radiobank('c',['2/4','1/3','2/3'],s.c,'置信度'),
 grade:s=>!same(s.who,[0,3])?'同一个人分开买过茶和橘也要算。把所有同名行合成一篮。':s.s!==1?'支持度的分母是所有不同的顾客。':s.c!==2?'置信度的分母是买过茶的不同顾客。':''
}
export const extraCoast=[[natural,covering],[replicas,globalWait],[badges,backward],[hash,clocks],[grain,customer]]

