import {icon,mascot} from './icons.js'
import {circleButton,controls,audioButton} from './cover.js'
import {ports,skins} from './ports.js'
import {stars,total,bottleCount} from './save.js'
import {pad,range} from './math.js'
import {cardArt,postmark} from './art.js'
import {act,starRow} from './menu.js'
import {goalFor} from './voyage.js'
export const dialog=(title,content,extra='',back='dismiss')=>`<div class="shade" data-back="${back}"><section class="dialog paper ${extra}" aria-modal="true" role="dialog" aria-label="${title}">
 <div class="dlgtitle"><h2>${title}</h2>${circleButton(back,'cross','关闭')}</div>${content}</section></div>`
export const guide=(seen)=>dialog('新手航海信',`<div class="hello">${mascot('yay')}<p>我是阿沫，207 号的副手。昨夜的潮水打乱了群岛邮路，还有十三封信，等你带它们回家。</p></div>
 <div class="howto">
 <div>${icon('wheel',25)}<p><b>掌舵</b>　按 ← → 或 A D 换道。手机上点两边的按钮，或在船上方左右滑动。</p></div>
 <div>${icon('mail',24)}<p><b>捡信</b>　避开红叉，收信攒满四格。按空格或点「顺风」，连续三排自动拾取，积分翻倍。漏信也能上岸。</p></div>
 <div>${icon('stamp',24)}<p><b>寄出</b>　每站有三道数据库机关。可以看提示、撤销和试跑。解决三道后，就能盖邮戳、拆来信。</p></div>
 <div>${icon('star',23)}<p><b>补星</b>　通关一星，手动收够信一星，三道都曾独立完成再得一星。看提示不扣星，直接看完整步骤后可重玩补星。</p></div>
 <div>${icon('book',23)}<p><b>选关</b>　首页左上角的手册可以按周试练，回访做错的机关。接下 26 封漂流瓶委托，还能给船头装上纪念挂饰。</p></div>
 </div>
 <div class="mutedNote">航线图还有两项挑战。灯语快线每趟换数据，无尽夜航可以冲积分。进度保存在本机。选关手册里有每座岛的航海笔记。</div>
 <div class="dlgactions">${act('dismiss','知道了','check','soft')}${act('start','出发','wheel')}</div>`)
export const prefs=(s,storageOK)=>dialog('航行设置',`<div class="setting-list">
 ${[['sound','全部声音','总开关'],['music','背景音乐','海上与靠岸的两段旋律'],['fx','交互音效','鸣笛、收信、按钮和解谜反馈'],['motion','环境动效','海浪、镜头轻摆与装饰动画'],['detail','水面倒影','关闭可降低图形负载'],['easy','慢速航行','主线船速降低四分之一，灯语快线加分时间从 9 秒延长到 16 秒'],['timed','终章计时','五分钟为目标，超时可继续']].map(([k,n,d])=>`<button class="settingRow" data-act="setting:${k}" role="switch" aria-checked="${s.prefs[k]}"><div><b>${n}</b><p>${d}</p></div><span class="switch"></span></button>`).join('')}
 </div><div class="divider"></div>
 <div class="mutedNote">${storageOK?'航海进度保存在本机。换浏览器、换文件位置或清理网站数据前，请导出存档。':'这个浏览器暂时不能自动保存。离开前请导出存档。'}</div>
 <div class="dlgactions">${act('export','导出存档','save','soft')}${act('import','导入存档','cloud','soft')}<input type="file" id="fileInput" accept=".tide" hidden></div>
 <p class="credit">TIDAL POST · 207　 /　Three.js　·　SQLite via sql.js</p>`)
export const sailUI=(s,v)=>`<section class="screen sailing" aria-label="海上航行">
 <div class="sailTop"><div class="sailbadge">${v.endless?icon('clock',20):icon('mail',22)}<b id="mailCount">0</b>${v.endless?'':`<small> / ${v.count}</small>`}<span id="sailScore">0</span></div>
 <div class="routemeter"><div><b>${v.endless?'追潮特快':pad(v.id+1)+'　'+ports[v.id].name}</b><span id="routestat"></span></div><i><i id="travelbar"></i></i></div>
 <div class="toptools">${audioButton(s.prefs.sound)}${circleButton('pause','pause','暂停航行')}</div></div>
 <div id="sailHelp" class="sailHelp">${v.endless?'躲开红叉，守住三颗心':v.id===0?'左右换道捡信，避开红叉':'手动收下 '+goalFor(v.id)+' 封，赢得航行星'}</div>
 <div id="pickupLayer"></div>
 <div class="rudder"><button data-act="left" aria-label="左转">${icon('back',25)}<small>A</small></button><button data-act="right" aria-label="右转">${icon('next',25)}<small>D</small></button></div>
 <div class="sailTools">${v.endless?'':'<button class="pilot-btn" data-act="auto" id="auto">副手代航</button>'}<button id="boost" aria-label="顺风" data-act="boost"><span>${icon('sparkle',17)}<b id="sailPower">顺风</b></span><em>${range(4,()=>'<i></i>').join('')}</em></button></div>
 </section>`
