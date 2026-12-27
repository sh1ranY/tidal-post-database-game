// Shared physical controls for the sorting desk. All game data is authored here.
import {icon} from '../icons.js'
import {range,pad,sum,roll} from '../math.js'

export const esc=x=>String(x??'NULL').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'})[c])
export const code=x=>`<code>${esc(x)}</code>`
export const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i])
export const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x))
export function flip(a,x){
 let i=a.indexOf(x)
 if(i<0)a.push(x)
 else a.splice(i,1)
}
export const add=(a,fn)=>sum(a.map(fn))
export const tap=(key,html,cls='',pressed,extras='')=>`<button type="button" data-act="p:m:${key}" class="op ${cls}${pressed?' chosen':''}" ${pressed===undefined?'':'aria-pressed="'+!!pressed+'"'} ${extras}>${html}</button>`
export const label=(s,x='')=>`<div class="tagbar"><b>${s}</b>${x?`<span>${x}</span>`:''}</div>`
export const note=(s,cls='')=>`<div class="l-note ${cls}">${s}</div>`
export const sign=(text,other='')=>`<div class="sign"><span>${text}</span>${other?`<b>${other}</b>`:''}</div>`
export const stat=(values,cls='')=>`<div class="meters ${cls}">${values.map(([k,v,color])=>`<div class="meter ${color||''}"><small>${k}</small><b>${v}</b></div>`).join('')}</div>`
export const txn=(color,a,b='')=>`<span class="tx tx${color}"><b>${a}</b>${b?`<small>${b}</small>`:''}</span>`
export const tabs=(v,list,key='t')=>`<div class="l-tabs">${list.map((x,i)=>tap(key+':'+i,esc(x),'tab',v===i)).join('')}</div>`
export const dashes=()=>'<div class="perforate"></div>'
export const display=v=>v===null?'<i class="null">NULL</i>':esc(v)
export const table=(header,rows,style='',extra={})=>`<div class="twrap ${style}"><table><thead><tr>${header.map(h=>`<th scope="col">${extra.raw?h:esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map((r,i)=>`<tr class="${extra.hl?.(r,i)||''}">${r.map((v,j)=>`<td>${extra.render?extra.render(v,i,j):extra.raw?v:display(v)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${header.length}" class="emptycell">∅　没有匹配的记录</td></tr>`}</tbody></table></div>`
export const pack=(items,cls='')=>`<div class="op-pack ${cls}">${items.join('')}</div>`
export const tiles=(items,chosen,draw=esc,cls='')=>pack(items.map((x,i)=>tap(i,draw(x,i),'tile',chosen.includes(i))),cls)
export const selecting=(draw,grade,solution,meta={})=>({
 init:()=>[],move:(s,k)=>flip(s,+k),draw,grade,route:solution.map(String),...meta
})
export const hand=(s,face)=>s.map((x,i)=>`<span class="imprint" style="--rot:${(i%4-1.5)*3}deg">${face(x,i)}</span>`).join('')
export const ticket=(title,sub='',color=0)=>`<span class="ticket tint${color}"><strong>${title}</strong>${sub?`<small>${sub}</small>`:''}</span>`
export const radiobank=(key,items,current,caption,cls='')=>`<div class="switchlane ${cls}"><b>${caption}</b><div>${items.map((val,j)=>tap(key+':'+j,esc(val),'choose',current===j)).join('')}</div></div>`
export const rollway=(q,choices,pre='')=>q.map((x,i)=>radiobank(pre+i,x[1],choices[i],x[0])).join('')
export const rollers=(fields,solution,overrides={})=>({
 init:()=>fields.map(()=>-1),move:(s,k,n)=>s[+k]=+n,draw:s=>rollway(fields,s),grade:s=>eq(s,solution)?'':'再看一下没有对准的位置。',route:solution.map((x,i)=>i+':'+x),...overrides
})
export const dial=(i,title,n,lo,hi,fmt=x=>x)=>`<div class="dial"><div>${title}</div><div>${tap(i+':-1',icon('dash',17),'dialstep',undefined,`aria-label="减少${esc(title)}" ${n<=lo?'disabled':''}`)}<b>${fmt(n)}</b>${tap(i+':1',icon('plus',17),'dialstep',undefined,`aria-label="增加${esc(title)}" ${n>=hi?'disabled':''}`)}</div></div>`
export const counter=(s,fields,fmt)=>`<div class="counter">${fields.map(([t,l,h],i)=>dial(i,t,s[i],l,h,fmt)).join('')}</div>`
export const bumps=(key,diff)=>range(Math.abs(diff),()=>key+':'+Math.sign(diff))
export function dialset(fields,solution,overrides={}){
 return {init:()=>fields.map(x=>x[3]??x[1]),move:(s,k,n)=>s[+k]=Math.min(fields[+k][2],Math.max(fields[+k][1],s[+k]+Number(n))),
 draw:s=>counter(s,fields),route:solution.flatMap((v,i)=>bumps(i,v-(fields[i][3]??fields[i][1]))),...overrides}
}
export function rowstamp(head,rows,selected,key='',mark='留'){
 return `<div class="stampList"><div class="stampLine stampHead" style="--n:${head.length}"><span>${mark}</span>${head.map(x=>`<span>${esc(x)}</span>`).join('')}</div>${rows.map((r,i)=>tap(key+i,`<span class="punch">${selected.includes(i)?icon('check',19):'·'}</span>${r.map(v=>`<span>${display(v)}</span>`).join('')}`,'stampLine',selected.includes(i),`style="--n:${head.length}"`)).join('')}</div>`
}
// A tray in the order the player chose. Individual removals work without a drag gesture.
export function sequence(items,solution,opts={}){
 const {size=solution.length,face=(x,i)=>esc(x),above=()=>'',below=()=>'',caption='装入顺序',source='备件架',exact='再读一遍顺序，从最早的一步开始。',stack='',grade, ...rest}=opts
 return {
  init:()=>[],move:(s,k)=>{k=+k;if(s.length>=size&&!s.includes(k))return '槽位已满。点一下已经放入的牌就能收回。';flip(s,k)},
  draw:s=>above(s)+label(caption,s.length+' / '+size)+`<div class="chosenSlots ${stack}">${range(size,j=>{
    const i=s[j]
    return i===undefined?`<div class="hole"><small>${pad(j+1)}</small></div>`:tap(i,`<small>${pad(j+1)}</small>${face(items[i],i)}`,'slotted')
  }).join('')}</div>`+label(source,'点一下放入，再点收回')+pack(items.map((x,i)=>tap(i,face(x,i),'spare',false,s.includes(i)?'disabled aria-hidden="true"':'')),'parts')+below(s),
  grade:s=>grade?grade(s):s.length<size?'还有空位。':eq(s,solution)?'':exact,route:solution.map(String),...rest
 }
}
const thread=['#de523a','#157f8a','#cd831c','#6a5598','#56834a','#be6482']
export function cableSet(left,right,pairs,opts={}){
 const {above=()=>'',below=()=>'',leftTitle='起点',rightTitle='终点',mismatch='检查每一根线的两端。',face=x=>esc(x),unique=false,allowSelf=true,grade, ...rest}=opts
 function side(s,arr,side){
  return `<div class="plugs ${side}" style="--rows:${arr.length}">${arr.map((x,i)=>{
    let from=side==='L',connected=s.edges.some(p=>p[from?0:1]==i),active=s.pin===i
    return tap(side+':'+i,`<span>${face(x,i,side)}</span><i style="--wire:${from?thread[i]:thread[s.edges.find(p=>+p[1]===i)?.[0]]||'#768580'}"></i>`,'socket '+(connected?'linked':''),from?active:undefined,!from&&s.pin===-1?'disabled':'')
  }).join('')}</div>`
 }
 return {
  init:()=>({edges:[],pin:-1}),
  move:(s,k,n)=>{
    n=+n
    if(k==='L'){s.pin=s.pin===n?-1:n;return}
    if(k==='D'){s.edges.splice(n,1);s.pin=-1;return}
    if(s.pin<0)return '先点左边一个插口。'
    if(!allowSelf&&s.pin===n)return '这里连的是不同事务，不需要自己连自己。'
    let edge=''+s.pin+n,existing=s.edges.includes(edge)
    if(unique)s.edges=s.edges.filter(e=>+e[0]!==s.pin&&+e[1]!==n)
    else if(existing)flip(s.edges,edge)
    if(!existing)s.edges.push(edge)
    s.pin=-1
  },
  draw:s=>above(s)+label(leftTitle,rightTitle)+`<div class="loom" style="--n:${Math.max(left.length,right.length)}">${side(s,left,'L')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${s.edges.map(e=>{
   let y=100*(+e[0]+.5)/left.length,z=100*(+e[1]+.5)/right.length
   return `<path d="M-2 ${y} C46 ${y} 54 ${z} 102 ${z}" stroke="${thread[e[0]]}" pathLength="100" vector-effect="non-scaling-stroke"/>`
  }).join('')}</svg>${side(s,right,'R')}</div>`+
  `<div class="cables">${s.edges.length?s.edges.map((p,i)=>tap('D:'+i,`${esc(left[p[0]][0]??left[p[0]])} → ${esc(right[p[1]][0]??right[p[1]])} ${icon('cross',14)}`,'routewire',undefined,`style="--wire:${thread[p[0]]}"`)).join(''):'还没有接线'}</div>`+below(s),
  grade:s=>grade?grade(s):same(s.edges,pairs)?'':mismatch,route:pairs.flatMap(e=>['L:'+e[0],'R:'+e[1]]),...rest
 }
}
export const txface=a=>ticket(...a)
export const pipe=(seq,cls='')=>`<div class="historyBar ${cls}">${seq.join('<i>›</i>')}</div>`
export const bar=(n,of,tone='')=>`<div class="fillmeter ${tone}"><div style="width:${Math.min(100,n*100/of)}%"></div></div>`
export const scalar=(name,n,unit='')=>`<span class="scalar">${name}　<b>${n}</b>${unit}</span>`

