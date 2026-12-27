import * as T from 'three'
import {fountain} from './whale.js'
import {atlas,semaphore,transmitter,iceBridge} from './landmarks.js'
import {Build, V, group, glow, sign, envelope, gull, life, crate, buoy, navy,ink,trim,brass,glass,dark,wood,coral,ivory,teal,rope} from './model.js'
import {PI,TAU,rng,clamp,lerp} from './math.js'
const beam=0x9d6c43,slate=0x547688,timber=0xce9154
export const climates=[
 {sky:0x6ecae8,air:0xfff5cf,sea:0x147aa6,foam:0x62e1d3,rock:0x998979,trees:[0x2b8e6d,0x76b154,0xf3af39],grass:0xaaca60,haze:0xc6eced},
 {sky:0x81badd,air:0xffe0a9,sea:0x226e94,foam:0x63ccca,rock:0x986550,trees:[0xe3822f,0xb94e26,0x71974b],grass:0xdaba59,haze:0xffdfb8},
 {sky:0x544373,air:0xf69c71,sea:0x364779,foam:0x659fbb,rock:0x796981,trees:[0x325867,0x638890,0xb56969],grass:0x83ac7e,haze:0xc69d9c},
 {sky:0x5984b8,air:0xd6f2ff,sea:0x205789,foam:0x65b8d8,rock:0x76849b,trees:[0x335d6a,0x4f7981,0x739fab],grass:0xf5faff,haze:0xb5daf1},
 {sky:0x102348,air:0x405c87,sea:0x122e57,foam:0x217b94,rock:0x4f5e76,trees:[0x285064,0x416b76,0x44646a],grass:0x568b76,haze:0x536b92},
 {sky:0x869ce6,air:0xffd2cc,sea:0x457cae,foam:0x75dbdb,rock:0x927f93,trees:[0xd6899a,0xef9c99,0x689c84],grass:0x9bc976,haze:0xe3c9cf}
]
export const moods=[0,0,5,1,2,0,1,5,4,0,3,2,4]

