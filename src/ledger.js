import {icon,mascot} from './icons.js'
import {postmark,sigil,inks} from './art.js'
import {ports} from './ports.js'
import {act,header} from './menu.js'
import {labs} from './labs/index.js'
import {bottles} from './labs/bottles.js'
import {pad,range} from './math.js'
import {esc} from './labs/kit.js'
import {bottleCount} from './save.js'

import {bottle} from './relic.js'
export const taskAt=(i,j)=>j<3?labs[i][j]:bottles[i][j-3]
const needsReview=(r,k)=>Boolean(r.recheck&1<<k)||(r.draft?.j===k&&!!(r.draft.revealed||r.draft.errors))
export function ledger(s,i,filter='port'){
 const st=s.ports[i],p=ports[i],count=bottleCount(s),review=[]
 s.ports.forEach((q,k)=>{for(let j=0;j<5;j++)if(needsReview(q,j))review.push([k,j])})
 function row(index,j,repeat=false){
  const q=s.ports[index],side=j>=3,u=taskAt(index,j)
  const done=side?q.bottles&(1<<(j-3)):j<q.step,now=!side&&s.cleared===index&&q.step===j
  const isFree=!side&&!done&&!now,assist=needsReview(q,j),wrong=q.fail[j]+(q.draft?.j===j?q.draft.errors:0)
  const sig=side?bottle(33,!!done):done?icon('check',22):now?icon('flag',20):pad(j+1)
  return `<button data-act="take:${index}:${j}" class="indexRow ${done?'filled':''} ${now?'latest':''} ${side?'extra':''}">
   <span class="signet">${sig}</span>
   <span class="jobName"><b>${esc(u.title)}</b><small>${repeat?ports[index].week+' · ':''}${esc(u.tag)}</small></span>
   <span class="jobMode">${repeat?(wrong?'曾错 '+wrong+' 次':'看过步骤'):now?q.arrived?'继续':'出港':assist?'再练':isFree?'试练':done?'重玩':'接单'}</span>${icon('chev',15)}
  </button>`
 }
 return `<section class="screen manual ink-bg">
  ${header('航海手册','DATABASES · 任务索引','home',`<div class="scores"><span class="token">${bottle(23)} ${count}<small>/ 26</small></span>${act('chart','航线图','map','soft')}</div>`)}
  <div class="folio paper">
   <div class="indexnav">
    <div class="ledgerTabs">
    <button data-act="ledger:${i}" class="${filter==='port'?'tabbed':''}">按周选关</button>
    <button data-act="ledger:${i}:again" class="${filter==='again'?'tabbed':''}">回访 ${review.length}</button></div>
    <div class="placeList">${ports.map((x,k)=>{
     const r=s.ports[k],a=(r.bottles&1)+(r.bottles>>1&1)
     return `<button data-act="ledger:${k}" aria-pressed="${k===i&&filter==='port'}" class="place"><b>${x.week}</b><span>${x.name}</span><small>${r.step+a} / 5</small></button>`
    }).join('')}</div>
   </div>
   <div class="joblist">
   ${filter==='again'?`<div class="ledgerTitle"><div>${icon('replay',32)}<h2>回访清单</h2></div></div>
    <p class="ledgerNote">上一次做错过或看过完整操作的机关会留在这里。独立重玩并一次核验通过，就能把它划掉。试练不记入清单。</p>
    ${review.length?`<div class="errRows">${review.map(k=>row(...k,true)).join('')}</div>`:`<div class="emptyLog">${mascot('yay')}<b>暂时没有要回访的地方。</b>${act('ledger:'+Math.min(s.cleared,12),'按周选关','book','soft')}</div>`}`:
    `<div class="ledgerTitle"><div><svg viewBox="-24 -24 48 48" style="color:${inks[i]}">${sigil(i)}</svg><h2>${p.name}</h2></div>${act('note:'+i,'航海笔记','book','soft')}</div>
     <p class="ledgerNote">${p.week}　${p.topic}${i===12&&st.bestTime?'　·　最佳 '+Math.floor(st.bestTime/60)+' 分 '+st.bestTime%60+' 秒':''}</p>
     <div class="jobDivision"><b>主线邮路</b><small>按顺序通关 · 后面的关卡可试练</small></div>
     ${range(3,j=>row(i,j)).join('')}
     <div class="jobDivision"><b>漂流瓶委托</b><small>独立支线 · 随时可玩</small></div>
     ${row(i,3)}${row(i,4)}
     <div class="ledgerTip">${bottle(28)}<p>${count<26?'收集海上漂来的 26 封委托，解锁船艏的纪念挂饰。':'所有漂流瓶都已回收，纪念挂饰已备好。'}　<button data-act="dock">去船坞 ${icon('chev',13)}</button></p></div>`}
   </div>
  </div>
 </section>`
}

