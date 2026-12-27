import {ledger,taskAt} from './ledger.js'
import {bottleCount,recordBottle,relics} from './save.js'
import {PaperSea,PaperChannel} from './papersea.js'
import {startSQL} from './engine.js'
import {Stage} from './world.js'
import {Channel} from './channel.js'
import {Voyage} from './voyage.js'
import {SignalRun} from './signals.js'
import {signalIntro,signalPause,signalHUD,renderSignal,signalReport} from './signalui.js'
import {Sound} from './audio.js'
import {cover,audioButton} from './cover.js'
import {chart,album,brief,arrival,dock,act,header} from './menu.js'
import {prefs,guide,dialog,sailUI,updateVoyage,pauseUI,letter,finale} from './interface.js'
import {readSave,parseSave,persist,exportSave,unlocked,recordRun,track,total} from './save.js'
import {ports,skins,fieldNotes} from './ports.js'
import {icon,mascot} from './icons.js'
import {Desk} from './desk.js'
import {pad,clamp} from './math.js'

const app=document.getElementById('app'),modal=document.getElementById('modal'),notice=document.getElementById('notices')
let save=readSave(),scene='',focus=0,replay=false,trial=false,single=false,paint=save.paint,run=null,desk=null
let stage,channel,storageOK=true,finished=null,paintUnlock,entranceFocus,noticeHandle,pendingSave
const sound=new Sound()
const $$=(sel,parent=document)=>Array.from(parent.querySelectorAll(sel))
const isOverlay=()=>!!modal.firstChild
const buzz=(m,ms=2350)=>{
 if(!m)return
 let t=document.createElement('p');t.className='toast';t.textContent=m;notice.replaceChildren(t)
 clearTimeout(noticeHandle);noticeHandle=setTimeout(()=>notice.replaceChildren(),ms)
}
function saveNow(){
 let ok=persist(save)
 if(!ok&&storageOK)buzz('本机存档不可用，离开前请从设置导出存档。',4100)
 storageOK=ok
}
function setPreferences(){
 document.body.classList.toggle('reduced',!save.prefs.motion)
 sound.fx=save.prefs.fx;sound.set(save.prefs.sound,save.prefs.music)
 if(stage){
  stage.motion=save.prefs.motion;stage.reflect=save.prefs.detail;stage.maxDpr=stage.reflect?1.75:1.03
  if(stage.renderer?.shadowMap){stage.renderer.shadowMap.enabled=stage.reflect;stage.renderer.shadowMap.needsUpdate=true}
  stage.resize()
 }
 if(run)run.easy=save.prefs.easy
 $$('button.soundBtn').forEach(b=>b.outerHTML=audioButton(save.prefs.sound))
}
function pop(content){
 if(!isOverlay())entranceFocus=document.activeElement
 if(desk)desk.last=0
 modal.innerHTML=content;app.inert=true
 if(run)run.paused=true
 const el=modal.querySelector('.dialog')
 if(el){el.tabIndex=-1;el.focus({preventScroll:true})}
}
function close(restore=true){
 modal.innerHTML='';app.inert=false
 if(run)run.paused=false
 if(desk)desk.last=0
 if(restore&&entranceFocus?.isConnected&&entranceFocus!==document.body)entranceFocus.focus({preventScroll:true})
 entranceFocus=null
}
function change(name,body,port=focus){
 close(false)
 if(name!==scene)notice.replaceChildren()
 if(scene==='sail'&&name!=='sail'){channel.stop();run=null;finished=null}
 if(scene==='desk'&&name!=='desk'){desk?.destroy?.();desk=null}
 scene=name;app.dataset.scene=name;app.innerHTML=body
 if(name!=='sail'){
  stage.setView(name,port)
  stage.setBoat(name==='dock'?paint:save.paint)
  stage.setRelic(save.ornament)
 }
 sound.scene(name)
}
function home(){
 replay=trial=single=false;focus=Math.min(save.cleared,12)
 change('home',cover(save,ports),0)
}
function chartAt(i,pos){
 focus=clamp(i,0,12)
 const refresh=scene==='chart'
 change('chart',chart(save,focus))
 let sc=app.querySelector('.chartview'),pin=app.querySelector('.chartIsland.focus')
 if(refresh&&pos!=null)sc.scrollTop=pos
 else sc.scrollTop=pin.offsetTop-sc.clientHeight*.55
}
function startPort(i,free=false,re=false){
 focus=i;trial=free;replay=re;single=false
 change('brief',brief(save,focus,replay,trial))
}
function sail(endless=false){
 close(false)
 if(scene==='sail')channel.stop()
 const seed=endless?Date.now():2071+713*focus+save.ports[focus].sailed*907
 run=new Voyage(endless?8:focus,seed,onSea,{easy:save.prefs.easy,endless})
 finished=null
 change('sail',sailUI(save,run))
 channel.start(run);updateVoyage(run)
 sound.play('horn')
}
let recentSeed
function startSignals(seed){
 close(false)
 if(scene==='sail')channel.stop()
 recentSeed=seed??Math.floor(100000+Math.random()*900000)
 run=new SignalRun(recentSeed,onSea,save.prefs.easy)
 finished=null
 change('sail',signalHUD(save))
 channel.start(run);renderSignal(run)
 sound.play('horn')
}
function boost(){
 if(run?.race){run.burst();renderSignal(run);return}
 if(!run.burst())buzz(run.power>0?'顺风已经发动':'收信蓄力，满四格可发动顺风。',1500)
}
function night(){
 pop(dialog('无尽夜航',`<div class="hello">${mascot()}<p>三颗心，一直向北！每次撞礁会失去一颗心，航速会越来越快。收信攒满四格时，别忘了发动顺风。</p></div><div class="runscore"><div><b>${save.high}</b><span>最高分</span></div><div><b>${save.bestRun}</b><span>最多连收</span></div></div><p class="mutedNote">不影响主线进度。可随时暂停或返回。</p><div class="dlgactions">${act('nightgo','挑战夜航','wheel')}</div>`))
}
function popupScore(str,style='',spot=0){
 const wrap=document.querySelector('#pickupLayer')
 if(!wrap)return
 let m=document.createElement('b');m.className='pop '+style;m.textContent=str;m.style.left=(50+spot*(innerWidth/innerHeight<.86?24:14))+'%';wrap.append(m)
 setTimeout(()=>m.remove(),style==='note'?1551:960)
}
function onSea(kind,x){
 switch(kind){
 case 'steer':sound.play('steer');if(run.race)renderSignal(run);break
 case 'send':sound.play('horn');break
 case 'signal':
  channel.splash(x.correct?'good':'rock');sound.play(x.correct?'win':'bad')
  renderSignal(run);break
 case 'pilot':buzz(x?'阿沫接管了船舵，本趟不计航行星。':'你接回了船舵。');break
 case 'mail':
  channel.splash('good');sound.play(x.e.gold?'coin':'mail',run.streak-1)
  popupScore('+'+x.points,x.e.gold||x.boosted?'gold':'',x.boosted?run.goal:x.e.mail)
  if(run.charge===4&&run.streak===4)popupScore('顺风就绪！','note')
  break
 case 'miss':popupScore('漏信','',run.goal);break
 case 'rock':sound.play('rock');channel.splash('rock');popupScore(run.endless?'−1 ♥':'触礁','red',run.goal);break
 case 'power':sound.play('power');popupScore('顺风 × 3','note');break
 case 'finish':finished=x;break
 }
}
function completeSail(data){
 if(run.race){
  const record=data.score>save.beaconScore
  save.beaconScore=Math.max(save.beaconScore,data.score)
  save.beaconCount=Math.max(save.beaconCount,data.cargo)
  saveNow()
  change('arrival',signalReport(run,save,record),8)
  sound.play(record?'award':'open')
  return
 }
 if(run.endless){
  const record=data.score>save.high
  save.high=Math.max(data.score,save.high);save.bestRun=Math.max(data.combo,save.bestRun);saveNow()
  finished=null
  change('arrival',`<section class="screen arrival">${header('夜航归来','EXPRESS','chart')}<div class="landreport paper"><div class="tada">${mascot(record?'yay':'smile')}</div><h2>${record?'新纪录！':'本次航程'}　${data.score} 分</h2>
  <p>累计送达 ${data.cargo} 封信，最多连收 ${data.combo} 封。</p>
  <div class="stampgo">${act('nightgo','再来一次','replay')}${act('chart','航线图','map','soft')}</div></div></section>`,8)
  sound.play(record?'award':'open');return
 }
 recordRun(save,focus,data);saveNow()
 change('arrival',arrival(save,focus,data,replay))
 sound.play('win')
}
let bookFilter='port'
function bookAt(i=focus,filter='port'){
 const prev=scene==='ledger'?app.querySelector('.placeList'):null
 let old=prev?[prev.scrollLeft,prev.scrollTop]:null
 focus=clamp(i,0,12);bookFilter=filter==='again'?'again':'port'
 desk?.freeze()
 change('ledger',ledger(save,focus,bookFilter))
 const list=app.querySelector('.placeList'),current=list.children[focus]
 if(old){list.scrollLeft=old[0];list.scrollTop=old[1]}
 if(current&&list.scrollHeight-list.clientHeight>2){
  const l=list.getBoundingClientRect(),r=current.getBoundingClientRect()
  if(!old||r.top<l.top||r.bottom>l.bottom)list.scrollTop+=r.top-l.top-(l.height-r.height)*.5
 }else if(current){
  const l=list.getBoundingClientRect(),r=current.getBoundingClientRect()
  if(!old||r.left<l.left||r.right>l.right)list.scrollLeft+=r.left-l.left-(l.width-r.width)*.5
 }
}
function take(i,j){
 focus=i
 const p=save.ports[i],extra=j>2
 if(!extra&&i===save.cleared&&p.step===j){
  if(!p.arrived){startPort(i);return}
  trial=replay=single=false
  startDesk(j);return
 }
 trial=!extra&&j>=p.step;single=true;replay=!trial&&!extra
 startDesk(j,true)
}
function startDesk(step,inBook=false){
 const extra=inBook&&step>=3?taskAt(focus,step):undefined
 if(focus>save.cleared&&!trial&&!extra)return
 if(!extra&&!trial&&!replay&&step>save.ports[focus].step)return
 if(!extra&&!trial){save.ports[focus].arrived=true;saveNow()}
 change('desk','')
 desk=new Desk({app,id:focus,step,inBook,bookFilter,extra,trial,replay,save,sound,buzz,close,pop,single,
  onPass:({i,j,assist,errors,secs})=>{
   if(trial)return
   if(extra){
    const previous=bottleCount(save)
    recordBottle(save,i,j,assist,errors)
    const upgrade=relics.find(r=>r[1]===bottleCount(save)&&r[1]>previous)
    if(upgrade){save.ornament=relics.indexOf(upgrade);buzz('船艏挂上了「'+upgrade[0]+'」')}
    saveNow();return
   }
   const before=total(save)
   track(save,i,j,assist,errors,secs)
   paintUnlock=skins.find(entry=>entry[3]>before&&entry[3]<=total(save))
   saveNow()
  },leave:()=>chartAt(focus),go:cmd=>dispatch(cmd),saveNow,
  onEnd:(sec)=>{
   if(inBook){bookAt(focus,bookFilter);return}
   if(trial||single){startPort(focus,trial,replay||focus<save.cleared);return}
   openLetter(focus,false,!replay,sec)
  }
 })
 desk.show()
}
function openLetter(i,only,earned,sec=0){
 focus=i
 change('letter',letter(save,i,earned,only,sec))
 sound.play(earned?'award':'open')
 if(paintUnlock&&earned){buzz('船坞新增涂装 · '+paintUnlock[0]);paintUnlock=undefined}
}
function dispatch(cmd,el){
 const [name,a,b,c]=cmd.split(':')
 const n=Number(a)
 if(name==='p'){desk?.act(a,b,c,el);return}
 if(name!=='close'&&name!=='dismiss'&&name!=='left'&&name!=='right'&&name!=='boost'&&name!=='sound')sound.play('click')
 switch(name){
  case 'home':home();break
  case 'dismiss':close();sound.play('close');break
  case 'start':if(save.cleared===13){chartAt(12);return}save.seen=true;saveNow();startPort(save.cleared);break
  case 'ledger':bookAt(Number.isInteger(n)?n:focus,b);break
  case 'take':if(scene==='ledger')take(n,+b);break
  case 'chart':chartAt(Number.isInteger(n)?n:focus);break
  case 'port':chartAt(n,app.querySelector('.chartview').scrollTop);break
  case 'go':if(n===save.cleared)startPort(n);else if(n<save.cleared)startPort(n,false,true);break
  case 'trial':startPort(n,true,false);break
  case 'revisit':startPort(n,false,true);break
  case 'album':change('album',album(save));break
  case 'dock':paint=save.paint;change('dock',dock(save,paint),0);break
  case 'turn':if(scene==='dock')stage.turn?.(n*1.0472);break
  case 'relic':if(scene==='dock'&&relics[n][1]<=bottleCount(save)){save.ornament=n;saveNow();change('dock',dock(save,paint),0);sound.play('pick')}break
  case 'paint':paint=n;change('dock',dock(save,paint),0);break
  case 'apply':if(unlocked(save,n)){save.paint=n;paint=n;saveNow();change('dock',dock(save,n),0);sound.play('stamp');buzz('已换上 '+skins[n][0])}break
  case 'note':if(fieldNotes[n])pop(dialog(ports[n].name+' · 航海笔记',`<h3>${fieldNotes[n][0]}</h3><p class="portText">${fieldNotes[n][1]}</p>${act('dismiss','返回','back','soft')}`));break
  case 'read':if(n<save.cleared)openLetter(n,true,false);break
  case 'guide':pop(guide(save.seen));break
  case 'settings':pop(prefs(save,storageOK));break
  case 'setting':{
   save.prefs[a]=!save.prefs[a];saveNow()
   if(a==='sound'&&save.prefs.sound){sound.on=true;sound.unlock()}
   setPreferences()
   const btn=modal.querySelector('[data-act="setting:'+a+'"]');if(btn)btn.setAttribute('aria-checked',String(save.prefs[a]))
   break
  }
  case 'sound':save.prefs.sound=!save.prefs.sound;saveNow();setPreferences();if(save.prefs.sound){sound.unlock();sound.play('pick')}break
  case 'full':if(!document.fullscreenEnabled){buzz('当前窗口不支持全屏');break}(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>buzz('当前窗口不支持全屏'));break
  case 'export':exportSave(save);break
  case 'import':document.getElementById('fileInput')?.click();break
  case 'importConfirm':if(pendingSave){save=pendingSave;pendingSave=null;saveNow();setPreferences();home();buzz('航海进度已恢复。')}break
  case 'sail':sail();break
  case 'skip':close();save.ports[focus].arrived=true;saveNow();if(replay)startPort(focus,false,true);else startDesk(save.ports[focus].step);break
  case 'pause':if(run&&!run.done){pop(run.race?signalPause():pauseUI(run));saveNow()}break
  case 'signals':pop(signalIntro(save));break
  case 'gatego':startSignals();break
  case 'reseed':startSignals(recentSeed);break
  case 'lane':if(run?.race)run.aim(n);break
  case 'auto':run?.helm();if(run)updateVoyage(run);break
  case 'left':run?.shift(-1);break
  case 'right':run?.shift(1);break
  case 'boost':if(run)boost();break
  case 'night':night();break
  case 'nightgo':sail(true);break
  case 'single':single=n<save.ports[focus].step;startDesk(n);break
  case 'puzzle':single=false;startDesk(n);break
  case 'ending':if(save.cleared===13){focus=12;save.ending=true;saveNow();change('finale',finale(save));sound.play('end')}break
 }
}

