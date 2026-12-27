import {icon} from '../icons.js'
import {pad,range} from '../math.js'
import {esc,tap,txn,pipe,label,note,sign,stat,same,sequence,eq,pack,ticket,txface,code,tabs,table,radiobank,rollway,flip,selecting,bar,dial,bumps,cableSet} from './kit.js'

const sky=[['D',2],['A',2],['C',1],['B',3]]
const xquery=`for $s in /sky/star
let $n := count($s/report)
where $n >= 2
order by $n descending, $s/@id ascending
return string($s/@id)`
const xq={
 title:'流星只数一遍',tag:'XQuery · FLWOR',tool:'星轨排版仪',
 task:'四颗星都有观测报告。按这段 XQuery 把返回的星号依次排入观测窗。每颗小亮星代表一个 report 子元素。',
 how:'for 每次取一颗星。let 给它记一个报告数。先筛选，再排序，最后按 return 规定的内容和次数输出。',
 hint:'descending 先放报告多的。数量相同才用 id 升序。let 只绑定一个值，不会让一颗星变成多行。',
 solve:'B 有 3 份，A、D 各有 2 份，C 只有 1 份。按顺序点 B、A、D。相同数量时 A 先于 D。',
 why:'for 让每个 star 产生一条绑定，let 在这一条内计算 count。where 去掉 C，order by 依次比较报告数和 id。若另加一层 for 遍历 report，行数才会随观测次数增加。',
 reward:'最亮的那颗排在了第一位。',
 ...sequence(sky,[3,1,0],{
   above:()=>`<div class="sqlcode constell">${esc(xquery)}</div>`,
   caption:'输出序列',source:'观测档案',
   face:([name,n])=>`<span class="skybox"><b>${name}</b><span>${range(n,()=>icon('star',16)).join('')}</span></span>`,
   grade:s=>s.includes(2)?'C 只有一份报告，先过不了 where。':s.length<3?'符合条件的每颗星都要返回一次。':s[0]!==3?'第一排序键是报告数，descending 要先放最多的。':s[1]!==1?'报告数打平，第二个排序键 id 按字母升序。':''
 })
}

const reqs=[['口令簿','凭 token 取一次会话'],['星图','找两跳内的邻居'],['档案柜','整份嵌套记录，字段常变'],['观测站','按站号与时间段扫宽行']]
const rooms=[['Graph','图'],['Wide-column','宽列'],['Key-value','键值'],['Document','文档']]
const storage={
 title:'星图该挂在哪一间',tag:'NoSQL · Access patterns',tool:'档案室配线台',
 task:'四间档案室各接一份工作。优先考虑最常做的读取操作，给每种工作选一种最贴合的存储模型。',
 how:'先点工作，再点档案室。一间只接一条线。改接时会自动释放旧线。',
 hint:'只用一个已知 key 整体取回，就不必遍历结构。要不断沿着关系走，则把关系本身作为一等对象。',
 solve:'口令簿接 Key-value，星图接 Graph，档案柜接 Document，观测站接 Wide-column。',
 why:'键值模型适合按键整体取值。图模型便于多跳关系遍历。文档适合一起读取的嵌套对象。宽列模型可围绕分区键和排序列组织范围访问。这是按给定负载选型，多种模型也可能实现同一功能。',
 reward:'四间屋里都点起了灯。',
 ...cableSet(reqs,rooms,['02','10','23','31'],{
  face:txface,unique:true,leftTitle:'主要访问方式',rightTitle:'档案室',above:()=>note('每个模型使用一次。'),
  grade:s=>{
   let e=s.edges.find(x=>!['02','10','23','31'].includes(x))
   if(e)return ['口令簿已经知道完整的 token，只需一次点查。','星图需要沿连接关系走两步，哪种模型擅长遍历边？','档案柜按一个嵌套对象整体取，保留对象内部字段。','关注宽行内依时间排列的一段连续记录。'][e[0]]
   return s.edges.length<4?'还有一份工作没接到档案室。':''
  }
 })
}

const split={
 title:'星台失联的六分钟',tag:'CAP · Linearizability',tool:'分区应急台',
 task:'两台副本断线。西台已确认把 5 改成 8，东台仍只有 5。确认之后才有人向东台读。分别处理两份约定，再让线路恢复。',
 how:'第一份要求不能回旧值，第二份要求东台断线时也立即给出本地读数。两份约定分别演练，最后再接线同步。',
 hint:'东台不知道西台究竟写了什么。要给出确定的最新值，它目前只能等。要立即返回现有数据，就得接受可能陈旧。',
 solve:'优先一致时让请求等待，优先可用时返回 5。然后接通电缆，点「同步东台」，两边才都变成 8。',
 why:'分区期间，已完成写入之后发起的读若拿到 5，就违反线性一致性。若等待通信恢复，就不能保证分区期间的可用性。这个单写者例子中，网络恢复且更新送达后才重新收敛。',
 reward:'六分钟后，东台也收到了第八颗星的消息。',
 init:()=>[-1,-1,0],route:['0:1','1:0','fix','fix'],
 move:(s,k,n)=>{
  if(k==='fix'){
   if(s[0]===-1||s[1]===-1)return '先给两份约定各留一条断线时的处理记录。'
   if(s[2]<2)s[2]++
   return
  }
  if(s[2])s[2]=0
  s[k]=+n
 },
 draw:([a,b,phase])=>{
  const choices=['回 5','等消息','猜 8']
  return `<div class="network phase${phase}"><div><small>西台 W</small><strong>8</strong><b>写入成功</b></div><span><i></i>${icon(['cross','next','check'][phase],29)}<i></i><small>${['网络分区','已接线','已同步'][phase]}</small></span><div><small>东台 E</small><strong>${phase===2?8:5}</strong><b>读取请求</b></div></div>`+
    label('断线时的读请求','独立处理两份约定')+
    radiobank(0,choices,a,'一致优先')+radiobank(1,choices,b,'可用优先')+
    tap('fix',[icon('anchor',18)+' 接通电缆',icon('next',18)+' 同步东台',icon('check',18)+' 两台已同步'][phase],'restoreNet',undefined,phase===2?'disabled':'')+
    note(phase?'更改任一处理记录会回到断线的时刻。':'东台无法获知西台的新值。不得猜测。')
 },
 grade:([a,b,c])=>a===2||b===2?'作为玩家能看见 8，但扮演东台时并没有这条消息。':a!==1?'若保证线性一致，确认写入后发起的读不能回 5。':b!==0?'要在网络断开时也返回本地有效读数，东台能确定手上有什么？':c<2?'还得恢复线路并把西台的变更传到东台。接通线路和同步数据是两步。':''
}
export const starfall=[xq,storage,split]
