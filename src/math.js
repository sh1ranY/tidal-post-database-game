export const PI=Math.PI,TAU=2*PI;
export const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
export const lerp=(a,b,f)=>a+(b-a)*f;
export const damp=(v,w,f,t)=>lerp(v,w,1-Math.exp(-f*t));
export const smooth=(t)=>clamp(t)**2*(3-2*clamp(t));
export const roll=(i,s)=>(i%s+s)%s;
export function rng(seed=123){
 let a=seed | 0
 const r=()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}
 r.r=(a,b)=>lerp(a,b,r())
 r.int=(a,b)=>Math.floor(r.r(a,b+1))
 r.pick=q=>q[Math.floor(r()*q.length)]
 r.shuffle=list=>{let a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[j],a[i]]=[a[i],a[j]]};return a}
 return r
}
export const pad=(n)=>String(n).padStart(2,'0')
export const sum=(arr)=>arr.reduce((a,b)=>a+b,0)
export const unique=(a)=>[...new Set(a)]
export const range=(n,fn=(i)=>i)=>Array.from({length:n},(_,i)=>fn(i))

