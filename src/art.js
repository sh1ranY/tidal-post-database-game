import {range,pad,PI,TAU} from './math.js'
import {ports} from './ports.js'
export const inks=['#cd4631','#167868','#1d7093','#a04f39','#8b4166','#37835b','#b55d24','#bb4562','#4d4589','#137981','#386f9b','#955276','#c58321']
function rotate(content,count,ox=0,oy=0){return range(count,i=>`<g transform="rotate(${360*i/count} ${ox} ${oy})">${content}</g>`).join('')}
const sealIcons=[
 '<circle cx="-8" cy="-8" r="9"/><path d="m-2-2 17 17m-7-7 4-4m1 9 4-4"/>',
 '<path d="M-7 17Q0 6 8-16m-6 15q-9-3-7-11 8 2 7 11m-4 8q-8-1-9-9 8 2 9 9m5-8q2-7 10-6-1 7-10 6m-5 9q4-8 11-5-2 7-11 5Z"/>',
 '<path d="M-14-14 14 14M-14 14 14-14M-13-9l-4-1-2-8 9 2 1 5ZM13-9l4-1 2-8-9 2-1 5Z"/><path d="M-15-1Q-8-6 0-1T15-1M-15 4Q-8-1 0 4T15 4"/>',
 '<circle cx="0" cy="-12" r="4"/><path d="M0-8v24M-8-5H8M-15 4Q-9 23 0 14 9 23 15 4l-6 2M-15 4l6 2"/>',
 '<path d="M-8 12l4-18h8l4 18M-8-6H8M-6-6v-7l6-4 6 4v7M-6 0H6M-6 6H6M9-9l8 2M-9-9l-8 2M-16 15q4-4 8 0t8 0 8 0 8 0"/>',
 '<circle r="15"/><path d="m-10 10 6-14 14-6-6 14ZM-4-4l8 8M0-19v5M-19 0h5M19 0h-5M0 19v-5"/>',
 '<path d="M-16 8h32l-6 7H-8ZM1-17V7M-3-12-13 3h10zm8 0L16 3H5Z"/>',
 rotate('<path d="M0-4 Q-10-12-3-17L0-14 3-17 Q10-12 0-4Z"/>',5)+'<circle r="3"/>',
 '<path d="m0-17 4 12 12 5L4 4 0 17-4 4-16 0l12-5Z"/><circle r="2" cx="-13" cy="-13"/><circle r="1.7" cx="11" cy="13"/>',
 '<path d="M-17-12Q-4-15 0-3 5-14 17-12 15 1 6 2 0 5 2 13H-3Q-1 5-7 2-16 2-17-12ZM-15 14q4-3 7 0t8 0 8 0 8 0"/>',
 rotate('<path d="M0 0V-17m-5 5 5 5 5-5"/>',6),
 '<circle r="3"/>'+[-1,1].map(x=>`<g transform="scale(${x} 1)"><path d="M7-8q8 8 0 16M12-13q13 13 0 26"/></g>`).join(''),
 '<path d="M-18 7h36M-9 6a9 9 0 0 1 18 0M0-17v7M-11-14l4 6M11-14 7-8M-18-5l6 3M18-5l-6 3M-16 13q4-3 8 0t8 0 8 0 8 0"/>'
]
export function sigil(i){
 return `<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${sealIcons[i]}</g>`
}
export function postmark(i,claimed=true){
 return `<svg viewBox="-44 -44 88 88" class="postmark" style="color:${claimed?inks[i]:'#7e8e85'};transform:rotate(${i%2?10:-11}deg)" aria-hidden="true">
 <circle r="40" fill="none" stroke="currentColor" stroke-width="2.35"/><circle r="36.1" fill="none" stroke="currentColor" stroke-dasharray="1 3" stroke-width="1.8"/><circle r="24" fill="none" stroke="currentColor" stroke-width="1.6"/>
 ${sigil(i)}<g fill="currentColor" text-anchor="middle" font-family="Avenir Next, sans-serif" font-weight="900"><text font-size="7.5" y="-26.5" letter-spacing="1.1">TP ${pad(i+1)}</text><text font-size="7" y="32.2" letter-spacing="1.1">207</text>${[-1,1].map(x=>`<path transform="translate(${x*30} 0)" d="M0-5Q1-1 5 0 1 1 0 5-1 1-5 0-1-1 0-5Z"/>`).join('')}</g></svg>`
}
const shade=['#c0d477','#dfca6a','#c8b5b9','#dfad5b','#92a1ba','#70cba3','#e8b163','#f2b4bd','#a6b3d7','#7ecfc0','#e3f6f3','#d0ac83','#82cdbc']
const mountain=(x,y,s,c)=>`<g transform="translate(${x} ${y})scale(${s})"><path d="M-26 0 -3-42 6-41 32 0Z" fill="${c}"/><path d="M-4-40 4-41 14-24 2-30-6-22-12-27Z" fill="#fff8df"/><path d="M0-29 6-36 32 0 13 0Z" fill="#1f4561" opacity=".17"/></g>`
const pine=(x,y,s,snow)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1-11h3L3 1H-2Z" fill="#965c39"/><path d="M-9-4 -4-14H-8L0-33 9-13H6L11-5Z" fill="#236b65"/><path d="M-9-5 0-33 1-4Z" fill="${snow?'#f0fbff':'#54996f'}"/></g>`
const home=(x,y,s,c)=>`<g transform="translate(${x} ${y})scale(${s})"><path d="M-20 0v-21l11-13L2-20V0Z" fill="#fff1bf"/><path d="M2 0v-22h21V0Z" fill="#d4924c"/><path d="M-24-20 -9-36H13L27-19H2L-9-31-19-19Z" fill="${c}"/><path d="M-13 0V-14h8V0M8-13h7v7H8Z" fill="#26495b"/><path d="M5-33v-9h6v9z" fill="#bd6644"/></g>`
function landmark(i){
 const c=inks[i]
 const t=['light','mill','clock','crane','light','atlas','relay','clock','scope','whale','bridge','radio','light'][i]
 const f={
  atlas:`<path d="M-17 0v-18h34V0" fill="#fff3cc"/><path d="M-19-15h38m-25 1V0M7-15V0" stroke="#196276" stroke-width="5"/><g transform="rotate(25 0 -41)"><path d="M0-14v-56" stroke="#173b4a" stroke-width="4"/><circle cy="-41" r="24" stroke="#c48637" stroke-width="4" fill="#e8ce8b"/><circle cy="-41" r="20" fill="#148799"/><path d="M-15-53l11-5 8 6-5 3v5l-8 2-6-6Zm17 12 11-8 5 8-4 9-8 6-7-9Z" fill="#b3d769"/><path d="M-21-42q21 13 42 0" stroke="#fff6bc" stroke-width="2" fill="none"/></g>`,
  relay:`<path fill="#fdf2cb" d="M-24 0v-13h48V0Z"/><path stroke="#a44626" stroke-width="4" d="M-26-13h52"/>${[-1,0,1].map(k=>`<g transform="translate(${18*k} ${k?-9:-22})"><path stroke="#244457" stroke-width="2.6" d="M0 12v-49"/><path d="M0-45l14 3-14 5Zm-7 13H7l1 13H-8Z" fill="${['#126470','#da4e33','#f2b843'][k+1]}"/><path d="M-7-16H7L8-4H-8Z" fill="#fff2cc"/></g>`).join('')}`,
  whale:`<path d="M-18 0v-17h36V0Z" fill="#ffe6ab"/><path d="M-22-13h44" stroke="#076a76" stroke-width="6"/><path d="M-26-27Q-28-51-4-51T26-38L32-47Q20-48 21-58L33-52Q38-62 48-58L35-46Q32-20-5-17Q-22-17-26-27Z" fill="#245274"/><path d="M-26-29Q-4-22 16-29-14-7-26-29Z" fill="#f5ffef"/><circle cx="-16" cy="-35" r="2.1" fill="#fff8ea"/><path d="M-11-53q-2-15-12-11m12 11q2-14 11-9" fill="none" stroke="#fffef8" stroke-width="4" stroke-linecap="round"/>`,
  bridge:`<path d="M-36 0v-18h11V0m47 0v-18h11V0" fill="#315775"/><path d="M-43-13h85M-24-9v-42m48 42v-42" stroke="#b43828" stroke-width="6"/><path d="M-43-12 -24-51q24 57 48 0l17 36" stroke="#163945" stroke-width="2.6" fill="none"/><path d="M-43-18h86M-30-49l6-10 6 10m36 0 6-10 6 10" stroke="#fffbe3" fill="#fffbe3" stroke-width="3"/>${[-2,-1,0,1,2].map(k=>`<path d="M${8*k}-17v${-5-3*k*k}" stroke="#b43828" stroke-width="2"/>`).join('')}`,
  radio:`<path d="M-18 0v-14h36V0Z" fill="#fff2c2"/><path d="M-15-11 1-60 15-11M-13-19h27M-8-35H9" fill="none" stroke="#ac432b" stroke-width="5"/><circle cy="-60" r="5" fill="#fcaf3e"/><g stroke="#fff2b7" fill="none" stroke-width="3"><path d="M-9-67q-6 8 0 15M9-67q6 8 0 15m-24-20q-10 13 0 25M15-72q10 13 0 25"/></g><path d="M-24-29 4-48Q11-21-24-29Z" fill="#fff4cd" stroke="#c99556" stroke-width="2"/><path d="m-7-33-10-13" stroke="#1f5367" stroke-width="2"/>`,
  light:`<path d="M-12 0-6-47H6L12 0" fill="#fff8db"/><path d="M-10-6l1-10H9l1 10zm3-21 1-9H7l1 9z" fill="${i===12?'#e5a221':i===4?'#237d80':'#cc5236'}"/><path d="M-10-45H10v-4H-10Zm4-4v-12H6v12" fill="#2d4958"/><path d="M-4-51v-8h8v8Z" fill="#ffda68"/><path d="m-10-60 10-9 10 9Z" fill="${i===12?'#e5a221':i===4?'#237d80':'#e35836'}"/><path d="M0-68v-6" stroke="#2e4b50" stroke-width="2"/>`,
  mill:`<path d="M-15 0-8-40H8L15 0" fill="#fff8db"/><path d="M-12-37 0-54 13-37Z" fill="#c6452e"/><path d="M-4 0v-12h7V0" fill="#156577"/><g transform="translate(0 -32)rotate(-28)">${rotate('<path d="M0 0v-32" stroke="#534038" stroke-width="2.8"/><path d="M1-9h6v-21H1Z" fill="#fffae3" stroke="#a26945"/>',4)}<circle r="4" fill="#e95c39"/></g>`,
  scope:`<path d="M-21 0v-30h42V0Z" fill="#ffda8e"/><path d="M-24-30A24 24 0 0 1 24-30Z" fill="${i===8?'#474c93':'#328497'}"/><path d="M-6-39 21-64l8 9-28 23" fill="#bb873d"/><path d="m20-63 9 9" stroke="#29455d" stroke-width="7"/>${[-12,0,12].map(x=>`<rect x="${x-3}" y="-20" width="6" height="12" fill="#176069" rx="3"/>`).join('')}`,
  crane:`<path d="M-9 0-4-51H5L12 0Z" fill="#ca6731"/><path d="M-19-40 21-63 26-55-17-33Z" fill="#eca332"/><path d="m22-57v29" stroke="#254752" stroke-width="2"/><rect x="15" y="-29" width="15" height="14" fill="#855434"/><path d="m0-5v-31" stroke="#fdf2ce" stroke-width="4"/>`,
  clock:`<path d="M-13 0v-47h26V0Z" fill="${c}"/><path d="M-17-46 0-70 17-46Z" fill="#285970"/><circle cy="-32" r="10" fill="#fff6de"/><path d="M0-39v7l6 1" fill="none" stroke="#31545c" stroke-width="2"/><rect x="-5" y="-12" width="10" height="12" fill="#fff2cb"/>`
 }
 return f[t]
}
export function isle(i,dim=false){
 let c=shade[i]
 return `<svg class="isle ${dim?'clouded':''}" viewBox="-88 -90 176 126" overflow="visible" aria-hidden="true"><ellipse rx="78" ry="21" cy="11" fill="#17788a" opacity=".26"/><path d="M-65 14Q-97-1-67-9T-7-14M44 19q43-9 33-20" fill="none" stroke="#fffbdf" stroke-width="2.4" stroke-linecap="round"/>
 <path d="M-67 1l3-12 125-1 8 14-19 14-60 6-34-4Z" fill="#bc8a53"/><path d="M-67-5q-5-11 37-19 30-3 65 0Q76-15 67-2L38 10l-53 4-24-4Z" fill="${c}"/>
 ${pine(-43,-10,.85,i===10)}${pine(-28,-10,1.19,i===10)}${pine(48,-8,1.17,i===10)}<g transform="translate(8 -3)">${landmark(i)}</g>${home(-20,2,.72,i%2?'#167579':'#d24b31')}${pine(38,1,.82,i===10)}
 <path d="m13 4 14 16 11-3-16-15" fill="#984e33"/><path d="m16 7 9-2m-6 7 9-3m-4 7 9-3" stroke="#ffc875" stroke-width="2.8"/>
 <path d="M-51 23q12 3 23 2m61-4 16-3m-63 9h26" stroke="#fffce5" stroke-linecap="round" stroke-width="2.5"/></svg>`
}
export function cardArt(i){
 let night=[4,8,11,12].includes(i),hue=night?'#31546b':i===7?'#f6cfc2':'#9bd7de'
 return `<div class="cardart" style="--hue:${hue};--sea:${night?'#276180':'#449ba4'}">
 <svg viewBox="0 0 310 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <path fill="${hue}" d="M0 0h310v200H0z"/><circle cx="231" cy="53" r="26" fill="#ffe7a5"/>
 ${mountain(76,124,1.89,night?'#284556':'#88bbc0')}${mountain(250,123,1.4,night?'#3c526b':'#74a5ab')}
 <rect y="115" width="310" height="100" fill="var(--sea)"/>
 ${range(20,j=>`<path d="M${37*j%289} ${118+j*4}h${9+15*(j%3)}" stroke="#d6f7df" opacity=".43" stroke-width="2.5" stroke-linecap="round"/>`).join('')}
 <path d="M44 46q7-3 13 4 4-6 11-7m13-8q4-1 8 3 3-6 7-4" fill="none" stroke="#fef8e9" stroke-width="3" stroke-linecap="round"/>
 <g transform="translate(155 131)scale(1.26)">${isle(i).replace('<svg class="isle " viewBox="-88 -90 176 126" overflow="visible" aria-hidden="true">','<g>').replace('</svg>','</g>')}</g>
 <path d="m20 159 24 0-6 7H26z" fill="#ea6541"/><path d="M34 157H24l10-16Z" fill="#fff5d6"/>
 </svg><span>${ports[i].en}</span></div>`
}

