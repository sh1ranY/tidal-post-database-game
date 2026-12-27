// A second, original, vector-painted renderer for readers without WebGL 2.
// It consumes the very same Voyage simulation and save file as the 3D scene.
import {isle} from './art.js'
import {mascot} from './icons.js'
import {skins} from './ports.js'
import {relicIcon} from './relic.js'
import {moods} from './coast.js'
import {laneW} from './voyage.js'
import {range,clamp,lerp,smooth} from './math.js'

const dark='#14384b',cream='#fff0c7',gold='#ffca65'
const palettes=[
 ['#66c6e9','#fff8cf','#4abdbf','#116994','#458897'],
 ['#79c4e8','#ffe9bb','#60c6b7','#1c6986','#778d78'],
 ['#645494','#ff9277','#cd829b','#273f76','#64547b'],
 ['#8fc2ec','#e5f4ff','#77cbdf','#345991','#688aaa'],
 ['#0e203e','#564d7a','#3a749c','#11284f','#17365a'],
 ['#7c9ada','#ffdab4','#68cad1','#355684','#765785']
]
const toSrc=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
function sprite(svg,w=520,h=360){
 const image=new Image()
 image.src=toSrc(svg.replace(/^<svg [^>]*>/,tag=>tag.replace(/\s(?:width|height)="[^"]*"/g,'')).replace('<svg ',`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `))
 return image
}
function tug(n){
 let paint=skins[n][2]
 return sprite(`<svg viewBox="0 0 330 224"><g stroke="${dark}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
 <path d="M30 153 Q48 208 72 211H259L311 150Z" fill="#122e43"/>
 <path d="M18 146Q40 192 82 195H250Q290 190 320 136L245 151Z" fill="${paint}"/>
 <path d="M30 159Q100 182 222 169L310 151M58 185Q150 198 257 179" stroke="#ffd787" stroke-width="6" fill="none"/>
 <path d="m19 129 198 13 100-22 4 22-101 24-201-15Z" fill="#fff2c9"/>
 <path d="M49 125V88H98V132Z" fill="#dc954d"/><path d="M50 88l47 43M94 90l-44 35"/>
 <path d="m118 77-5-48h29l3 55Z" fill="#f05d3f"/><path d="M111 28h33v10h-33zM114 51h31v12h-31z" fill="${dark}"/>
 <path d="M168 65V7M168 8l53 11-53 15" fill="#ef5a31"/><circle cx="168" cy="7" r="4" fill="#ffd87e"/>
 <path d="m104 130 7-60 86 5 31-7 8 72Z" fill="#fff2bd"/><path d="m194 75 34-7 8 73-40 5Z" fill="#e1975e"/>
 <path d="M98 55h114l29 15-40 13-103-7Z" fill="${paint}"/><path d="m98 55 99 6 15-6" stroke="#fff6b9"/>
 <path d="m115 86 28 2v25l-29-2Zm38 3 32 2v24l-32-2ZM205 90l16-5 3 24-18 6Z" fill="#5cb9c8"/>
 <path d="M130 91l-10 12m46-8-9 12" stroke="#d8f6e3" stroke-width="5"/>
 <path d="M60 145v-28l44 5M240 138v-25l63-9v17M271 133v-24" fill="none"/>
 ${[84,163,246].map((x,i)=>`<g transform="translate(${x} ${[159,168,154][i]})"><circle r="15" fill="#264352"/><circle r="7" stroke="#516573" fill="#102530"/></g>`).join('')}
 <circle cx="125" cy="132" r="16" fill="#ed563b" stroke="#ffffed" stroke-width="4"/><circle cx="125" cy="132" r="7" fill="#ffddac"/><path d="M125 116v7M125 141v7M108 132h7M135 132h7" stroke="#fff8d4" stroke-width="5"/>
 <text x="190" y="154" font-weight="800" font-size="14" stroke="none" fill="${dark}">207</text></g>
 <g transform="translate(235 65)scale(.62)">${mascot().replace(/<svg [^>]+>/,'<g>').replace('</svg>','</g>')}</g></svg>`,780,530)
}
export class PaperSea{
 constructor(canvas){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false})
  this.t=0;this.mode='home';this.id=0;this.motion=true;this.maxDpr=1.55
  this.boats=skins.map((_,i)=>tug(i))
  this.charms=range(5,i=>i?sprite(relicIcon(i,180),180,180):null)
  this.ornament=0
  this.lands=range(13,i=>sprite(isle(i),740,530))
  this.paint=0
  this.resize()
  addEventListener('resize',()=>this.resize())
 }
 resize(){
  const w=this.w=innerWidth,h=this.h=innerHeight,d=Math.min(devicePixelRatio||1,this.maxDpr,Math.sqrt(2300000/(w*h)))
  this.canvas.width=Math.ceil(w*d);this.canvas.height=Math.ceil(h*d);this.ctx.setTransform(d,0,0,d,0,0)
 }
 setView(mode,id){this.mode=mode;this.id=id||0}
 setBoat(n){this.paint=n}
 setRelic(n){this.ornament=n}
 ship(x,y,w,a){
  const c=this.ctx;c.save();c.translate(x,y);c.rotate(a)
  this.show(this.boats[this.paint],0,0,w,w*.679)
  if(this.ornament){
   this.line([[w*.422,w*.03],[w*.45,-w*.078]],'#8f5727',w*.009)
   this.show(this.charms[this.ornament],w*.451,-w*.114,w*.154,w*.154,.134*Math.sin(this.t*3))
  }
  c.restore()
 }
 show(image,x,y,w,h,angle=0){
  if(!image?.complete||!image.naturalWidth)return
  let c=this.ctx;c.save();c.translate(x,y);c.rotate(angle);c.drawImage(image,-w/2,-h/2,w,h);c.restore()
 }
 line(points,stroke,width=2,fill=null){
  const c=this.ctx;c.beginPath();c.moveTo(...points[0])
  for(const p of points.slice(1))c.lineTo(...p)
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 oval(x,y,w,h,col,edge='',lw=1){
  let c=this.ctx;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill()
  if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}
 }
 grad(y,height,a,b){
  const c=this.ctx,g=c.createLinearGradient(0,y,0,y+height);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,y,this.w,height)
 }
 draw(dt){
  const w=this.w,h=this.h,c=this.ctx,sail=this.mode==='sail'&&this.v,t=this.t+=this.motion?dt:0,narrow=w/h<.93
  const shore=narrow&&this.mode!=='home',top=h*(sail?.183:shore?.31:narrow?.432:.49),mode=moods[this.id],night=mode===4,p=palettes[mode]
  c.lineCap='round';c.lineJoin='round'
  this.grad(0,top,p[0],p[1])
  let sx=w*(sail?.64:.78),sy=top*.47
  this.oval(sx,sy,top*.209,top*.209,night?'#fff2cb':'#fff5c5')
  for(let i=0;i<44;i++){
   let x=((i*79.4+t*(i%3+1))%(w+120))-60,y=top*(.08+(i*31%72)*.01)
   if(night)this.oval(x,y,i%3+1,i%3+1,cream+'9a')
   else if(i<14){
    this.oval(x,y,top*.25,top*.045,'#fff8e4aa');this.oval(x+16,y-3,top*.154,top*.066,'#fff9e7ce')
   }
  }
  for(let i=0;i<17;i++){
   let x=w*(i/14-.059),z=top*(.169+(i*47%7)*.045),a=z*.91
   this.line([[x-a,top],[x,top-z],[x+a,top]],null,0,p[4]+(night?'da':'92'))
   this.line([[x-a*.41,top-z*.59],[x,top-z],[x+a*.4,top-z*.59],[x+a*.12,top-z*.708],[x,top-z*.61],[x-a*.178,top-z*.73]],null,0,'#fffbea87')
  }
  this.grad(top,h-top,p[2],p[3])
  for(let i=0;i<120;i++){
   let f=((i*97%139)/139+(sail?this.v.dist*.006:0))%1
   let x=(i*89.1%(w+70))-30+Math.sin(t+i)*12,y=top+f*(h-top)
   this.oval(x,y,4+(10+i%31)*f,1+f*1.6,i%2?'#dcffed52':'#082e551f')
  }
  for(let i=0;i<12;i++)this.oval(sx+Math.cos(i*3+t)*11,top+(i+1)*h*.022,(1+i%4)*w*.021,2.4,'#fffbd97d')
  if(this.mode==='finale'){
   for(let i=0;i<13;i++){
    const f=(t*.045+i*.3167)%1,x=w*(.169+(i*61%73)/100)+Math.sin(i+t*.522)*14,y=top*(1-f*.836)
    const r=(4+i%6)*Math.sin(Math.PI*f)**.44
    this.oval(x,y,r*1.753,r*1.753,'#ff9f4138')
    this.oval(x,y,r*.715,r,'#f68139','#ffe19b',1.089)
    this.oval(x,y+r*.173,r*.361,r*.632,'#fff499')
   }
   for(let i=0;i<3;i++)for(let k=0;k<24;k++){
    const f=(t/2.661+i*.339)%1,r=(1-Math.exp(-6*f))*top*.223*(k%2?.771:1)
    const x=w*[.39,.79,.55][i]+r*Math.sin(k*Math.PI/12)
    const y=top*(.31+.173*(i%2)+.41*f*f)+r*Math.cos(k*Math.PI/12)
    this.oval(x,y,2.968*(1-f),2.968*(1-f),['#f9cf65','#65e2db','#ff7972'][i])
   }
  }
  if(sail){this.track(t);return}
  const dock=this.mode==='dock'
  let width=shore?Math.min(w*.8,h*.405):narrow?w*.9:Math.min(w*.59,h*.952)
  const ix=w*(shore?.65:narrow?.58:.705),iy=h*(shore?.251:narrow?.36:.383)
  if(dock){width*=.71;c.globalAlpha=.72}
  this.show(this.lands[this.id],ix,iy,width,width*.716)
  c.globalAlpha=1
  const home=this.mode==='home',x=w*(narrow?home?.418:dock?.5:.347:.65),y=h*(narrow?home?.533:dock?.314:.375:dock?.55:.688)
  let ww=width*(dock?1.11:narrow?.553:.56)
  this.oval(x,y+ww*.291,ww*.493,ww*.069,'#0931484f')
  this.oval(x+ww*.18,y+ww*.315,ww*.341,ww*.02,'#f4fff7bd')
  this.ship(x,y+Math.sin(t*1.77)*3,ww,.035*Math.sin(t*1.7))
  for(let i=0;i<4;i++){
   let px=x-ww*.12-i*ww*.035,py=y-ww*.28-i*ww*.065
   this.oval(px,py+4*Math.sin(i+t),ww*(.022+.008*i),ww*(.023+.009*i),'#fffbe991')
  }
 }
 track(t){
  const v=this.v,w=this.w,h=this.h,c=this.ctx,band=Math.min(.247*w,.254*h),span=w*.5,y=h*.731
  const q=d=>1/(1+.064*d),row=d=>h*(.101+.63*q(d)),mid=d=>span+(this.motion&&v.id>1&&!v.race?Math.sin((v.dist+d)*.071)-Math.sin(v.dist*.071):0)*band*.34
  const left=v.length-v.dist
  if(left<67){
   let sz=clamp(1-left/79,.18,1)*Math.min(.8*w,.55*h)
   this.show(this.lands[this.id],span,h*.226,sz,.716*sz)
  }
  for(let i=9;i>=-2;i--){
   let d=i*5-(v.dist%5),z=Math.max(d,-4.7),a=q(z),yy=row(z)
   for(let k of [-1.52,-.5,.5,1.52]){
    let x=mid(z)+band*k*a
    if(Math.abs(k)>1){
     this.oval(x,yy,8*a,10*a,k<0?'#ed5f3f':'#13bbaa',cream,2*a)
    }else this.line([[x,yy],[mid(z+.97)+band*k*q(z+.97),row(z+.97)]],'#dfefe2c2',2*a)
   }
  }
  for(let j=v.next+5;j>=v.next;j--){
   let e=v.events[j];if(!e)continue
   let d=e.d-v.dist;if(d>40)continue
   let s=band*q(d)*.366,yy=row(d)
   for(const k of e.rocks){
    let x=mid(d)+band*k*q(d)
    c.globalAlpha=v.power?.4:1
    this.oval(x,yy,s*.911,s*.355,'#1b385286','#ed7356',2.4)
    this.line([[x-s,yy],[x-.611*s,yy-.781*s],[x,yy-1.326*s],[x+.7*s,yy-.809*s],[x+s,yy],[x,yy+.187*s]],dark,1.7,'#5b6376')
    for(let i of [-1,1])this.line([[x+i*s*.37,yy-s*1.22],[x-i*s*.37,yy-s*.49]],'#ffefdb',s*.23)
    c.globalAlpha=1
   }
   let x=mid(d)+e.mail*band*q(d)
   if(v.power)x=lerp(x,span+v.x*band/laneW,smooth(1-d/7))
   yy+=Math.sin(j+t*2.68)*4
   this.oval(x,yy,s*.99,s*.301,'#fff4bc61','#fff4b4',2)
   this.line([[x-s,yy-1.48*s],[x+s,yy-1.48*s],[x+s,yy-.22*s],[x-s,yy-.22*s]],dark,2,e.gold?gold:cream)
   this.line([[x-s,yy-1.48*s],[x,yy-.78*s],[x+s,yy-1.48*s]],'#a0432c',s*.105)
  }
  if(v.race&&v.phase!=='result'&&v.gateDist>-1){
   const d=v.gateDist,k=band*q(d),yy=row(d)
   for(const j of [-1,0,1]){
    const x=span+j*k,clr=['#71f7df','#ffce65','#f591af'][j+1]
    for(const z of [-1,1]){
     let xx=x+z*.45*k
     this.oval(xx,yy,k*.078,k*.052,clr,cream,1.4)
     this.line([[xx,yy],[xx,yy-.708*k]],dark,k*.084)
     this.line([[xx,yy],[xx,yy-.708*k]],clr,k*.044)
     this.oval(xx,yy-.72*k,k*.075,k*.075,clr)
    }
    if(j===v.goal)this.line([[x-.38*k,yy],[x+.38*k,yy]],clr,k*.063)
   }
  }
  const bx=span+v.x*band/laneW,sz=band*.923
  for(const i of [-1,1])this.line([[bx,y],[bx+sz*i*.826,h]],'#ebffecb0',sz*.104)
  this.oval(bx,y,sz*.57,sz*.24,v.power?'#ffde5aaf':'#16455d76','#ffeeb7',2.3)
  this.ship(bx,y-sz*.18,sz,-v.bank)
 }
}
export class PaperChannel{
 constructor(scene){this.w=scene}
 start(v){this.w.v=v;this.w.setView('sail',v.id)}
 stop(){this.w.v=null}
 splash(){}
}

