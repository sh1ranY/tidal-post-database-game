import * as T from 'three'
import {Build,group,glow,envelope,ivory,brass,navy,coral} from './model.js'
import {PI,TAU,range,rng,roll,clamp,smooth,lerp} from './math.js'

// Falling objects share one draw call. The real geometry catches the reflections too.
function drifts(scene,id){
 const snow=id===10,autumn=id===3||id===6
 const r=rng(40+id),count=snow?351:autumn?48:121
 const geom=snow?new T.IcosahedronGeometry(1,0):new T.OctahedronGeometry(1,0)
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
 const batch=new T.InstancedMesh(geom,mat,count);batch.frustumCulled=false
 const particles=range(count,i=>{
  const c=r.pick(snow?[0xb7f2fa,0xffffff,0xefffff]:autumn?[0xffbe58,0xdb7742,0xffdb5d]:[0xffb9c6,0xffd9e9,0xed94ae,0xffe3db])
  batch.setColorAt(i,new T.Color(c))
  return [r.r(-13,13),r.r(0,10),r.r(-27,11),r.r(.84,1.44),snow?r.r(.013,.059):r.r(.055,.119),r.r(0,TAU)]
 })
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(batch)
 const o=new T.Object3D()
 return (t,sail,distance)=>{
  particles.forEach(([x,y,z,v,size,a],i)=>{
   const stage=roll(y-t*v*(snow?.62:.784),10)
   const h=stage*.977+.077
   const d=roll(z+distance*(snow?.521:.284),38)-27
   const q=sail&&Math.abs(x)<5.5?.494:1
   const k=size*clamp(stage*3)*clamp((10-stage)*3)*q
   o.position.set(x+Math.sin(a+t*v)*.682+Math.sin(t*.23+a)*1.277,h,d)
   o.rotation.set(t*.772+a,a+t*2.08,Math.sin(a+t*1.46))
   o.scale.set(k*.881,k*(snow?1:1.531),k*(snow?1:.224));o.updateMatrix()
   batch.setMatrixAt(i,o.matrix)
  })
  batch.instanceMatrix.needsUpdate=true
 }
}
function skyLanterns(scene,id){
 const r=rng(742),body=new Build()
 body.cy(0,0,0,.224,.176,.464,0xfa703c,8,PI/8)
 body.cy(0,.245,0,.179,.232,.113,0xffbc5a,8,PI/8)
 body.cy(0,-.253,0,.178,.156,.069,0xedaf3e,8,PI/8)
 body.cy(0,-.313,0,.136,.126,.082,0x963d2a,8)
 body.s(0,-.322,0,.108,.129,.108,0xffde71)
 for(let i=0;i<4;i++)body.at(0,0,0,PI*i/2,()=>{
  body.b(0,.017,.201,.156,.287,.032,0xffac4e,[-.092,0,0])
  body.b(0,.039,.218,.107,.19,.023,ivory)
 })
 const m=body.done(null,false)
 const lanterns=range(13,i=>{
  const sign=i%2===0?-1:1
  const h=group(scene)
  h.add(m.clone())
  glow(h,0,0,0,1.99,1.99,0xff8529,.734)
  return {h,x:sign*r.r(4.53,13.31),y:r.r(.515,7.256),z:r.r(-16.66,-3.21),a:r.r(0,TAU),s:r.r(.741,1.447),sign}
 })
 return (t,sail,distance,finale,narrow)=>{
  for(let [i,{h,x,y,z,a,s,sign}] of lanterns.entries()){
   const b=Math.sin(t*.634+a)*.414
   let q=1
   if(finale){
    const angle=(i/13)*TAU+.122*t
    const fi=roll(a/TAU+y*.116+t*.033,1)
    const dx=Math.cos(angle)*(narrow?5.92:10.49)+(narrow?.663:4.49)
    q=.99+.07*Math.cos(t+a)
    const lift=1.25+6.57*fi
    h.position.set(dx,lift+b*.47,-9.26+Math.sin(angle)*9.438)
    q*=.33+.656*smooth(fi*12)*smooth((1-fi)*8)
   }else if(sail){
    let depth=roll(z+distance*.989,39)-34
    q=smooth((5-depth)/6)
    h.position.set((6.517+.312*Math.abs(x))*sign+b,.861+3.011*(y/8)+b,depth)
   }else h.position.set(x+b,y+b,z+.826*Math.cos(t*.632+a))
   h.scale.setScalar(q*s)
   h.rotation.set(.06*b,t*.18+a,.126*Math.cos(t*1.177+a))
  }
 }
}
function meteors(scene){
 const streaks=range(3,i=>{
  const b=new Build()
  for(let j=0;j<11;j++){
   let u=j/11
   b.s(3.482*u,1.227*u,-u*.384,.135*(1-u),.084*(1-u),.085*(1-u),i===0?0xffdd9c:0xcbf7f9,null,0)
  }
  const g=group(scene)
  b.done(g,false);glow(g,0,0,0,1.991,1.991,0xffeeb1,.641)
  return g
 })
 return (t,sail,distance,finale,narrow)=>{
  streaks.forEach((q,i)=>{
   let u=roll(t/(5.236+i*.712)+i*.414,1)*2.211
   q.visible=u<1
   let path=lerp(11,-8,u)+i*3.284
   q.position.set(narrow?path*.514:path,lerp(sail?5.81:9.982,sail?1.28:3.23,u),sail?-25:-18-i*4)
   q.scale.setScalar(Math.sin(PI*clamp(u))**.344)
  })
 }
}

