import {ports,fieldNotes} from './ports.js'
import {labs} from './labs/index.js'
import {icon,mascot} from './icons.js'
import {postmark,cardArt,inks,sigil} from './art.js'
import {pad,range} from './math.js'
import {audioButton,circleButton} from './cover.js'
import {header,act,starRow} from './menu.js'
import {dialog} from './interface.js'
import {stars} from './save.js'
import {esc} from './labs/kit.js'

const cp=s=>JSON.parse(JSON.stringify(s))
const clock=sec=>pad(Math.floor(sec/60))+':'+pad(Math.floor(sec%60))
const clean=x=>String(x).replace(/[^A-Za-z0-9:_-]/g,'')
const pinhead=(id,step,solo,trial)=>`<div class="stationMarks" aria-label="本岛第 ${step+1} 道，共三道">${range(3,k=>`<i class="${k===step?'current':k<step?'done':''}">${k<step?icon('check',15):k+1}</i>`).join('')}</div>`
const toolbtn=(cmd,sym,title)=>`<button type="button" class="toolBtn" data-act="p:${cmd}" title="${title}">${icon(sym,18)}<span>${title}</span></button>`
const fieldCard=id=>`<details class="fieldCard" data-port="${id}"><summary>航海笔记 · ${fieldNotes[id][0]}</summary><p>${fieldNotes[id][1]}</p></details>`

