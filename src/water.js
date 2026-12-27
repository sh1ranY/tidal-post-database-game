import * as T from 'three'
import {V,Build,group,glow} from './model.js'
import {PI,TAU,rng,lerp,clamp} from './math.js'
const seaFrag=`
 varying vec3 p; varying vec4 clip;
 uniform float time,travel,reflectiveness;
 uniform sampler2D mirrored;
 uniform vec3 tint,shallow,haze;
 uniform vec4 coast;
 uniform vec3 hull;
 float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
 }
 float noise(vec2 u){
  vec2 ip=floor(u),fp=fract(u);
  fp=fp*fp*(3.-2.*fp);
  return mix(mix(hash(ip),hash(ip+vec2(1,0)),fp.x),mix(hash(ip+vec2(0,1)),hash(ip+vec2(1)),fp.x),fp.y);
 }
 void main(){
  vec2 uv=p.xz-vec2(0.,travel);
  float t=time;
  float dist=length(p-cameraPosition);
  vec3 eye=normalize(cameraPosition-p);
  float coastD=length((p.xz-coast.xy)/coast.zw);
  float a=noise(uv*vec2(.54,1.34)+vec2(t*.133,t*.22));
  float b=noise(uv*vec2(1.61,5.465)+vec2(t*.182,-t*.497));
  float v=noise(uv*vec2(.171,.236)+.28*a+vec2(t*-.093,0.));
  float band=(a+b*.18)*.5;
  float d=coastD+a*.058+.023*sin(uv.x*3.24+t*.99);
  float shore=1.-smoothstep(.856,1.82,d);
  float near=1.-smoothstep(.083,.61,eye.y);
  float strength=1.-smoothstep(32.,64.,dist);
  float ripple=.183*v+.079*floor(a*4.)/3.+.047*floor(b*3.)/2.;
  vec3 water=mix(tint,shallow,clamp(ripple+.686*shore+.013,0.,1.));
  water*=.937-.34*eye.y;
  water=mix(water,haze,.17*near+.025);
  vec2 coords=clip.xy/clip.w*.5+.5;
  vec2 reflected=vec2(1.-coords.x,coords.y)+vec2(b-.5,(a+b-.995)*1.15)*.022;
  vec3 reflection=texture2D(mirrored,clamp(reflected,.005,.995)).rgb;
  float ink=smoothstep(.06,.5,length(haze-reflection));
  float fre=(.18+.25*ink)*(.96-.34*eye.y);
  water=mix(water,reflection*vec3(.73,.97,1.),reflectiveness*fre*(.51+.49*ink));
  
  float ring=abs(d-1.16-.014*sin(t*1.55+2.*p.x));
  float edge=1.-smoothstep(.006,.028,ring);
  float brk=1.-smoothstep(.002,.013,abs(d-1.283-.008*sin(t*2.+p.z*9.)));
  float white=edge*smoothstep(.28,.68,b)+brk*smoothstep(.37,.72,a);
  float gloss=smoothstep(.449,.473,band)*smoothstep(.56,.69,b);
  float sheen=smoothstep(.86,.93,noise(uv*vec2(.99,8.4)+vec2(t*.26,.674*t)))*smoothstep(.45,.77,a);
  float spark=(gloss+sheen*.87)*strength;
  float sun=pow(clamp(dot(eye.xz,normalize(vec2(-.49,1.))),0.,1.),22.);
  water+=shallow*.124*sun;
  water=mix(water,vec3(.917,1.,.981),clamp(white*.74*strength+spark*.391+spark*sun*.37,0.,.92));
  vec2 ds=p.xz-hull.xy;
  vec2 axis=vec2(sin(hull.z),cos(hull.z));vec2 q=vec2(dot(ds,vec2(axis.y,-axis.x)),dot(ds,axis));
  float f=length(q/vec2(1.11,2.336))+.142*b;
  water=mix(water,vec3(.92,.999,1.),.764*(1.-smoothstep(.015,.068,abs(f-1.057)))*smoothstep(.28,.59,a+b*.21));
  water=mix(water,haze,smoothstep(26.,124.,dist)*.947);
  gl_FragColor=vec4(water,1.);
  #include <colorspace_fragment>
 }`
const skyFrag=`
 uniform vec3 top,bottom;
 varying vec3 direction;
 void main(){
  vec3 v=normalize(direction);
  float h=smoothstep(-.032,.151,v.y);
  vec3 c=mix(bottom,top,h);
  float d=dot(v,normalize(vec3(.66,.278,-1.)));
  c+=vec3(.28,.183,.038)*pow(max(0.,d),16.);
  c+=vec3(.54,.473,.26)*smoothstep(.996,.9968,d);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`
const val=value=>({value}), color=()=>val(new T.Color())
export function environment(scene){
 const su={top:color(),bottom:color()}
 const sky=new T.Mesh(new T.SphereGeometry(164,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:su,vertexShader:`varying vec3 direction;void main(){ direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,fragmentShader:skyFrag}))
 sky.renderOrder=-4;scene.add(sky)
 const wu={mirrored:val(null),reflectiveness:val(0),time:val(0),travel:val(0),tint:color(),shallow:color(),haze:color(),coast:val(new T.Vector4(4,0,5.53,3.825)),hull:val(new T.Vector3())}
 const ocean=new T.Mesh(new T.PlaneGeometry(326,326,1,1),new T.ShaderMaterial({uniforms:wu,vertexShader:`varying vec3 p; varying vec4 clip;void main(){vec4 wp=modelMatrix*vec4(position,1.0);p=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp; clip=gl_Position;}`,fragmentShader:seaFrag}))
 ocean.rotation.x=-PI/2;ocean.position.z=1;scene.add(ocean)
 const b=new Build(),r=rng(201)
 for(let i=0;i<22;i++){
  const x=r.r(-84,84),y=r.r(3.4,15.55),z=r.r(-77,-35)
  let size=r.r(.81,2.63)
  for(let j=-2;j<=2;j++){
   let s=size*(1.44-Math.abs(j)*.375)*r.r(.742,1.186)
   let X=x+j*size*1.505
   b.s(X,y+s*.265,z,1.946*s,.786*s,1.343*s,0xfffaec,0,1)
  }
 }
 const clouds=b.done(scene,false);clouds.castShadow=false
 const st=new Build()
 for(let i=0;i<240;i++){
  let s=r.r(.039,.178)
  st.s(r.r(-83,83),r.r(1,48),r.r(-77,-32),s,s,.07,0xffeac1,0,0)
 }
 const stars=st.done(scene,false)
 const moon=glow(scene,25,4.288,-51,20,20,0xffecdb,.632)
 const ball=new Build();ball.s(25,4.288,-51,2.44,2.44,2.44,0xfff4ba)
 const moonball=ball.done(scene,false);moonball.material=moonball.material.clone()
 return {wu,sky,clouds,ocean,set(cl,clId){
  wu.tint.value.setHex(cl.sea);wu.shallow.value.setHex(cl.foam);wu.haze.value.setHex(cl.haze)
  su.top.value.setHex(cl.sky);su.bottom.value.setHex(cl.air)
  clouds.visible=clId!==4;moonball.material.fog=false
  stars.visible=moon.visible=moonball.visible=clId===4
 },update(t,ship,distance=0){
  wu.time.value=t;wu.travel.value=distance%2048;wu.hull.value.set(ship.position.x,ship.position.z,ship.rotation.y)
  clouds.position.x=Math.sin(t*.017)*15
 }}
}

