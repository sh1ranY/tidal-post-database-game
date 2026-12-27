import {icon,mascot} from './icons.js'
import {audioButton,circleButton} from './cover.js'
import {act,header} from './menu.js'
import {dialog} from './interface.js'
import {esc} from './labs/kit.js'
import {pad} from './math.js'

export function signalIntro(save){
 return dialog('灯语快线',`<div class="hello">${mascot('yay')}<p>十座信号门，十个知识点。浮标上的数据每趟都变。这次你能连续穿对几道？</p></div>
  <div class="runscore"><div><b>${save.beaconScore}</b><span>最高分</span></div><div><b>${save.beaconCount} / 10</b><span>最多命中</span></div></div>
  <p class="mutedNote">左右换道，或直接点标牌，再按空格或点「穿门」。每次命中得 100 分，连对和前 ${save.prefs.easy?16:9} 秒另有加分。计时结束后仍能慢慢想。</p>
  <div class="dlgactions">${act('dismiss','返回','back','soft')}${act('gatego','出发','wheel')}</div>`)
}
export function signalPause(){
 return dialog('灯语快线暂停',`<div class="hello">${mascot()}<p>用 ← → 或 A D 换道。按 1、2、3 可以直达一条航道。空格确认或继续。暂停期间保留时间奖励。</p></div>
  <div class="gridbtn">${act('dismiss','继续','play')}${act('reseed','重跑本趟','replay','soft')}${act('gatego','换一批','compass','soft')}${act('chart','回航线图','map','soft')}</div>`)
}
export function signalHUD(s){
 return `<section class="screen sailing signalMode">
 <div class="sailTop"><div class="sailbadge">${icon('flag',19)}<b id="gN">01</b><small> / 10</small><span id="sailScore">0000</span></div>
 <div class="toptools">${audioButton(s.prefs.sound)}${circleButton('pause','pause','暂停航行')}</div></div>
 <div class="radioTable">
  <article id="packet" aria-live="polite"></article>
  <div id="channelSigns" class="channelSigns" role="group" aria-label="选择信号门"></div>
 </div>
 <div class="rudder"><button data-act="left" aria-label="左转">${icon('back',25)}<small>A</small></button><button data-act="right" aria-label="右转">${icon('next',25)}<small>D</small></button></div>
 <div class="sailTools"><button id="crossGate" data-act="boost">${icon('wheel',22)}<b>穿门</b><small>空格</small></button></div>
 <div class="ticker" id="streak"></div>
 </section>`
}
export function renderSignal(v){
 const get=k=>document.getElementById(k)
 if(!get('packet'))return
 const f=v.feedback,e=v.event,phase=v.phase
 const update=v.old!==e||phase!==v.lastPhase
 if(update){
  const n=v.next+(f?0:1)
  get('gN').textContent=pad(n);get('sailScore').textContent=String(v.score).padStart(4,'0')
  get('streak').innerHTML=icon('sparkle',17)+`${v.cargo} 次命中　·　${v.streak} 连对`
  get('packet').innerHTML=f?`<div class="radioCase verdict ${f.correct?'ok':'retry'}"><div><b>${f.correct?'命中　+'+f.points:'偏航　·　'+['左','中','右'][e.lane+1]+'门正确'}</b> <span>W${pad(e.week)}　${esc(e.subject)}</span></div><h3>${esc(e.manifest)}</h3><p class="gateQuestion">${esc(e.ask)}</p><p>${esc(e.explain)}</p></div>`:`<div class="radioCase">
   <div><b>W${pad(e.week)}　${esc(e.subject)}</b><span id="clockBonus">限时加分</span></div>
   <h3>${esc(e.manifest)}</h3><p>${esc(e.ask)}</p>
   <div class="speedGauge"><i id="radioBar"></i></div></div>`
  get('channelSigns').innerHTML=e.signs.map((s,i)=>`<button data-act="lane:${i-1}" aria-label="${['左','中','右'][i]}门 ${esc(s)}" class="channelLabel hue${i}" ${phase!=='pick'?'disabled':''}>
   <b>${esc(s)}</b><i></i></button>`).join('')
  const button=get('crossGate')
  button.disabled=phase==='pass'
  button.querySelector('b').textContent=f?n===10?'收工':'下一门':phase==='pass'?'投递中':'穿门'
  document.querySelectorAll('.rudder button').forEach(b=>b.disabled=phase!=='pick')
 }
 if(update||v.oldLane!==v.goal){
  for(const [i,el] of [...get('channelSigns').children].entries()){
   const active=i===v.goal+1,good=i===e.lane+1
   el.setAttribute('aria-pressed',String(active))
   el.classList.toggle('won',!!f&&good)
   el.classList.toggle('missed',!!f&&!good&&active)
   el.querySelector('i').innerHTML=f&&good?icon('check',17):f&&active?icon('cross',17):active?icon('ship',17):''
  }
 }
 if(!f){
  get('clockBonus').textContent=v.bonus?'时间奖励  +'+v.bonus:'不限时'
  get('radioBar').style.width=v.bonus*2+'%'
 }
 v.oldLane=v.goal;v.old=e;v.lastPhase=phase
}
export function signalReport(v,save,record){
 return `<section class="screen arrival radioEnd">${header('灯语快线','BEACON RUN','chart')}
 <div class="landreport paper"><div class="postline"></div><div class="tada">${mascot(v.cargo>6?'yay':'smile')}</div>
 <h2>${v.cargo===10?'十门全中！':record?'新纪录！':'十道信号已送达'}</h2>
 <div class="runscore"><div><b>${v.cargo} / 10</b><span>命中</span></div><div><b>${v.bestCombo}</b><span>最多连对</span></div><div><b>${v.score}</b><span>积分</span></div></div>
 <p>${v.missed.length?'可以回手册练练这几周的机关':'所有信号门都亮了。再试一趟新航线吧！'}</p>
 ${v.missed.length?`<div class="radioReview">${v.missed.slice().sort((a,b)=>a-b).map(n=>act('ledger:'+(n-1),'W'+pad(n),'','tiny')).join('')}</div>`:''}
 <div class="stampgo">${act('reseed','重跑本趟','replay','soft')}${act('gatego','换一批','compass')}</div>
 <small>最高 ${save.beaconScore} 分　·　本趟编号 ${String(v.seed).padStart(6,'0')}</small>
 </div></section>`
}
