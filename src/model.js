import * as T from 'three'
import {PI,TAU,clamp,rng,lerp} from './math.js'
export const navy=0x203d54, trim=0x365773, brass=0xf1af43, ivory=0xffefc6, wood=0xac673c, dark=0x774230, coral=0xe8492f, teal=0x218e89, glass=0x215370, ink=0x172e45
export const V=(...v)=>new T.Vector3(...v)
const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:.01,flatShading:true,side:T.DoubleSide})
const lightmat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const shapes=new Map()
function geom(k,fn){if(!shapes.has(k))shapes.set(k,fn());return shapes.get(k)}
const box=geom('box',()=>new T.BoxGeometry()), low=geom('ico',()=>new T.IcosahedronGeometry(1,0)), smooth=geom('smooth',()=>new T.IcosahedronGeometry(1,1))
const matrix=(x,y,z,rot=null,sx=1,sy=1,sz=1)=>{
 const m=new T.Matrix4()
 if(rot instanceof T.Quaternion)m.makeRotationFromQuaternion(rot)
 else if(typeof rot==='number')m.makeRotationY(rot)
 else if(rot)m.makeRotationFromEuler(new T.Euler(...rot))
 return m.scale(V(sx,sy,sz)).setPosition(x,y,z)
}
const push3=(a,v)=>a.push(v.x,v.y,v.z)
const yAxis=V(0,1,0),p=V()
export class Build{
 constructor(){this.m=new T.Matrix4(); this.v=[];this.c=[];this.i=[]}
 at(x,y,z,rot,fn,s=1){
  const old=this.m
  this.m=old.clone().multiply(matrix(x,y,z,rot,s,s,s))
  fn(this)
  this.m=old
  return this
 }
 add(g,m,h){
  const mat=this.m.clone().multiply(m),col=new T.Color(h),buf=g.attributes.position
  let i=this.v.length/3
  for(let j=0;j<buf.count;j++){
   p.fromBufferAttribute(buf,j).applyMatrix4(mat);push3(this.v,p);this.c.push(col.r,col.g,col.b)
  }
  if(g.index){for(const j of g.index.array)this.i.push(j+i)}
  else for(let j=0;j<buf.count;j++)this.i.push(i+j)
  return this
 }
 b(x,y,z,w,h,d,c,r=null){return this.add(box,matrix(x,y,z,r,w,h,d),c)}
 cy(x,y,z,rt,rb,h,c,n=12,r=null){
  const ratio=rt/Math.max(rb,.00001)
  const g=geom('y'+n+':'+ratio.toFixed(4),()=>new T.CylinderGeometry(ratio,1,1,n,1,false))
  return this.add(g,matrix(x,y,z,r,rb,h,rb),c)
 }
 rod(a,b,r,c,n=8){
  const A=V(...a), B=V(...b),vec=B.clone().sub(A),center=A.clone().lerp(B,.5)
  return this.cy(...center.toArray(),r,r,vec.length(),c,n,new T.Quaternion().setFromUnitVectors(yAxis,vec.normalize()))
 }
 ring(x,y,z,rad,tube,c,r=null,arc=TAU,n=24){
  const g=geom('r'+n+':'+(tube/rad).toFixed(3)+':'+arc.toFixed(3),()=>new T.TorusGeometry(1,tube/rad,6,n,arc))
  return this.add(g,matrix(x,y,z,r,rad,rad,rad),c)
 }
 s(x,y,z,rx,ry,rz,c,r=null,l=1){return this.add(l?smooth:low,matrix(x,y,z,r,rx,ry,rz),c)}
 tri(a,b,c,col){
  const j=this.v.length/3,t=new T.Color(col)
  for(const v of [a,b,c]){push3(this.v,p.set(...v).applyMatrix4(this.m));this.c.push(t.r,t.g,t.b)}
  this.i.push(j,j+1,j+2)
  return this
 }
 quad(a,b,c,d,col){return this.tri(a,b,c,col).tri(a,c,d,col)}
 // Stacked contours with independent vertex radii keep each coastline irregular.
 bands(rows,colors,cap=true){
  for(let j=1;j<rows.length;j++){
   let a=rows[j-1],b=rows[j]
   for(let l=0;l<a.length;l++){
    let r=(l+1)%a.length
    this.quad(a[l],b[l],b[r],a[r],typeof colors==='function'?colors(j-1,l):colors[j-1])
   }
  }
  if(cap){
   let top=rows.at(-1)
   let mid=top.reduce((v,point)=>v.add(V(...point)),V()).multiplyScalar(1/top.length).toArray()
   for(let l=0;l<top.length;l++)this.tri(top[l],mid,top[(l+1)%top.length],typeof colors==='function'?colors(rows.length-1,l):colors.at(-1))
  }
  return this
 }
 done(parent,lit=true){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.v,3))
  g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
  g.setIndex(this.i);g.computeVertexNormals();g.computeBoundingSphere()
  let m=new T.Mesh(g,lit?matte:lightmat);m.castShadow=m.receiveShadow=lit
  if(parent)parent.add(m)
  return m
 }
}
export function group(parent,x=0,y=0,z=0,rot=0,sc=1){
 const o=new T.Group();o.position.set(x,y,z);o.rotation.y=rot;o.scale.setScalar(sc);parent.add(o);return o
}
const textures=new Map(),planes=new Map()
function canvasMaterial(id,w,h,draw,opts={}){
 if(!textures.has(id)){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  textures.set(id,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,...opts}))
 }
 return textures.get(id)
}
export function sign(parent,id,draw,x,y,z,w,h,rot=0,options){
 const mat=canvasMaterial('sign'+id,512,256,draw,options), m=new T.Mesh(geom('plane',()=>new T.PlaneGeometry(1,1)),mat)
 m.position.set(x,y,z);m.rotation.y=rot;m.scale.set(w,h,1);parent.add(m);return m
}
export function glow(parent,x,y,z,w,h,c,opacity=1,flat=false){
 let key='dot'+c+opacity+flat
 let mat=canvasMaterial(key,128,128,ctx=>{
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffffff');g.addColorStop(.22,'#ffffffba');g.addColorStop(.6,'#ffffff42');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 },{opacity,color:c,blending:flat?T.NormalBlending:T.AdditiveBlending})
 if(!flat){
  if(!planes.has(key))planes.set(key,new T.SpriteMaterial({map:mat.map,opacity,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 }
 const o=flat?new T.Mesh(geom('plane',()=>new T.PlaneGeometry(1,1)),mat):new T.Sprite(planes.get(key))
 if(flat)o.rotation.x=-PI/2
 o.position.set(x,y,z);o.scale.set(w,h,1);parent.add(o);return o
}
export function envelope(b,x,y,z,w,h,r=0,base=ivory,stamp=coral){
 b.at(x,y,z,r,()=>{
  b.b(0,0,0,w,h,.06,base)
  b.rod([-w*.49,h*.45,.04],[0,-h*.07,.046],h*.045,dark,5)
  b.rod([w*.49,h*.45,.04],[0,-h*.07,.046],h*.045,dark,5)
  b.cy(0,-h*.07,.061,h*.15,h*.15,.035,stamp,9,[PI/2,0,0])
 })
}
export function buoy(b,x,y,z,s=1,c=coral){
 b.at(x,y,z,0,()=>{
  b.cy(0,.07,0,.22,.34,.16,navy).cy(0,.27,0,.135,.235,.32,c)
  b.cy(0,.29,0,.16,.192,.086,ivory).cy(0,.47,0,.06,.06,.22,brass)
  b.s(0,.61,0,.098,.1,.098,brass)
 },s)
}
export function life(b,x,y,z,r=0,s=1){
 b.at(x,y,z,r,()=>{
  b.ring(0,0,0,.24,.077,ivory)
  for(let i=0;i<4;i++)b.ring(0,0,0,.24,.08,coral,[0,0,i*PI/2-.28],.56,5)
 },s)
}
export function rope(b,a,d,amount,c=dark,r=.021,n=9){
 let p=a
 for(let i=1;i<=n;i++){
  const t=i/n,q=a.map((v,j)=>lerp(v,d[j],t)-(j===1?t*(1-t)*4*amount:0))
  b.rod(p,q,r,c,5);p=q
 }
}
export function crate(b,x,y,z,sc=1,rot=0,c=wood){
 b.at(x,y,z,rot,()=>{
  b.b(0,.36,0,.75,.68,.72,c)
  for(const i of [-1,1])b.b(i*.25,.36,0,.07,.705,.746,0xe3b173)
  b.b(0,.37,.37,.31,.2,.024,ivory).b(-.045,.34,.389,.16,.02,.012,navy)
  b.b(.08,.41,.389,.08,.06,.012,coral)
 },sc)
}
export function gull(b,x,y,z,s=1,rot=0,cap=true){
 b.at(x,y,z,rot,()=>{
  for(const j of [-1,1])b.s(.138*j,.046,.064,.109,.05,.152,brass)
  b.s(0,.33,-.045,.33,.341,.36,0xfff9dd).s(0,.65,.067,.36,.318,.343,0xfffbe8)
  b.s(0,.31,-.28,.17,.092,.26,0x6a92a3,[-.28,0,0])
  for(const j of [-1,1]){
   b.s(.315*j,.32,-.06,.072,.14,.24,0x789fae,[-.34,0,0])
   b.s(.159*j,.699,.355,.038,.054,.033,ink).s(.154*j,.718,.378,.012,.014,.014,0xffffff)
   b.s(.218*j,.607,.316,.055,.027,.026,0xff9679)
  }
  b.s(0,.62,.419,.105,.06,.121,0xf3a22d)
  b.ring(0,.468,-.003,.304,.055,coral,[PI/2,0,0])
  b.b(-.159,.357,.226,.1,.265,.04,coral,[.02,.09,-.32])
  if(cap)b.at(0,.92,.034,[0,0,-.13],()=>{
   b.cy(0,0,0,.233,.215,.09,navy).cy(0,.079,0,.242,.237,.079,ivory)
   b.s(0,.157,-.027,.309,.096,.292,0xf3ead2)
   b.s(0,-.016,.193,.225,.029,.188,navy)
   b.s(0,.063,.242,.049,.054,.021,brass)
  })
 },s)
}
export function wingBird(scene){
 const g=group(scene),a=new Build()
 a.s(0,0,0,.065,.065,.18,0xfffee9,null,0).s(0,.035,.13,.069,.066,.074,ivory,null,0).b(0,.03,.212,.037,.022,.08,brass)
 a.done(g)
 const wings=[]
 for(const j of [-1,1]){
  const b=new Build()
  b.tri([0,0,.103],[j*.34,.111,.007],[0,0,-.101],ivory).tri([0,0,-.101],[j*.34,.111,.007],[j*.33,.09,-.114],ivory)
  b.tri([j*.33,.09,-.114],[j*.34,.111,.007],[j*.615,.025,-.15],navy)
  wings.push(b.done(g))
 }
 return {g,wings}
}
export const paints=[
 [0xd54027,0x143650,0xffdf9e],[0x148484,0x163d58,0xf6d27a],[0xd09929,0x22405a,0xfff7d3],[0xda7190,0x583e64,0xfbedc9],[0x4945a1,0x182239,0xf5c157],[0x17516f,0x982839,0xffca68]
]

