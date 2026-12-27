import {icon} from '../icons.js'
import {sigil} from '../art.js'
import {pad,range} from '../math.js'
import {esc,tap,txn,pipe,label,note,sign,stat,same,sequence,eq,pack,ticket,txface,code,tabs,table,radiobank,rollway,flip,selecting,bar,dial,bumps} from './kit.js'

const mailTags=[['stamp','蓝鲸'],['note','落款'],['stamp','山茶'],['title','报春'],['note','附言']]
function dtdCheck(s){
 let tags=s.map(i=>mailTags[i][0])
 if(tags.length&&tags[0]!=='title')return '逗号规定了先后。信的第一个孩子应当是 title。'
 if(tags[1]==='note')return 'stamp+ 至少要有一个 stamp，不能直接越过去。'
 if(tags.filter(x=>x==='note').length>1)return 'note? 是零或一个。请拿走多出来的那个 note。'
 if(tags.includes('note')&&tags.at(-1)!=='note')return 'note 必须收尾，后面不能再接 stamp。'
 if(s.length===4&&(!tags.includes('note')||!s.includes(1)))return '这次指定要「落款」。检查最后一张卡。'
 return ''
}
const dtd={
 title:'樱花色的双邮票',tag:'XML · DTD content model',tool:'信封排字架',
 task:'按 DTD 排好一封「报春」信。两枚邮票都要贴，再留下「落款」。每张牌都是一个已经配对闭合的 XML 子元素。',
 how:'从左到右放四张卡。逗号管顺序，+ 表示至少一个，? 表示可以省略或放一个。',
 hint:'stamp+ 允许连续多枚。note? 虽然可选，但这封信指定要一张落款。两个 stamp 之间没有额外顺序约束。',
 solve:'先放 title 报春，接着放蓝鲸和山茶两张 stamp，最后放 note 落款。两枚邮票的次序可交换。',
 why:'良构（well-formed）检查标签嵌套等 XML 语法。满足指定 DTD 才谈得上对这份 DTD 有效（valid）。这里要求一个 title、至少一个 stamp、最后至多一个 note。',
 reward:'两枚小邮票在春风里碰了一下。',
 ...sequence(mailTags,[3,2,0,1],{
  caption:'letter 的子元素',source:'铅字架',face:([t,v])=>ticket(esc('<'+t+'>'),v),
  above:s=>sign('&lt;!ELEMENT letter (title, stamp+, note?)&gt;'),
  below:s=>note(dtdCheck(s)||'当前片段　'+(s.map(i=>mailTags[i][0]).join(' → ')||'等待排版'),dtdCheck(s)?'warn':''),
  grade:s=>dtdCheck(s)||(s.length!==4?'信封还没装满，别忘了两枚邮票和落款。':'')
 })
}