export function pine(b,x,y,z,s,r,col,snow=false){
 b.at(x,y,z,r,()=>{
  b.cy(0,.446,0,.084,.162,.918,beam,6)
  for(const j of [0,1,2]){
   const c=new T.Color(col).multiplyScalar(.72+j*.166),bot=.658-.129*j
   b.cy(0,.915+.442*j,0,j===2?0:.08,bot,.925-j*.046,c,7,j*.69)
   if(snow)b.cy(0,1.077+.442*j,0,.003,bot*.714,.68,0xfff7f3,7,j*.69)
  }
 },s)
}
export function tree(b,x,y,z,s,r,col){
 b.at(x,y,z,r,()=>{
  b.cy(0,.657,0,.093,.152,1.317,beam,7)
  for(let j of [-1,1]){
   b.rod([0,.605,0],[j*.44,1.243,0],.065,beam,7)
   b.s(j*.373,1.36,-.06,.547,.642,.559,new T.Color(col).multiplyScalar(j<0?.88:1.05),.15*j)
  }
  b.s(0,1.828,.064,.724,.78,.716,col,.124)
 },s)
}
function shrub(b,x,y,z,s,c,r){
 b.at(x,y,z,r,()=>{
  b.s(0,.049,0,.414,.36,.4,c,0,0).s(.291,.007,.14,.32,.26,.26,c,.5,0).s(-.26,.004,-.088,.3,.22,.274,c,.28,0)
 },s)
}
function fence(b,pts){
 for(let i=0;i<pts.length;i++){
  const [x,y,z]=pts[i]
  b.b(x,y+.237,z,.109,.59,.096,ivory).cy(x,y+.552,z,0,.089,.079,brass,4,PI/4)
  if(!i)continue
  const [X,Y,Z]=pts[i-1]
  for(let e of [.193,.389])b.rod([x,y+e,z],[X,Y+e,Z],.052,ivory,5)
 }
}
function flag(b,x,y,z,s=1,clr=coral,dir=-1){
 b.at(x,y,z,0,()=>{
  b.rod([0,0,0],[0,2.35,0],.032,ivory).s(0,2.36,0,.063,.085,.063,brass)
  b.quad([0,2.22,0],[0,1.66,0],[dir*.48,1.644,.143],[dir*.48,2.193,.143],clr)
  b.quad([dir*.48,2.193,.143],[dir*.48,1.644,.143],[dir*.976,1.72,-.102],[dir*.976,2.284,-.102],clr)
  b.s(dir*.481,1.934,.146,.133,.135,.035,ivory)
 },s)
}
function windowOn(b,x,y,z,w=.406,h=.608,lit=false,c=teal,sh=true){
 b.at(x,y,z,0,()=>{
  b.b(0,0,.025,w+.112,h+.113,.061,0xe8d4a9)
  b.b(0,0,.061,w,h,.058,lit?0xffb243:glass)
  b.b(0,0,.097,.041,h+.012,.028,ivory).b(0,.058,.1,w,.033,.029,ivory)
  b.b(0,-h/2-.046,.129,w+.158,.069,.228,c)
  if(sh)for(let i of [-1,1]){
   b.b(i*(w*.756+.067),0,.061,w*.418,h+.067,.067,c)
   for(let j=0;j<3;j++)b.b(i*(w*.756+.067),h*.35-j*h*.28,.107,w*.39,.022,.034,new T.Color(c).multiplyScalar(.79))
  }
 })
}
function cottage(b,x,y,z,rot,s,color,roof,lit,post=false){
 b.at(x,y,z,rot,()=>{
  b.b(0,.112,0,2.272,.276,1.943,slate)
  b.b(0,.983,0,2.11,1.624,1.841,color)
  b.b(0,.335,0,2.176,.118,1.917,ivory)
  for(const j of [-1,1]){
   b.tri([-1.054,1.782,.912*j],[0,2.74,.912*j],[1.054,1.782,.912*j],color)
   b.b(.626*j,2.222,0,1.805,.164,2.266,roof,[0,0,-.72*j])
   for(let k=1;k<5;k++){
    let q=.251*k
    b.b(q*j,2.842-q*.88,0,.113,.061,2.241,new T.Color(roof).multiplyScalar(.89),[0,0,-.72*j])
   }
   b.b(.63*j,2.214,1.147,1.804,.109,.122,ivory,[0,0,-.72*j])
   b.b(j*1.211,1.667,0,.118,.168,2.324,dark)
   b.at(j*1.052,0,0,j*PI/2,()=>windowOn(b,0,1.021,0,.656,.719,lit,roof))
   b.b(j*1.003,.997,.923,.115,1.493,.061,ivory)
  }
  b.cy(0,2.794,0,.096,.096,2.294,roof,8,[PI/2,0,0])
  b.b(.647,2.376,-.458,.322,1.028,.348,0xbf6042).b(.647,2.86,-.458,.398,.17,.414,ivory)
  b.b(.647,2.966,-.458,.253,.098,.268,ink)
  b.b(-.377,.854,.935,.676,1.267,.112,ivory).b(-.377,.82,.99,.557,1.198,.078,teal)
  b.b(-.377,1.137,1.058,.345,.299,.04,lit?0xffb13c:glass)
  b.s(-.169,.76,1.071,.046,.044,.047,brass)
  b.b(-.372,.174,1.166,.816,.203,.44,slate)
  windowOn(b,.498,1.019,.919,.464,.532,lit,teal,false)
  if(post){
   b.b(0,2.04,.955,.927,.592,.085,teal)
   envelope(b,0,2.055,1.012,.621,.371)
   for(let j=0;j<8;j++){
    let c=j%2?coral:ivory
    b.b(-.871+.248*j,1.536,1.203,.25,.069,.595,c,[.376,0,0])
    b.b(-.871+.248*j,1.366,1.471,.25,.158,.079,c)
   }
  }else windowOn(b,0,2.052,.951,.337,.338,lit,roof,false)
 },s)
}

