import {Build,group,glow,rope,envelope,navy,trim,brass,ivory,wood,coral,teal,ink,glass} from './model.js'
import {PI,TAU,rng,lerp} from './math.js'

// All heights measured from the upper terrace of an island.
function base(b,h,c=teal,n=12){
 b.cy(0,.13,0,1.59,1.666,.31,trim,n)
 b.cy(0,h*.5,0,1.261,1.496,h,ivory,n)
 b.cy(0,h-.058,0,1.417,1.488,.249,c,n)
 b.cy(0,h+.147,0,1.36,1.417,.181,brass,n)
 for(let i=0;i<8;i++)b.at(0,h*.54,0,TAU*i/8,()=>{
  b.b(0,0,1.354,.514,h*.435,.112,c)
  b.b(0,0,1.416,.375,h*.328,.071,glass)
  b.b(.068,.035,1.454,.077,h*.262,.02,0x4e99ac)
 })
}
export function atlas(b,anim,y){
 const [x,z]=[1.147,-.936]
 b.at(x,y,z,-.25,()=>{
  base(b,1.543)
  b.cy(0,1.899,0,.73,.914,.309,navy)
  b.cy(0,2.124,0,.379,.573,.178,brass)
  b.at(0,3.766,0,[0,0,-.38],()=>{
   b.ring(0,0,0,1.699,.104,brass,null,TAU,40)
   for(let i=0;i<28;i++)b.at(0,0,0,[0,0,TAU*i/28],()=>b.b(0,1.677,.103,.035,i%4?.084:.166,.02,navy))
   b.rod([0,-1.848,0],[0,1.944,0],.085,navy)
   b.s(0,1.899,0,.187,.203,.187,brass)
  })
  b.ring(0,3.776,0,1.76,.054,navy,[PI/2,0,.19],TAU,44)
 })
 const globe=new Build()
 globe.s(0,0,0,1.401,1.401,1.401,0x1698aa)
 const land=0xc0d962
 const rand=rng(1907)
 for(const [long,lat,w,h] of [[0,.33,.85,.51],[1.3,-.39,.48,.57],[1.61,.73,.98,.36],[3.4,.1,.571,.986],[4.131,.32,.827,.66],[5.27,-.597,.584,.419],[5.64,.91,.52,.352]]){
  globe.at(0,0,0,long,()=>globe.at(0,0,0,[-lat,0,0],()=>{
   for(let j=0;j<12;j++){
    const dx=rand.r(-.51,.51)*w,dy=rand.r(-.52,.54)*h
    globe.s(dx,dy,Math.sqrt(1.91-dx*dx-dy*dy),rand.r(.175,.297),rand.r(.166,.262),.099,rand.pick([land,0x94bd53,0xa6c759]),rand()*.275,0)
   }
  }))
 }
 for(const i of [-1,1])globe.s(0,i*1.312,0,.511,.158,.511,ivory)
 for(let j=0;j<3;j++)globe.ring(0,0,0,1.394,.016,0x78dde2,[0,PI*j/3,0],TAU,29)
 globe.ring(0,0,0,1.412,.025,brass,[PI/2,0,0],TAU,34)
 anim.push((scene,hooks)=>{
  const g=group(scene,x,y+3.766,z,-.25);g.rotation.z=-.38
  const sphere=globe.done(g)
  hooks.push(t=>sphere.rotation.y=t*.192)
 })
}

export function semaphore(b,e,y){
 b.at(1.09,y,-.903,-.19,()=>{
  base(b,1.38,coral,10)
  for(let i of [-1,0,1]){
   let x=i*1.52,h=!i?5.989:4.556,z=i===0?-.46:.13,c=[teal,coral,brass][i+1]
   b.cy(x,h*.5,z,.074,.134,h,navy)
   b.cy(x,1.137,z,.139,.183,2.27,wood)
   b.s(x,h,z,.127,.172,.127,brass)
   b.quad([x,h-.099,z],[x,h-.568,z],[x+.72,h-.446,z+.111],[x+.696,h-.046,z+.196],c)
   b.tri([x+.695,h-.046,z+.196],[x+.72,h-.446,z+.111],[x+1.237,h-.34,z-.061],c)
   for(let n of [0,1]){
    let a=h-.749-n*1.211,w=.552+n*.101
    b.rod([x-w-.088,a,z],[x+w+.088,a,z],.053,wood)
    b.quad([x-w,a,z+.014],[x+w,a,z+.014],[x+w*1.111,a-.444,z+.26],[x-w*1.111,a-.444,z+.26],n?ivory:c)
    b.quad([x-w*1.111,a-.444,z+.26],[x+w*1.111,a-.444,z+.26],[x+w*1.105,a-1.001,z+.066],[x-w*1.09,a-1.001,z+.066],n?ivory:c)
    b.b(x,a-.884,z+.154,2.18*w,.101,.049,n?c:ivory)
   }
   if(i)rope(b,[x,h-.111,z],[0,5.797,-.46],.454,navy,.025)
  }
  envelope(b,0,2.376,.026,.893,.582)
 })
}

