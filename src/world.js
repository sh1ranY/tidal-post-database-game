import * as T from 'three'
import {V,Build,group,glow,wingBird,buoy,coral,ivory,teal,brass,navy,crate,envelope} from './model.js'
import {PI,TAU,rng,lerp,damp,smooth,clamp} from './math.js'
import {environment} from './water.js'
import {ship} from './ship.js'
import {skywriting} from './skywriting.js'
import {island,climates,moods,pine,landform} from './coast.js'

function hills(parent,cl,id){
 const b=new Build(),r=rng(407+id*301)
 for(let i=0;i<41;i++){
  let x=r.r(-70,70),z=r.r(-78,-38)
  let s=r.r(2.768,11.546)
  b.s(x,-1,z,s*1.431,s*r.r(.293,.668),s*.568,new T.Color(cl.trees[0]).lerp(new T.Color(cl.haze),.35),r(),0)
 }
 for(let k=0;k<10;k++){
  const x=(k%2?1:-1)*r.r(11.2,30),z=r.r(-31,-15),w=r.r(2,5.41),y=r.r(.731,1.65)
  landform(b,r,x,0,z,w,w*.7,y,cl,false)
  for(let j=0;j<6;j++){
   let X=x+r.r(-w*.62,w*.62)
   pine(b,X,y-.038,z+r.r(-w*.282,w*.282),r.r(.54,1.761),r(),r.pick(cl.trees),id===3)
  }
 }
 const o=b.done(parent);o.receiveShadow=o.castShadow=false
 return o
}
class Stage{
 constructor(canvas){
  this.canvas=canvas
  this.renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'})
  const R=this.renderer
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false
  this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(38,1,.13,215)
  this.sky=environment(this.scene)
  this.particles=skywriting(this.scene)
  this.mirror=new T.WebGLRenderTarget(640,390,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  this.mirrorCamera=this.camera.clone();this.reflect=true
  this.sky.wu.mirrored.value=this.mirror.texture
  const hemi=this.hemi=new T.HemisphereLight(0xfff7e8,0xbacac0,1.71)
  const sun=this.sun=new T.DirectionalLight(0xfff5de,2.66)
  sun.position.set(-9,17,7);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:13,bottom:-13,near:1,far:50})
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.024;sun.shadow.bias=-.00031;sun.shadow.radius=2
  this.fill=new T.DirectionalLight(0xc6e7fd,.629);this.fill.position.set(8,5,-11)
  this.scene.add(sun,hemi,this.fill)
  this.scene.fog=new T.FogExp2(0xb2ddec,.018)
  this.birds=Array.from({length:6},()=>wingBird(this.scene))
  this.buoys=[]
  for(let j=0;j<6;j++){
   let b=new Build();buoy(b,0,0,0,.8+j*.117,[coral,brass,teal][j%3])
   let o=b.done(this.scene);o.position.set(...[[-10.851,0,2.679],[-.822,0,-3.71],[-9.44,0,5.06],[9.193,0,4.07],[-1.27,0,5.142],[12.61,0,-6]][j]);this.buoys.push(o)
  }
  this.islands=new Map();this.mountains=new Map();this.boats=new Map()
  this.maxDpr=1.75;this.t=0;this.frame=0;this.mode='home';this.mouse={x:0,y:0};this.mouseNow={x:0,y:0}
  this.camera.position.set(0,8,18);this.at=V(0,1.846,0)
  this.setBoat(0);this.port(0);this.resize()
  addEventListener('resize',()=>this.resize())
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){this.mouse.x=e.clientX/innerWidth-.5;this.mouse.y=e.clientY/innerHeight-.5}})
 }
 setBoat(n){
  if(this.boat)this.boat.root.visible=false
  if(!this.boats.has(n))this.boats.set(n,ship(this.scene,n))
  this.boat=this.boats.get(n);this.boat.root.visible=true
  this.renderer.shadowMap.needsUpdate=true
 }
 setRelic(n){
  this.boat.setRelic(n);this.renderer.shadowMap.needsUpdate=true
 }
 turn(a){this.targetYaw+=a;this.renderer.shadowMap.needsUpdate=true}
 weather(i){
  if(this.mood===i)return
  this.mood=i
  const cl=climates[i],night=i===4
  this.sky.set(cl,i)
  this.scene.fog.color.setHex(cl.haze)
  this.sun.color.setHex(night?0x91bfff:i===2?0xffba81:0xffedd5)
  this.sun.intensity=night?1.46:2.53
  this.hemi.color.setHex(night?0x97bcff:i===2?0xffe8f9:0xffffff)
  this.hemi.intensity=night?.962:1.726
  this.hemi.groundColor.setHex(night?0x4a6081:0xbedfe9)
  this.fill.intensity=night?.416:.613
  if(this.hills)this.hills.visible=false
  if(!this.mountains.has(i))this.mountains.set(i,hills(this.scene,cl,i))
  this.hills=this.mountains.get(i);this.hills.visible=true
 }
 port(id){
  if(this.land)this.land.g.visible=false
  if(!this.islands.has(id))this.islands.set(id,island(this.scene,id))
  this.land=this.islands.get(id);this.land.g.visible=true
  this.weather(moods[id]);this.id=id
  this.renderer.shadowMap.needsUpdate=true
 }
 resize(){
  const w=innerWidth,h=innerHeight;this.w=w;this.h=h
  this.aspect=w/h;this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
  this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,this.maxDpr,Math.max(.65,Math.sqrt(2600000/(w*h)))))
  this.renderer.setSize(w,h,false);this.mirror.setSize(Math.min(756,Math.floor(w*.57)),Math.min(466,Math.floor(h*.57)));this.renderer.shadowMap.needsUpdate=true
 }
 setView(mode,id=this.id){
  if(mode!=='dock'||this.mode!==mode)this.targetYaw=this.yaw=0
  this.mode=mode;if(id!==this.id)this.port(id)
  if(mode!=='sail'){this.land.g.visible=true;this.hills.visible=true}
  for(const b of this.buoys)b.visible=mode!=='sail'
  this.renderer.shadowMap.needsUpdate=true
 }
 still(t,dt){
  let v=this.camera,m=this.mouseNow,s=this.boat.root,land=this.land.g
  const ar=this.aspect,small=ar<.96
  const centerDock=this.mode==='dock',centered=this.mode==='desk'||this.mode==='chart'
  const cX=centered?.12:small?1.005:Math.min(5.266,ar*3.076)
  land.position.set(cX,0,centerDock?-9.3:small?-3.782:-1.97)
  land.rotation.y=-.137
  land.scale.setScalar(small&&centerDock?.74:1)
  s.scale.setScalar(centerDock?(small?Math.min(1.607,1.395+.385*(ar-.56)):1.6):centered?.772:1)
  const x=centerDock?(small?.02:4.23):small?-1.06:centered?-3.122:2.064,z=centerDock?(small?.12:4.98):small?2.27:centered?3.706:5.023
  const a=this.mode==='home'?.196:0
  s.position.set(x+a*Math.sin(t*.32),.002,z+.194*Math.cos(t*.471))
  if(centerDock){
   this.yaw=this.motion===false?this.targetYaw:damp(this.yaw,this.targetYaw,13,dt)
   if(Math.abs(this.yaw-this.targetYaw)>.0002)this.renderer.shadowMap.needsUpdate=true
  }
  s.rotation.set(0,(centerDock?this.yaw-1.083+.133*Math.sin(.534*t):-.938)+.044*Math.sin(t*.51),0)
  this.boat.update(t,.21,0,true)
  this.sky.wu.coast.value.set(cX,land.position.z,5.56,3.81)
  m.x=damp(m.x,this.motion===false?0:this.mouse.x,3,dt);m.y=damp(m.y,this.motion===false?0:this.mouse.y,3,dt)
  let dist=small?Math.max(18.6,12.438/ar):Math.max(19.99,24.7/ar)
  v.position.set(m.x*1.08,small?dist*.448:dist*.413+m.y*.633+.134*Math.sin(.36*t),dist)
  const dy=small&&centerDock?clamp(.128+(780-this.h)*.00064,.098,.236)*dist*.826:0
  this.at.set(small?(centerDock?0:.39):0,(small?1.28:2.415)-dy,0)
  v.lookAt(this.at)
  let fov=small?37:37.74
  if(v.fov!==fov){v.fov=fov;v.updateProjectionMatrix()}
  this.scene.fog.density=.01425
  this.sky.update(t,s,0)
 }
 draw(dt){
  let t=this.t+=this.motion===false?0:dt
  this.frame++
  if(this.mode==='sail'&&this.sailing)this.sailing(t,dt)
  else this.still(t,dt)
  this.particles(t,this.id,this.mode,dt,this.sky.wu.travel.value,this.aspect<.96,this.motion)
  if(this.land.g.visible)this.land.update(t)
  for(let i=0;i<this.buoys.length;i++){
   let b=this.buoys[i];b.position.y=Math.sin(2.43*t+i*3.783)*.054;b.rotation.z=.135*Math.sin(1.92*t+i)
  }
  for(let i=0;i<this.birds.length;i++){
   const {g,wings}=this.birds[i],a=t*.171+i*.452
   let h=5.075+Math.sin(i*8.33+t*.668)*.562
   g.position.set(Math.sin(a)*8.23+1.93,h+i*.34,-4.874+Math.cos(a)*5.2+(i%2)*2.123)
   g.rotation.y=Math.atan2(Math.cos(a)*8.23,-Math.sin(a)*5.2)
   g.rotation.z=.147*Math.sin(a+.3*i)
   const flap=Math.sin(t*6.35+i*7.4)*.467*Math.max(.091,Math.sin(.79*t+i))
   wings[0].rotation.z=flap;wings[1].rotation.z=-flap
  }
  if(this.frame%4===0&&this.motion!==false)this.renderer.shadowMap.needsUpdate=true
  const c=this.camera,mirror=this.mirrorCamera
  this.sky.wu.reflectiveness.value=this.reflect?1:0
  if(this.reflect&&(this.renderer.shadowMap.needsUpdate||this.frame%3===1)){
   mirror.copy(c);mirror.position.y*=-1;mirror.up.set(0,-1,0)
   let at=c.getWorldDirection(V()).add(c.position);at.y*=-1;mirror.lookAt(at)
   this.sky.ocean.visible=false
   this.renderer.setRenderTarget(this.mirror);this.renderer.render(this.scene,mirror)
   this.sky.ocean.visible=true;this.renderer.setRenderTarget(null)
  }
  this.renderer.render(this.scene,this.camera)
 }
}
export {Stage}