export function updateVoyage(v){
 const $=id=>document.getElementById(id)
 if(!$('sailScore'))return
 $('mailCount').textContent=v.endless?'夜航':v.cargo
 $('sailScore').textContent=String(v.score).padStart(4,'0')
 $('travelbar').style.width=(v.endless?(v.dist/82.5%1):Math.min(1,v.dist/v.length))*100+'%'
 if(v.endless)$('routestat').innerHTML=range(3,i=>icon('heart',17,i<v.hp?'hp':'broken')).join('')
 else $('routestat').textContent=v.auto?'代航中':v.streak>1?(v.streak+' 连收'):('目标 '+goalFor(v.id))
 $('boost').classList.toggle('ready',v.charge===4||v.power>0)
 $('sailPower').textContent=v.power?('顺风 ×'+v.power):v.charge===4?'发动顺风':'顺风'
 ;[...$('boost').querySelectorAll('i')].forEach((node,i)=>node.classList.toggle('on',i<v.charge||v.power>0))
 if($('auto'))$('auto').textContent=v.auto?'接管船舵':'副手代航'
 if(v.time>3.8)$('sailHelp').classList.add('out')
}
export function pauseUI(v){
 return dialog('航行暂停',`<div class="hello">${mascot()}<p>${v.endless?'夜航最多能撞礁三次。每十排过一个航标，船速会逐步加快。':'左右换道收信，避开红叉。手动收下 '+goalFor(v.id)+' 封可得航行星。副手代航不计星。'}</p></div>
 <p class="mutedNote">A / D 或方向键换道。集满四格按空格，连续三排自动收信并且积分翻倍。Esc 或 P 暂停和恢复。</p>
 <div class="gridbtn">${act('dismiss','继续航行','play')}${act(v.endless?'nightgo':'sail','重新出港','replay','soft')}
 ${!v.endless?act('skip','代航靠岸','anchor','soft'):''}${act('chart','回航线图','map','soft')}</div>`)
}
export const letter=(s,i,earned,only=false,sec=0)=>`<section class="screen letters ink-bg">
 <article class="postcard paper"><div class="postline"></div>
 <div class="picture">${cardArt(i)}<div class="caption">TIDAL POST &nbsp; ˚ &nbsp; ${pad(i+1)} &nbsp; / &nbsp; 13</div><div class="sealname">${ports[i].name} · ${ports[i].seal}邮戳</div></div>
 <div class="handwritten">
 <div class="lhead"><h2>${earned?'信件已送达':'岛上的来信'}</h2>${postmark(i)}</div>
 <div class="recipient">${ports[i].to}</div>
 <p>${ports[i].body}</p>
 <div class="letterfoot">${starRow(stars(s,i))} <small>${i===12&&sec>0?'本次 '+Math.floor(sec/60)+' 分 '+sec%60+' 秒':'手动最佳 '+s.ports[i].bestMail+' 封 · '+goalFor(i)+' 封得星'}</small></div>
 <div class="stampgo">
 ${only?act('album','集邮册','stamp','soft'):act('chart','航线图','map','soft')}
 ${i===12?act('ending','点亮灯塔','sparkle'):only?act('revisit:'+i,'重访本站','replay'):act('go:'+(i+1),'下一站','next')}</div>
 </div></article></section>`
export const finale=s=>`<section class="screen finale"><div class="eText"><div>${icon('sparkle',19)}　13 / 13　${icon('sparkle',19)}</div><h1>全线通航</h1><p>今晚，海上每一座灯塔<br>都认得你的船了。</p>
 <div class="lastTally"><span>${icon('star',18)} ${total(s)} / 39 星</span><span>${icon('mail',19)} ${bottleCount(s)} / 26 委托</span></div>
 <div class="stampgo">${act('album','翻开集邮册','stamp','soft')}${act('night','无尽夜航','next')}</div><div class="endingLinks"><button data-act="home" class="quiet">回到港口</button><button data-act="ledger:12:again" class="quiet">回访清单</button></div></div></section>`