export function xpathIds(xml,path,fallback){
 if(!globalThis.DOMParser||!globalThis.XPathResult)return fallback
 const doc=new DOMParser().parseFromString(xml,'application/xml')
 const nodes=doc.evaluate(path,doc,null,XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,null)
 return range(nodes.snapshotLength,i=>nodes.snapshotItem(i).getAttribute('id'))
}
export function treeLab(config){
 const {meta,data,probes,feedback}=config
 const all=data.flat(),xml='<grove>'+data.map(p=>'<pier>'+p.map(([id,type])=>`<mail id="${id}" type="${type}"/>`).join('')+'</pier>').join('')+'</grove>'
 const table=probes.map(([q,ids])=>ids.map(id=>all.findIndex(x=>x[0]===id)))
 function run(){
  return probes.map(([q,ids])=>xpathIds(xml,q,ids).map(id=>all.findIndex(x=>x[0]===id)))
 }
 return {...meta,xml,probes,expected:run,init:()=>({lens:0,stamps:[[],[]]}),
  move:(s,k,n)=>{if(k==='p')s.lens=+n;else flip(s.stamps[s.lens],+n)},
  route:table.flatMap((row,i)=>['p:'+i,...row.map(k=>'k:'+k)]),
  draw:s=>{
   let pos=-1
   return `<div class="lenses">${probes.map(([q],i)=>tap('p:'+i,`<b>${i?'Ⅱ':'Ⅰ'}</b>${code(q)}<span>${s.stamps[i].map(x=>all[x][0]).sort().join(' ')||'—'}</span>`,'lens',s.lens===i)).join('')}</div>`+
    `<div class="grove"><div class="treetop">${flower()}<b>grove</b>${flower()}</div><div class="branches">${data.map((group,i)=>`<div class="twig"><b>pier ${i+1}</b><div class="buds">${group.map(([id,type])=>{
     pos++
     return tap('k:'+pos,`<small>mail</small><strong>${id}</strong><span>${type}</span>`,'bud',s.stamps[s.lens].includes(pos))
    }).join('')}</div></div>`).join('')}</div></div>`+
    note(`当前盖的是 ${s.lens?'Ⅱ':'Ⅰ'} 号印。小格是 mail 元素，字母是 id，下方是 @type。`)
  },
  grade:s=>{
   let expected=run(),i=s.stamps.findIndex((v,i)=>!same(v,expected[i]))
   return i===-1?'':(i?'Ⅱ':'Ⅰ')+' 号印 · '+(s.stamps[i].length?feedback[i]:'还没有点到任何节点。')
  }
 }
}
function flower(){
 return `<svg viewBox="-22 -22 44 44" aria-hidden="true">${sigil(7)}</svg>`
}
const first=treeLab({
 meta:{
  title:'两棵树上的第一封',tag:'XPath 1.0 · Position',tool:'双印树状索引',
  task:'两条路径都在找「第一封」。给每条路径分别点出它会选中的全部 mail 元素。兄弟节点按从左到右排列。',
  how:'点路径 Ⅰ，再点一组信。切到路径 Ⅱ 盖另一组印。两条路径可以同时选中同一封，右边会留下编号。',
  hint:'当 [1] 直接跟在 mail 这一步后，每个 pier 都有自己的候选列表。外面套一对括号，才把所有信先合成一个列表。',
  solve:'路径 Ⅰ 选 A、C，路径 Ⅱ 只选 A。切换印章不会擦掉另一组。',
  why:'//mail[1] 在每个父节点下取第一位 mail 子元素。把 //mail 括起来以后，(//mail)[1] 才在整个结果中按文档顺序取第一个。括号改变了排名的范围。',
  reward:'第一阵铃声从两棵樱树上传来。'
 },
 data:[[['A','tea'],['B','ink']],[['C','tea'],['D','air'],['E','ink']]],
 probes:[['//mail[1]',['A','C']],['(//mail)[1]',['A']]],
 feedback:['每个 pier 下都有自己的第 1 封。','括号把两棵树上的信合成了一个列表。']
})
const satchels=[['A',['海']],['B',['海','风']],['C',['风']],['D',[]],['E',['星','海','海']]]
const path="//box[tag='海' and tag!='海']"
const xml='<post>'+satchels.map(([id,tags])=>`<box id="${id}">${tags.map(t=>`<tag>${t}</tag>`).join('')}</box>`).join('')+'</post>'
const matching=satchels.filter(([,t])=>t.includes('海')&&t.some(v=>v!=='海')).map(x=>x[0])
const tags={
 title:'等于海，也不等于海',tag:'XPath · Node-set comparison',tool:'标签检票口',
 task:'按 XPath 1.0 表达式找出所有命中的 box。每个小标签是一个独立的 tag 元素，空盒没有 tag。',
 how:'点中符合条件的盒子。两个条件各自去找证据，可以由不同的标签满足。',
 hint:'第一个比较问有没有某个 tag 是海，第二个问有没有某个 tag 不是海。空盒没有人能替它作证。',
 solve:'选 B 和 E。它们各有一个「海」标签，也各有至少一个不同的标签。A 只有海，C 没海，D 是空盒。',
 why:'XPath 1.0 中，节点集与字符串的 = 和 != 都可以由某一个节点满足。!= 不等于把 = 的结果整体取反。若想要一个「海」都没有，写 not(tag="海")，空盒也会命中。',
 reward:'海风和星海一起寄到了钟楼。',
 xml,probes:[[path,matching]],
 ...selecting(s=>sign(esc(path))+
  `<div class="boxes">${satchels.map(([id,t],i)=>tap(i,`<b>box ${id}</b><span>${t.map(v=>`<i>${v}</i>`).join('')||'<small>空盒</small>'}</span><strong>${s.includes(i)?icon('check',18):'＋'}</strong>`,'tagbox',s.includes(i))).join('')}</div>`,
  s=>{
   let ids=xpathIds(xml,path,matching)
   return same(s.map(i=>satchels[i][0]),ids)?'':s.includes(3)?'空盒没有任何标签。!= 也需要实际存在一个不同的值。':s.includes(0)?'A 里没有能满足 != 的另一个标签。':s.includes(2)?'C 里没有标签可以满足 =。':'不要要求同一个标签同时满足两个条件。找一组里有没有不同的证据。'
  },[1,4])
}
export const bells=[dtd,first,tags]
