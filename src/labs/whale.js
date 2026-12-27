import {icon} from '../icons.js'
import {pad,range} from '../math.js'
import {esc,tap,txn,pipe,label,note,sign,stat,same,sequence,eq,pack,ticket,txface,code,tabs,table,radiobank,rollway,flip,selecting,bar,dial,bumps} from './kit.js'
const months=[[3,6,1,2],[2,5,5,3]]
function crate(n,c){
 const colors=c?['#ffcf68','#d67e3e','#f6a650']:['#aaddba','#338975','#50b595']
 return `<svg viewBox="0 0 92 80" aria-hidden="true"><path fill="#102f4327" d="m2 56 42-19 46 19-42 23Z"/>
 <g stroke="#1f4751" stroke-width="2.2" stroke-linejoin="round"><path fill="${colors[1]}" d="M4 22v32l42 20V42Z"/><path fill="${colors[2]}" d="M88 22v32L46 74V42Z"/><path fill="${colors[0]}" d="M4 22 46 3l42 19-42 20Z"/></g><path fill="#ffefd9" d="m20 15 11-5 42 19v16l-11 5V34Z" opacity=".81"/><path fill="none" stroke="#ffffe6" d="m12 50 18 9M55 64l12-6" stroke-width="2"/><text x="46" y="31" font-size="25" font-family="Menlo,monospace" font-weight="800" text-anchor="middle" fill="#143746">${n}</text></svg>`
}
const cube={
 title:'鲸船的补给总账',tag:'OLAP · Slice & roll-up',tool:'立方体拆箱台',
 task:'每只箱子是一座港、一种货、一整月的销量。只取茶叶，把一月和二月合并，分别报出东港和西港两个月的茶叶总量。',
 how:'点亮所有应该相加的箱子。上面是茶，下面是橘。然后按港口把两只计数轮调好。',
 hint:'先固定商品这个维度，叫 slice。再把每个月份合并到更高的时间层级，叫 roll-up。按港分开加。',
 solve:'两个面板都点亮茶叶这一行。东港 3+2=5，西港 6+5=11。将两个计数轮设为 5 和 11。',
 why:'单元格的粒度是（月、港口、商品），销量可以跨月相加。slice 固定茶叶，roll-up 把两月汇总，每港一行。若数字换成月末库存，一般不能把两个月末的快照直接相加。',
 reward:'东港五箱，西港十一箱。茶都备齐了。',
 init:()=>({cargo:[],n:[6,8]}),route:['c:0','c:1','c:4','c:5','0:-1',...bumps('1',3)],
 move:(s,k,n)=>{if(k==='c')flip(s.cargo,+n);else s.n[k]+=+n},
 draw:s=>`<div class="cubes">${months.map((items,i)=>`<section><h3>${i?'二月':'一月'}</h3><div class="crateTable"><span></span><b>东港</b><b>西港</b>${items.map((n,j)=>(j%2?'':`<b>${j?'橘':'茶'}</b>`)+tap('c:'+(4*i+j),crate(n,j>1),'crate',s.cargo.includes(4*i+j),`aria-label="${i+1}月${j%2?'西':'东'}港${j>1?'橘':'茶'} ${n}"`)).join('')}</div></section>`).join('')}</div>`+
  `<div class="counter">${dial(0,'东港 · 茶',s.n[0],0,18)}${dial(1,'西港 · 茶',s.n[1],0,18)}</div>`,
 grade:s=>s.cargo.some(x=>x%4>1)?'切片里混进了橘子。先把商品这一维固定为茶叶。':s.cargo.length<4?'东、西两港都要覆盖一月和二月，检查漏掉的茶叶箱。':s.n[0]!==5?'只沿着东港列看两个面板，把茶叶销量相加。':s.n[1]!==11?'西港的两个茶叶箱在右上角，把这两个数字相加。':''
}