export function transmitter(b,anim,y){
 const x=1.04,z=-1.021
 b.at(x,y,z,.171,()=>{
  base(b,1.399,coral)
  b.cy(0,1.709,0,.949,1.24,.355,teal,8)
  for(let j=0;j<4;j++)b.at(0,0,0,PI*j*.5,()=>{
   const p=(h,k=1)=>[(.832-.156*h)*k,h+1.856,.832-.156*h]
   for(let k=0;k<5;k++){
    let a=k*.779,d=a+.779
    b.rod(p(a),p(d),.069,k%2?ivory:coral)
    b.rod(p(a),p(d,-1),.035,k%2?brass:ivory,6)
    b.rod(p(a,-1),p(d),.035,k%2?brass:ivory,6)
   }
  })
  for(let j=0;j<3;j++)b.b(0,1.881+j*1.54,0,1.909-j*.408,.116,1.909-j*.408,navy)
  b.cy(0,5.666,0,.034,.071,1.443,ivory)
  b.s(0,6.312,0,.164,.173,.164,coral)
 })
 const dish=new Build()
 dish.cy(0,0,.336,.364,.367,1.013,navy,12,[PI/2,0,0])
 dish.cy(0,0,.828,1.13,.3,.519,0xefce93,20,[PI/2,0,0])
 dish.cy(0,0,1.108,1.133,1.131,.122,ivory,20,[PI/2,0,0])
 dish.ring(0,0,1.174,1.12,.041,brass,null,TAU,27)
 for(let i=0;i<4;i++)dish.at(0,0,0,[0,0,i*PI/2],()=>dish.rod([0,1.054,1.17],[0,0,1.914],.022,trim,5))
 dish.s(0,0,1.931,.144,.147,.172,coral)
 anim.push((p,hooks)=>{
  const arm=group(p,x,y+3.709,z)
  const m=dish.done(arm);m.rotation.x=-.298
  const signal=glow(p,x,y+6.314,z,1.5,1.5,0xff7239,.916)
  const waves=new Build()
  for(let j=0;j<2;j++)for(let k=0;k<2;k++)waves.ring(0,0,0,.51+j*.36,.027,0xffbb57,[0,0,k*PI-.77],1.54,15)
  const w=waves.done(p,false);w.position.set(x,y+6.313,z)
  hooks.push(t=>{
   arm.rotation.y=-.461+.508*Math.sin(.932*t)
   const pulse=.5+.5*Math.sin(t*3.35)
   signal.scale.setScalar(.444+1.47*pulse);w.scale.setScalar(.796+.394*pulse)
  })
 })
}

export function iceBridge(b,y){
 b.at(.88,y+.17,-.91,-.28,()=>{
  for(let k of [-1,1]){
   const x=1.82*k
   for(let j of [1,-1]){
    const z=.636*j
    b.b(x,2.102,z,.415,4.46,.427,0xb94133)
    b.b(x,.516,z,.651,1.288,.616,trim)
    b.b(x,3.219,z,.432,.181,.444,brass)
    b.b(x,4.292,z,.565,.276,.539,ivory)
    b.cy(x,4.664,z,.003,.415,.578,0xe7f8ff,4,PI/4)
    rope(b,[x,4.12,z],[k*3.78,.786,z],.242,navy,.038,9)
   }
   for(let j=0;j<4;j++){
    b.b(x,1.63+j*.786,0,.351,.171,1.414,coral)
    b.b(x,1.738+j*.786,0,.36,.067,1.455,0xe6f5ff)
   }
  }
  for(const j of [-1,1]){
   const z=.636*j
   rope(b,[-1.82,4.12,z],[1.82,4.12,z],1.764,navy,.065,23)
   for(let k=1;k<14;k++){
    let u=k/14,x=lerp(-1.82,1.82,u)
    b.rod([x,.982,z],[x,4.12-1.764*u*(1-u)*4,z],.022,0xce633f)
   }
   b.b(0,1.241,z,7.52,.164,.13,coral)
  }
  b.b(0,.845,0,7.326,.398,1.626,trim)
  b.b(0,1.059,0,7.364,.133,1.7,0xe6f5ff)
  b.b(0,.764,.787,7.29,.129,.096,coral)
 })
}

