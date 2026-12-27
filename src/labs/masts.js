import {icon} from '../icons.js'
import {pad,range} from '../math.js'
import {tap,txn,pipe,label,note,sign,stat,same,sequence,eq,pack,ticket,txface,code,tabs,table,radiobank,rollway,flip,selecting,bar,dial,bumps} from './kit.js'

const columns=[['sid','船员号'],['name','姓名'],['call','电台号'],['fee','月费'],['paid','已付']]
const slice={
 title:'把名册分给两座岛',tag:'Vertical fragmentation',tool:'纵向分片台',
 task:'通讯岛只管姓名、电台号，账房岛只管月费、已付。两岛要能把同一个人的资料拼回一行。同名船员不少，只有 sid 唯一。',
 how:'分别给两岛点亮需要带走的列。允许同一个字段出现在两处，但只有重建记录用的键可以重复。',
 hint:'横向分片拆行、纵向分片拆列。只有左岛有 sid，右岛有两行金额相同的账，这时靠什么认人？',
 solve:'通讯岛点 sid、name、call。账房岛点 sid、fee、paid。只有 sid 同时点亮。',
 why:'按列拆分后，两边都要保留可以无损重建的公共键 sid。用它连接，才知道哪份月费属于哪个船员。非键属性各存一份，重复存整行则涉及复制。',
 reward:'两份名册重新合上，船员一个也没少。',
 ...selecting(s=>sign('Crew (sid, name, call, fee, paid)','主键 sid')+
  ['通讯岛','账房岛'].map((x,i)=>label(x,i?'费用资料':'联络资料')+
   `<div class="cutters five">${columns.map(([n,y],j)=>tap(i*5+j,ticket(n,y),'cut',s.includes(i*5+j))).join('')}</div>`).join('')+
  note('两岛都携带的列　'+(columns.filter((x,j)=>s.includes(j)&&s.includes(5+j)).map(x=>x[0]).join('、')||'无')),
  s=>{
   if(!s.includes(0)||!s.includes(5))return '两岛没有同时带上能唯一认人的字段。同名、同金额时会拼错。'
   if(s.some(x=>[3,4,6,7].includes(x)))return '有一列去了不需要它的地方。通讯岛只做联络，账房岛只做收费。'
   return s.length<6?'原始名册里仍有字段遗落。把各自该带的列补齐。':''
  },[0,1,2,5,8,9])
}
const messages=[
 ['发 YES','三站投票'],['通知提交','统一决定'],['发 PREPARE','并行询问'],['写 COMMIT','总部落盘'],['回 ACK','三站确认'],['记 READY','三站落盘']
]
const flight=[2,5,0,3,1,4]
const orderTips=[
 '接受询问之前，参与者还没有准备。先让总部向三站发 PREPARE。',
 '参与者答应之前要确保断电重启后依然能履约，先把 READY 写到稳定日志。',
 'READY 只在本地。把三张 YES 发回总部，才能继续决定。',
 '总部收到全票后，要先让重启后的自己也记得最终决定。',
 '已经写好 COMMIT，现在向所有站点送出同一个决定。',
 '三站收到决定并执行后，最后还有 ACK 要送回。'
]
const radio={
 title:'三座岛一起亮灯',tag:'Two-phase commit · 2PC',tool:'三桅电报机',
 task:'总部协调三岛，三岛都能提交。按 2PC 排好一次成功调拨，最后每岛要回 ACK。再拨出总消息数。每次发报都是三条点对点消息。',
 how:'点电报和落盘牌按先后排队。一样的消息三岛同时发。落盘只改本地日志，不发消息。',
 hint:'回 YES 和通知提交前都要有稳定记录。把询问、投票、决定、确认分别画成一轮。每轮数三份。',
 solve:'发 PREPARE → 记 READY → 发 YES → 写 COMMIT → 通知提交 → 回 ACK。总消息 3 × 4 = 12，拨到 12。',
 why:'三站先把 READY 落盘才回 YES。总部收到全部 YES 后先持久化 COMMIT，再通知执行。有 ACK 时四轮共 12 条消息，无 ACK 时三轮共 9 条。任一 NO 都不能靠多数票提交。',
 reward:'三根桅杆上，绿灯同时亮起。',
 init:()=>({ops:[],n:6}),route:[...flight.map(i=>'a:'+i),...bumps('d',6)],
 move:(s,k,n)=>{if(k==='d')s.n+=+n;else flip(s.ops,+n)},
 draw:s=>{
  const waves=s.ops.filter(i=>[0,1,2,4].includes(i))
  return `<div class="radioTop"><div class="beacons">${range(3,i=>`<div>${icon('ship',26)}<b>${['甲','乙','丙'][i]}岛</b>${range(4,j=>`<i class="${j<waves.length?'on':''}"></i>`).join('')}</div>`).join('')}</div>${dial('d','总消息数',s.n,0,18)}</div>`+
  label('电报和日志','从左向右排 · 再点收回')+
  `<div class="chosenSlots six">${range(6,j=>s.ops[j]==null?`<div class="hole"><small>${pad(j+1)}</small></div>`:tap('a:'+s.ops[j],`<small>${pad(j+1)}</small><b>${messages[s.ops[j]][0]}</b>`,'slotted')).join('')}</div>`+
  pack(messages.map((m,i)=>tap('a:'+i,txface(m),'spare',false,s.ops.includes(i)?'disabled':'')),'parts six')
 },
 grade:s=>{
  let bad=flight.findIndex((v,i)=>s.ops[i]!==v)
  if(bad>=0)return '第 '+(bad+1)+' 步 · '+orderTips[bad]
  return s.n===12?'':s.n===9?'基本三轮算对了，还缺题目要求的最后一轮确认。':'落盘不占用线路。数一数有几轮消息，每轮三条。'
 }
}
const cargo=[['A','北',6],['B','东',8],['C','北',2],['D','西',9],['E','南',3],['F','东',7]]
const depot=['北','东','南','西']
const semi={
 title:'跨海只送一次',tag:'Semijoin · Network cost',tool:'海底电缆',
 task:'甲有港口清单「北、北、南」，乙有货单。在甲做最终连接。先发最少的不同港号去乙，再送回所有能匹配的货单。每个港号 2 B，每条货单 8 B。',
 how:'上面点发往乙的港号，下面点返回甲的货单。两趟都计流量。甲保留原清单，最后一次连接在甲本地做。',
 hint:'两行北港清单只需要发一个「北」。乙那边每件匹配货物只发一次，即使它到了甲能配成两行。',
 solve:'发「北、南」，回传 A、C、E。消耗 2 × 2 + 3 × 8 = 28 B。最后在甲本地连接得到 5 对。',
 why:'半连接先问有没有匹配。乙的两条北港货单和一条南港货单各发一次。回到甲再与原表连接，北港是 2 × 2 对，南港是 1 对。直接搬六条货单会用 48 B。',
 reward:'海底电缆少运了 20 字节。',
 ...selecting(s=>{
  const keys=s.filter(x=>x<4),rows=s.filter(x=>x>=4),cost=keys.length*2+rows.length*8
  return label('甲 → 乙　发港号','清单 · 北、北、南')+
   pack(depot.map((x,i)=>tap(i,x,'tile',s.includes(i))),'semikey')+
   label('乙 → 甲　发货单','编号 · 港口 · 重量')+
   `<div class="parcelBin">${cargo.map(([x,y,z],i)=>tap(4+i,`<b>${x}</b><span>${y}港</span><small>${z} kg</small>`,'parcel '+(keys.includes(depot.indexOf(y))?'match':''),s.includes(4+i))).join('')}</div>`+
   stat([['发港号',keys.length*2+' B'],['回货单',rows.length*8+' B'],['总流量',cost+' B',cost>=48?'warn':'good']])
 },s=>{
  if(!same(s.filter(i=>i<4),[0,2]))return '先把甲手里的清单去重。北、北、南里有哪几个不同的港号？'
  if(s.some(i=>[5,7,9].includes(i)))return '有一张选中的货单，在甲的清单里找不到相同港号。'
  return s.length<5?'乙的两张北港货单有不同编号，不能把它们也去重。再看南港。':''
 },[0,2,4,6,8])
}
export const masts=[slice,radio,semi]