// Blossoms of light above the last lighthouse. Each spark follows a gravity arc.
function skyflowers(scene){
 const rng2=rng(2527),points=40,tail=5
 const order=[[0xffbb45,0xffec9a],[0x82f8ea,0xcafff3],[0xff8061,0xffb0ac],[0xffeba0,0xfefda1]]
 const b=new T.IcosahedronGeometry(1,0)
 const m=new T.MeshBasicMaterial({transparent:true,opacity:.94,blending:T.AdditiveBlending,depthWrite:false,fog:false})
 const particles=new T.InstancedMesh(b,m,points*tail*order.length)
 particles.frustumCulled=false
 particles.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(particles)
 const stars=order.map((colors,n)=>range(points,i=>{
  const a=TAU*i/points+Math.sin(n*.715+i)*.028
  const speed=rng2.r(.55,1.22),z=rng2.r(-.5,.5)
  for(let j=0;j<tail;j++)particles.setColorAt((n*points+i)*tail+j,new T.Color(colors[i%2]).multiplyScalar(1-.158*j))
  return [a,speed,z]
 }))
 const o=new T.Object3D()
 return (t,narrow)=>{
  let index=0
  for(const [n,list] of stars.entries()){
   const u=roll(t/3.21+[.82,.19,.366,.652][n],1)*2.071
   const cx=(narrow?[-3,3.924,-2.29,5.021]:[-1.413,13.81,2.37,7.57])[n],cy=(narrow?5.25:6.47)+Math.sin(n*4.65)*.546
   for(const [a,v,z] of list)for(let j=0;j<tail;j++){
    const f=clamp(u-.017*j)
    const radius=(narrow?2.521:3.15)*(1-Math.exp(-5.9*f))*v
    const size=(.066+v*.027)*(1-j*.113)*smooth(f*10)*smooth((1-f)*1.81)
    o.position.set(cx+Math.sin(a)*radius,cy+Math.cos(a)*radius-3.917*f*f,-13-n+radius*z)
    o.scale.setScalar(size);o.updateMatrix()
    particles.setMatrixAt(index++,o.matrix)
   }
  }
  particles.instanceMatrix.needsUpdate=true
 }
}
export function skywriting(scene){
 const effects=new Map()
 let view,features
 const night=group(scene),celebrate=skyflowers(night)
 let elapsed=0,prev=''
 return function draw(t,id,mode,dt,dist,narrow,motion){
  const party=mode==='finale',sail=mode==='sail'
  if(id!==view){
   view=id
   if(features)features.g.visible=false
   if(!effects.has(id)){
    const g=group(scene),items=[]
    if([3,6,7,10].includes(id))items.push(drifts(g,id))
    if([4,11,12].includes(id))items.push(skyLanterns(g,id))
    if(id===8)items.push(meteors(g))
    effects.set(id,{g,items})
   }
   features=effects.get(id);features.g.visible=true
  }
  features.g.visible=party||sail||mode==='brief'||mode==='arrival'
  if(features.g.visible)features.items.forEach(f=>f(t,sail,dist,party,narrow))
  night.visible=party
  if(party){
   if(prev!=='finale')elapsed=0
   if(motion)elapsed+=dt
   celebrate(elapsed,narrow)
  }
  prev=mode
 }
}