function goBack(){
 if(isOverlay()){const action=modal.querySelector('[data-back]')?.dataset.back||'dismiss';dispatch(action);return}
 if(scene==='sail'){dispatch('pause');return}
 if(scene==='desk'){desk?.act('menu');return}
 if(scene==='home')return
 const back=app.querySelector('.panehead .round')?.dataset.act
 if(back)dispatch(back);else home()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(el&&!el.disabled&&!el.closest('[inert]')){
  if(!sound.ctx)sound.unlock()
  dispatch(el.dataset.act,el)
 }else if(e.target.matches('.shade[data-back]'))dispatch(e.target.dataset.back)
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='Escape'){e.preventDefault();if(!e.repeat)goBack();return}
 if(isOverlay()){
  if(e.key==='Tab'){
   const a=$$('button:not([disabled]),a[href],input:not([hidden]),select',modal)
   if(!a.length)return
   if(e.shiftKey&&(a[0]===e.target||!a.includes(e.target))){a.at(-1).focus();e.preventDefault()}
   else if(!e.shiftKey&&e.target===a.at(-1)){a[0].focus();e.preventDefault()}
  }
  if(scene==='sail'&&e.key.toLowerCase()==='p'&&!e.repeat)close()
  return
 }
 let k=e.key.toLowerCase()
 if(scene==='sail'){
  const map={arrowleft:'left',a:'left',d:'right',arrowright:'right',p:'pause',' ':'boost'}
  if(run.race&&/^[123]$/.test(k)){e.preventDefault();if(!e.repeat)run.aim(+k-2);return}
  if(map[k]){e.preventDefault();if(!e.repeat){if(!sound.ctx)sound.unlock();dispatch(map[k])}return}
 }
 if(scene==='desk'){desk?.key(e);return}
 if(scene==='dock'&&stage.turn&&(k==='arrowleft'||k==='arrowright')){e.preventDefault();stage.turn((k==='arrowleft'?-1:1)*.332);return}
 if(e.key==='Enter'&&!e.repeat&&!e.target.closest('button,a,select,input')){
  const main=app.querySelector('.departure,.stampgo .btn.primary,.actions .btn.primary')
  if(main){e.preventDefault();main.click()}
 }
})
let swipe,drag
document.addEventListener('pointerdown',e=>{
 if(!sound.ctx&&save.prefs.sound)sound.unlock()
 if(scene==='dock'&&stage.turn&&!isOverlay()&&!e.target.closest('button,.workshop,.panehead')&&e.isPrimary){
  drag={id:e.pointerId,x:e.clientX}
  app.setPointerCapture?.(e.pointerId)
 }
 if(scene==='sail'&&!isOverlay()&&!e.target.closest('button'))swipe={x:e.clientX,y:e.clientY,t:e.timeStamp}
})
document.addEventListener('pointermove',e=>{
 if(drag&&scene==='dock'&&e.pointerId===drag.id){
  const dx=e.clientX-drag.x;drag.x=e.clientX
  stage.turn?.(dx*5/Math.min(innerWidth*.82,innerHeight*.67))
 }
 if(!swipe||scene!=='sail'||isOverlay()||!run)return
 let x=e.clientX-swipe.x
 const band=Math.max(36,Math.min(123,innerWidth*.145))
 if(Math.abs(x)>band){
  run.shift(Math.sign(x));swipe.x+=Math.sign(x)*band;swipe.moved=true
 }
})
document.addEventListener('pointerup',e=>{
 if(swipe&&scene==='sail'&&!isOverlay()&&!swipe.moved&&e.timeStamp-swipe.t<630){
  let dx=e.clientX-swipe.x
  if(Math.abs(dx)>22)run?.shift(Math.sign(dx))
  else run?.aim(e.clientX<innerWidth*.36?-1:e.clientX>innerWidth*.64?1:0)
 }
 swipe=null;drag=null
})
document.addEventListener('pointercancel',()=>{swipe=null;drag=null})
document.addEventListener('change',async e=>{
 if(e.target.id==='fileInput'&&e.target.files?.length){
  try{
   const f=e.target.files[0]
   pendingSave=null
   if(f.size>120000)throw new Error()
   const incoming=parseSave(await f.text())
   if(!e.target.isConnected)return
   pendingSave=incoming
   pop(dialog('载入存档',`<p>新存档有 ${pendingSave.cleared} 站、${total(pendingSave)} 星、${bottleCount(pendingSave)} 个漂流瓶。</p><p>确认后将覆盖当前浏览器的进度（${save.cleared} 站、${total(save)} 星、${bottleCount(save)} 个漂流瓶）。</p><div class="dlgactions">${act('dismiss','保留现有进度','back','soft')}${act('importConfirm','载入新存档','check')}</div>`))
  }catch{if(!e.target.isConnected)return;buzz('无法识别这个文件，请选择导出的 .tide 存档。');e.target.value=''}
 }
})
const visibility=()=>{
 if(document.hidden){
  if(scene==='sail'&&!isOverlay())dispatch('pause')
  if(scene==='desk')desk?.freeze?.()
 }
 sound.set(save.prefs.sound,save.prefs.music)
}
document.addEventListener('visibilitychange',visibility)
addEventListener('blur',()=>{if(scene==='sail'&&!isOverlay())dispatch('pause')})
addEventListener('pagehide',()=>desk?.freeze?.())
let lastAspect=innerWidth/innerHeight<.96
addEventListener('resize',()=>{
 let now=innerWidth/innerHeight<.96
 if(scene==='chart'&&lastAspect!==now&&!isOverlay())chartAt(focus)
 lastAspect=now
})
function usePaper(){
 const canvas=document.createElement('canvas')
 canvas.id='ocean';canvas.setAttribute('aria-hidden','true')
 document.getElementById('ocean').replaceWith(canvas)
 document.body.classList.add('paperSea')
 stage=new PaperSea(canvas);channel=new PaperChannel(stage)
 stage.setBoat(scene==='dock'?paint:save.paint)
 stage.setRelic(save.ornament)
 stage.setView(scene||'home',scene==='home'?0:focus)
 if(run)channel.start(run)
 setPreferences()
}
function start(){
 startSQL()
 const canvas=document.getElementById('ocean')
 try{
  if(!canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'}))usePaper()
  else{
   stage=new Stage(canvas)
   channel=new Channel(stage)
   canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    if(document.getElementById('ocean')!==canvas)return
    if(scene==='sail'&&!isOverlay())dispatch('pause')
    usePaper()
    buzz('图形环境已切换，航程和进度保留。')
   })
  }
 }catch{usePaper()}
 setPreferences();home();stage.draw(0)
 document.getElementById('boot').hidden=true
 let prev=performance.now(),ui=0
 function frame(t){
  requestAnimationFrame(frame)
  if(document.hidden){prev=t;return}
  const paused=isOverlay(),sail=run&&!paused
  const fps=sail?72:scene==='desk'||scene==='chart'||scene==='album'||scene==='ledger'||paused?13:45
  if(t-prev<1000/fps-2.5)return
  const dt=Math.min(.089,(t-prev)*.001)
  prev=t
  if(sail){
   run.tick(dt);ui+=dt
   if(finished){completeSail(finished);ui=0}
   else if(ui>.055){if(run.race)renderSignal(run);else updateVoyage(run);ui=0}
  }
  if(scene==='desk'&&!paused)desk?.tick?.(dt)
  stage.draw(paused?0:dt)
 }
 requestAnimationFrame(frame)
}
start()

