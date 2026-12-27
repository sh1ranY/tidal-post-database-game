import {esc,display,table,label,sign,note,pack,stat,tap,same,cableSet,dialset,counter,radiobank,txface,ticket} from './kit.js'
import {icon} from '../icons.js'
let db
export const installEngine=engine=>{db=engine}
export const hasSQLite=()=>!!db
export function query(sql,model){
 if(!db)return model()
 const ans=db.exec(sql)[0]
 return ans?.values||[]
}
export const schema=`
CREATE TABLE Bag(id TEXT PRIMARY KEY, port TEXT, kind TEXT, kg INTEGER);
INSERT INTO Bag VALUES ('A','北','信',2),('B','北','信',3),('C','南','信',4),('D','南','箱',5),('E','西','信',1),('F','西','信',1);
CREATE TABLE P(id TEXT PRIMARY KEY);
INSERT INTO P VALUES ('木'),('雪'),('鹿');
CREATE TABLE Ticket(id INTEGER PRIMARY KEY, pier TEXT, paid INTEGER);
INSERT INTO Ticket VALUES (1,'雪',1),(2,'雪',1),(3,'鹿',0);
CREATE TABLE Crew(id TEXT PRIMARY KEY, rank TEXT);
INSERT INTO Crew VALUES ('07','匠'),('41','医'),('88','邮'),('99','邮');
CREATE TABLE Route(crew TEXT, star INTEGER, island TEXT);
INSERT INTO Route VALUES ('07',1,'N'),('07',1,'N'),('41',1,'S'),('88',1,'S'),('88',1,'N'),('99',1,'N'),('99',0,'S');`
const windLeft=[['N','北码头',0],['S','南码头',1],['W','西码头',2]]
const windRight=[['甲','港号 S',1],['乙','港号 N',0],['丙','港号 N',0],['∅','补 NULL',3]]
const ropes={
 title:'牵上风车的线',tag:'LEFT OUTER JOIN',tool:'风车接线板',
 task:'让日报保留左边的每个码头。按港号把码头连到所有对应包裹。完全没包裹的码头，连到下方的空位。',
 how:'先点左边，再点右边。一座码头可以连多根线。点下面的线签可以拆线。',
 hint:'左边每一行至少出现一次。找到两条匹配，就写两行。实在找不到，右边才补 NULL。',
 solve:'把 N 分别接到乙、丙，S 接到甲，W 接到 ∅。共四条线。',
 why:'LEFT JOIN 先产生所有匹配对，再给没有匹配的左行补一个右侧全为 NULL 的结果。右边有两条都命中时，不该只留其中一条。',
 reward:'西码头今天一封都没有，日报上依然有它。',
 ...cableSet(windLeft,windRight,['01','02','10','23'],{
   leftTitle:'Pier · 码头',rightTitle:'Parcel · 包裹',face:txface,
   above:()=>sign('Pier LEFT JOIN Parcel','ON 两边港号相同'),
   grade:s=>{
    const bad=s.edges.find(e=>!['01','02','10','23'].includes(e))
    if(bad)return bad[1]==='3'?'这个码头有匹配的包裹，不能再给它补空行。':`${windLeft[bad[0]][0]} 和 ${windRight[bad[1]][0]} 的港号对不上。`
    if(!s.edges.some(e=>e[0]==='2'))return '西码头 W 还没连线。左连接会保留没有匹配的码头。'
    return s.edges.length===4?'':'至少一个码头漏了包裹。留意右边重复出现的港号。'
   }
 })
}
const fields=[['COUNT(*)',0,5],['COUNT(id)',0,5],['COUNT(kg)',0,5]]
const weight={
 title:'看得见的空位',tag:'COUNT(*) · COUNT(column)',tool:'日报计数轮',
 task:'刚才的四条线已经变成四行。一个真实包裹没有称重。把日报上三个计数轮拨到各自的正确值。',
 how:'点 − 或 + 调整。* 数结果行，括号里写列名就数那一列有值的行。',
 hint:'先拿手挡住另两列，只沿着 id 数，接着只看 kg。0 是明确的数字，NULL 才是缺失。',
 solve:'把三个轮子从左到右拨到 4、3、2。空行仍算一行，丙有 id 但没有重量，甲的 0 也算一个值。',
 why:'左连接保留了四行。COUNT(*) 连补出的空行也数，COUNT(id) 只数三件实物。COUNT(kg) 关心有没有称重，数到 0 和 3，得到 2。',
 reward:'风车的三只齿轮重新咬合。',
 ...dialset(fields,[4,3,2],{
  draw:s=>label('接线结果 · 只计算这一页','kg 为公斤')+table(['码头','id','kg'],[['N','乙',3],['N','丙',null],['S','甲',0],['W',null,null]])+counter(s,fields),
  grade:s=>s[0]!==4?'左连接已经补成四行。COUNT(*) 关心行里有没有 NULL 吗？':s[1]!==3?'id 只在 W 那一行缺失。丙虽然没有重量，但仍有编号。':s[2]!==2?'0 是一次有效称重。丙和 W 的 kg 才缺失。':''
 })
}
// Queries are assembled exclusively from the game tokens. Nothing is accepted from the network.
export function consoleLab(def){
 const {meta,slots,sql,data,head,model,answer,diagnose,goal,aliases}=def
 function compute(s){return query(sql(s),()=>model(s))}
 return {...meta,sql,slots,model,compute,goal,route:answer.map((n,k)=>k+':'+n),init:()=>slots.map(()=>-1),
  move:(s,k,n)=>s[+k]=+n,
  draw:s=>{
   const ready=!s.includes(-1),cur=ready?compute(s):[]
   return `<div class="query-top"><div>${data()}</div><div class="readout">${label('试跑结果',ready?hasSQLite()?'SQLite':'本地推演':'待装配')}${ready?table(head,cur,'compact'):`<div class="pending">${icon('gear',23)}<span>装好 ${s.filter(x=>x<0).length} 片后自动运行</span></div>`}</div></div>
   <div class="sqlcode" aria-label="SQL">${esc(sql(s))}</div>
   <div class="query-rules">${slots.map(([title,values],i)=>radiobank(i,aliases?.[i]||values,s[i],title,'sqlkeys')).join('')}</div>`
  },
  grade:s=>s.includes(-1)?'还有没装好的语句。每排点亮一块，看看试跑结果。':diagnose(s,compute(s))||(JSON.stringify(compute(s))===JSON.stringify(goal)?'':'再核对一下试跑结果，每一行都要符合目标。')
 }
}
const qv=(slots,s,i)=>slots[i][1][s[i]]??'〔 '+(i+1)+' 〕'
const bags=[['北','信',2],['北','信',3],['南','信',4],['南','箱',5],['西','信',1],['西','信',1]]
const filterSlots=[['① 筛行',["kind='箱'","kind='信'","kg>=2"]],['② 分组',['kind','kg','port']],['③ 筛组',['SUM(kg)>=4','COUNT(*)>=2','SUM(kg)>4']]]
const group=consoleLab({
 meta:{
  title:'风车的最后一转',tag:'WHERE · GROUP BY · HAVING',tool:'SQL 铅字机',
  task:'按港口汇总信件重量。纸箱不算，只打印信件总重至少 4 kg 的港口和总重。注意刚好 4 kg 也要上榜。',
  how:'每排点亮一块铅字。装完即试跑，可以改到满意再交日报。port 是港口，kind 是类别。',
  hint:'先让 WHERE 决定哪些包裹可以上秤。再分堆。等每堆都称完，HAVING 才能判断总重。',
  solve:"先选 kind='信'，再按 port 分组，最后选 SUM(kg)>=4。北港 2+3，南港 4，西港 1+1 不上榜。",
  why:'WHERE 在分组前筛掉箱子。GROUP BY port 把同港的信分在一起。HAVING 筛选整组的合计，能保留只有一封 4 kg 信的南港。用 > 会错过它。',
  reward:'一张干净的日报从风车口滑了出来。'
 },slots:filterSlots,answer:[1,2,0],head:['分组','合计'],goal:[['北',5],['南',4]],
 sql:s=>{const [a,b,c]=filterSlots.map((_,i)=>qv(filterSlots,s,i));return `SELECT ${b}, SUM(kg) FROM Bag\nWHERE ${a} GROUP BY ${b}\nHAVING ${c} ORDER BY 1`},
 data:()=>label('Bag · 货物')+table(['port','kind','kg'],bags,'compact'),
 model:s=>{
  let groups=new Map()
  for(let a of bags.filter(r=>[r[1]==='箱',r[1]==='信',r[2]>=2][s[0]])){
   let key=a[[1,2,0][s[1]]]
   if(!groups.has(key))groups.set(key,[key,0,0])
   let x=groups.get(key);x[1]+=a[2];x[2]++
  }
  return [...groups.values()].filter(a=>[a[1]>=4,a[2]>=2,a[1]>4][s[2]]).map(x=>x.slice(0,2)).sort((a,b)=>a[0]<b[0]?-1:1)
 },
 diagnose:s=>s[0]!==1?'先筛行。按单件重量筛，会漏掉轻信，也可能把纸箱算进来。':s[1]!==2?'日报要求每个港口一行，先看你按哪一列分组。':s[2]===1?'至少 4 kg 和至少两件是两个条件。南港只有一封信。':s[2]===2?'南港刚好 4 kg。严格大于会把它筛掉。':''
})
export const mill=[ropes,weight,group]


