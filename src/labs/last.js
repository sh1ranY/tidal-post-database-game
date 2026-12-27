import {icon} from '../icons.js'
import {sigil,postmark} from '../art.js'
import {pad,range} from '../math.js'
import {esc,tap,txn,pipe,label,note,sign,stat,same,sequence,eq,pack,ticket,txface,code,tabs,table,radiobank,rollway,flip,selecting,bar,dial,bumps,dialset,counter} from './kit.js'
import {frostQuery,findCrew} from './query.js'
import {recovery} from './brass.js'
import {treeLab} from './bells.js'
import {basket} from './whale.js'

const transfer=recovery({
 meta:{
  title:'少了二十的账本',tag:'Atomicity · Durability',tool:'跨岸转账修复器',
  task:'霜桥 A 向 B 转了 20，T7 的 COMMIT 已持久化。另一笔 T9 只在内存中写了 COMMIT。按两遍法修复余额，正序只重做已提交者，再倒序撤销未提交者。',
  how:'从盘值出发，选 REDO 或 UNDO，再点一行更新。已经写对的页面也按规则重放一次。',
  hint:'断电会清掉内存里的 COMMIT。T9 在稳定日志中算未完成。T7 的转出已上盘，转入却没有。',
  solve:'REDO 第 1、2 行，补齐 T7 的两边。UNDO 第 4、3 行，撤去 T9。盘上最终 A=60，B=60，总额 120。',
  why:'A 的第一笔扣款已在盘上，重放时做赋值，不再扣一遍。T9 新增的数并没有稳定承诺，倒着消掉两笔。原子性要求转账两边一致完成，持久性要求兑现已经稳定的提交。',
  reward:'两岸的账又对上了，正好 120。'
 },disk:{A:60,B:40},records:[['T7','A',80,60],['T7','B',40,60],['T9','B',60,64],['T9','B',64,67]],
 committed:['T7'],logText:'T7 稳定提交　·　T9 仅内存提交'
})
const decisions=['问总部','自行撤销','自行提交','问对岸','照决定执行']
function report(q){
 let got=false,done=false,msg='',events=[]
 for(const op of q){
  if(op===0)events.push('总部断线，无应答')
  else if(op===1){msg='已经回过 YES，不能再自行撤销。';break}
  else if(op===2){msg='READY 只代表本站承诺遵守决定，不能自作主张提交。';break}
  else if(op===3){got=true;events.push('对岸出示同笔事务的稳定 COMMIT')}
  else if(!got){msg='目前只有本站的 READY，还没拿到可靠的最终决定。';break}
  else {done=true;events.push('按 COMMIT 执行，记录完成并放锁')}
 }
 return {got,done,msg,events}
}
const participant={
 title:'对岸没有回答',tag:'2PC · In-doubt participant',tool:'决议取证台',
 task:'总站断线，本站已写好 READY 并回过 YES。对岸是同一笔事务的另一个参与者，线路可用。找回可靠决定并安全结束本次调拨。',
 how:'选择你要发送的电报或执行的动作。不要把超时当成最终决定。走错一步可以撤销。',
 hint:'自己看不见最终决定，不代表它不存在。另一个确实收到并记录了最后决定的站点可以帮忙。',
 solve:'先「问对岸」，看到相同事务的稳定 COMMIT，再点「照决定执行」。先问一次总部也不影响结果。',
 why:'投 YES 后的参与者可能处于不确定状态，不能只凭超时单方面撤销或提交。有可靠决定就按原决定完成。如果谁都联系不上，经典 2PC 可能一直等。这种阻塞并不能单凭等待时间诊断成死锁。',
 reward:'对岸的电报抵达，霜桥两端同时放行。',
 init:()=>[],route:['3','4'],move:(s,k)=>{
  let r=report(s)
  if(r.msg)return '先撤销刚才的错误操作。'
  if(!r.done&&!s.includes(+k))s.push(+k)
 },
 draw:s=>{
  let r=report(s)
  return `<div class="network phase${r.done?2:0}"><div><small>本站</small><strong>${r.done?'C':'Y'}</strong><b>${r.done?'COMMIT':'READY'}</b></div><span><i></i>${icon(r.done?'check':'mail',24)}<i></i><small>${r.got?'有回电':'可联络'}</small></span><div><small>对岸</small><strong>${r.got?'C':'?'}</strong><b>${r.got?'COMMIT':'未询问'}</b></div></div>`+
   label('本站操作','总部故障 · 决定未知')+
   pack(decisions.map((m,i)=>tap(i,m,'op-radio',undefined,r.done||s.includes(i)?'disabled':'')),'radioChoices')+
   note(r.msg||r.events.at(-1)||'总部的最后一封电报是 PREPARE。',r.msg?'warn':'')+
   pipe(s.length?s.map(x=>txn(x===3?2:1,decisions[x])):['尚未发报'])
 },
 grade:s=>{let r=report(s);return r.msg||(r.done?'':r.got?'已经拿到可靠决定。请把它落实到本站。':'总部失联仍有其他信息来源。去能接通的地方查一查。')}
}
const echoes=[['北',1,null],['北',2,0],['西',null,null],['南',3,3],['南',4,null]]
const counters=[['匹配票数',0,5],['已知金额数',0,5],['结果行数',0,5]]
const nullEcho={
 title:'票号还在，金额没了',tag:'LEFT JOIN · Matching rows',tool:'回声计数轮',
 task:'这是码头 LEFT JOIN 票表后的完整结果。真实票号永不为空，但金额允许缺失。依次报出匹配票数、金额已知的票数、结果行数。',
 how:'每个格子都要有依据。先在脑中选 COUNT 的对象，再拨计数轮。金额为零也算已知。',
 hint:'西港这一行的票号是 NULL。北港 1 号票没有金额，却是一张真票。分清不能缺失的列与可以缺失的列。',
 solve:'依次调到 4、2、5。匹配票数看 COUNT(票号)，已知金额看 COUNT(金额)，全部行看 COUNT(*)。',
 why:'补出的西港行没有真实票。其他四行都匹配了票号，即使其中两张没有金额。COUNT(金额) 只看到 0 和 3。换个目标就得换计数的列。',
 reward:'电台不再把免费船票当成空白。',
 ...dialset(counters,[4,2,5],{
  draw:s=>table(['左表·港','右表·票号','右表·金额'],echoes)+counter(s,counters),
  grade:s=>s[0]!==4?'匹配票数只看右侧永不为空的票号。西港那一行是补出的。':s[1]!==2?'能确定金额的行，一行是 0，另一行是 3。':s[2]!==5?'结果行数要把保留下来的码头空行也包括进来。':''
 })
}
const xpathEcho=treeLab({
 meta:{
  title:'先挑金色，还是先挑第一',tag:'XPath · Predicate order',tool:'双印树状索引',
  task:'电台把两个方括号的先后顺序换了。给每条路径分别点亮命中的 mail。gold 是金色信封，ink 是墨色。',
  how:'点 Ⅰ 或 Ⅱ 选印，再点树上的信。每个 pier 内从左向右排，前一个谓词的结果才会进入后一个谓词。',
  hint:'先筛 gold 再取第一，可能拿到原来的第二封。若先取第一，它不是 gold，就不能拿下一封来递补。',
  solve:'Ⅰ 选 B、C。第一排先排掉 A，B 成为第一封金信。Ⅱ 只选 C。第一排的 A 没通过颜色检查。',
  why:'谓词依次执行。[@type="gold"][1] 在每个父节点下取第一封金信，[1][@type="gold"] 只检查每排第一封的颜色。顺序一换，候选集合就换了。',
  reward:'电台终于把两个括号念对了。'
 },
 data:[[['A','ink'],['B','gold']],[['C','gold'],['D','ink'],['E','gold']]],
 probes:[["//mail[@type='gold'][1]",['B','C']],["//mail[1][@type='gold']",['C']]],
 feedback:['先筛掉墨色，再在各排中取第一封。','每个 pier 都先只留第一封，然后看它是不是金色。']
})

