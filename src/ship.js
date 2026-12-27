import * as T from 'three'
import {Build, V, group, glow, sign, envelope, gull, life, crate, paints, navy,ink,trim,brass,glass,dark,wood,coral,ivory,teal,rope} from './model.js'
import {PI,TAU,rng,clamp} from './math.js'
export function ship(parent,paint=0){
 const root=group(parent), boat=group(root),b=new Build()
 let [hull,line,detail]=paints[paint]
 const outline=[[-.61,-1.72],[-.82,-1.42],[-.92,-.77],[-.92,.57],[-.82,1.06],[-.58,1.55],[-.27,1.99],[0,2.15],[.27,1.99],[.58,1.55],[.82,1.06],[.92,.57],[.92,-.77],[.82,-1.42],[.61,-1.72]]
 const contour=(r,y,v=0)=>outline.map(([x,z])=>[x*r,y+Math.max(0,z-.83)*v,z*r])
 b.bands([contour(.69,-.28),contour(.885,.09),contour(.928,.21,.026),contour(.951,.325,.05),contour(1,.676,.122),contour(1.024,.737,.122),contour(1.023,.824,.122),contour(.961,.824,.122)],[ink,hull,ivory,hull,line,ivory,line,0xd89756])
 // Planked bow and a little cargo hold
 for(let i=0;i<9;i++){
  const z=.55+.157*i
  b.b(0,.836+Math.max(z-.86,0)*.122,z,1.56-Math.max(0,z-.88)**1.65*1.25,.022,.136,i%2?0xcd8651:0xe6a865,[z>.86?-.12:0,0,0])
 }
 b.b(0,.922,-.255,1.385,.2,1.88,line).b(0,1.27,-.23,1.246,.66,1.67,ivory)
 b.b(0,1.637,-.088,1.281,.75,1.28,detail)
 for(let i of [-1,1]){
  const x=i*.65
  for(let j=0;j<3;j++){
   const z=-.49+j*.392
   b.b(x,1.704,z,.043,.445,.331,line)
   b.b(x*1.016,1.71,z,.047,.363,.255,glass)
   b.b(x*1.026,1.83,z,.05,.033,.248,0x57abc2)
  }
  for(let z of [-.82,-.21,.4]){
   b.cy(i*.646,1.192,z,.143,.143,.051,brass,12,[0,0,PI/2]).cy(i*.68,1.192,z,.104,.104,.026,glass,12,[0,0,PI/2])
  }
  b.b(x,1.409,-.217,.058,.065,1.78,hull)
  b.b(i*.94,.633,.021,.044,.083,1.94,line)
  for(let z of [-1.085,.64]){
   b.rod([i*.81,.91,z],[i*.949,.48,z],.045,dark)
   b.ring(i*.92,.502,z,.19,.077,ink,[0,PI/2,0],TAU,16)
  }
  b.rod([i*.71,.87,.62],[i*.71,1.09,.62],.026,brass)
  b.rod([i*.71,1.09,.62],[i*.578,1.16,1.3],.026,ivory)
  b.rod([i*.578,1.16,1.3],[i*.578,.853,1.3],.026,brass)
  b.rod([i*.578,1.16,1.3],[0,1.21,1.887],.027,ivory)
  life(b,i*.708,1.24,-.5,i*PI/2,.85)
 }
 for(const j of [-1,0,1]){
  b.b(j*.397,1.71,.566,.332,.45,.049,line).b(j*.397,1.727,.587,.276,.36,.04,glass)
  b.b(j*.397,1.845,.607,.24,.045,.013,0x68b7c4)
  b.b(.396*j,1.729,-.746,.341,.447,.058,navy).b(.396*j,1.73,-.777,.27,.364,.028,glass)
  b.b(j*.397,1.839,-.797,.245,.04,.013,0x68b7c4)
 }
 b.b(0,2.009,-.086,1.54,.117,1.667,line).b(0,2.097,-.086,1.407,.078,1.52,hull)
 b.b(0,2.16,-.085,1.246,.066,1.37,hull)
 b.cy(0,2.367,-.593,.239,.272,.664,line)
 b.cy(0,2.594,-.593,.25,.25,.276,hull)
 b.cy(0,2.626,-.593,.26,.26,.084,ivory)
 b.cy(0,2.799,-.593,.294,.287,.153,ink)
 b.cy(0,2.889,-.593,.24,.24,.05,0x15263a)
 b.cy(-.439,2.304,.131,.047,.064,.29,brass).cy(-.439,2.468,.12,.103,.103,.25,detail,9,[PI/2,0,0])
 b.cy(.4,2.338,.221,.085,.1,.251,ivory).s(.4,2.476,.221,.111,.105,.111,0x45c6b8)
 b.rod([.1,2.14,.167],[.1,3.247,.167],.033,line)
 b.s(.1,3.249,.167,.076,.082,.076,brass)
 b.rod([-.41,2.905,.167],[.626,2.905,.167],.025,brass)
 b.s(.1,2.442,.167,.145,.156,.15,detail)
 b.rod([0,.96,1.89],[0,1.305,1.89],.039,brass)
 b.s(0,1.317,1.89,.079,.081,.078,line)
 envelope(b,0,1.195,.636,.585,.344,0,0xfffae3,hull)
 envelope(b,0,1.219,-1.095,.891,.409,PI,detail)
 // Crisp top-facing postal insignia, seen while piloting.
 envelope(b,0,2.21,.387,.616,.38,[-PI*.5,0,0],ivory,hull)
 crate(b,.328,.817,-1.331,.65,.08);crate(b,-.259,.821,-1.393,.733,-.1)
 life(b,.025,.54,-1.764,PI,.845)
 const hullMesh=b.done(boat)
 const flag=new Build()
 flag.quad([0,0,0],[.007,-.285,0],[.066,-.227,-.3],[.089,.02,-.3],coral).tri([.089,.02,-.3],[.066,-.227,-.3],[-.011,-.104,-.652],coral)
 const pennant=flag.done(boat);pennant.position.set(.1,3.211,.167)
 const bird=new Build()
 gull(bird,0,0,0,.693,-.174)
 const pilot=bird.done(boat);pilot.position.set(-.032,.893,1.236)
 const rear=new Build()
 rear.cy(0,1.443,.646,.08,.09,.058,0xffdc65,10,[PI/2,0,0])
 for(let k of [-1,1])rear.s(k*.625,1.991,.7,.052,.05,.085,k<0?0xff4032:0x4ffdd1)
 rear.done(boat,false)
 const light=glow(boat,0,1.467,.67,.565,.55,0xffba47,.57)
 const label=(ctx,w,h)=>{ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff5dd';ctx.font='900 208px Avenir Next, Arial';ctx.fillText('207',w*.5,h*.56)}
 for(let i of [-1,1])sign(boat,'207',label,i*.934,.49,-.222,.537,.264,PI/2*i)
 const shade=glow(root,0,.048,.1,2.96,5.038,0x0b5362,.69,true)
 const smoke=group(root)
 const smokeb=new Build()
 smokeb.s(0,0,0,1,1,1,0xfffff4,null,0)
 const cloud=smokeb.done(null,false);const puffs=[]
 for(let i=0;i<6;i++){let o=cloud.clone();smoke.add(o);puffs.push(o)}
 const speedTrail=group(root)
 const wf=new Build()
 wf.s(0,0,0,1,1,1,0xe1fbfa,null,0)
 const wb=wf.done(null,false),foams=[]
 for(let i=0;i<52;i++){let o=wb.clone();speedTrail.add(o);foams.push(o)}
 const wave=group(root)
 for(const j of [-1,1]){
  const w=new Build()
  w.quad([j*.22,0,1.912],[j*.68,0,.885],[j*1.197,0,.014],[j*.96,0,1.108],0xe2faff)
  w.tri([j*.984,0,.528],[j*1.84,0,-1.875],[j*1.106,0,.144],0x91e4e8)
  w.done(wave,false)
 }
 wave.position.y=.098
 const random=rng(1),seeds=foams.map(()=>random())
 let active
 const mounts=new Map()
 function setRelic(id){
  if(active)active.root.visible=false
  if(id&&!mounts.has(id))mounts.set(id,fitting(boat,id))
  active=mounts.get(id)
  if(active)active.root.visible=true
 }
 return {root,boat,setRelic,update(t,speed,bank,still=false){
  active?.update(t)
  let pitch=.036*Math.sin(1.62*t)+speed*.026
  boat.position.y=Math.sin(2.6*t)*.053+.032
  boat.rotation.set(-pitch,0,.041*Math.sin(t*1.51)+bank)
  pennant.rotation.x=Math.sin(6*t)*.1;pennant.rotation.y=.15+.12*Math.sin(t*7+2)
  pilot.rotation.y=Math.sin(t*1.52)*.34;pilot.rotation.x=.12*Math.sin(t*2.7)
  light.scale.setScalar(.407+.061*Math.sin(t*5))
  puffs.forEach((o,i)=>{
   let f=(i/6+t*(.315+speed*.463))%1
   let s=(.1+.277*f)*Math.sin(Math.min(1,f*1.2)*PI*.97)
   o.position.set(.13*Math.sin(i+6*f)+f*f*(still?-1.97:.564),2.93+Math.sqrt(f)*1.42+.094*Math.sin(t*3),-.613-f*(.989+speed*3.1))
   o.scale.set(s,s*.88,s)
  })
  wave.visible=speed>.22
  foams.forEach((o,i)=>{
   const side=i%2?-1:1
   const f=(seeds[i]+t*(.31+speed*.37))%1,displacement=.098*Math.sin(t*4+i)
   let z=1.25-f*(4.2+speed*6)
   let w=.036+(.086+.091*speed)*Math.sin(f*PI)
   let u=.6+Math.min(1,f*6)*.317+f*(.55+1.3*speed)
   if(i<18){z=-1.57-f*(3+speed*6);u=(i%9)*.131}
   o.position.set(side*(u+displacement),.055+.07*Math.sin(f*TAU*3+i),z)
   let q=w*Math.sin(PI*f)**.55
   o.scale.set(q,q*.52,q*(1.54+speed*1.93))
  })
 }}
}


// Each enamel badge is modelled on both sides, so the fitting also reads from the helm.
function fitting(parent,id){
 const root=group(parent),m=new Build(),jewels=new Build()
 const amber=0xde6925,honey=0xffbd4c,bright=0xffdd70,jade=0x34b7b3
 m.rod([0,1.29,1.89],[0,1.4,2.161],.043,brass).s(0,1.406,2.16,.066,.065,.066,navy)
 m.rod([0,1.411,2.16],[0,1.69,2.16],.03,brass)
 m.done(root)
 const turn=group(root,0,1.692,2.155,-.538),art=new Build()
 function gem(x,y,z,w,h,c){
  jewels.s(x,y,z,w,h,w,c,null,0)
  jewels.s(x-w*.31,y+h*.45,z+w*.57,w*.28,h*.23,w*.35,0xffffe7,null,0)
 }
 if(id===1){
  art.cy(0,.209,0,.064,.068,.087,wood).cy(0,.16,0,.091,.098,.046,brass)
  art.cy(0,.1,0,.067,.075,.087,teal)
  art.cy(0,.025,0,.074,.142,.088,0x69cfbb)
  art.cy(0,-.118,0,.142,.142,.207,jade).cy(0,-.237,0,.142,.118,.038,brass)
  art.ring(-.114,.191,0,.051,.012,coral)
  for(let i of [-1,1]){
   art.b(0,-.108,.141*i,.169,.145,.016,ivory,[0,0,.22])
   art.b(0,-.083,.155*i,.096,.016,.013,coral,[0,0,.22])
   art.b(.01,-.118,.155*i,.082,.017,.013,coral,[0,0,.22])
   jewels.b(.079,.048,.07*i,.024,.15,.021,0xfffbcc,[0,0,.52])
  }
 }
 if(id===2){
  const edge=(k,z=0)=>{
   const a=TAU*k/10,r=k%2?.14:.304
   return [r*Math.sin(a),r*Math.cos(a),z]
  }
  for(let i=0;i<10;i++){
   for(const side of [-1,1])art.tri([0,0,.095*side],edge(i,.025*side),edge(i+1,.025*side),i%2?bright:honey)
   art.quad(edge(i,-.025),edge(i+1,-.025),edge(i+1,.025),edge(i,.025),amber)
  }
  for(const i of [-1,1])gem(0,0,i*.091,.061,.061,0x56e2d8)
 }
 if(id===3){
  // Adjacent crescent cross-sections taper naturally to two fine ends.
  const point=(i,j,z)=>{
   const a=(i/24-.5)*PI*1.38
   return [Math.sin(a)*.24,-Math.cos(a)*.243+(j?.137*Math.cos((i/24-.5)*PI):0),z]
  }
  art.at(-.007,-.017,0,[0,0,-.818],a=>{
   for(let k=0;k<24;k++){
    for(let side of [-1,1]){
     const z=side*.052
     a.quad(point(k,0,z),point(k+1,0,z),point(k+1,1,z),point(k,1,z),k<15?bright:honey)
    }
    for(let j of [0,1])a.quad(point(k,j,-.052),point(k,j,.052),point(k+1,j,.052),point(k+1,j,-.052),j?ivory:amber)
   }
  })
  gem(.085,.08,.003,.079,.108,0x73efea)
  art.ring(.088,.084,0,.113,.011,honey)
 }
 if(id===4){
  art.cy(0,-.138,0,.234,.217,.113,amber,10)
  art.cy(0,-.159,0,.235,.231,.038,bright,10)
  art.cy(0,-.087,0,.245,.239,.035,bright,10)
  const v=(k,inside=false)=>{
   let a=TAU*k/12,r=(k%2?.245:.299)-(inside?.036:0)
   return [Math.sin(a)*r,k%2?.012:k%6?.146:.226,Math.cos(a)*r]
  }
  for(let k=0;k<12;k++){
   const drop=i=>[v(i)[0]*.85,-.091,v(i)[2]*.85]
   art.quad(drop(k),drop(k+1),v(k+1),v(k),k%2?bright:honey)
   art.quad(v(k),v(k+1),v(k+1,true),v(k,true),ivory)
   art.quad(v(k,true),v(k+1,true),drop(k+1),drop(k),amber)
   if(!(k%2)){
    const [x,y,z]=v(k)
    gem(x,y,z,.037,.041,k%6?0xff836d:0x3edfd5)
    gem(x*.827,-.013,z*.827,.05,.09,k%6?0xff9d62:0x31d4c5)
   }
  }
 }
 art.done(turn);jewels.done(turn,false)
 const aura=glow(turn,0,0,.002,.987,.966,id===1||id===4?0x94fdf4:0xffd95a,.474)
 return {root,update(t){
  turn.rotation.y=.733+.234*Math.sin(t*1.34)
  turn.rotation.z=(id===1?-.229:0)+.074*Math.sin(t*2.515)
  aura.scale.setScalar(.837+.126*Math.sin(t*3))
 }}
}