const paidSlots=[['① 计数',['COUNT(*)','COUNT(t.id)','COUNT(p.id)']],['② 连接',['JOIN','LEFT JOIN']],['③ 付款',['WHERE t.paid=1','AND t.paid=1','']]]
const ports=['木','雪','鹿'],tickets=[[1,'雪',1],[2,'雪',1],[3,'鹿',0]]
export const frostQuery=consoleLab({
 meta:{
  title:'没有领票的码头',tag:'LEFT JOIN · ON vs WHERE',tool:'渡轮 SQL 铅字机',
  task:'木、雪、鹿三个码头各报一行已付款票数。木没有售票，鹿只有未付款票，两个都要报 0。已付款记为 1，票号非空。',
  how:'每排装一块铅字。第三排 AND 把条件附加在 ON 上，WHERE 则在连接后筛整行。试跑结果要保留全部码头。',
  hint:'若先补出空行，再用 WHERE t.paid=1，空行还能留下吗？先决定哪些票能配对，再只数真实票号。',
  solve:'依次选 COUNT(t.id)、LEFT JOIN、AND t.paid=1。右边应显示木 0、雪 2、鹿 0。',
  why:'付款条件进入 ON 后，无票和没有已付票的码头都会补空行。COUNT(t.id) 不数补出的 NULL。若只把条件移到 WHERE，鹿和木都会消失，后面已经没有组可以报零。',
  reward:'木、鹿两岸的零也印在了渡船表上。'
 },slots:paidSlots,answer:[1,1,1],head:['港','已付款'],goal:[['木',0],['雪',2],['鹿',0]],
 aliases:[['COUNT(*)','COUNT(t.id)','COUNT(p.id)'],['JOIN','LEFT JOIN'],['WHERE …','AND …','不筛付款']],
 sql:s=>{
  const [c,j,f]=paidSlots.map((_,i)=>qv(paidSlots,s,i))
  return `SELECT p.id, ${c} FROM P p\n${j} Ticket t ON p.id=t.pier\n${f} GROUP BY p.id ORDER BY 1`
 },
 data:()=>label('Ticket · 票')+table(['id','pier','paid'],tickets,'compact'),
 model:([count,j,f])=>ports.flatMap(id=>{
  const rows=tickets.filter(a=>a[1]===id&&(f===2||a[2]===1))
  if(!rows.length&&(!j||f===0))return []
  return [[id,rows.length||Number(count!==1)]]
 }),
 diagnose:([c,j,f])=>!j?'内连接会丢失没有匹配票的码头。':f===0?'WHERE 之后空行找不到了。能否在配对时就只找已付票？':f===2?'鹿港这张票还没付钱，不能算。':c!==1?'空行里左表的港号仍有值。要数票，找右表永不为空的票号。':''
})