export class Desk{
 constructor(opts){
  Object.assign(this,opts)
  this.port=ports[this.id];this.route=this.save.ports[this.id]
  this.isNew=!this.trial&&!this.replay&&!this.single
  this.elapsed=this.isNew?this.route.elapsed:0
  this.pace=this.id===12&&!this.single
  this.lastSaveAt=0;this.last=0
 }
 get timed(){return this.pace&&this.save.prefs.timed}
 get duration(){return this.timed?Math.max(1,Math.round(this.elapsed)):0}
 get nextTitle(){
  if(this.inBook)return '回到手册'
  if(this.single||this.trial&&this.step===2)return '返回码头'
  if(this.step<2)return '下一道机关'
  return this.replay?'重读来信':'拆开来信'
 }
 show(){
  this.lab=this.extra||labs[this.id][this.step]
  const l=this.lab,p=this.port
  this.passed=this.revealed=false;this.errors=0;this.last=0;this.readout=-1
  this.startOver()
  this.restore()
  this.app.innerHTML=`<section class="screen work ink-bg" style="--seal:${inks[this.id]}">
   ${header(p.name,`${p.week} · ${this.extra?'委托':this.trial?'试练':this.single?'重温':this.replay?'重航':'207'}`,'p:menu',`<div class="workhead">${this.extra?`<span class="token taskTag">${icon('mail',18)} 0${this.step-2} / 02</span>`:pinhead(this.id,this.step)}<span id="lap" class="lap" ${this.timed?'':'hidden'}></span>${audioButton(this.save.prefs.sound)}${circleButton('settings','options','设置','deskPref')}</div>`)}
   <div class="quay"><article class="workPaper paper">
    <div class="labHeading"><div><span class="l-eng">${esc(l.tag)}</span><h2>${esc(l.title)}</h2></div><svg viewBox="-26 -26 52 52" aria-hidden="true">${sigil(this.id)}</svg></div>
    <p class="labTask">${esc(l.task)}</p>
    <div class="rigging"><strong>${icon('gear',18)} ${esc(l.tool)}</strong><div>${toolbtn('undo','undo','撤销')}${toolbtn('reset','replay','重置')}</div></div>
    <div id="board" class="l-board"></div>
    <div class="miniHow">${esc(l.how)}</div>
   </article>
   <aside class="deskRail">
    <div class="words paper">
     <div class="viewpoint">${cardArt(this.id)}</div>
     <div class="voice">${mascot()}<b>副手阿沫</b><span>${this.extra?'漂流瓶委托':this.trial?'试练不记星':'机关 '+pad(this.step+1)+' / 03'}</span></div>
     <div class="advice">${esc(l.how)}</div>
     <div id="reply" aria-live="polite"></div>
    </div>
    <div class="deskFoot"><div class="deskKeys">${act('p:hint','提示','bulb','soft')}${act('p:check','盖章核验','stamp')}</div>
    <div class="underKeys"></div></div>
   </aside></div></section>`
  this.draw();this.tick();this.sound.play('open')
  this.app.querySelector('.work').scrollTop=0
 }
 startOver(){
  this.state=this.lab.init();this.ops=[];this.history=[]
 }
 restore(){
  if(!this.isNew)return
  const draft=this.route.draft
  if(!draft||draft.j!==this.step)return
  this.revealed=draft.revealed;this.errors=draft.errors
  const tpl=document.createElement('template')
  try{
   for(const key of draft.ops){
    if(!key||clean(key)!==key)throw new Error()
    tpl.innerHTML=this.lab.draw(this.state)
    if(!tpl.content.querySelector(`[data-act="p:m:${key}"]:not([disabled])`))throw new Error()
    const [a,b]=key.split(':')
    this.history.push(cp(this.state))
    const msg=this.lab.move(this.state,a,b)
    if(typeof msg==='string')throw new Error()
    this.ops.push(key)
   }
  }catch{this.startOver()}
 }
 keep(){
  if(!this.isNew||this.passed||this.route.step!==this.step)return
  this.route.elapsed=Math.floor(this.elapsed)
  this.route.draft={j:this.step,ops:this.ops.length<=100?[...this.ops]:[],errors:this.errors,revealed:this.revealed}
  this.saveNow()
 }
 get node(){return this.app.querySelector('#board')}
 draw(cmd){
  const board=this.node
  if(!board)return
  const oldTop=this.app.querySelector('.work').scrollTop
  const active=document.activeElement,restoreFocus=cmd&&board.contains(active)&&active.matches(':focus-visible')
  const oldIndex=restoreFocus?[...board.querySelectorAll('button:not([disabled])')].indexOf(active):-1
  const offsets=[...board.querySelectorAll('.twrap,.historyBar')].map(x=>x.scrollLeft)
  const open=board.querySelector('.clueFold')?.open
  board.innerHTML=this.lab.draw(this.state)
  if(open&&board.querySelector('.clueFold'))board.querySelector('.clueFold').open=true
  board.inert=this.passed
  if(restoreFocus){
   const list=[...board.querySelectorAll('button:not([disabled])')]
   const btn=board.querySelector(`[data-act="${clean(cmd)}"]:not([disabled])`)
    ||list[Math.min(oldIndex,list.length-1)]||this.app.querySelector('[data-act="p:check"]')
   btn?.focus({preventScroll:true})
  }
  ;[...board.querySelectorAll('.twrap,.historyBar')].forEach((x,i)=>x.scrollLeft=offsets[i]||0)
  this.app.querySelector('.work').scrollTop=oldTop
  const find=k=>this.app.querySelector(`[data-act="p:${k}"]`)
  find('undo').disabled=this.passed||!this.history.length
  find('reset').disabled=this.passed||!this.ops.length
  this.app.querySelector('.underKeys').innerHTML=this.passed?'已完成 · 可以回看操作':this.extra?'独立支线 · 不影响主线星星':this.trial?'自由试练 · 不影响航线进度':this.revealed?'已看步骤 · 重玩可再点亮独立星':'可随时试错 · 看提示不扣星'
  this.feedback()
 }
 feedback(m='',style=''){
  const node=this.app.querySelector('#reply')
  node.className=style
  node.innerHTML=m?`<div>${icon(style==='correct'?'check':'life',18)}<span>${esc(m)}</span></div>`:''
  if(m&&style==='mistake'){
   const el=this.node
   if(this.save.prefs.motion)el.animate?.([{transform:'translateX(0)'},{transform:'translateX(5px)'},{transform:'translateX(-5px)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],{duration:245})
   if(innerWidth<=800||innerWidth<innerHeight*.95){
    this.pop(dialog('再看一眼',`<div class="hello">${mascot()}<p>${esc(m)}</p></div><div class="dlgactions">${act('p:hint','再给点提示','bulb','soft')}${act('dismiss','回去试试','undo')}</div>`))
   }else if(node.getBoundingClientRect().bottom>innerHeight-55)node.scrollIntoView({block:'nearest'})
  }
 }
 markGood(){
  const l=this.lab,q=this.route
  this.passed=true
  if(this.isNew){q.draft=null;q.elapsed=Math.floor(this.elapsed)}
  this.onPass({i:this.id,j:this.step,assist:this.revealed,errors:this.errors,secs:this.step===2?this.duration:0})
  this.draw()
  this.app.querySelector('.deskKeys').innerHTML=act('p:explain','看解析','book','soft')+act('p:next',this.nextTitle,'next')
  this.feedback(l.reward,'correct')
  this.sound.play('win')
  this.explain()
 }
 explain(){
  const l=this.lab,p=this.port
  let confetti=range(18,i=>`<i style="--a:${i*20}deg;--t:${.55+(i%5)*.07}s;--c:${['#f1af32','#d54c36','#177a79','#225d8c'][i%4]}"></i>`).join('')
  this.pop(dialog(this.extra?'漂流瓶已收好':this.trial?'试练通过':this.step===2&&!this.single?'整袋投递完毕':'核验通过',`<div class="winMood"><div class="bursts">${confetti}</div>${postmark(this.id)}<div><b>${esc(l.reward)}</b><small>${esc(l.tag)} ${this.timed?' · '+clock(Math.round(this.elapsed)):''}</small></div></div>
  <p class="explain">${esc(l.why)}</p>${fieldCard(this.id)}
  <div class="dlgactions">${act('dismiss','回看操作','undo','soft')}${act('p:next',this.nextTitle,this.step===2&&!this.single&&!this.trial?'mail':'next')}</div>`,'success'))
 }
 hint(complete=false){
  this.sound.play('open')
  const l=this.lab
  if(complete){this.revealed=true;this.keep();this.draw()}
  this.pop(dialog(complete?'完整操作':'阿沫的提示',`<div class="hello">${mascot()}<p>${esc(complete?l.solve:l.hint)}</p></div>
   ${complete?`<p class="mutedNote">${this.extra?'漂流瓶独立记分，可以放心尝试。':this.trial?'试练中可以放心尝试。':'本次仍可通关。以后独立重玩这道机关就能补星。'}</p>`:
   `<div class="mutedNote">${this.extra?'完整操作不影响回收漂流瓶，手册会把这一关放进回访清单。':this.trial?'试练不记录进度。':'只看提示可以拿独立星。看过完整操作后，需要重玩这道机关才能补星。'}</div>`}
   ${fieldCard(this.id)}
   <div class="dlgactions">${complete?'':act('p:solution','看完整操作','book','soft')}${act('dismiss','回到机关','undo')}</div>`))
 }
 menu(){
  const own=this.isNew
  this.keep()
  this.pop(dialog('停靠一下',`<div class="hello">${mascot()}<p>${this.port.name} · ${esc(this.lab.title)}<br>${this.extra?'漂流瓶委托完成后记录。':this.trial?'试练不会改变主线进度。':this.passed?'这道机关已完成。':own?'进度随操作保存在本浏览器。':'重玩只记录通关成绩。'}</p></div>
   <p class="mutedNote">Enter 核验（光标在按钮上时会按下该按钮），Z 撤销，H 提示，Esc 暂停。</p>
   ${fieldCard(this.id)}
   <div class="gridbtn">${act('dismiss','继续','play')}${act('settings','设置','options','soft')}${act('ledger:'+this.id+(this.bookFilter==='again'?':again':''),'选关手册','book','soft')}${act('home','回到港口','home','soft')}</div>`))
 }
 act(a,k,n,el){
  if(a==='menu'){this.menu();return}
  if(this.passed){
   if(a==='explain')this.explain()
   if(a==='next'){
    this.close(false)
    if(this.single||this.step===2)this.onEnd(this.duration)
    else{this.step++;this.show()}
   }
   return
  }
  switch(a){
  case 'm':{
   const prev=cp(this.state),msg=this.lab.move(this.state,k,n)
   if(typeof msg==='string'){this.state=prev;this.buzz(msg);return}
   if(JSON.stringify(prev)===JSON.stringify(this.state))return
   this.history.push(prev)
   this.ops.push(n==null?k:k+':'+n)
   this.sound.play('pick',this.ops.length)
   this.draw(el?.dataset.act);this.keep()
   break
  }
  case 'undo':if(this.history.length){this.state=this.history.pop();this.ops.pop();this.sound.play('drop');this.draw();this.keep()}break
  case 'reset':if(this.ops.length){this.startOver();this.draw();this.keep();this.sound.play('drop')}break
  case 'hint':this.hint();break
  case 'solution':this.hint(true);break
  case 'check':{
   const msg=this.lab.grade(this.state)
   if(msg){this.sound.play('bad');this.errors++;this.keep();this.feedback(msg,'mistake')}
   else this.markGood()
   break
  }
  }
 }
 tick(){
  if(!this.pace)return
  const now=performance.now()
  if(this.timed&&!this.passed&&this.last&&now-this.last<1500)this.elapsed+=(now-this.last)/1000
  this.last=now
  const node=this.app.querySelector('#lap')
  if(!node)return
  node.hidden=!this.timed
  if(!this.timed)return
  let sec=Math.floor(this.elapsed),rem=300-sec
  if(sec!==this.readout){
   this.readout=sec
   node.classList.toggle('over',rem<0)
   node.innerHTML=icon('clock',15)+(rem<0?'+'+clock(-rem):clock(rem))
   if(rem===0)this.buzz('灯塔响了。超时仍然可以通关！')
   if(sec>this.lastSaveAt+8){this.keep();this.lastSaveAt=sec}
  }
 }
 key(e){
  if(e.repeat)return
  const k=e.key.toLowerCase()
  if(k==='enter'&&e.target.closest('button,a,select,input'))return
  let a={z:'undo',h:'hint',enter:this.passed?'next':'check'}[k]
  if(a){e.preventDefault();this.act(a)}
 }
 freeze(){this.last=0;this.keep()}
 destroy(){this.freeze()}
}

