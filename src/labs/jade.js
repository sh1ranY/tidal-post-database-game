import {icon} from '../icons.js'
import {pad,range} from '../math.js'
import {tap,txn,pipe,label,note,sign,stat,same,sequence,eq,pack,ticket,txface,code,tabs,table,radiobank,rollway,flip,selecting,bar,dial,bumps} from './kit.js'

const sheets=[
 ['Mail','邮件',[['mid','邮件号'],['kg','重量'],['pier','港号'],['day','日期']]],
 ['Pier','港口',[['zone','分区'],['phone','电话'],['id','港号'],['fee','费用']]]
]
const carry=[0,2,5,6]
const project={
 title:'把半座仓库留在岸上',tag:'Projection pushdown · π',tool:'投影裁纸机',
 task:'只要北区每封信的邮件号和码头电话。北区筛选已在岸上完成。跨海后还需按港号连接，尽量少带列。',
 how:'点列名把列装上船，两张表分开装。只有上船的列才会参与连接和最后的输出。',
 hint:'先把最后要打印的两列装上船，再看 ON 两边各需要什么。已经筛过北区，后面还用得到 zone 吗？',
 solve:'Mail 留 mid、pier。Pier 留 id、phone。其余都留在岸上，包括已经用来完成筛选的 zone。',
 why:'投影下推可以提前减小行宽。最终输出只用 mid 和 phone，但连接时还需要 Mail.pier 和 Pier.id。若把连接键也裁掉，到了对岸就拼不回结果。',
 reward:'船舱轻了一半，邮件和电话仍然一一对得上。',
 ...selecting(s=>sign('SELECT Mail.mid, Pier.phone','ON Mail.pier = Pier.id')+
  sheets.map(([table,name,cols],i)=>label(table,name+' · 选要带的列')+`<div class="cutters">${cols.map(([x,y],j)=>tap(i*4+j,ticket(x,y),'cut',s.includes(i*4+j))).join('')}</div>`).join('')+
  dory(s.length,8,s.length+' / 8 列',s.length>4),
  s=>!s.includes(0)||!s.includes(5)?'少了一列最终输出。想想报表里要写哪两项。':!s.includes(2)||!s.includes(6)?'对岸需要自行连接。点亮 ON 两边实际用到的港号。':s.includes(4)?'zone 已经在本地完成筛选。之后的连接和输出都不再使用它。':s.length>4?'结果对得上，但船舱还多带了列。把最后一次使用已结束的列留在岸上。':'',carry)
}
export function dory(n,max,caption,over=false){
 return `<div class="freight ${over?'excess':''}"><div>${icon('ship',28)}<b>${caption}</b></div><div class="containers">${range(max,i=>`<i class="${i<n?'loaded':''}"></i>`).join('')}</div></div>`
}
const craneOptions=['原表','按本地条件筛','不匹配的条件']
function measure(s){
 const [a,b,c]=s,left=[60,12,null][a],right=[20,4,null][b]
 return {left,right,cost:left&&right?left*right:null}
}
const plan={
 title:'山谷里的两道闸',tag:'Selection pushdown · σ',tool:'查询计划水闸',
 task:'要把急件送到北区。原计划先做积再筛，需比较 1,200 对。把两个筛选闸移到正确的支流，将比较量压到 60 对以内，连接仍按港号。',
 how:'每块闸牌可放到左支、右支或汇合后。单表筛选只能提前到含有这列的支流。数的是候选对，不是最终行数。',
 hint:'急件标记只存在于邮件表，北区标记只在港口表。先在各自的表里缩小规模，再让它们配对。港号相等则需要两边。',
 solve:'将「急件」移到 Mail，「北区」移到 Pier。保留「港号相等」在汇合后。只需 12 × 4 = 48 次比较。',
 why:'在这里的内连接模型下，先做两个单表选择不改变结果。急件从 60 筛到 12，港口从 20 筛到 4，再逐对检查两个港号，只剩 48 对。它们并不一定全部匹配。',
 reward:'货物顺山谷而下，只剩 48 对要核对。',
 init:()=>[2,2,2],move:(s,k,n)=>s[k]=+n,route:['0:0','1:1'],
 draw:s=>{
  let [a,b,c]=s,{left,right,cost}=measure([a===0?1:0,b===1?1:0,c]),wrong=a===1||b===0||c!==2
  return `<div class="sluice"><div class="sluiceSources"><div>Mail · 60 封<small>含急件 12 封</small><strong>${a===0?'12':'60'}</strong></div><div>Pier · 20 港<small>北区 4 港</small><strong>${b===1?'4':'20'}</strong></div></div>
  <svg viewBox="0 0 400 54" preserveAspectRatio="none" aria-hidden="true"><path d="M100 -5 v18q0 13 13 13h174q13 0 13-13V-5M200 26v32" fill="none" stroke="${wrong?'#efa06e':'#77d5cb'}" stroke-width="9" stroke-linejoin="round"/></svg>
  <b class="joint">${wrong?'支流缺列':left+' × '+right+' = '+cost+' 对'}</b></div>`+
  bar(wrong?1200:cost,1200,wrong||cost>60?'over':'')+
  ['① 急件','② 北区','③ 港号相等'].map((x,i)=>radiobank(i,['Mail','Pier','汇合后'],s[i],x,'gate')).join('')
 },
 grade:([a,b,c])=>c!==2?'比较两个港号需要两张表。汇合前看不见另一边的列。':a===1?'Pier 只有港口信息，找不到急件标记。':b===0?'Mail 只有港号，北区属性在港口表里。':a!==0||b!==1?'结果不变，但还有太多对要比较。把能单独做的筛选提前。':''
}
export function blockCost(outer,inner,m){
 const rounds=Math.ceil(outer/(m-2));return {rounds,cost:outer+rounds*inner}
}
const pages=[12,7]
const budget={
 title:'二十八格燃料',tag:'Block nested-loop join',tool:'缓冲页货舱',
 task:'两张表各有 12 页和 7 页。只有 8 页缓冲，内表扫描和输出各留 1 页。把剩下的全装外表，选外表并定好批数。读盘上限 28 页。',
 how:'每批外表都要从头扫一次内表。调整装货量和批数，看右下读盘数。冷缓存，忽略结果写盘。最后一批允许装不满。',
 hint:'每批外表可放 8 − 2 页。批数要向上取整。两张表各试一次，读页数 = 外表页数 + 批数 × 内表页数。',
 solve:'让 R（12 页）做外表，每批装 6 页，分 2 批。读盘 12 + 2 × 7 = 26 页。小表在外反而要读 31 页。',
 why:'两种放法都恰好分成两批。R 在外需 12 + 2×7 = 26 页，S 在外要 7 + 2×12 = 31 页。向上取整会改变比较结果，不能永远只挑小表做外表。',
 reward:'最后两格燃料还亮着。够我们穿过浅滩了。',
 init:()=>[1,3,1],route:['0:0',...bumps(1,3),'2:1'],
 move:(s,k,n)=>{if(k==='0')s[0]=+n;else s[k]+=+n},
 draw:([i,batch,n])=>{
  let a=pages[i],b=pages[1-i],cost=a+n*b
  return radiobank(0,['R · 12 页','S · 7 页'],i,'外表')+
   label('缓冲区','M = 8 页')+`<div class="ram">${range(8,j=>`<i class="${j===7?'output':j===6?'inner':j<batch?'outer':''}">${j===7?'出':j===6?'内':j<batch?'外':'·'}</i>`).join('')}</div>`+
   `<div class="counter">${dial(1,'每批外表页数',batch,1,6)}${dial(2,'批数',n,1,7)}</div>`+
   stat([['外表页容量',batch*n+' / '+a,batch*n<a?'warn':'good'],['读盘 '+a+' + '+n+' × '+b,cost+' / 28',cost>28?'warn':'good']])
 },
 grade:([i,batch,n])=>{
  if(batch!==6)return '除内表扫描与输出两页外，其他缓冲都要装满外表页。'
  const min=blockCost(pages[i],pages[1-i],8)
  return n<min.rounds?'这些批次装不下整个外表。最后不满一舱的那几页也要单独跑一批。':n>min.rounds?'还有空批次。每多跑一趟就要多扫一次内表。':min.cost>28?'这样装得下，但每一批都要重读大表。换一下内外表再算。':''
 }
}
export const jade=[project,plan,budget]
