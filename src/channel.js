import * as T from 'three'
import {blueWhale} from './whale.js'
import {PI,TAU,clamp,lerp,damp,rng,smooth} from './math.js'
import {V,Build,group,glow,buoy,coral,navy,ivory,wood,brass,teal,dark,envelope} from './model.js'
import {pine,tree,mill,crane,landform,climates,moods} from './coast.js'
import {laneW,shipZ} from './voyage.js'
function loot(c,gold=false){
 const g=group(c),b=new Build(),body=group(g)
 const tint=gold?0xffb51f:0xfff5d8
 b.b(0,0,0,1.495,1.019,.139,gold?0xbd5e22:0x965c35)
 b.b(0,0,-.058,1.425,.978,.122,brass)
 envelope(b,0,0,.095,1.381,.932,0,tint,gold?0xb63a28:coral)
 b.b(-.499,.186,.129,.171,.243,.036,gold?0xfff8bf:teal)
 b.b(.422,-.22,.13,.371,.047,.026,wood).b(.45,-.326,.13,.315,.046,.026,wood)
 for(let i of [-1,1]){
  b.b(i*.867,.061,0,.395,.184,.05,ivory,[0,0,i*.248])
  b.b(i*.814,-.15,0,.253,.1,.05,ivory,[0,0,i*.258])
 }
 b.done(body,false)
 const r=new Build();r.ring(0,.09,0,.854,.041,gold?0xffc131:0xfde6a5,[PI/2,0,0],TAU,22)
 r.ring(0,.118,0,.966,.019,gold?0xffe359:0xfffeea,[PI/2,0,0],TAU,22)
 r.done(g,false)
 const halo=glow(g,0,.791,.03,3.681,2.943,gold?0xffbd2d:0xffdc81,gold?.86:.42)
 glow(g,0,.052,0,2.196,2.226,navy,.483,true)
 return {g,body,halo}
}
function hazard(c){
 const g=group(c),b=new Build()
 b.s(-.237,.226,-.021,.842,1.237,.815,0x46566b,.301,0)
 b.s(.393,.073,.04,.819,.738,.732,0x685762,.121,0)
 b.s(.132,.06,.458,.52,.546,.582,0x495161,-.12,0)
 b.cy(.137,1.141,.187,.064,.072,1.531,navy,7)
 b.b(.137,1.617,.203,.962,.977,.133,ivory,[0,0,PI/4])
 const face=new Build()
 face.b(.137,1.618,.29,.872,.872,.099,0xd93027,[0,0,PI/4])
 for(let i of [-1,1])face.b(.138,1.615,.36,.801,.155,.078,0xfff8dc,[0,0,i*PI*.251])
 face.ring(0,.093,0,1.107,.052,0xfc6a49,[PI/2,0,0])
 for(let k=0;k<9;k++)face.ring(0,.093,0,1.201,.042,0xffecd1,[PI/2,0,k*TAU/9],.278,3)
 face.done(g,false);b.done(g)
 glow(g,0,.045,0,3.476,3.218,0x142334,.76,true)
 return g
}
function borders(g){
 const b=new Build()
 for(const k of [-1,1]){
  buoy(b,k*5.527,0,0,.842,k<0?coral:teal)
  for(let j=0;j<6;j++)b.b(k*5.481,.046,-1.755*j-.211,.076,.036,.691,ivory)
 }
 return b.done(g)
}
function wakeBand(g){
 const b=new Build()
 for(let i of [-1,1]){
  for(let j=0;j<12;j++){
   const d=-j*2.865,z=.079
   b.b(i*laneW*.5,z,d,.057,.02,1.129,0xabe7dd)
  }
 }
 return b.done(g,false)
}
function mini(parent,idx,id){
 const g=group(parent),b=new Build(),r=rng(888+idx*91+id*302)
 const mood=moods[id],cl=climates[mood],ice=mood===3,red=id===4?teal:coral
 const w=r.r(1.7,2.921)*(id===9?.54:1),height=r.r(.416,1.01)
 const kin=idx%3===1&&id!==9
 const anim=[],hooks=[]
 landform(b,r,0,0,0,w,w*.941,height,cl,false)
 if(id===9){
  b.s(0,.5,0,.504,.696,.631,0x667c87,.41,0)
  b.s(-.419,.339,.213,.502,.611,.416,0x6d7c81,-.35,0)
 }else if(ice&&idx%3===2){
  for(let j=-1;j<=1;j++){
   const h=r.r(.63,1.73)
   b.cy(j*.615,height+h*.319,0,.125,.741,h,0x9fdcec,5,[0,j,-j*.27])
   b.cy(j*.615+j*.118,height+h*.647,0,.114,.384,h*.389,0xf8ffff,5,[0,j,-j*.27])
  }
 }else if(kin&&id===1)mill(b,0,height,0,.654,anim,false)
 else if(kin&&id===3)crane(b,0,height,0,.707)
 else{
  for(let j=0;j<(kin?2:4);j++){
   const fn=id===7?tree:pine
   let x=(kin?(j%2===0?-.568:.556):r.r(-.564,.584))*w
   fn(b,x,height-.047,r.r(-w*.459,w*.466),r.r(.639,1.628),r()*TAU,r.pick(cl.trees),ice)
  }
  if(kin){
   b.cy(0,height+.894,0,.381,.556,1.924,ivory)
   b.cy(0,height+.8,0,.476,.519,.402,red)
   b.cy(0,height+1.856,0,.557,.511,.123,navy)
   b.cy(0,height+2.119,0,.369,.364,.497,brass)
   b.cy(0,height+2.51,0,.074,.568,.382,red)
   b.s(0,height+2.777,0,.101,.112,.101,brass)
   if(mood===2||mood===4)glow(g,0,height+2.11,.387,2.632,2.632,0xffca66,.944)
  }
 }
 b.done(g)
 anim.forEach(a=>a(g,hooks))
 return {g,idx,hooks}
}
function flyingWings(ship){
 const pair=[]
 for(const k of [1,-1]){
  const g=group(ship,k*.849,.96,-.22),b=new Build()
  b.cy(0,.097,0,.264,.246,.193,brass,9)
  b.cy(0,.204,0,.181,.18,.124,teal,8)
  // Each feather folds along its central ridge.
  for(let j=0;j<3;j++){
   const wide=1.467-.301*j,z=.574-.324*j,y=.42-.099*j
   const o=[0,.141,z-.324],a=[0,.144,z+.027],tip=[wide*k,y,z-.532],edge=[(wide-.16)*k,y-.079,z-.766]
   const ridge=[wide*k*.633,y*.861,z-.377]
   b.tri(o,a,ridge,0xffcd57).tri(a,tip,ridge,0xfffbcb).tri(tip,edge,ridge,0xffec96).tri(edge,o,ridge,0xffab2e)
   b.rod(a,tip,.029,0xffef8c,5)
  }
  b.done(g,false)
  glow(g,k*.786,.211,-.339,2.351,1.11,0xffca47,.652)
  pair.push(g)
 }
 return pair
}
export class Channel{
 constructor(world){
  this.w=world;this.g=group(world.scene);this.g.visible=false
  this.lights=Array.from({length:7},()=>borders(this.g));this.band=wakeBand(this.g)
  this.rounds=Array.from({length:8},()=>({rock:[hazard(this.g),hazard(this.g)],mail:loot(this.g),gold:loot(this.g,true)}))
  this.coasts=new Map();this.wings=new WeakMap()
  this.friends=[blueWhale(this.g,1.226),blueWhale(this.g,.815,true)]
  const b=new Build();b.s(0,0,0,1,1,1,0xffffff,null,0)
  const point=b.done(null,false)
  this.spark=Array.from({length:22},()=>{let s=point.clone();s.visible=false;this.g.add(s);return s})
  this.streak=new Build()
  for(let k=0;k<6;k++)this.streak.b((k-2.5)*.222,.009,0,.214,.03,5.965,[coral,brass,ivory,teal,0x40dbef,0xffe68c][k])
  this.rainbow=this.streak.done(this.g,false)
  this.bubble=glow(this.g,0,0,0,5.743,4.412,0xffde6b,.634)
 }
 start(voyage){
  this.v=voyage;this.g.visible=true;this.w.sailing=this.view.bind(this)
  if(voyage.race&&!this.portals)this.portals=beaconPosts(this.g)
  if(this.portals)this.portals.field.visible=!!voyage.race
  this.w.setView('sail',voyage.id)
  if(voyage.endless)this.w.weather(4)
  const id=voyage.id
  if(this.shores)this.shores.forEach(o=>o.g.visible=false)
  if(!this.coasts.has(id))this.coasts.set(id,Array.from({length:10},(_,j)=>mini(this.g,j,id)))
  this.shores=this.coasts.get(id)
  for(let f of this.friends)f.g.visible=id===9
  const mount=this.w.boat.boat
  if(!this.wings.has(mount))this.wings.set(mount,flyingWings(mount))
  this.pair=this.wings.get(mount)
  this.deploy=0
  this.w.hills.visible=false
  this.w.scene.fog.density=.0276
  this.kick=0;this.pulse=0
 }
 stop(){
  for(let wing of this.pair)wing.visible=false
  this.w.hills.visible=true;this.g.visible=false
  this.w.sailing=null
 }
 splash(kind){
  this.kick=kind==='rock'?1:0;this.pulse=1
 }
 view(t,dt){
  const w=this.w,v=this.v,r=v.length-v.dist,dist=v.dist,ship=w.boat.root
  const narrow=w.aspect<.86
  const smoothTime=v.time
  const u=w.motion===false?0:1
  const sail=u*(v.id>=2&&!v.race?1.051:0)
  const bend=q=>sail*Math.sin(q*.048+1.25)*1.533
  const offset=delta=>bend(delta+dist)-bend(dist)
  const arrival=smooth(1-r/11),x=v.x*(1-.746*arrival)
  let jolt=(v.stun>0&&u?Math.sin(v.stun*51)*v.stun*.333:0)
  ship.position.set(x,jolt*.4,shipZ);ship.rotation.set(0,PI-v.vx*.026*(1-arrival)+jolt*.6,0)
  ship.scale.setScalar(.793-.08*Number(narrow))
  w.boat.update(t,.824+Number(!!v.power)*.413,-v.bank*.974+jolt)
  w.land.g.visible=r<69
  w.land.g.position.set(0,0,shipZ-Math.min(100,r)-8.94)
  w.land.g.rotation.y=-.049
  w.sky.wu.coast.value.set(0,w.land.g.position.z,5.48,3.819)
  for(let i=0;i<this.lights.length;i++){
   const d=(i*10.56-dist%10.56)
   let g=this.lights[i]
   g.visible=d<r+6
   g.position.set(offset(d),0,shipZ-d)
  }
  this.band.visible=r>17&&sail===0
  this.band.position.set(0,0,shipZ+dist%2.865+3.6)
  for(let i=0;i<this.shores.length;i++){
   const d=13*Math.floor(i/2)+(i%2?5:0)-dist%13
   let {g:o,hooks,idx}=this.shores[(i+2*Math.floor(dist/13))%this.shores.length]
   o.visible=d<r+7
   const pos=(v.id===9?14:9.42)+1.116*Math.sin(idx*2.543)
   o.position.set(pos*(i%2?1:-1)+offset(d),0,shipZ-d)
   if(o.visible)for(let hook of hooks)hook(t)
  }
  if(v.id===9){
   this.friends.forEach(({g,update},i)=>{
    const d=10.477+(i?1.71:0)+6.478*Math.cos(dist*.061+i*.622)
    const progress=clamp((dist-4)/25)*clamp((r-11)/19)
    const surf=1-(.25+.25*Math.sin(dist*.191+i*.478))
    g.visible=progress>.171
    if(!g.visible)return
    g.position.set((7.9+.6*Math.sin(t*(i?.661:.547)))*(i?-1:1)+offset(d)*.476,0,shipZ-d)
    g.rotation.y=(i?1:-1)*(.433+.516*Math.cos(t*.354+i))
    update(t+i*2.972,.18-(1-progress)*2.268-.932*(1-surf))
   })
  }
  this.deploy=damp(this.deploy,v.power||v.phase==='pass'?1:0,11,dt)
  for(const [i,wing] of this.pair.entries()){
   wing.visible=this.deploy>.025
   wing.scale.setScalar(this.deploy)
   wing.rotation.z=(i?-1:1)*(.143+.117*Math.sin(9.32*t)+(1-this.deploy)*.829)
  }
  for(let i=0;i<this.rounds.length;i++){
   const j=v.next-1+i,o=this.rounds[i],e=v.events[j]
   if(!e||e.d-dist>38){o.rock.forEach(m=>m.visible=false);o.mail.g.visible=o.gold.g.visible=false;continue}
   let distLeft=e.d-dist,drift=offset(distLeft),z=shipZ-distLeft
   o.rock.forEach((m,t)=>{m.visible=t<e.rocks.length&&distLeft>-.624
    if(m.visible){m.position.set(e.rocks[t]*laneW+drift,0,z);m.scale.setScalar(v.power>0?.469:1)}
   })
   o.mail.g.visible=!e.outcome&&!e.gold;o.gold.g.visible=!e.outcome&&e.gold
   if(e.outcome)continue
   let loot=e.gold?o.gold:o.mail
   let pull=(v.power>0?smooth(1-distLeft/6.36):0)
   loot.g.position.set(lerp(e.mail*laneW+drift,x,pull),.036,z)
   const bob=smoothTime*3.72+j*2.31
   loot.body.position.y=1.005+Math.sin(bob)*.135*u+pull*.816
   loot.body.rotation.set(-.302,(x-e.mail*laneW)*.016+.186*Math.sin(bob*.6)*u,.071*Math.cos(bob*.831)*u)
   loot.g.scale.setScalar((1+Math.min(.47,Math.max(0,distLeft-6)*.018))*smooth((38-distLeft)/7))
   loot.halo.visible=distLeft<19
  }
  if(v.race)this.portals.place(v,t)
  this.bubble.visible=this.rainbow.visible=v.power>0||v.phase==='pass'
  this.bubble.position.set(x,1.22,shipZ)
  this.rainbow.position.set(x,.122,shipZ+4.199)
  this.pulse=Math.max(0,this.pulse-dt*1.64)
  for(const [i,m] of this.spark.entries()){
   m.visible=this.pulse>0&&!!u
   if(!m.visible)continue
   let f=1-this.pulse,a=i*4.786,s=1.4+(i%5)*.44
   m.position.set(x+Math.sin(a)*s*f,1.154+f*4*(.987-f)+i%4*.26,shipZ+Math.cos(a)*s*f+f)
   m.scale.setScalar((i%3===0?.146:.092)*this.pulse)
  }
  const c=w.camera, mobileRatio=clamp((.95-w.aspect)/.46),z=lerp(10.739,14.307,mobileRatio),h=lerp(7.706,13.63,mobileRatio)
  let aimX=v.race?0:x*(narrow?.131:.15)
  c.position.set(aimX+jolt,h+Math.sin(smoothTime*.998)*u*.06+arrival*1.411,z+arrival*1.473)
  c.lookAt(aimX*.539,lerp(.523,.24,mobileRatio),lerp(-2.881,-5.312,mobileRatio))
  c.rotateZ(-u*v.bank*.106)
  const fov=lerp(52,65,mobileRatio)+Math.max(0,.465-w.aspect)*60
  if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix()}
  w.sky.update(t,ship,dist)
 }
}


