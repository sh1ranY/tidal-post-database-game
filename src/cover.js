import {icon,mascot} from './icons.js'
import {pad} from './math.js'
const glyphs=[
'M6 12l11 7M5 39l11 6M6 88l11-26M31 14l25-1M44 4v21 M31 60l-1-31 26-1 .5 31Z M32 44l23-.6 M44 60v34M27 75l32-1 M65 92Q72 80 72 57V10l24-1 .5 78q-1 8-13 4M72 33l21-.6M72 56l22-.8',
'M5 12l16 9M4 39l15 8M6 89l16-26M57 6Q48 34 30 47M54 24L94 21Q90 49 70 71T29 94M47 46Q58 51 64 60',
'M7 84 6 28 53 27 52 84 7 85M29 6v76M6 56l46-.8M65 95l.6-83L95 10Q94 20 83 42Q97 54 96 68T75 80',
'M6 89Q16 75 16 44V10L85 8l-1 20-67 2M18 46l76-3q0 34-4 43t-16 5M32 85V62l35-1 .3 23Z'
]
export function logo(){
 const paths=glyphs.map((d,i)=>`<path transform="translate(${i*112} ${[4,1,2,6][i]}) rotate(${[-3,3,-2,3][i]} 50 50)" d="${d}"/>`).join('')
 return `<svg class="wordmark" viewBox="-16 -14 476 152" role="img" aria-label="潮汐邮局"><g fill="none" stroke-linejoin="round" stroke-linecap="round">
 <g stroke="#173648" stroke-width="23" transform="translate(0 10)">${paths}</g>
 <g stroke="#3f7a83" stroke-width="17" transform="translate(0 7)">${paths}</g>
 <g stroke="#173648" stroke-width="18.7" transform="translate(0 1)">${paths}</g>
 <g stroke="#efb867" stroke-width="10.9" transform="translate(0 1.4)">${paths}</g>
 <g stroke="#fff5d9" stroke-width="10.4">${paths}</g></g></svg>`
}
export const emblem=()=>`<svg viewBox="0 0 126 57" class="emblem" aria-hidden="true"><g fill="currentColor"><path d="M2 16h40l9 23H34l-7-5h11l-2-3H22l-9-6h20l-1-3H9Z"/><path d="M124 16H84l-9 23h17l7-5H88l2-3h14l9-6H93l1-3h23Z"/></g><circle cx="63" cy="27" r="25" fill="#173b4e" stroke="#fff4d4" stroke-width="3"/><circle cx="63" cy="27" r="20" fill="none" stroke="#efae46" stroke-width="1.5" stroke-dasharray="2 3"/><g transform="rotate(-10 63 27)"><rect x="48" y="17" width="30" height="20" rx="3" fill="#fff2d6"/><path d="m48 18 15 12 15-12" stroke="#c76637" stroke-width="2.7" fill="none"/></g></svg>`
export function circleButton(act,sym,label,extra=''){
 return `<button type=button class="round ${extra}" title="${label}" aria-label="${label}" data-act="${act}">${icon(sym,22)}</button>`
}
export const audioButton=on=>circleButton('sound',on?'sound':'mute',on?'关闭声音':'开启声音','soundBtn')
export const controls=(audio)=>`<div class="toptools">${audioButton(audio)}${circleButton('settings','options','航行设置')}${document.fullscreenEnabled?circleButton('full','full','切换全屏','fullbtn'):''}</div>`
export function cover(save,ports){
 const n=save.cleared
 const begin=n===13?'重游群岛':n>0||save.ports?.[0]?.arrived?'继续航行':'扬帆启航'
 const log=n<13?'第 '+pad(n+1)+' 站　'+ports[n].name:'全部 13 站已通航'
 return `<section class="screen cover">
 <div class="overhead"><button data-act="ledger" class="route-tag">${icon('book',19)}<b>DATABASES</b><span></span>选关手册 ${icon('chev',16)}</button>${controls(save.prefs.sound)}</div>
 <div class="titledeck">
 <div class="brander">${emblem()}${logo()}<div class="engtitle"><i></i>TIDAL POST<span>207</span><i></i></div></div>
 <p class="slogan">${n||save.ports?.[0]?.arrived?log:'找回十三封信，点亮整片海。'}</p>
 <button type=button class="departure" data-act="start">${icon('wheel',29)}<span>${begin}</span>${icon('next',27)}</button>
 <div class="shortcuts"><button data-act="chart">${icon('map',19)}航线图</button><button data-act="album">${icon('stamp',20)}集邮册</button><button data-act="dock">${icon('ship',20)}船坞</button></div>
 </div>
 <div class="footmark"><span>${icon('compass',18)} 53°24′ N　002°59′ W</span></div>
 <button class="meet" data-act="guide" aria-label="认识副手与玩法">${mascot()}<span>新手航海信</span></button>
 </section>`
}

