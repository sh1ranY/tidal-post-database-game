import {icon,mascot} from './icons.js'
import {circleButton,controls} from './cover.js'
import {ports,skins} from './ports.js'
import {stars,total,unlocked,bottleCount,relics} from './save.js'
import {relicIcon,bottle} from './relic.js'
import {pad,range} from './math.js'
import {postmark,isle,cardArt,inks} from './art.js'
import {goalFor} from './voyage.js'
export const act=(cmd,label,sym='',style='primary',attributes='')=>`<button type="button" data-act="${cmd}" class="btn ${style}" ${attributes}>${sym?icon(sym,21):''}<span>${label}</span></button>`
export const starRow=(arr)=>`<span class="stars" aria-label="${arr.filter(Boolean).length} 星">${arr.map(f=>icon('star',19,f?'gold':'lost')).join('')}</span>`
export const header=(title,en='TIDAL POST',back='home',right='')=>`<div class="panehead"><div>${circleButton(back,'back','返回')}<h1>${title}<small>${en}</small></h1></div>${right}</div>`
export const numStars=s=>`<span class="token">${icon('star',18)} ${total(s)}<small> / 39</small></span>`
export const collection=s=>`<span class="token">${icon('stamp',21)} ${s.cleared}<small> / 13</small></span>`
export function chart(s,focus){
 const narrow=innerWidth/innerHeight<.96
 const x=narrow?[[23,9],[70,16],[41,23],[75,30],[23,37],[61,44],[29,51],[74,58],[31,65],[71,72],[27,79],[68,86],[28,93]]:[[10,75],[32,82],[55,75],[77,83],[91,64],[69,52],[49,47],[28,55],[10,39],[29,21],[51,21],[70,29],[89,15]]
 const w=narrow?420:998,h=narrow?1538:592
 let path=x.map(([a,b],i)=>{const cx=a*w*.01,cy=b*h*.01
  if(!i)return 'M'+cx+' '+cy
  const [la,lb]=x[i-1];let dx=cx-la*w*.01,dy=cy-lb*h*.01
  return ' q'+(dx*.5+dy*.26)+' '+(dy*.5-dx*.26)+' '+dx+' '+dy
 })
 const done=path.slice(0,s.cleared+1).join(' ')
 const p=ports[focus],closed=focus>s.cleared,cleared=focus<s.cleared,u=s.ports[focus]
 return `<section class="screen chart ink-bg">
 ${header('航线图','THE ARCHIPELAGO','home',`<div class="scores">${collection(s)}${numStars(s)}</div>`)}
 <div class="chartinside">
 <div class="chartview" tabindex="0" aria-label="群岛航线。选择岛屿查看当地任务">
 <div class="chartbody ${narrow?'tall':''}">
 <svg class="route" preserveAspectRatio="none" viewBox="0 0 ${w} ${h}" aria-hidden="true">
 <path stroke="#fffad8" stroke-width="7" d="${path.join(' ')}" fill="none" opacity=".26"/>
 <path stroke="#346b746e" stroke-dasharray="4 9" stroke-width="3.4" stroke-linecap="round" d="${path.join(' ')}" fill="none"/>
 <path stroke="#ae532f" stroke-dasharray="4 8" stroke-width="4" stroke-linecap="round" d="${done}" fill="none"/>
 ${range(57,i=>`<path d="M${(i*239)%w} ${(i*119)%h} q6 6 12 0t12 0" stroke="#f7ffff" stroke-width="2.3" stroke-linecap="round" fill="none" opacity=".44"/>`).join('')}
 </svg>
 <div class="mapcompass">N ${icon('compass',48)}</div>
 ${x.map(([a,b],i)=>`<button class="chartIsland ${focus===i?'focus':''} ${i>s.cleared?'future':''}" data-act="port:${i}" aria-pressed="${focus===i}" style="left:${a}%;top:${b}%" aria-label="第 ${i+1} 站 ${ports[i].name}，${i===s.cleared?'当前任务':i<s.cleared?'已通航':'可试练'}">
  ${isle(i,i>s.cleared)}${i===s.cleared?`<i class="here">${icon('flag',18)}</i>`:i<s.cleared?`<i class="visited">${icon('check',14)}</i>`:''}
  <span class="chartlabel"><b>${pad(i+1)}</b> ${ports[i].name}</span>
 </button>`).join('')}
 </div></div>
 <div class="chartside paper">${cardArt(focus)}
 <div class="sidebody"><div class="numberline">${p.week}<span>${cleared?'已通航':closed?'可先试练':'下一站'}</span>${starRow(stars(s,focus))}</div>
 <h2>${p.name}</h2><div class="topic">${p.topic}</div>
 <p>${closed?'可以先试玩这座岛的机关。主线邮戳按航线顺序收集。':cleared?p.body.split('。')[0].replace('“','')+'。':p.intro}</p>
 <div class="actions">${closed?act('trial:'+focus,'试练本站','play'):cleared?act('revisit:'+focus,'重访本站','replay'):act('go:'+focus,u.arrived?'继续解谜':'准备起航',u.arrived?'flag':'wheel')}
 ${cleared?act('read:'+focus,'来信','mail','soft'):act('note:'+focus,'航海笔记','book','soft')}</div></div>
 <div class="branchRoutes"><button class="expedition" data-act="signals">${icon('sparkle',18)}灯语快线</button>
 <button class="expedition" data-act="night">${icon('clock',18)}无尽夜航</button></div>
 </div>
 </div></section>`
}
export function album(s){
 return `<section class="screen album ink-bg">${header('集邮册','LETTERS FROM HOME','home',`<div class="scores">${collection(s)}${numStars(s)}</div>`)}
 <div class="journal paper">
 <div class="bookintro"><p>找到收信人，就能拆开这封信。寄出的信可以随时重读。</p>${s.cleared===13?act('ending','重看结局','sparkle','goldbtn'):act('chart','前往航线图','map','soft')}</div>
 <div class="stamps">${ports.map((p,i)=>`<button data-act="${s.cleared>i?'read':'chart'}:${i}" class="stampBox ${s.cleared>i?'inked':''}" aria-label="${p.name} ${s.cleared>i?'查看明信片':'还未通航，查看航线'}">
 <div>${s.cleared>i?postmark(i):'<div class="envelope-outline">'+icon('mail',42)+'</div>'}</div><h3>${pad(i+1)}　${p.name}</h3>${starRow(stars(s,i))}
 </button>`).join('')}</div>
 <div class="rewardkey">${icon('star',16)}送达　·　手动收信达标　·　三道机关均曾独立完成</div></div></section>`
}
export function dock(s,paint){
 const [name,desc,color,price]=skins[paint],can=unlocked(s,paint),count=bottleCount(s)
 const badges=relics.map(([title,k],i)=>{
  const free=count>=k,selected=i===s.ornament
  const label=free?title:`${title}，收集 ${k} 封漂流瓶委托解锁`
  return `<button class="trophy" title="${label}" data-act="relic:${i}" aria-label="${label}" aria-pressed="${selected}" ${free?'':'disabled'}>${relicIcon(i,36)}<small>${free?title:icon('lock',11)+' '+k+' 封'}</small></button>`
 }).join('')
 return `<section class="screen dock">${header('船坞','207 · THE MAILBOAT','home',numStars(s))}
 <div class="modelTurn"><button aria-label="向左旋转邮船" data-act="turn:-1">${icon('back',17)}</button>拖动旋转邮船<button aria-label="向右旋转邮船" data-act="turn:1">${icon('next',17)}</button></div>
 <div class="workshop paper"><div class="numberline">SHIPYARD　 /　 ${pad(paint+1)}　</div>
 <div class="paintTitle"><h2>${name}</h2><p>${desc}　·　${can?'已解锁':'收集 '+price+' 颗星解锁'}</p></div>
 <div class="swatches">${skins.map(([nm,tt,col],i)=>`<button data-act="paint:${i}" class="chip ${i===paint?'on':''}" style="--c:${col}" aria-label="${nm}" aria-pressed="${i===paint}">${!unlocked(s,i)?icon('lock',17):i===s.paint?icon('check',21):''}</button>`).join('')}</div>
 ${act('apply:'+paint,can?s.paint===paint?'正在使用':'换上这款涂装':'还差 '+(price-total(s))+' 颗星',can?'ship':'lock','primary',can&&s.paint!==paint?'':'disabled')}
 <div class="relicLabel"><b>船艏挂饰</b><button data-act="ledger" title="查看漂流瓶委托">${bottle(22)} ${count} / 26 ${icon('chev',17)}</button></div>
 <div class="relicRack">${badges}</div>
 </div></section>`
}
export function brief(s,i,replay=false,trial=false){
 const p=ports[i],q=s.ports[i],last=i===12
 return `<section class="screen brief">${header(trial?'靠港试练':replay?'重访航站':'第 '+pad(i+1)+' 站','TIDAL POST · '+p.week,'chart',controls(s.prefs.sound))}
 <div class="envelope-panel paper">
 <div class="postline"></div><div class="posthead"><span>${p.en}</span><b>${p.week}　/　13</b></div>
 <h1>${p.name}</h1><div class="topic">${p.topic}</div>
 <p class="story">${p.intro}</p>
 <div class="guideNote">${mascot()}<p>${last?'本次有三道综合机关。'+(s.prefs.timed?'目标时间 5 分钟，超时仍能完成。':'不限时。'):trial?'试练可以自由试错。按顺序回到这里后，就能盖上正式邮戳。':i===0&&!q.arrived?'我是副手阿沫！左右换道收信，避开红叉。集满四格按空格，可自动收取三排。':'手动收下 '+goalFor(i)+' 封信可以得一颗航行星。代航也能送达。'}</p></div>
 <div class="stampgo">
 ${trial?act('puzzle:0','开始试练','play'):replay?act('sail','重跑航道','wheel'):q.arrived?act('puzzle:'+q.step,'继续第 '+(q.step+1)+' 道机关','flag'):act('sail','出港','wheel')}
 ${trial?act('note:'+i,'航海笔记','book','soft'):replay?act('puzzle:0','重玩机关','replay','soft'):q.arrived?act('sail','重跑航道','replay','soft'):act('skip','代航靠岸','anchor','soft')}
 </div>
 ${replay||q.arrived&&!trial?`<div class="sections">${range(3,j=>act('single:'+j,'机关 '+(j+1),j<q.step?'check':'','tiny',j>q.step?'disabled':'')).join('')}</div>`:''}
 </div></section>`
}
export function arrival(s,i,run,replay){
 let earned=stars(s,i)[1],p=s.ports[i]
 return `<section class="screen arrival">${header('顺利抵达',ports[i].en.toUpperCase(),'chart',numStars(s))}
 <div class="landreport paper">
 <div class="postline"></div><div class="tada">${mascot('yay')}</div>
 <h2>欢迎来到${ports[i].name}</h2><p>${run.assisted?'副手已送达。本趟收信不计航行星。':earned?'航行星已点亮！邮差正在等你。':'成功靠岸！哪怕漏了几封也能上岛。'}</p>
 <div class="runscore"><div><b>${run.cargo} / ${run.total}</b><span>收信</span></div><div><b>${run.combo}</b><span>最多连收</span></div><div><b>${run.score}</b><span>积分</span></div></div>
 <div class="stampgo">${replay&&p.step===3?act('chart','返回航线图','map'):act('puzzle:'+Math.min(2,p.step),'登岛解谜','next')}${act('sail','再航一次','replay','soft')}</div>
 </div></section>`
}