const restoreName=recovery({
 meta:{
  title:'被浪打湿的船籍册',tag:'Crash recovery · Stable log',tool:'第二道密码 · 船号',
  task:'船号抄在页 S 上，旧记录仍在磁盘。信箱号在 B 上。最后一次断电前只有 T3、T8 稳定提交。找回正确地址。正序只重做已提交者，再倒序撤销未提交者。',
  how:'核对每条更新属于谁。正序重做有稳定提交的写，倒序撤销其余写。不要按事务编号排序。',
  hint:'T3 和 T8 都改过 S，按记录出现次序使用新值。T5 的两次 B 更新都未提交，逆序用旧值。',
  solve:'REDO 第 1、3 行，接着 UNDO 第 4、2 行。船号 S=207，信箱 B=7。',
  why:'先恢复 S 的两次已承诺修改，S 从 201 到 205，再到 207。未提交的 B 更新从 11 退到 8，再退回 7。地址的第二条线索就是 207 号船的 7 号信箱。',
  reward:'船籍册显影，207 号船，7 号信箱。'
 },disk:{S:201,B:11},records:[['T3','S',201,205],['T5','B',7,8],['T8','S',205,207],['T5','B',8,11]],committed:['T3','T8'],logText:'稳定 COMMIT · T3、T8　／　T5 未提交'
})
const ships=[201,205,207],crew=[['41','88','99'],['07','41','88'],['07','88','99']]
const boxIds=[[7,3,8],[7,2,1],[3,7,5]]
const roles=[['船医','报务员','船长'],['舵手','船长','船医'],['修船匠','船长','领航员']]
const register='<fleet>'+ships.map((x,i)=>`<ship no="${x}">${crew[i].map((id,j)=>`<crew id="${id}" box="${boxIds[i][j]}" role="${roles[i][j]}"/>`).join('')}</ship>`).join('')+'</fleet>'
function archive([ship,person,box,key],q){
 if(key<0)return '等待选择字段'
 if(globalThis.DOMParser&&globalThis.XPathResult){
  const doc=new DOMParser().parseFromString(register,'application/xml')
  return doc.evaluate(q,doc,null,XPathResult.STRING_TYPE,null).stringValue||'没有匹配'
 }
 return boxIds[ship][person]===box&&key!==0?(key===1?roles[ship][person]:String(box)):'没有匹配'
}
const address={
 title:'寄往第一缕晨光',tag:'XPath · Address resolution',tool:'最后一封信',
 task:'沿着前两道机关留下的地址，用 XPath 取出收信人的职务。每名船员都记作 <crew id="…" box="…" role="…"/>。',
 how:'先定船号，再选船上的人和信箱，最后选路径末尾要取的字段。可随时翻看前两关的线索。',
 hint:'船员必须在两岛都亮过灯。船号、信箱取恢复后的 S、B。职务 role 写在开标签里面，想一想怎么选属性。',
 solve:'将三个轮子调成船 207、船员 88、信箱 7。末尾选 @role 后盖章。收信人就是你。',
 why:'先按船号限定 ship，再在该船的 crew 上同时检查 id 和 box，最后返回 role 属性。三个条件必须指向同一名船员。你一路帮别人找信，最后一封属于 207 号邮船的船长。',
 reward:'船长，请亲手拆开这封信。',
 init:()=>[0,0,4,-1],route:['0:1','0:1','1:1','2:1','2:1','2:1','key:1'],
 move:(s,k,n)=>{if(k==='key')s[3]=+n;else s[k]+=+n},
 draw:s=>{
  let [ship,person,box,attr]=s,id=crew[ship][person],names=['role','@role','@box']
  let q=`//ship[@no='${ships[ship]}']/crew[@id='${id}' and @box='${box}']/${names[attr]||'___'}`
  const role=archive(s,q)
  return `<details class="clueFold"><summary>翻看寄件人留下的线索</summary><div class="clue"><span>${icon('star',18)} 亮灯船员 <b>88</b></span><span>${icon('ship',19)} 船号 <b>207</b></span><span>${icon('mail',18)} 信箱 <b>7</b></span></div></details>
  <div class="goldletter"><div class="wax">${postmark(12)}</div><div><small>群岛邮政　/　邮船 ${ships[ship]}</small><b>${role}</b><span>CREW ${id}　·　BOX ${pad(box)}</span></div></div>
  ${sign(esc(q))}
  <div class="counter">${dial(0,'船号',ship,0,2,v=>ships[v])}${dial(1,'船员',person,0,2,v=>crew[ship][v])}${dial(2,'信箱',box,1,9)}</div>${radiobank('key',names,attr,'返回字段')}`
 },
 grade:([ship,person,box,key])=>ship!==2?'多次写过的 S 最后留下了哪一个已提交的新值？':person!==1?'再看亮灯记录。要在两座不同的岛都点过灯。':box!==7?'信箱 B 有两次未提交更新。完整倒回到第一次之前。':key<0?'地址找对了！还差路径末尾要取的字段。':key===0?'role 会找一个子元素。职务是 crew 自己的属性，前面要加哪个符号？':key===2?'信箱号是地址的一部分。最后要取出的是职务。':''
}
export const frost=[frostQuery,transfer,participant]
export const echo=[nullEcho,xpathEcho,basket(true)]
export const dawn=[findCrew,restoreName,address]

