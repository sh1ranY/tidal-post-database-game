import {icon} from '../icons.js'
import {unique} from '../math.js'
import {tap,eq,same,label,stat,table,selecting,sign,sequence,rowstamp,ticket,note,flip,txface} from './kit.js'

const cols=['港口','箱号','姓名','备注']
const boxes=[['北港','03','阿林',null],['北港','07','老乔','修船'],['南港','07','阿林',null],['南港','03','小雨','修船']]
const marks=s=>boxes.map(r=>s.map(k=>r[k]).join(' · '))
const different=s=>unique(marks(s)).length
const key={
 title:'潮水洗花了名字',tag:'Candidate key',tool:'铸造箱钥匙',
 task:'第一封信只剩「北港 07」。各港独立编号，箱号在本港唯一。用最少的列，给每个信箱做一把永远不会重号的钥匙。',
 how:'点列名，把它刻在所有钥匙上。再点就能擦掉。',
 hint:'只看 07，南港和北港都有。姓名可能重名，备注可以不填。试着把两列放在同一把钥匙上。',
 solve:'点亮「港口」和「箱号」两列，其余留空。每行的钥匙都不同，北港 07 属于老乔。',
 why:'候选键要唯一且最小。单独一列会撞号，港口和箱号一起才够。再加姓名仍能分清信箱，却多了一列，只是超键。即使这四行看起来唯一，也要由业务规则保证以后仍然唯一。',
 reward:'找到了！第一封信归修船匠老乔。',
 ...selecting(s=>{
  let order=[...s].sort(),m=marks(order),diff=different(s)
  return label('信箱登记簿',`${icon('mail',15)}　04 户`)+
  `<div class="forge"><div class="keycol"><div>编号</div>${boxes.map((_,i)=>`<span>${i+1}</span>`).join('')}</div>${cols.map((c,i)=>tap(i,`<strong>${c}<small>${s.includes(i)?'✓':'+'}</small></strong>${boxes.map(r=>`<span>${r[i]??'<i class="null">NULL</i>'}</span>`).join('')}`,'keycol',s.includes(i))).join('')}</div>`+
   label('钥匙挂板',s.length?`能分辨 ${diff} / 4 种`:'等待刻字')+
   `<div class="keychain">${m.map((x,i)=>`<div class="keytag ${!s.length?'blank':m.filter(y=>x===y).length>1?'dupe':'marked'}"><span>${i+1}</span><b>${x||'—'}</b></div>`).join('')}</div>`
 },s=>{
   if(!s.length)return '先点一个列名。钥匙上一个字也没有，四户都能拿错信。'
   if(s.includes(3))return '备注可以是 NULL，不能做主键的一部分。拿下它再试试。'
   if(different(s)<4){
    const ids=marks(s),i=ids.findIndex((x,i)=>ids.indexOf(x)!==i)
    return `第 ${ids.indexOf(ids[i])+1} 户和第 ${i+1} 户刻出了相同的「${ids[i]}」。再保留哪一列能分清它们？`
   }
   if(!s.includes(0)||!s.includes(1))return '这批可能碰巧分得开。如果老乔搬到另一个同名住户旁边，靠姓名还分得开吗？请用长久有效的编号。'
   return s.length>2?'分清了四户！不过还有一列拿掉也能分清。试着让钥匙更短。':''
 },[0,1])
}

const bins=[['包裹 P9','寄到 B7 · 发自 S'],['北港 N','港口'],['信箱 B7','属于 U3'],['南港 S','港口'],['老乔 U3','住在 N']]
const needs=[[2,3],[],[4],[],[1]]
function fkErr(s){
 for(let j=0;j<s.length;j++){
  let i=s[j],p=needs[i].find(x=>!s.slice(0,j).includes(x))
  if(p!==undefined)return `第 ${j+1} 格「${bins[i][0]}」需要「${bins[p][0]}」。这一刻登记簿里还找不到它。`
 }
 return ''
}
const register={
 title:'谁先登上名册',tag:'INSERT · Foreign key',tool:'入库传送带',
 task:'新邮局的表全是空的。把五张登记卡依次入库，卡上提到的编号必须已经登记。外键立即检查。',
 how:'点卡片按顺序排队。N、S 是两个港口，先后不限。点队列中的卡片可以取回。',
 hint:'先看 U3 的小字「住在 N」。老乔要住进北港，港口必须先存在。包裹同时引用两张卡。',
 solve:'例如依次放入「北港 N → 老乔 U3 → 信箱 B7 → 南港 S → 包裹 P9」。南港也可以更早登记。',
 why:'外键（foreign key）指向另一条已经存在的键。先建被引用的记录，再插入引用它的记录。多条不相关的分支可以穿插，只要每次检查都找得到对应行。',
 reward:'老乔的信箱挂上了新号码。',
 ...sequence(bins,[1,4,2,3,0],{
   caption:'入库队列',source:'待登记的卡片',face:txface,stack:'cargoFive',
   above:()=>sign('一张卡代表一条 INSERT','空库起步'),
   below:s=>note(fkErr(s)||(!s.length?'卡片上方是自己的编号，下方是需要的编号。':'目前这 '+s.length+' 张卡引用的编号都能找到。'),fkErr(s)?'warn':''),
   grade:s=>fkErr(s)||(s.length<5?'传送带还没排满，五张卡都要登记。':'')
 })
}
const letters=[['A','寄出','北'],['B',null,'北'],['C','退回','北'],['D','待发','南'],['E','待发','北']]
const where={
 title:'雾里的一封信',tag:'NULL · Three-valued logic',tool:'去向分拣器',
 task:'按调度台的 WHERE 条件，给应该进入北港邮袋的信盖章。状态被潮水洗掉的地方记作 NULL。',
 how:'点一行盖章或取消。只有判断结果为 TRUE 的信会被寄出。',
 hint:'先看港口，再看状态。SQL 里 NULL 和「退回」比不出相等，也比不出不相等，结果叫 UNKNOWN。',
 solve:'只盖 A 和 E。B 的状态未知，C 明确退回，D 去南港。',
 why:'WHERE 只保留 TRUE。NULL <> \'退回\' 得到 UNKNOWN。如果明确要把未知状态也寄出去，需要写 (状态 <> \'退回\' OR 状态 IS NULL)，再与北港条件组合。',
 reward:'邮袋封口。潮水没能骗过你。',
 ...selecting(s=>sign('WHERE 港 = &#39;北&#39; AND 状态 &lt;&gt; &#39;退回&#39;')+
  rowstamp(['信','状态','港'],letters,s,'','盖章')+
  `<div class="bag">${icon('mail',25)}<b>北港邮袋</b><span>${s.length?s.map(i=>letters[i][0]).sort().join('　'):'空'}</span></div>`,
  s=>s.includes(1)?'B 没有状态。NULL <> 某个值会得到 UNKNOWN，WHERE 会留下 UNKNOWN 吗？':
   s.includes(3)?'看 D 的最后一列。AND 要求港口也满足。':s.includes(2)?'C 的状态恰好是「退回」。<> 表示不等于。':s.length!==2?'还有符合两项条件的信没装袋。':'',[0,4])
}
export const salt=[key,register,where]

