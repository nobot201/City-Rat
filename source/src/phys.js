// solid world queries and the rat's own body: run, jump, grab ledges, climb, balance
import {T,V,COL,grid,HG,clamp,mix} from './core.js';import {floorH,hole} from './ground.js';
const a=new V(),b=new V(),c=new V(),d=new V(),n=new V();export const MOV=[];
export const near=(x,z)=>grid.get(Math.floor(x/HG)*4096+Math.floor(z/HG))||[];
const each=(x,z,f)=>{for(const o of near(x,z))if(!o.off)f(o);for(const o of MOV)if(!o.off&&Math.abs(x-o.p.x)<o.r+1&&Math.abs(z-o.p.z)<o.r+1)f(o)};
// highest surface at or below y
let hitC=null;export function groundAt(x,z,y,skip){const open=y<-.75||hole(x,z);let h=open?-1e3:floorH(x,z);hitC=null;each(x,z,o=>{if(o==skip||o.ghost)return;if(o.p.y-o.r>y)return;const t=rayDown(o,x,y,z);if(t!==null&&t>h){h=t;hitC=o}});return h}
export const groundCol=()=>hitC;
function rayDown(o,x,y,z){if(o.flat){if(Math.abs(x-o.p.x)>o.h.x||Math.abs(z-o.p.z)>o.h.z)return null;const t=o.p.y+o.h.y;return t<=y+1e-4?t:null}
a.set(x-o.p.x,y-o.p.y,z-o.p.z).applyQuaternion(o.qi);b.set(0,-1,0).applyQuaternion(o.qi);let t0=-1e9,t1=1e9;for(const k of['x','y','z']){if(Math.abs(b[k])<1e-6){if(Math.abs(a[k])>o.h[k])return null}else{let u=(-o.h[k]-a[k])/b[k],v=(o.h[k]-a[k])/b[k];if(u>v){const s=u;u=v;v=s}if(u>t0)t0=u;if(v<t1)t1=v}}if(t0>t1||t0<-1e-3)return null;return y-t0}
export function ray(ox,oy,oz,dx,dy,dz,L,r=0,ride=false){let best=L;const st=new Set(),m=Math.ceil(L/1)+1;for(let i=0;i<=m;i++)each(ox+dx*L*i/m,oz+dz*L*i/m,o=>st.add(o));for(const o of st){if(o.ghost||o.nocam&&!(ride&&o.moving&&!o.noman))continue;a.set(ox-o.p.x,oy-o.p.y,oz-o.p.z).applyQuaternion(o.qi);b.set(dx,dy,dz).applyQuaternion(o.qi);let t0=0,t1=best,ok=true;for(const k of['x','y','z']){const h=o.h[k]+r;if(Math.abs(b[k])<1e-6){if(Math.abs(a[k])>h){ok=false;break}}else{let u=(-h-a[k])/b[k],v=(h-a[k])/b[k];if(u>v){const s=u;u=v;v=s}if(u>t0)t0=u;if(v<t1)t1=v;if(t0>t1){ok=false;break}}}if(ok&&t0<best)best=t0}
if(dy<0&&oy>0){const t=(oy-.04)/-dy;if(t<best&&!hole(ox+dx*t,oz+dz*t))best=t}else if(dy>0&&oy<-.1){const t=(-.12-oy)/dy;if(t<best&&!hole(ox+dx*t,oz+dz*t))best=t}return best}
export function setPose(o,x,y,z,ry){if(ry!==undefined){o.q.setFromAxisAngle(a.set(0,1,0),ry);o.qi.copy(o.q).invert();o.flat=false}(o.dv=o.dv||new V()).set(x-o.p.x,y-o.p.y,z-o.p.z);o.p.set(x,y,z)}
export const RAD=.07;
// push a ball out of everything; returns contacts
const hits=[];export function resolve(p,r,skip){hits.length=0;for(let it=0;it<3;it++){let any=false;each(p.x,p.z,o=>{if(o.ghost||o==skip)return;if(Math.abs(p.y-o.p.y)>o.r+r)return;a.copy(p).sub(o.p).applyQuaternion(o.qi);b.set(clamp(a.x,-o.h.x,o.h.x),clamp(a.y,-o.h.y,o.h.y),clamp(a.z,-o.h.z,o.h.z));c.copy(a).sub(b);let l=c.length();if(l>r)return;if(l<1e-6){ // inside: leave by the nearest face
let bk='y',bv=1e9;for(const k of['x','y','z']){const v=o.h[k]-Math.abs(a[k]);if(v<bv){bv=v;bk=k}}c.set(0,0,0);c[bk]=Math.sign(a[bk])||1;l=-bv;n.copy(c)}else n.copy(c).divideScalar(l);n.applyQuaternion(o.q);const pen=r-l;if(pen>1e-5){p.addScaledVector(n,pen);any=true}hits.push({o,n:n.clone(),pen})});if(!any)break}return hits}
export const IN={x:0,y:0,jump:false,jp:0};
export class Body{constructor(){this.p=new V();this.v=new V();this.yaw=0;this.reset(0,0,0,0)}
reset(x,y,z,yaw){this.p.set(x,y,z);this.v.set(0,0,0);this.yaw=yaw;this.air=0;this.on=true;this.cl=null;this.man=null;this.jb=0;this.fall=y;this.ys=0;this.pitch=0;this.gc=null;this.bal=0;this.land=0;this.slip=0;this.stuck=0;this.noCl=0;this.up=0;this.fl=0;this.sticky=0;this.kite=null;this.gl=null;this.cx=this.cz=0}
step(dt,ix,iz,jump,held){ // ix,iz: wanted direction in the world, length up to 1
const p=this.p,v=this.v;this.jb=jump?.13:Math.max(0,this.jb-dt);this.noCl=Math.max(0,this.noCl-dt);this.land=Math.max(0,this.land-dt*4);this.ys*=Math.exp(-14*dt);const il=Math.hypot(ix,iz);
if(this.man){const m=this.man;m.t+=dt/m.d;const t=Math.min(1,m.t),u=t<.62?t/.62:1,w=t<.45?0:(t-.45)/.55;p.set(mix(m.a.x,m.b.x,w*w*(3-2*w)),mix(m.a.y,m.b.y,1-(1-u)**2),mix(m.a.z,m.b.z,w*w*(3-2*w)));if(m.o&&m.o.dv&&m.o.moving){m.b.add(m.o.dv);m.a.add(m.o.dv)}if(t>=1){this.man=null;this.on=true;this.air=0;v.set(ix*2,0,iz*2);this.fall=p.y}return}
if(this.gl||this.cl)this.cx=this.cz=0;if(this.gl)return this.glide(dt,ix,iz,il);if(this.kite)this.noCl=.1;
if(this.cl)return this.climb(dt,ix,iz,il);
const sp=this.speed||3.25,wet=this.slip>0,acc=this.on?(wet?5:26):9;let tx=ix*sp,tz=iz*sp;const k=this.fl>0?(this.fl-=dt,0):1-Math.exp(-acc*dt);v.x+=(tx-v.x)*k;v.z+=(tz-v.z)*k;
if(this.push){v.x+=this.push.x*dt;v.z+=this.push.z*dt}
if(il>.1){let e=Math.atan2(ix,iz)-this.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));this.yaw+=e*(1-Math.exp(-(this.on?13:6)*dt))}
if(this.jb>0&&(this.on||this.air<.11)&&!this.jumped){v.y=3.95+Math.max(0,this.gc&&this.gc.moving&&this.gc.vy||0);this.on=false;this.jumped=true;this.air=.2;this.jb=0;this.ev='jump';this.fall=p.y;if(this.gc&&this.gc.spring)v.y=this.gc.spring}
v.y-=(v.y>0&&!held&&!(this.gc&&this.gc.spring)?19:11.2)*dt;if(v.y<-22)v.y=-22;
const ox=p.x,oy=p.y,oz=p.z;p.addScaledVector(v,dt);const was=this.on;if(!was&&!this.over&&(this.cx||this.cz)){p.x+=this.cx*dt;p.z+=this.cz*dt}
if(was&&this.gc&&this.gc.dv&&this.gc.moving)p.add(this.gc.dv);
// ball at body height; low lips are walked over, everything else pushes back
b.set(p.x,p.y+RAD+.012,p.z);const bxx=b.x,bzz=b.z;d.copy(b);const H=resolve(d,RAD);let wall=null,side=0;let fx=d.x,fz=d.z;const fy=d.y;
for(const h of H){if(h.n.y>.55)continue;if(h.n.y<-.5){if(v.y>0)v.y=0;continue}side=1;if(!wall||h.pen>wall.pen)wall=h}
if(was&&!side){fx=bxx;fz=bzz}let gy,gc;
if(wall&&il>.2){const ahead=.13,gx=p.x+ix/il*ahead,gz=p.z+iz/il*ahead,dt2=wall.n.x*ix+wall.n.z*iz;
 if(dt2<-.15){
 // step up small things
 const g2=groundAt(gx,gz,p.y+.175),g3=hitC;if(was&&g2>p.y+.015&&g2<=p.y+.172&&free(gx,g2,gz)){this.ys+=p.y-g2;p.x=ox+ix*sp*dt;p.z=oz+iz*sp*dt;p.y=g2;v.y=0;this.gc=g3;this.on=true;this.fall=g2;return}
 // climb what can be climbed
 if(wall.o.climb&&this.noCl<=0&&Math.abs(wall.n.y)<.5&&(dt2/il<-.45)){this.cl={o:wall.o,n:wall.n.clone().setY(0).normalize()};v.set(0,0,0);this.on=false;this.ev='grab';return}
 // haul up over an edge within reach
 if(!was||this.stuck>.12){const lim=was?.34:.36;if(v.y<2.4){for(const pr of[.17,.12]){const mx=p.x-wall.n.x*pr,mz=p.z-wall.n.z*pr,g=groundAt(mx,mz,p.y+lim),o=hitC;if(g>p.y+.1&&g<=p.y+lim&&(!o||!o.noman)&&free(mx,g,mz)){this.man={a:p.clone(),b:new V(mx,g,mz),t:0,d:.2+.3*(g-p.y),o};this.yaw=Math.atan2(-wall.n.x,-wall.n.z);this.ev='mantle';v.set(0,0,0);return}}}}this.stuck+=dt}}else this.stuck=0;