const routeSlots=[['① 计数',['COUNT(*)','COUNT(DISTINCT island)','COUNT(star)']],['② 筛行',['star=1','star=0','1=1']],['③ 筛组',['n>=1','n>2','n=2']]]
const routes=[['07','N',1],['07','N',1],['41','S',1],['88','S',1],['88','N',1],['99','N',1],['99','S',0]]
export const findCrew=consoleLab({
 meta:{
  title:'失去姓名的收信人',tag:'SQL · DISTINCT & HAVING',tool:'第一道密码 · 船员号',
  task:'信封背面写着「在南北两岛都点亮过灯的人」。N 北岛，S 南岛，star=1 才算点亮。查出这位船员的编号，两次到同一岛只算一处。',
  how:'先筛有效记录，再按 crew 分组。在每组中数不同的岛。第③排用 n 表示刚算出的岛数。',
  hint:'07 有两次亮灯，但都是 N。99 的 S 根本没点亮。需要在分组计数时排除重复的岛名。',
  solve:'装好 COUNT(DISTINCT island)、star=1、n=2。船员 88 在 S、N 各有一次有效亮灯。',
  why:'筛掉未点亮的记录后，COUNT(DISTINCT island) 才能在每名船员的组内去重。HAVING 只留下数到两座不同岛的组。得到第一道密码，船员 88。',
  reward:'信封上显出了第一行银字，船员 88。'
 },slots:routeSlots,answer:[1,0,2],head:['船员','n'],goal:[['88',2]],aliases:[['COUNT(*)','去重数岛','COUNT(star)'],['star=1','star=0','不过滤'],['n>=1','n>2','n=2']],
 sql:s=>{
  const [c,f,h]=routeSlots.map((_,i)=>qv(routeSlots,s,i))
  return `SELECT crew, ${c} AS n\nFROM Route WHERE ${f} GROUP BY crew\nHAVING ${h} ORDER BY crew`
 },
 data:()=>label('Route · 灯塔')+table(['crew','island','star'],routes,'compact'),
 model:([count,f,h])=>['07','41','88','99'].flatMap(id=>{
  let rows=routes.filter(r=>r[0]===id&&[r[2]===1,r[2]===0,true][f])
  if(!rows.length)return []
  let n=count===1?new Set(rows.map(v=>v[1])).size:rows.length
  return [n>=1,n>2,n===2][h]?[[id,n]]:[]
 }),
 diagnose:([c,f,h])=>f!==0?'先看 99 的第二次航行。未亮灯的记录不应参与后面的计数。':c!==1?'07 去过两次北岛。我们要的是不同岛屿的数量。':h!==2?'只有 N、S 两座岛。去重之后，一个两岛都到过的船员应该恰好有几座？':''
})

