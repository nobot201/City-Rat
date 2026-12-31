// Street clutter from NVIDIA SimReady (CC BY 4.0, adapted by Horrd). Runs last: it only fills spots that are still empty,
// takes nothing from the city's random stream, and keeps clear of routes, checkpoints and other props.
import {T,V,rnd,R,pick,keepSeed,prop,inst,grid,META,collider}from'./core.js';import {KERB,SIDE}from'./ground.js';import {CP,WAY}from'./level.js';import {groundAt}from'./phys.js';
const v=new V(),K=KERB;
// nothing solid within r of (x,z) between y0 and y1
const free=(x,z,r,y0=K+.05,y1=K+1)=>{for(let i=Math.floor((x-r)/2);i<=Math.floor((x+r)/2);i++)for(let j=Math.floor((z-r)/2);j<=Math.floor((z+r)/2);j++)for(const c of grid.get(i*4096+j)||[]){if(c.off||c.flat&&c.p.y+c.h.y<=K+.04)continue;for(const y of[y0,(y0+y1)/2,y1]){v.set(x,y,z).sub(c.p).applyQuaternion(c.qi);if(Math.hypot(Math.max(0,Math.abs(v.x)-c.h.x),Math.max(0,Math.abs(v.y)-c.h.y),Math.max(0,Math.abs(v.z)-c.h.z))<r)return false}}return true};
let near;const clear=(x,z,r)=>!(near.get(Math.floor(x)+','+Math.floor(z))||[]).some(q=>Math.hypot(q[0]-x,q[1]-z)<r);
const mark=(x,z)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=Math.floor(x+i)+','+Math.floor(z+j);(near.get(k)||near.set(k,[]).get(k)).push([x,z])}};
const put=(k,x,y,z,ry,s=1,o={})=>{prop(k,x,y,z,ry,s,o);mark(x,z)};
// walk from the pavement to the wall and stop d in front of it
const wall=(x,z,dx,dz,d)=>{for(let t=0;t<6;t+=.06)if(!free(x+dx*t,z+dz*t,.05,K+.25,K+.7)){t-=d;return t>.2?[x+dx*t,z+dz*t]:null}return null};
const lie=(k,x,z,r)=>{if(clear(x,z,.12)&&free(x,z,.06,K+.05,K+.2))put(k,x,K+r,z,rnd()*6,1,{rz:Math.PI/2})};
const DRK=0x9a9184;
function boxes(x,z,ry){if(!free(x,z,.5)||!clear(x,z,.75))return;put('nbx1',x,K,z,ry,.8,{solid:.95});if(rnd()<.6)prop(pick(['nbx2','nbx3']),x+R(-.06,.06),K+.415,z+R(-.06,.06),ry+R(-.4,.4),1);if(rnd()<.6)prop('nbx2',x+Math.cos(ry)*.55,K,z-Math.sin(ry)*.55,ry+R(-.5,.5),1.1);if(rnd()<.4)prop('nbagp',x-Math.cos(ry)*.45,K,z+Math.sin(ry)*.45,rnd()*6,.8)}
export function nv(){near=new Map();for(const k in inst)for(const i of inst[k]){v.setFromMatrixPosition(i.M);if(v.y<1.5&&v.y>-.5)mark(v.x,v.z)}keepSeed(5501,()=>{
const core=(x,z)=>Math.abs(x)<46&&z>-160&&z<12,key=[...CP.map(c=>[c.x??c.hx,c.z??c.hz]),...CP.map(c=>[c.hx,c.hz]),...WAY.map(w=>Array.isArray(w)?[w[0],w[2]]:[w.x??w.p?.x,w.z??w.p?.z])],ok=(x,z,r=1.7)=>!key.some(q=>Math.hypot(q[0]-x,q[1]-z)<r);
const cross=z=>SIDE.some(q=>Math.abs((Array.isArray(q)?q[0]:q)-z)<9.5);
// the avenue: rubbish put out along the kerb, things left by the shop walls
for(const s of[-1,1])for(let z=172;z>-286;z-=R(5,11)){if(cross(z)||!ok(s*10.2,z))continue;const a=rnd();if(a<.42)boxes(s*R(10.1,10.4),z,R(-.3,.3));else if(a<.8){const w=wall(s*11.4,z,s,0,.12);if(!w)continue;const x=w[0],W=s>0?0:Math.PI;
if(a<.54){if(free(x-s*.32,z,.3)&&clear(x-s*.3,z,.6)){put('nrec',x-s*.33,K,z,W+Math.PI/2,.9,{solid:.85});if(!core(x,z)&&free(x-s*.38,z+.9,.33))put('nwhl',x-s*.4,K,z+.9,-s*Math.PI/2,.95,{solid:.85})}}
else if(a<.66){if(free(x-s*.3,z,.24)&&clear(x-s*.3,z,.5)){put('nwet',x-s*.3,K,z,rnd()*6,1,{solid:.7});if(rnd()<.6&&free(x-s*.3,z+.7,.25))put('nmop',x-s*.32,K,z+.7,rnd()*6,1,{solid:.8})}}
else if(free(x-s*.25,z,.2)&&clear(x-s*.2,z,.7)){for(const q of[-.2,.22])put(pick(['nbeer','ncup','ncan']),x-s*R(.0,.1),K,z+q,rnd()*6)}}}
for(let i=0;i<230;i++){const s=pick([-1,1]),z=R(-284,176),x=s*(rnd()<.7?R(9.15,10.6):R(10.6,14));if(cross(z)&&rnd()<.5)continue;const k=pick(['ncan','ncup','ncup','nbeer','ncan']);lie(k,x,z,k=='nbeer'?.032:k=='ncan'?.033:.038)}
// side streets: bins and boxes by the walls, more towards the back
for(const q of SIDE){const c=Array.isArray(q)?q[0]:q;if(c<-280||c>190)continue;for(const e of[-1,1])for(const s of[-1,1])for(let x=24;x<118;x+=R(6,12)){const X=s*x,w=wall(X,c+e*6.6,0,e,.1);if(!w||!ok(X,w[1]))continue;const z=w[1],a=rnd(),hi=x>30;
if(a<.5&&hi){const n=1+(rnd()*3|0);for(let i=0;i<n;i++){const xx=X+i*.78;if(free(xx,z-e*.4,.34)&&clear(xx,z-e*.4,.55))put(rnd()<.7?'nwhl':'nrec',xx,K,z-e*.42,e>0?Math.PI:0,.95,{solid:.85})}}
else if(a<.7)boxes(X,z-e*.42,R(-.2,.2));
else if(a<.85&&free(X,z-e*.25,.2)&&clear(X,z-e*.2,.8)){put('npal',X,K+.03,z-e*.3,0,1,{rx:-e*1.32});collider(X,K+.4,z-e*.18,1.15,.78,.3)}
for(let i=0;i<2;i++){const k=pick(['ncan','ncup','nbeer']);lie(k,X+R(-3,3),c+e*R(5.2,7.6),.034)}}}
// the building site: stacked pallets, oil drums, a stepladder
const yard=(r,f)=>{for(let i=0;i<60;i++){const x=R(17.5,43),z=R(-59,-46);if(ok(x,z,2)&&free(x,z,r,K+.05,K+1.5)&&clear(x,z,r+.3)){const y=groundAt(x,z,K+.3);if(Math.abs(y-K)<.03){f(x,z);return}}}};
for(let j=0;j<3;j++)yard(.85,(x,z)=>{const n=2+j,a=R(-.2,.2);for(let i=0;i<n;i++)put('npal',x+R(-.03,.03),K+i*.212,z+R(-.03,.03),a+R(-.04,.04),1);collider(x,K+n*.106,z,1.16,n*.212,.78,{ry:a})});
for(let j=0;j<3;j++)yard(.4,(x,z)=>put('drum',x,K,z,rnd()*6,1,{solid:.85}));yard(.65,(x,z)=>put('nlad',x,K,z,R(-.5,.5),1,{solid:.6}));for(let j=0;j<4;j++)yard(.2,(x,z)=>put('nspr',x,K,z,rnd()*6));
})}