const loads=[['茶','橘'],['橘','盐'],['茶','盐'],['橘','茶','盐'],['茶','橘'],['盐'],['橘'],['盐','糖']]
export function product(item){
 let glyph={
  '橘':'<circle cx="14" cy="16" r="10.5" fill="#fab34d"/><path fill="#56a77b" d="M14 6Q16 0 23 3Q22 8 14 6Z"/><path d="M14 7 12 3" fill="none"/>',
  '茶':'<path d="M5 9h17v10q0 6-8 6H11q-6 0-6-6Z" fill="#92d3b1"/><path d="M22 11q9 2 0 9M9 6V3M15 6V2" fill="none"/><path d="M10 15h7" stroke="#fff3b1"/>',
  '盐':'<path d="M6 9h16l2 17H4Z" fill="#c4e3eb"/><path d="M7 4h14v5H7Z" fill="#71a9bf"/><circle cx="14" cy="18" r="3.5" fill="white"/>',
  '糖':'<path d="m4 6 7 7 1-6ZM16 21l8 4-3-8Z" fill="#c384bf"/><rect x="9" y="7" width="11" height="15" rx="5" fill="#eea6b8" transform="rotate(-38 14 15)"/>'
 }[item]
 return `<span class="goods"><svg viewBox="0 0 28 28" aria-hidden="true"><g stroke="#224551" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">${glyph}</g></svg>${item}</span>`
}
export function basket(reverse=false){
 const source=reverse?'橘':'茶',target=reverse?'茶':'橘'
 const denom=loads.map((r,i)=>r.includes(source)?i:-1).filter(i=>i>=0)
 const decide=[
  ['支持度',['3/5','3/8','3/4']],['置信度',['3/8','3/4','3/5']],['Lift',['0.75','1.00','1.20']]
 ]
 const answer=[1,reverse?2:1,2]
 return {
  title:reverse?'电台读反了箭头':'茶和橘子的约定',tag:reverse?'Confidence · Reverse rule':'Support · Confidence · Lift',tool:'补给货篮',
  task:reverse?'同样八篮，电台却把方向换成「橘 → 茶」。点亮置信度分母里的所有篮，再调整支持度、置信度和提升度。':'一张小票就是一篮。研究「茶 → 橘」。先点亮置信度分母里的全部篮，再选这条规则的支持度、置信度和提升度。',
  how:'支持度看同买占全部，置信度看买了前件的人中有多少也买了后件。Lift 是置信度除以后件本身的购买比例。',
  hint:reverse?'把箭头左边当作已知条件。这次先圈橘子。对调方向，共同出现的次数和总篮数都不变。':'茶是前件，买茶却没有买橘的篮也得纳入分母。分子才是一起买了茶和橘的篮数。',
  solve:reverse?'圈出 1、2、4、5、7。支持度 3/8，置信度 3/5，Lift = (3/5) ÷ (4/8) = 1.20。':'圈出 1、3、4、5。支持度 3/8，置信度 3/4，Lift = (3/4) ÷ (5/8) = 1.20。',
  why:reverse?'同买仍是 3 篮。买橘的有 5 篮，反向置信度降到 3/5。提升度等于 P(茶且橘) / (P(茶) × P(橘))，对调方向仍然是 1.2。':'8 篮中有 3 篮同买，4 篮买茶，5 篮买橘。已知买茶，买橘比例是 3/4。与通常的 5/8 相比高出 20%，Lift = 1.2。这只说明这批篮子中的关联，不能推出因果。',
  reward:reverse?'方向校正了，电台收到了回音。':'副手往茶箱边塞了一小包橘子。',
  init:()=>({b:[],v:[-1,-1,-1]}),
  route:[...denom.map(i=>'b:'+i),...answer.map((x,i)=>i+':'+x)],
  move:(s,k,n)=>{if(k==='b')flip(s.b,+n);else s.v[k]=+n},
  draw:s=>label('置信度分母 · '+source+' → '+target,'已圈 '+s.b.length+' / 8 篮')+
    `<div class="baskets">${loads.map((row,i)=>tap('b:'+i,`<small>${i+1}</small><span>${row.map(product).join('')}</span>`,'basket',s.b.includes(i))).join('')}</div>`+rollway(decide,s.v),
  grade:s=>!same(s.b,denom)?'先看箭头左边的「'+source+'」。只要篮里有它，就应该算入分母，哪怕没有「'+target+'」。':
   s.v[0]!==1?'支持度要用全部 8 篮作分母。':s.v[1]!==answer[1]?'置信度的分母就是上面圈出的 '+denom.length+' 篮。再数其中同买的篮子。':s.v[2]!==2?'Lift = 置信度 ÷ P('+target+')。后者是买「'+target+'」的篮数除以全部 8 篮。':''
 }
}
const pairs=[['茶橘',4],['茶盐',3],['茶糖',2],['橘盐',5],['橘糖',4],['盐糖',3]]
const triples=['茶橘盐','茶橘糖','茶盐糖','橘盐糖']
const apriori={
 title:'少跑一趟仓库',tag:'Apriori · Pruning',tool:'候选剪枝台',
 task:'最低支持计数是至少 3 次。二项集已经数完，点亮所有还值得回仓库计数的三项候选。无需证明它们真的频繁。',
 how:'一组三件货物可以拆出三种两件组合。只要其中一对低于 3 次，整组就能提前淘汰。',
 hint:'先在上面找到不达标的二项集。含有那一对的所有三件组合都不可能达标。刚好 3 次算通过。',
 solve:'茶糖只有 2 次。排除包含茶糖的两组，保留「茶橘盐」和「橘盐糖」。',
 why:'加入商品只会让匹配篮数减少或不变。某个两件组合不频繁，所有包含它的三件组合也不频繁。其他候选仍需实际计数，不能从所有子集频繁倒推它们一定频繁。',
 reward:'少翻了两大摞小票，船准时出港。',
 ...selecting(s=>label('已知的二项计数','门槛 ≥ 3')+`<div class="pairgrid">${pairs.map(([x,n])=>`<div><b>${x}</b><strong>${n}</strong></div>`).join('')}</div>`+
  label('留下待数的三项候选',s.length+' / 4')+`<div class="trios">${triples.map((t,i)=>tap(i,[...t].map(product).join(''),'trio',s.includes(i))).join('')}</div>`,
  s=>s.includes(1)||s.includes(2)?'你保留了至少一组三件货，其中有一对只出现过 2 次。':s.length<2?'还有一组没违反剪枝规则。等于门槛也算频繁。':'',[0,3])
}
export const whale=[cube,basket(),apriori]