if(side){const nx=wall.n.x,nz=wall.n.z,vn=v.x*nx+v.z*nz;if(vn<0){v.x-=vn*nx;v.z-=vn*nz}}
p.x=fx;p.z=fz;gy=groundAt(p.x,p.z,p.y+(was?.17:.10));gc=hitC;if(!was&&fy-RAD-.012>p.y+.002&&v.y<=0&&H.some(h=>h.n.y>.55))gy=Math.max(gy,fy-RAD-.012);
const snap=was&&v.y<=.01?.14:0;if(v.y<=.01&&p.y<=gy+snap){const imp=-v.y;if(!was){this.landV=imp;this.fl=0;this.land=Math.min(1,imp/6);this.ev='land';this.drop=gc&&gc.soft?0:this.fall-gy}else if(Math.abs(gy-p.y)>.03)this.ys+=p.y-gy;p.y=gy;v.y=0;this.on=true;this.air=0;this.jumped=false;this.gc=gc;this.fall=gy}else{this.on=false;this.air+=dt;if(p.y>this.fall)this.fall=p.y}
// pitch from the slope underfoot
if(this.on){const f=.11,s=Math.sin(this.yaw),q=Math.cos(this.yaw);const h1=groundAt(p.x+s*f,p.z+q*f,p.y+.16),h0=groundAt(p.x-s*f,p.z-q*f,p.y+.16);let t=Math.atan2(clamp(h1-h0,-.24,.24),2*f);if(Math.abs(h1-p.y)>.16||Math.abs(h0-p.y)>.16)t*=.3;this.pitch+=(-t-this.pitch)*(1-Math.exp(-12*dt))}else this.pitch+=(clamp(-v.y*.12,-.55,.5)-this.pitch)*(1-Math.exp(-7*dt));
// narrow lines: small sway that has to be steered against
const rail=this.on&&this.gc&&this.gc.rail;if(rail){this.bal+=dt;a.set(1,0,0).applyQuaternion(this.gc.q);if(this.gc.h.x>this.gc.h.z)a.set(0,0,1).applyQuaternion(this.gc.q);const w=(Math.sin(this.bal*1.9)+.6*Math.sin(this.bal*3.3+1))*this.gc.rail*(this.on?1:0);p.x+=a.x*w*dt;p.z+=a.z*w*dt;b.copy(p).sub(this.gc.p);this.lean=w*3+b.dot(a)*6;const off=b.dot(a);p.addScaledVector(a,-off*dt*(il<.1?1.6:1.1))}else{this.bal=0;this.lean=0}
if(!isFinite(p.x+p.y+p.z)){p.set(ox,oy,oz);v.set(0,0,0)}}
climb(dt,ix,iz,il){const C=this.cl,o=C.o,p=this.p,w=C.n;// up when steering into the surface, sideways otherwise
if(o.dv&&o.moving)p.add(o.dv);const into=-(ix*w.x+iz*w.z),tx=-w.z,tz=w.x,lat=ix*tx+iz*tz;let up=Math.abs(into)>.3?Math.sign(into):0;const S=1.35;
if(this.jb>0){this.cl=null;this.jb=0;this.jumped=true;this.air=.2;this.noCl=.28;const out=into>.4?1.4:2.4;this.v.set(w.x*out+tx*lat*1.6,into>.4?3.4:3.5,w.z*out+tz*lat*1.6);if(into<=.4)this.yaw=Math.atan2(this.v.x,this.v.z);this.ev='jump';this.fall=p.y;return}
const mv=this.cv=this.cv||new V();mv.lerp(b.set(lat*S*.8,up*S,0),1-Math.exp(-14*dt));a.set(p.x+tx*mv.x*dt-o.p.x,p.y+.07+mv.y*dt-o.p.y,p.z+tz*mv.x*dt-o.p.z).applyQuaternion(o.qi);const wx=Math.abs(b.set(tx,0,tz).applyQuaternion(o.qi).x)>.5?'x':'z',wo=wx=='x'?'z':'x';const lim=Math.max(0,o.h[wx]-.02);a[wx]=clamp(a[wx],-lim,lim);b.set(w.x,0,w.z).applyQuaternion(o.qi);const sg=Math.sign(b[wo])||1;a[wo]=sg*(o.h[wo]+.012);const top=o.h.y-a.y;
c.copy(a).applyQuaternion(o.q).add(o.p);p.set(c.x,c.y-.07,c.z);this.yaw=Math.atan2(-w.x,-w.z);this.fall=p.y;this.up=mv.y;
if(top<.10){const mx=p.x-w.x*(.15+Math.min(.12,o.h[wo]*2)),mz=p.z-w.z*(.15+Math.min(.12,o.h[wo]*2));let g=groundAt(mx,mz,p.y+.42),q=hitC;if(g<p.y-.1){g=groundAt(p.x-w.x*.02-w.x*o.h[wo],p.z-w.z*.02-w.z*o.h[wo],p.y+.42);if(up>0&&g>p.y-.1&&!o.noTop){this.cl=null;this.man={a:p.clone(),b:new V(p.x-w.x*(o.h[wo]+.012),g,p.z-w.z*(o.h[wo]+.012)),t:0,d:.25,o:hitC};this.ev='mantle';return}}
 else if(up>0&&free(mx,g,mz)){this.cl=null;this.man={a:p.clone(),b:new V(mx,g,mz),t:0,d:.3,o:q};this.ev='mantle';return}
 const m=o.h.y-.10;if(a.y>m){const e=a.y-m;p.y-=e;this.cv.y=Math.min(0,this.cv.y)}}
if(up<0){const g=groundAt(p.x+w.x*.09,p.z+w.z*.09,p.y+.12);if(p.y<=g+.02){this.cl=null;this.noCl=.35;p.x+=w.x*.09;p.z+=w.z*.09;p.y=g;this.on=true;this.jumped=false;this.air=0;return}if(a.y<-o.h.y+.06){this.cl=null;this.noCl=.3;p.x+=w.x*.07;p.z+=w.z*.07;this.on=false;return}}}
}
const q0=new V();export function free(x,y,z){q0.set(x,y+RAD+.02,z);let ok=true;each(x,z,o=>{if(!ok||o.ghost||Math.abs(q0.y-o.p.y)>o.r+.2)return;a.copy(q0).sub(o.p).applyQuaternion(o.qi);const dx=Math.max(0,Math.abs(a.x)-o.h.x),dy=Math.max(0,Math.abs(a.y)-o.h.y),dz=Math.max(0,Math.abs(a.z)-o.h.z);if(dx*dx+dy*dy+dz*dz<.055*.055)ok=false});return ok}