// The post colours intentionally match both the paper chart and the HUD.
function beaconPosts(scene){
 const field=group(scene)
 const marks=[0x4ce5ce,0xffc449,0xff7ba5].map((color,i)=>{
  let g=group(field,(i-1)*laneW,0,0),b=new Build(),light=new Build()
  for(let j of [-1,1]){
   const x=j*1.344
   b.cy(x,.181,0,.211,.27,.351,navy,10)
   b.cy(x,.446,0,.113,.209,.257,brass)
   b.cy(x,1.311,0,.068,.096,1.876,navy)
   b.cy(x,2.35,0,.17,.146,.144,brass)
   b.cy(x,2.958,0,.008,.246,.228,navy,8)
   light.cy(x,1.518,0,.088,.103,1.716,color)
   light.cy(x,2.599,0,.145,.159,.459,color,8)
   light.cy(x,2.607,0,.149,.157,.273,ivory,8)
   light.ring(x,.075,0,.401,.035,color,[PI/2,0,0],TAU,17)
   light.ring(x,.076,0,.499,.017,ivory,[PI/2,0,0],TAU,22)
   glow(g,x,2.671,0,.922,.922,color,.711)
   glow(g,x,.104,0,1.89,2.23,color,.347,true)
  }
  b.done(g)
  light.done(g,false)
  const arrow=new Build()
  for(let k=0;k<3;k++)for(let j of [-1,1])arrow.rod([.777*j,.147,k*.611],[0,.143,k*.611-.406],.063,color,6)
  const marker=arrow.done(g,false)
  return {g,marker}
 })
 return {field,place(v,t){
  field.visible=v.phase!=='result'&&v.gateDist>-4
  field.position.z=shipZ-v.gateDist
  marks.forEach(({g,marker},i)=>{
   marker.visible=i===v.goal+1
   marker.position.z=.731-.549*Math.sin(t*4.028)
   g.position.y=.039*Math.sin(t*1.934+i)
  })
 }}
}
