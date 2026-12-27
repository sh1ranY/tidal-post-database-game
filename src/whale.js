import {group,glow,Build,brass,ivory,navy,ink,teal} from './model.js'
import {PI,TAU,clamp,range,roll} from './math.js'

export function blueWhale(parent,scale=1,small=false){
 const g=group(parent,0,0,0,0,scale),body=group(g)
 const b=new Build(),blue=small?0x4398b6:0x31668a,back=small?0x65b8c2:0x427e9f,line=0x234b69,belly=0xe3f2dc
 // Slightly squared snout, broad shoulders, and a narrow tail stock.
 const contour=([z,x,y,u])=>range(16,i=>{
  const a=i*TAU/16
  return [x*Math.sin(a),u+y*Math.cos(a),z]
 })
 const sections=[[2.235,.045,.104,.06],[2.064,.632,.512,.104],[1.623,1.027,.866,.154],[.897,1.174,1.068,.169],[.193,1.2,1.142,.095],[-.76,.955,.972,0],[-1.59,.741,.702,-.055],[-2.377,.468,.443,.05],[-3.015,.267,.255,.293]]
 b.bands(sections.map(contour),(_i,j)=>j>=5&&j<=10?belly:j<2||j>=14?back:blue)
 b.s(0,.013,2.209,.206,.173,.098,blue)
 b.s(0,.126,-2.971,.269,.266,.289,blue)
 for(let k of [-1,1]){
  b.s(k*1.039,.241,1.524,.126,.138,.125,ink)
  b.s(k*1.114,.296,1.575,.035,.04,.039,0xf2fff4)
  b.s(k*.992,.034,1.716,.036,.066,.147,0xd88b86,-k*.579)
  for(let j=0;j<4;j++){
   const x=(.206+.201*j)*k
   b.rod([x,-.106,2.187-.359*x*x],[x*.96,-.373,2.01-.412*x*x],.013,0x82b4bf,5)
  }
  const lip=[[0,-.102,2.274],[.44*k,-.126,2.152],[.739*k,-.116,1.958],[.899*k,-.049,1.793]]
  for(let j=1;j<lip.length;j++)b.rod(lip[j-1],lip[j],.026,navy,6)
  b.s(k*1.378,.013,-.266,.536,.161,1.03,blue,[.119,k*-.579,k*.237],0)
  b.s(k*1.692,.033,-.789,.286,.081,.526,0x6da9bf,[.14,k*-.559,k*.145],0)
  for(let j=0;j<5;j++)b.s(k*(.923-.103*j),.581-.037*j,-.632-.21*j,.071,.053,.103,0x6fa8bd,null,0)
 }
 b.s(0,.885,-1.11,.179,.377,.43,blue,[-.583,0,0],0)
 b.s(0,1.247,.55,.171,.023,.149,line)
 b.done(body)
 const tail=group(body,0,.233,-2.838),flukes=new Build()
 flukes.s(0,.099,-.334,.272,.248,.621,blue,[.39,0,0])
 for(const k of [-1,1]){
  const poly=[[0,.21,-.491],[.553*k,.31,-.428],[1.062*k,.429,-.612],[1.536*k,.682,-1.131],[.851*k,.419,-1.064],[.26*k,.429,-1.17],[0,.372,-.964]]
  const p=[.596*k,.571,-.831],q=[.564*k,.166,-.766]
  poly.forEach((a,i)=>{
   const v=poly[(i+1)%poly.length]
   flukes.tri(a,v,p,i%2?back:blue);flukes.tri(a,v,q,line)
  })
 }
 flukes.done(tail)
 const spray=group(body,0,1.256,.55)
 const stream=new Build()
 stream.cy(0,.48,0,.075,.146,.964,0x9fe9ed,7)
 for(const side of [-1,1])for(let j=0;j<5;j++){
  const arc=i=>[side*.163*i,.764+.427*i-.068*i*i,.044*i]
  stream.rod(arc(j),arc(j+1),.119-j*.014,j%2?0xaff3ee:0xf5fff5,6)
 }
 stream.done(spray,false)
 const drops=new Build();drops.s(0,0,0,1,1,1,0xe3fcff,null,0)
 const one=drops.done(null,false)
 const beads=range(19,()=>{const c=one.clone();spray.add(c);return c})
 const foam=new Build()
 for(let i=0;i<39;i++){
  const a=TAU*i/39,r=1.33+.104*Math.sin(i*7.474)
  foam.s(r*Math.cos(a),0,2.445*Math.sin(a)-.034,.131+.078*Math.sin(i*.831),.058,.152,0xd5ffff,null,0)
 }
 const rim=foam.done(g,false)
 glow(g,0,-.214,-.18,3.988,6.06,0x044450,.651,true)
 return {g,update(t,depth=0,water=true){
  body.position.y=.142*Math.sin(t*2.046)+depth
  body.rotation.x=.137*Math.sin(t*2.244+.202);body.rotation.z=.087*Math.sin(t*1.376)
  tail.rotation.x=.54+.482*Math.sin(t*2.69)
  rim.visible=water&&depth>-.917;rim.position.y=.038
  rim.scale.setScalar(1+.078*Math.sin(t*3.712))
  const pulse=water?clamp(.611+Math.sin(t*2.11)*.635):.851+.134*Math.sin(t*2.417)
  spray.scale.set(Math.max(.02,Math.sqrt(pulse)),Math.max(.02,pulse),1)
  spray.visible=pulse>.05
  beads.forEach((o,i)=>{
   const u=roll(t*1.49+i*.817,1),a=i*2.173
   o.position.set(Math.cos(a)*(u*1.121+.063),.771+u*4.653-4.909*u*u,Math.sin(a)*u*.709)
   o.scale.setScalar((.049+i%4*.021)*Math.sin(u*PI)**.48)
  })
 }}
}
export function fountain(b,anim,y){
 const x=1.027,z=-.999
 b.at(x,y,z,0,()=>{
  b.cy(0,.648,0,1.243,1.49,1.399,ivory,16)
  b.cy(0,.27,0,1.49,1.536,.437,navy,16)
  for(let j=0;j<9;j++)b.at(0,0,0,j*TAU/9,()=>{
   b.cy(0,.859,1.361,.257,.257,.15,brass,12,[PI/2,0,0])
   b.cy(0,.859,1.445,.18,.18,.093,navy,12,[PI/2,0,0])
  })
  b.cy(0,1.428,0,1.971,1.309,.451,teal,16)
  b.cy(0,1.71,0,1.977,1.866,.226,brass,20)
  b.cy(0,1.822,0,1.827,1.823,.101,0x56ccce,20)
  b.ring(0,1.845,0,1.903,.089,ivory,[PI*.5,0,0])
 })
 anim.push((scene,hooks)=>{
  const f=blueWhale(scene,.813)
  f.g.position.set(x-.233,y+2.534,z+.039);f.g.rotation.y=-1.037
  hooks.push(t=>{f.update(t,0,false);f.g.rotation.y=-1.038+.224*Math.sin(t*.411)})
 })
}