function beacon(b,e,x,y,z,s,paint,anim,lit){
 b.at(x,y,z,0,()=>{
  b.cy(0,.19,0,1.181,1.3,.38,slate,12)
  b.cy(0,.43,0,1.094,1.17,.162,ivory)
  const rad=y=>1.054-y*.102
  for(let i=0;i<5;i++){
   let h=.782,a=.476+i*h
   b.cy(0,a+h*.5,0,rad(a+h),rad(a),h,i%2?paint:0xfff3d7,16)
  }
  b.cy(0,.586,0,1.064,1.052,.199,paint,16)
  b.at(0,0,0,-.47,()=>{
   b.b(0,1.082,.985,.657,1.18,.151,ivory)
   b.b(0,1.065,1.036,.527,1.132,.147,navy)
   b.s(0,1.63,1.029,.266,.238,.078,navy)
   b.s(.139,1.028,1.136,.052,.049,.027,brass)
   for(let j of [0,1,2])b.b(0,.392-j*.134,1.15+j*.135,.84,.143,.269,slate)
  })
  for(const [h,rot] of [[1.553,1.19],[2.491,-1.26],[3.11,.252],[3.806,1.674],[4.048,-.811],[2.5,2.576],[1.483,-2.134]]){
   b.at(0,h,0,rot,()=>{
    b.b(0,0,rad(h),.251,.454,.069,navy).b(0,.014,rad(h)+.039,.129,.285,.048,lit?brass:0x2a6582)
    b.b(0,-.247,rad(h)+.019,.317,.067,.138,ivory)
   })
  }
  b.cy(0,4.433,0,.796,.543,.174,paint,16)
  b.cy(0,4.569,0,.979,.861,.18,navy,16)
  b.cy(0,4.689,0,.975,.965,.082,ivory,16)
  b.cy(0,5.126,0,.62,.615,.864,glass,12)
  for(let j=0;j<12;j++){
   b.at(0,0,0,TAU*j/12,()=>{
    b.cy(0,4.945,.917,.026,.026,.47,navy,6)
    b.cy(0,5.171,.634,.032,.032,.921,navy,6)
   })
  }
  for(const h of [4.91,5.157])b.ring(0,h,0,.919,.031,navy,[PI*.5,0,0])
  b.cy(0,5.592,0,.831,.812,.113,navy,16)
  b.cy(0,5.927,0,.099,.869,.585,paint,16)
  b.cy(0,6.299,0,.076,.094,.247,navy,10).s(0,6.447,0,.13,.135,.13,brass)
  b.rod([0,6.49,0],[0,7.083,0],.022,navy)
 },s)
 e.at(x,y,z,0,()=>{
  for(let i=0;i<12;i++)e.at(0,0,0,TAU*i/12,()=>e.b(0,5.166,.603,.272,.684,.061,lit?0xffcf71:0xffdf8e))
 },s)
 anim.push((scene,hooks)=>{
  let orb=group(scene,x,y+5.15*s,z,0,s)
  const o=glow(orb,0,0,.713,lit?4.2:2.5,lit?4.2:2.5,0xffb249,lit?.76:.51)
  const beamGeo=new T.ConeGeometry(1.81,11,12,1,true)
  beamGeo.translate(0,-5.45,0);beamGeo.rotateX(-PI/2)
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying float d;void main(){ d=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',fragmentShader:'varying float d;void main(){gl_FragColor=vec4(1.,.85,.39,'+(lit?'.245':'.083')+' * d*d); }'})
  let beam=new T.Mesh(beamGeo,mat);orb.add(beam)
  hooks.push(t=>{orb.rotation.y=.51*t+.79;orb.rotation.x=.069;o.scale.setScalar((lit?4:2.36)+.18*Math.sin(t*4))})
 })
}
export function mill(b,x,y,z,s,anim,lit){
 b.at(x,y,z,-.15,()=>{
  b.cy(0,1.63,0,.758,1.178,3.26,ivory,12)
  b.cy(0,.15,0,1.198,1.24,.31,0xb66038)
  b.cy(0,3.685,0,.127,1.058,1.027,coral,12)
  b.cy(0,3.137,0,1.073,1.087,.138,navy,12)
  b.b(0,.601,1.049,.636,1.21,.17,teal)
  b.s(0,1.199,1.074,.312,.232,.074,teal)
  for(let i of [-1,1])b.at(0,0,0,i*1.066,()=>windowOn(b,0,1.765,.934,.338,.605,lit,coral,false))
  b.cy(0,3,.836,.169,.154,.887,dark,8,[PI/2,0,0])
 },s)
 const sail=new Build()
 for(let i=0;i<4;i++)sail.at(0,0,0,[0,0,i*PI/2],()=>{
  sail.b(0,1.101,0,.081,2.45,.16,beam)
  sail.b(.253,1.504,0,.452,1.667,.059,ivory)
  for(let l=0;l<6;l++)sail.b(.24,.661+l*.337,.04,.491,.034,.094,l===5?coral:wood)
  sail.b(.467,1.502,.063,.036,1.688,.065,wood)
  sail.b(.25,2.186,.034,.407,.222,.034,coral)
 })
 sail.cy(0,0,.092,.236,.254,.202,coral,10,[PI/2,0,0]).s(0,0,.219,.149,.149,.103,brass)
 anim.push((scene,hooks)=>{let g=group(scene,x,y,z,-.15,s),rotor=sail.done(g);rotor.position.set(0,3,1.29);hooks.push(t=>rotor.rotation.z=t*.41+.31)})
}

function jetty(b,y,lit){
 const r=rng(142)
 for(let j=0;j<16;j++)b.b(-.52+r.r(-.04,.04),y-.061,2.17+j*.22,2.049,.148,.207,r.pick([0xb17547,0xd29964,0xd49754]),r.r(-.01,.01))
 for(const j of [-1,1]){
  let x=-.51+j*.926
  b.b(x,y-.238,3.934,.124,.219,3.674,dark)
  for(let i=0;i<4;i++){
   const z=2.183+i*1.063
   b.cy(x,y*.5-.024,z,.104,.139,y+.86,0x754833,8)
   b.cy(x,y+.381,z,.117,.118,.075,timber,8)
   for(let q=0;q<3;q++)b.cy(x,y+.19+q*.047,z,.115,.115,.032,ivory,8)
   if(i<3&&!(j<0&&i===2))rope(b,[x,y+.297,z],[x,y+.297,z+1.063],.175,0x81482d,.021)
  }
 }
 life(b,.36,y+.25,5.587,.2,.96)
 crate(b,.006,y,3.49,.891,.092);crate(b,-.171,y,4.223,.719,-.075)
 crate(b,.009,y+.64,3.508,.558,-.21)
 gull(b,-1.436,y+.426,5.376,.48,.498,false)
 b.cy(-1.505,y+1.042,3.028,.057,.094,2.403,teal,9).cy(-1.505,y+2.221,3.028,.149,.143,.103,navy,9)
 b.b(-1.505,y+2.391,3.028,.201,.304,.202,brass)
 b.cy(-1.505,y+2.619,3.028,.041,.246,.188,teal,7)
}
function clocktower(b,x,y,z,s,c){
 b.at(x,y,z,-.25,()=>{
  b.b(0,1.971,0,1.622,4.101,1.622,c)
  b.b(0,4.105,0,1.968,.193,1.968,ivory).cy(0,5.14,0,.122,1.534,1.921,navy,4,PI/4).s(0,6.196,0,.189,.239,.189,brass)
  for(let i=0;i<4;i++)b.at(0,0,0,i*PI/2,()=>{
   b.b(-.751,1.99,.8,.131,4,.127,ivory)
   b.b(0,2.396,.83,1.687,.139,.156,ivory)
   b.cy(0,3.238,.856,.62,.62,.138,brass,24,[PI/2,0,0])
   b.cy(0,3.238,.949,.535,.535,.063,ivory,24,[PI/2,0,0])
   for(let j=0;j<12;j++)b.at(0,3.238,1,[0,0,TAU*j/12],()=>b.b(0,.441,0,.034,.067,.026,navy))
   b.rod([0,3.238,1.047],[-.12,3.509,1.047],.047,navy)
   b.rod([0,3.238,1.042],[.358,3.108,1.042],.037,navy)
   windowOn(b,0,1.395,.815,.546,.791,true,teal)
  })
 },s)
}
function scope(b,x,y,z,s,anim){
 b.at(x,y,z,0,()=>{
  b.cy(0,1.152,0,1.34,1.537,2.311,ivory,16)
  b.cy(0,2.304,0,1.448,1.477,.255,brass,16)
  b.cy(0,.231,0,1.565,1.577,.422,teal,16)
  for(let i=0;i<10;i++)b.at(0,1.42,0,TAU*i/10,()=>windowOn(b,0,0,1.398,.353,.822,true,teal,false))
 },s)
 let dome=new Build()
 dome.s(0,0,0,1.369,1.422,1.369,teal)
 dome.b(0,.7,.41,.801,1.46,1.7,navy)
 dome.at(0,.42,.19,[-.702,0,0],()=>{
  for(let [z,l,r,c] of [[1.55,2.716,.322,brass],[2.85,.668,.472,navy],[3.253,.179,.483,brass],[3.361,.052,.389,0x77bbe1]])dome.cy(0,0,z,r,r,l,c,16,[PI/2,0,0])
 })
 anim.push((p,hooks)=>{let o=dome.done(group(p,x,y+2.44*s,z,0,s));hooks.push(t=>o.rotation.y=-.82+.702*Math.sin(t*.288))})
}
export function crane(b,x,y,z,s){
 b.at(x,y,z,-.6,()=>{
  b.cy(0,.402,0,1.251,1.381,.815,slate)
  b.cy(0,1.299,0,.363,.737,.978,brass,8)
  for(let j of [-1,1]){
   b.rod([0,1.11,.352*j],[0,3.992,.352*j],.116,brass)
   b.rod([0,2.192,.339*j],[0,4.86,2.871+.301*j],.103,brass)
  }
  b.b(0,3.01,0,1.187,.246,1.541,brass)
  b.b(0,3.558,0,.983,.841,.978,teal).b(0,3.711,0,1.04,.392,1.018,glass)
  b.b(0,4.012,0,1.117,.144,1.104,brass)
  b.b(0,3.697,1.481,.439,.262,4.236,brass,[-.722,0,0])
  b.rod([0,3.053,-.649],[0,5.042,.081],.061,navy).rod([0,5.042,.081],[0,5.109,2.977],.038,navy)
  b.rod([0,5.077,2.877],[0,2.522,2.877],.028,ink)
  crate(b,0,1.85,2.88,1,.1)
 },s)
}
export function landform(b,r,x,y,z,w,d,height,cl,full=true){
 const n=full?30:11
 const pts=Array.from({length:n},(_,i)=>{
  let a=TAU*i/n,rad=r.r(.929,1.079)
  return [Math.cos(a)*w*rad,Math.sin(a)*d*rad]
 })
 const row=(m,h,a=0)=>pts.map(([X,Z])=>[x+X*m,y+h+a*r(),z+Z*m])
 const top=height,rock=new T.Color(cl.rock)
 const levels=full?[row(1.138,-.381),row(1.081,.122,.046),row(.99,.236,.073),row(.937,top-.266,.038),row(.946,top-.151),row(.881,top)]:[row(1.066,-.341),row(.966,top-.18),row(.89,top)]
 const colors=full?[0xbb8656,0xffcf87,rock,0x808e4e,cl.grass,cl.grass]:[rock,cl.grass,cl.grass]
 b.bands(levels,(i,j)=>i===2&&full?rock.clone().multiplyScalar(.799+.219*Math.sin(j*3)):colors[i])
 if(full)for(let i=0;i<40;i++){
  const a=r()*TAU,u=r.r(.164,.619)
  b.s(x+Math.cos(a)*w*1.015,.113+r()*.074,z+Math.sin(a)*d*1.013,u*1.11,u*1.054,u,rock.clone().multiplyScalar(r.r(.64,1.36)),a,0)
 }
}
export function island(scene,id=0,clId=moods[id]){
 const cl=climates[clId],snow=clId===3,lit=[2,4].includes(clId)
 const rand=rng(662+id*783),b=new Build(),e=new Build(),anim=[],hooks=[]
 const g=group(scene),y=1.064
 landform(b,rand,0,0,0,5.522,3.782,y,cl,true)
 // Shallow highland with rock, pines and a single distinctive port landmark.
 const hill=1.625
 landform(b,rand,.945,.153,-.779,2.473,2.012,hill-.153,cl,false)
 const type=['light','mill','clock','crane','light','atlas','relay','clock','scope','fountain','bridge','radio','light'][id]
 if(type==='fountain')fountain(b,anim,hill)
 if(type==='atlas')atlas(b,anim,hill)
 if(type==='relay')semaphore(b,e,hill)
 if(type==='bridge')iceBridge(b,hill)
 if(type==='radio')transmitter(b,anim,hill)
 if(type==='light')beacon(b,e,1.131,hill,-.794,.969,id===12?brass:id===4?teal:coral,anim,lit)
 if(type==='mill')mill(b,1.045,hill,-.866,1.186,anim,lit)
 if(type==='clock')clocktower(b,1.174,hill,-.899,1.016,id===2?teal:coral)
 if(type==='crane')crane(b,1.395,hill,-.892,1.153)
 if(type==='scope')scope(b,1.131,hill,-.791,1.168,anim)
 const roof=snow?0xe4eefc:id%3===1?teal:coral
 cottage(b,-1.868,y,.156,-.241,1.072,0xfadba2,roof,lit,true)
 cottage(b,3.106,y,.792,.285,.674,[0xe9a446,0xcb6442,0x63aaa0][id%3],snow?0xfcf6e6:0x2a7186,lit)
 flag(b,-3.119,y,1.718,.781,coral)
 for(let [x,z,s] of [[-4.049,-.422,1.211],[-3.427,-1.628,1.412],[-2.125,-2.582,1.082],[-.553,-2.822,1.346],[.848,-2.958,1.47],[2.287,-2.28,1.287],[3.942,-.737,1.512],[4.375,.364,.87],[2.657,-1.19,1.36],[-3.726,.839,.768]]){
  let col=rand.pick(cl.trees)
  let fn=snow||id!==7&&rand()<.665?pine:tree
  fn(b,x,y-.107,z,s*rand.r(.79,1.106),rand()*TAU,col,snow)
 }
 for(let i=0;i<30;i++){
  let a=rand()*TAU,x=4.503*Math.cos(a),z=3.033*Math.sin(a)
  if(x>-1.77&&x<.8&&z>0)continue
  shrub(b,x,y,z,rand.r(.57,1.213),rand.pick(cl.trees),a)
 }
 for(let i=0;i<9;i++)b.cy(.124+Math.sin(i*.22)*.815,y+.032,2.627-i*.256,.262,.291,.089,0xf6d69a,7,.7*i)
 for(let i=0;i<54;i++){
  let x=rand.r(-4,3.958),z=rand.r(1.226,2.979)
  if((x>-1.784&&x<.716)||x*x*.052+z*z*.084>.935)continue
  b.s(x,y+.085,z,.091,.112,.087,rand.pick([0xfef4bf,brass,coral]),0,0)
 }
 fence(b,[[.75,y,2.517],[1.67,y,2.517],[2.618,y,2.303],[3.42,y,2.108]])
 fence(b,[[-3.707,y,1.386],[-3.064,y,1.971],[-2.225,y,2.389],[-1.577,y,2.607]])
 jetty(b,y,lit)
 // Lantern strung over the path to the landing
 let from=[-3.1,y+1.91,1.746],to=[1.535,y+2.188,1.74]
 b.rod([1.535,y,1.74],to,.053,beam)
 rope(b,from,to,.49,navy,.017,14)
 for(let i=1;i<11;i++){
  let t=i/11,x=lerp(from[0],to[0],t),fy=lerp(from[1],to[1],t)-.49*t*(1-t)*4
  b.tri([x-.146,fy,1.757],[x+.156,fy+.011,1.754],[x+.023,fy-.345,1.679],[coral,ivory,teal,brass][i%4])
 }
 b.done(g);if(e.v.length)e.done(g,false)
 anim.forEach(a=>a(g,hooks))
 for(const [x,z,w,d] of [[0,-.304,12.92,8.719],[-.58,3.42,3.491,5.896]])glow(g,x,.066,z,w,d,0x083958,.65,true)
 if(lit){
  glow(g,-1.5,3.449,3.087,2.4,2.4,0xffad41,.98)
  for(let [x,z] of [[-1.65,1.318],[3.52,1.605]])glow(g,x,2.053,z,2.048,1.91,0xff9b36,.62)
 }
 return {g,update:(t)=>hooks.forEach(f=>f(t))}
}

