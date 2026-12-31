// ---------------- the rat: a real skeleton, planted feet, a tail that drags and a coat of fur
import {T,V,tex,LOW,scene,lin,patch,clamp,smooth,mix as mixn} from './core.js';
const RS=3.2,flat0=()=>0;export const tomb={side:1};let ratGeo=null;let ground=flat0;
// joints in model units: name, parent, x, y, z
const TAILN=9,JT=[['hips',-1,0,.0185,.010],['sp1',0,0,.0205,.022],['sp2',1,0,.019,.033],['chest',2,0,.0165,.042],['neck',3,0,.0172,.0505],['head',4,0,.0175,.0565]];
const tailY=z=>z>-.012?mixn(.0068,.0125,clamp((z+.012)/.012,0,1)):.0008+.006*Math.pow(clamp((z+.074)/.062,0,1),1.5);
for(let i=0;i<TAILN;i++){const z=-.001-i*.0081;JT.push(['t'+i,i?JT.length-1:0,0,tailY(z),z])}
const LEGS=[];for(const s of[1,-1])for(const f of[0,1]){const b=JT.length,L=f?[[.0072,.0135,.0425],[.0080,.0072,.0385],[.0076,.0030,.0450],[.0076,0,.0505]]:[[.0085,.0160,.0110],[.0098,.0092,.0170],[.0086,.0030,.0112],[.0086,0,.0180]];
JT.push(['u',f?3:0,s*L[0][0],L[0][1],L[0][2]],['l',b,s*L[1][0],L[1][1],L[1][2]],['f',b+1,s*L[2][0],L[2][1],L[2][2]]);LEGS.push({s,f,b,ball:new V(s*L[3][0],0,L[3][2]),A:new V(s*L[0][0],L[0][1],L[0][2]),K:new V(s*L[1][0],L[1][1],L[1][2]),F:new V(s*L[2][0],L[2][1],L[2][2])})}
let furGeo=null;export function loadRat(d){const g=new T.BufferGeometry();
// leaner rump, a dip behind the shoulders, bigger ears
{const P=d.position=Array.from(d.position);for(let i=0;i<P.length;i+=3){let x=P[i],y=P[i+1],z=P[i+2];const ear=smooth(.0215,.0245,y)*smooth(.0465,.049,z)*(1-smooth(.0565,.0585,z))*smooth(.002,.0045,Math.abs(x));if(ear>0){const k=.42*ear;x+=(x-Math.sign(x)*.0052)*k;y+=(y-.0222)*k*1.15;z+=(z-.0525)*k*.6}else{const b=smooth(-.004,.006,z)*(1-smooth(.022,.044,z))*smooth(.0045,.010,y);x*=1-.13*b;y-=(y-.008)*.10*b*smooth(.012,.03,z+.012);const w=Math.exp(-((z-.034)**2)/6e-5)*smooth(.008,.016,y);x*=1-.07*w;y-=.0010*w}P[i]=x;P[i+1]=y;P[i+2]=z}}
for(const[k,n]of[['position',3],['normal',3],['uv',2]])g.setAttribute(k,new T.Float32BufferAttribute(d[k],n));g.setIndex(d.index);ratGeo=g;
const p=ratGeo.attributes.position,n=p.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4),fm=new Float32Array(n),chain=[];for(let i=TAILN-1;i>=0;i--)chain.push(6+i);chain.push(0,1,2,3,4,5);
const segD=(x,y,z,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(y-a.y)*dy+(z-a.z)*dz)/(dx*dx+dy*dy+dz*dz),0,1);return Math.hypot(x-a.x-dx*t,y-a.y-dy*t,z-a.z-dz*t)};
for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),W={};const add=(b,w)=>{if(w>.004)W[b]=(W[b]||0)+w};
 // legs
 let lw=0;const L=LEGS.find(l=>l.s==(x>=0?1:-1)&&l.f==(z>.031?1:0)),ax=Math.abs(x);
 {const gate=L.f?smooth(.0335,.0365,z)*smooth(.0585,.0555,z):smooth(.0035,.0075,z)*smooth(.0262,.0232,z);lw=(y<.0042?1:smooth(L.f?.0098:.0105,.0048,y)*smooth(.0015,.0042,ax))*(y<.0036&&z>.0&&z<.058?1:gate);
 const inside=y<.0042&&z<.002?0:1;lw*=inside;if(z<.0015)lw=0;
 // the haunch and shoulder muscle rides with the thigh
 const mus=(L.f?.3:.32)*Math.exp(-((z-(L.f?.0405:.0135))**2+(y-(L.f?.011:.0145))**2)/(L.f?2.2e-5:4.2e-5))*smooth(.004,.011,ax);
 if(lw>0){let u=1/(1e-7+segD(x,y,z,L.A,L.K)**4),l=1/(1e-7+segD(x,y,z,L.K,L.F)**4),f=1/(1e-7+segD(x,y,z,L.F,{x:L.ball.x,y:.001,z:L.ball.z+.004})**4);u*=smooth(.004,.0085,y);f*=smooth(.0058,.0026,y);l*=smooth(.0014,.0034,y)+.02;const t=u+l+f;add(L.b,lw*u/t);add(L.b+1,lw*l/t);add(L.b+2,lw*f/t)}
 const m=mus*(1-lw);add(L.b,m);lw+=m}
 // spine and tail
 const r=1-lw;let k=0;while(k<chain.length-1&&z>JT[chain[k+1]][4])k++;const z0=JT[chain[k]][4],z1=k<chain.length-1?JT[chain[k+1]][4]:.09,t=(z-z0)/(z1-z0);
 if(k==chain.length-1){const q=smooth(0,.004,z-z0);add(5,r*(.5+.5*q));add(4,r*(.5-.5*q))}else if(t<.5&&k>0){const q=.5+t;add(chain[k],r*q);add(chain[k-1],r*(1-q))}else{const q=1.5-t;add(chain[k],r*Math.min(1,q));add(chain[k+1],r*Math.max(0,1-q))}
 // the rump belongs to the hips, not to the root of the tail
 for(const b of[6,7])if(W[b]){const g2=W[b]*(1-smooth(.021,.0125,y))*smooth(-.0075,-.0015,z);W[b]-=g2;W[0]=(W[0]||0)+g2}
 const o=Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,4),s=o.reduce((a,b)=>a+b[1],0);o.forEach(([b,w],j)=>{si[i*4+j]=+b;sw[i*4+j]=w/s});
 const eye=Math.hypot(ax-.0045,y-.0178,z-.0628),ear=z>.0475&&z<.0565&&y>.0245;
 fm[i]=smooth(-.004,.003,z)*smooth(.0045,.0085,y)*smooth(.0725,.064,z)*(ear?.0:1)*smooth(.0018,.0036,eye)*mixn(1,.45,smooth(.05,.064,z))}
ratGeo.setAttribute('skinIndex',new T.BufferAttribute(si,4));ratGeo.setAttribute('skinWeight',new T.BufferAttribute(sw,4));ratGeo.setAttribute('furM',new T.BufferAttribute(fm,1));
// the coat is many thin layers: they follow a lighter body, and only where there is fur
furGeo=new T.BufferGeometry();for(const k in ratGeo.attributes)furGeo.setAttribute(k,ratGeo.attributes[k]);{const S=d.shell||d.index,o=[];for(let i=0;i<S.length;i+=3)if(fm[S[i]]+fm[S[i+1]]+fm[S[i+2]]>.06)o.push(S[i],S[i+1],S[i+2]);furGeo.setIndex(o)}}
const SHELLS=LOW?6:14,furMats={};
function ratMats(tint){if(furMats[tint])return furMats[tint];const base=o=>{const m=new T.MeshStandardMaterial(Object.assign({map:tex('rat.d'),normalMap:tex('rat.n'),roughnessMap:tex('rat.r'),roughness:1,color:new T.Color(2.1,1.95,1.85).multiply(lin(tint))},o));m.normalScale.set(1.1,1.1);return m};
const skin=base({side:T.DoubleSide});skin.userData.key='ratskin';skin.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','{vec3 fv=normalize(vViewPosition);float fr=1.-max(dot(fv,normalize(vNormal)),0.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.15,.153,.165)*(.55+1.5*fr*fr);}')};
const o=[skin];for(let i=1;i<=SHELLS;i++){const m=base({roughnessMap:null,normalMap:null,roughness:.5}),h=i/SHELLS;m.userData.key='fur'+i+h;m.onBeforeCompile=sh=>{sh.uniforms.lay={value:h};sh.vertexShader='uniform float lay;attribute float furM;varying float fM;varying vec3 fP;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
fM=furM;fP=position;{vec3 comb=vec3(0.,-.30,-1.);comb-=normal*dot(comb,normal);transformed+=(normal*lay*.62+comb*lay*lay*.95)*(.0025+.0014*smoothstep(.012,.024,position.y)*smoothstep(.058,.03,position.z))*furM;}`);
sh.fragmentShader='uniform float lay;varying float fM;varying vec3 fP;\nfloat h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}\nfloat vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1.,0.,0.)),f.x),mix(h31(i+vec3(0.,1.,0.)),h31(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h31(i+vec3(0.,0.,1.)),h31(i+vec3(1.,0.,1.)),f.x),mix(h31(i+vec3(0.,1.,1.)),h31(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}\nfloat lock=0.;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec3 q=fP*vec3(2300.,2300.,1250.);q.xy+=.35*sin(q.z*.31+q.yx*.17);float fw=smoothstep(.6,1.9,length(fwidth(q.xy))+length(fwidth(q.yz))*.5);vec3 id=floor(q),f=q-id-.5;float r=h31(id+7.),d=dot(f,f);r=mix(r,.62,fw);
// the rain has drawn the hair together into locks that lie towards the tail
vec3 w=fP*vec3(780.,780.,150.)+.9*sin(fP.zxy*vec3(330.,300.,420.));lock=smoothstep(.22,.78,mix(vn(w+31.),vn(w*vec3(2.3,2.3,1.7)+57.),.5));lock=mix(lock,.66+.3*(vn(fP*vec3(2100.,2100.,900.))-.5),smoothstep(.040,.054,fP.z)*.8);if(fM<.04||(.35+.65*r)*mix(.42,1.25,lock)*(1.-.75*mix(d,.12,fw))*smoothstep(0.,.3,fM)<lay)discard;float band=smoothstep(.55,.95,lay)*mix(step(.55,h31(id+3.)),.4,fw);diffuseColor.rgb*=mix(mix(.34,.62,fw),1.25,lay)*mix(.66,1.22,r)*mix(vec3(1.22,1.12,1.0),vec3(.70,.68,.70),smoothstep(.010,.024,fP.y))*mix(vec3(1.),vec3(1.35,1.25,1.05),band)*mix(.72,1.62,lock);float lu=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(vec3(lu)*vec3(1.05,1.,.93),diffuseColor.rgb,.58);}`)
.replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;vec2 dh=vec2(dFdx(lock),dFdy(lock))*.0042;normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2));}`)
.replace('#include <emissivemap_fragment>','{vec3 fv=normalize(vViewPosition);float fr=1.-max(dot(fv,normalize(vNormal)),0.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.15,.153,.165)*(.55+1.5*fr*fr);}')};o.push(m)}
o.forEach(patch);return furMats[tint]=o}
const _a=new V(),_b=new V(),_c=new V(),_d=new V(),_e=new V(),_q=new T.Quaternion(),_q2=new T.Quaternion(),_m=new T.Matrix4(),_m2=new T.Matrix4(),XAX=new V(1,0,0),UPV=new V(0,1,0);
export const eyeM=new T.MeshStandardMaterial({color:0x050403,roughness:.06,envMapIntensity:1.4}),eyeG=new T.SphereGeometry(.00165,12,10),whM=new T.LineBasicMaterial({color:0xb8ab98,transparent:true,opacity:.5});
const whG=(()=>{const p=[];for(const s of[1,-1])for(let i=0;i<9;i++){const a=(i%3-1)*.34,b=.25+Math.floor(i/3)*.33,l=.012+.004*(i%2);let q=[s*.0024,.0112+.0008*(i%3),.0695-Math.floor(i/3)*.0012],d=[s*Math.cos(b),a*.5,Math.sin(b)*.35-.18*(i%3==0)];for(let j=0;j<4;j++){const e=[q[0]+d[0]*l/4,q[1]+d[1]*l/4,q[2]+d[2]*l/4];p.push(...q,...e);q=e;d=[d[0]*.97,d[1]-.1,d[2]-.12]}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.map((v,i)=>v-[0,JT[5][3],JT[5][4]][i%3]),3));return g})();
export class Rig{
 constructor(tint=0xffffff,shells=SHELLS,size=1){this.size=size;this.g=new T.Group();this.g.rotation.order='YXZ';this.in=new T.Group();this.in.scale.setScalar(RS*size);this.g.add(this.in);
  this.B=JT.map(()=>new T.Bone());JT.forEach((j,i)=>{const P=j[1]<0?[0,0,0,0,0]:JT[j[1]],b=this.B[i];b.position.set(j[2]-P[2],j[3]-P[3],j[4]-P[4]);b.userData.r=b.position.clone();(j[1]<0?this.in:this.B[j[1]]).add(b)});
  this.g.updateMatrixWorld(true);const sk=new T.Skeleton(this.B),mm=ratMats(tint);this.meshes=[];for(let i=0;i<=shells;i++){const m=new T.SkinnedMesh(i?furGeo:ratGeo,i?mm[Math.round(i*SHELLS/shells)]:mm[0]);this.in.add(m);m.updateMatrixWorld(true);m.bind(sk,m.matrixWorld);m.frustumCulled=false;m.castShadow=!i;m.receiveShadow=true;this.meshes.push(m)}
  for(const s of[1,-1]){const e=new T.Mesh(eyeG,eyeM);e.position.set(s*.0045,.0178-JT[5][3],.0628-JT[5][4]);this.B[5].add(e)}
  this.wh=new T.LineSegments(whG,whM);this.B[5].add(this.wh);
  this.legs=LEGS.map(L=>({L,pos:new V(),from:new V(),yaw:0,fyaw:0,sw:false,u:0,pitch:0,off:0,l1:L.A.distanceTo(L.K),l2:L.K.distanceTo(L.F),d1:L.K.clone().sub(L.A).normalize(),d2:L.F.clone().sub(L.K).normalize()}));
  this.tail=[];for(let i=0;i<=TAILN;i++)this.tail.push({p:new V(),o:new V()});this.ph=Math.random();this.mv=0;this.gl=0;this.t=Math.random()*50;this.rear=0;this.hx=this.hy=0;this.airT=0;this.reset=true;this.turn=0;this.sq=0;this.landed=()=>{};this.F=new T.Group();this.F.matrixAutoUpdate=false;this.F.add(this.g);scene.add(this.F);this.ground=flat0}
 // moved bodily by whatever it stands on
 carry(x,y,z){for(const l of this.legs){l.pos.x+=x;l.pos.y+=y;l.pos.z+=z;l.from.x+=x;l.from.y+=y;l.from.z+=z}for(const t of this.tail){t.p.x+=x;t.p.y+=y;t.p.z+=z;t.o.x+=x;t.o.y+=y;t.o.z+=z}const e=this.in.matrixWorld.elements;e[12]+=x;e[13]+=y;e[14]+=z}
 neutral(L,o,k=1){const S=RS*this.size,x=L.ball.x*S*k,z=L.ball.z*S,c=Math.cos(this.yaw),s=Math.sin(this.yaw);return o.set(this.g.position.x+x*c+z*s,0,this.g.position.z-x*s+z*c)}
 // s: x y z yaw vx vz air vy pitch rear lookX lookY
 update(dt,s,fm,gf){ground=gf||flat0;this.F.matrix.identity();const g=this.g,B=this.B,S=RS*this.size,sp=Math.hypot(s.vx,s.vz);let dy=s.yaw-(this.yaw===undefined?s.yaw:this.yaw);dy=Math.atan2(Math.sin(dy),Math.cos(dy));this.yaw=s.yaw;this.t+=dt;const T0=this.t;
  g.position.set(s.x,s.y,s.z);g.rotation.set(s.pitch,s.yaw,s.roll||0);const DD=s.dead?1:0;this.dd=(this.dd||0)+(DD-(this.dd||0))*(DD?1-Math.exp(-9*dt):1);
  const k=(r)=>1-Math.exp(-r*dt);this.turn+=(clamp(dt>0?dy/dt/7:0,-1,1)-this.turn)*k(9);const on=sp>.12&&!s.air?1:0;this.mv+=(on-this.mv)*k(12);this.gl+=((sp>2.6?1:0)-this.gl)*k(6);this.rear+=((s.rear&&!on&&!s.air?1:0)-this.rear)*k(5);
  const G=this.gl,wk=smooth(1.0,.45,sp)*(1-G);
  // stance length and duty give a cadence that matches the ground speed, so planted feet never skate
  const beta=mixn(mixn(.5,.66,wk),.34,G),stance=mixn(mixn(.045,.115,smooth(.1,1.5,sp)),.17,G)*this.size,cyc=Math.max(stance/beta,.05),freq=sp/cyc;if(on)this.ph=(this.ph+freq*dt)%1;
  const ph=this.ph,per=1/Math.max(freq,1e-3),swT=on?(1-beta)*per:.11;
  const offs=G>.5?[0,.52,.12,.64]:wk>.5?[0,.25,.5,.75]:[0,.5,.5,0]; // hind right, fore right, hind left, fore left
  let nsw=this.legs.reduce((a,l)=>a+(l.sw?1:0),0);
  // paws arrive on top of the floor, also when the floor came up to meet them
  if(!s.air&&!DD)for(const l of this.legs){if(!this.wasA&&l.pos.y>s.y-.03)continue;const q=ground(l.pos.x,l.pos.z),f=Math.abs(q-s.y)<.24?q:s.y;l.pos.y=Math.max(l.pos.y,f);l.from.y=Math.max(l.from.y,f)}this.wasA=s.air;
  this.legs.forEach((l,i)=>{const L=l.L;let o=offs[i]-l.off;o-=Math.round(o);l.off+=o*k(8);let p=(ph-l.off)%1;if(p<0)p+=1;
   if(this.reset){this.neutral(L,l.pos);l.pos.y=ground(l.pos.x,l.pos.z);l.yaw=s.yaw;l.sw=false}
   if(DD){l.sw=false;const k2=L.s*tomb.side>0?1:.35;_a.set(L.ball.x*(1.05+.25*k2),.0035+.002*k2,L.ball.z+(L.f?.012:-.012)*k2+.002).applyMatrix4(this.in.matrixWorld);l.pos.lerp(_a,k(26));l.yaw=s.yaw;l.pitch+=(.9-l.pitch)*k(10);return}
   if(s.air){l.sw=false;const up=clamp(s.vy/3,-1,1),fz=L.f?.012+.006*up:-.006-.012*up,fy=L.f?.004+.003*up:.004-.004*up;_a.set(L.ball.x*.95,fy,L.ball.z+fz).applyMatrix4(this.in.matrixWorld);l.pos.x+=s.vx*dt;l.pos.y+=(s.vy||0)*dt;l.pos.z+=s.vz*dt;l.pos.lerp(_a,k(22));l.pos.x=mixn(l.pos.x,_a.x,.8);l.pos.z=mixn(l.pos.z,_a.z,.8);l.yaw=s.yaw;l.pitch+=((L.f?-.2:1.0*up+.3)-l.pitch)*k(12);return}
   if(on){const sw=p>beta;if(sw&&!l.sw){l.sw=true;l.from.copy(l.pos);l.fyaw=l.yaw;l.u=0;l.fp=l.pitch}
     if(l.sw){const nu=sw?(p-beta)/(1-beta):1;l.u=Math.max(l.u,nu)}else{const q=clamp(p/beta,0,1);l.pitch=smooth(.5,1,q)*(L.f?.75:.62)*(1+.3*G)}
     // a foot left far behind (bumped or teleported) is picked up at once
     if(!l.sw){this.neutral(L,_a);if(Math.hypot(_a.x-l.pos.x,_a.z-l.pos.z)>.17*this.size){l.sw=true;l.from.copy(l.pos);l.fyaw=l.yaw;l.fp=l.pitch;l.u=.3}}}
   else{this.neutral(L,_a);let e=l.yaw-s.yaw;e=Math.abs(Math.atan2(Math.sin(e),Math.cos(e)));if(!l.sw&&nsw<2&&(Math.hypot(_a.x-l.pos.x,_a.z-l.pos.z)>.016||e>.35)){l.sw=true;nsw++;l.from.copy(l.pos);l.fyaw=l.yaw;l.fp=l.pitch;l.u=0}if(l.sw)l.u=Math.min(1,l.u+dt/.11);else l.pitch+=(0-l.pitch)*k(12)}
   if(l.sw){const u=l.u,left=on?(1-u)*swT:0;this.neutral(L,_a,mixn(1,.72,this.mv));_a.x+=s.vx*(left+(on?beta*per*.5:0));_a.z+=s.vz*(left+(on?beta*per*.5:0));const gy=ground(_a.x,_a.z),gt=Math.abs(gy-s.y)<.24?gy:s.y,e=u*u*(3-2*u),lift=mixn(.017,.03,smooth(.4,3,sp))*this.size;
     l.pos.x=mixn(l.from.x,_a.x,e);l.pos.z=mixn(l.from.z,_a.z,e);l.pos.y=mixn(l.from.y,gt,smooth(0,.75,u))+Math.sin(Math.PI*Math.pow(u,.85))*(lift+Math.max(0,gt-l.from.y)*.35);let d=s.yaw-l.fyaw;d=Math.atan2(Math.sin(d),Math.cos(d));l.yaw=l.fyaw+d*e;l.pitch=u<.45?mixn(l.fp||0,1.05,smooth(0,.45,u)):mixn(1.05,-.16,smooth(.45,.95,u));
     if(u>=1){l.sw=false;l.pitch=0;l.pos.y=gt;this.landed(L.f,sp)}}});
  // body
  const w2=2*Math.PI,m=this.mv,tr=1-G,idle=(1-m)*(1-this.dd),br=Math.sin(T0*5.2)*idle,R=this.rear,cr=G*m;
  const hop=Math.sin(w2*(ph-.12))*.0016*cr,bob=Math.cos(w2*2*(ph-.05))*.0005*m*tr;this.sq+=(0-this.sq)*k(9);
  const fl=-Math.cos(w2*(ph-.02))*.30*cr,air=s.air?1:0;this.airT+=(air-this.airT)*k(12);const af=this.airT*clamp(s.vy/3,-1,1)*.22;
  const sway=Math.sin(w2*ph)*.10*m*tr,tn=this.turn;
  B[0].position.copy(B[0].userData.r);B[0].position.y+=hop+bob-.0011*m-this.sq*.006-R*.0022;B[0].position.z+=-R*.004+Math.sin(w2*(ph+.1))*.0012*cr;B[0].position.x=Math.sin(w2*ph)*.0009*m*tr;
  B[0].rotation.set(fl*.6-R*.55-af*.4,sway*.8-tn*.10,Math.sin(w2*ph)*.05*m*tr);
  B[1].rotation.set(-fl*.7-R*.34,-sway*.6+tn*.16,-Math.sin(w2*ph)*.03*m*tr);B[2].rotation.set(-fl*.4+br*.012-R*.26+af*.3,-sway*.7+tn*.2,0);B[3].rotation.set(fl*.35+R*.05,-sway*.3+tn*.2,-Math.sin(w2*ph)*.04*m*tr);
  B[1].scale.setScalar(1+br*.012);B[2].scale.setScalar(1-br*.004);
  // the head stays level, looks about when standing and sniffs
  const sn=Math.max(0,Math.sin(T0*.9)+Math.sin(T0*.37+2.)*.7-.15)*idle;this.hx+=((s.lookY||0)-this.hx)*k(6);this.hy+=((s.lookX||0)+idle*(Math.sin(T0*.61)*.22+Math.sin(T0*1.13+1.)*.13)-this.hy)*k(6);
  const cancel=-(B[0].rotation.x+B[1].rotation.x+B[2].rotation.x+B[3].rotation.x);
  B[4].rotation.set(cancel*.5+this.hx*.4+R*-.12-.06*m,this.hy*.45+tn*.12,0);if(DD){this.hy+=(.35*tomb.side-this.hy)*k(6);this.hx+=(.3-this.hx)*k(6)}B[5].rotation.set(cancel*.38+this.hx*.5+sn*Math.sin(T0*31.)*.035-.10*sn+Math.cos(w2*2*ph)*.02*m,this.hy*.5+tn*.12,Math.sin(T0*.7)*.04*idle);
  this.wh.scale.set(1+Math.sin(T0*38)*.05*(sn>.05?1:.3),1+Math.sin(T0*34)*.12,1);
  for(let i=0;i<TAILN;i++)B[6+i].quaternion.identity();
  g.updateMatrixWorld(true);
  // legs
  const right=_e.set(1,0,0).applyQuaternion(g.quaternion);
  this.legs.forEach(l=>{const L=l.L,b=L.b,A=B[b].getWorldPosition(new V()),foot=new V();
   let pt=l.pitch,yw=l.yaw;const c=Math.cos(yw),sn2=Math.sin(yw);let bx=l.pos.x,by=l.pos.y,bz=l.pos.z;
   if(L.f&&R>.02){_a.set(L.ball.x*.62,.0005+Math.sin(T0*6.+L.s)*.0004,L.ball.z+.0035).sub(_b.set(0,JT[3][3],JT[3][4]));_a.applyMatrix4(B[3].matrixWorld);bx=mixn(bx,_a.x,R);by=mixn(by,_a.y,R);bz=mixn(bz,_a.z,R);pt=mixn(pt,1.15,R)}
   const oy=(L.F.y)*S,oz=(L.F.z-L.ball.z)*S,cp=Math.cos(pt),sp2=Math.sin(pt),ly=oy*cp-oz*sp2,lz=oz*cp+oy*sp2;foot.set(bx+lz*sn2,by+ly,bz+lz*c);
   const D=_a.copy(foot).sub(A);let len=D.length(),l1=l.l1*S,l2=l.l2*S,st=clamp(len/((l1+l2)*.985),1,1.72);l1*=st;l2*=st;len=clamp(len,Math.abs(l1-l2)+.002,l1+l2-.0005);D.normalize();
   const x=(l1*l1-l2*l2+len*len)/(2*len),h=Math.sqrt(Math.max(0,l1*l1-x*x));_b.set(sn2,L.f?-.15:.35,c).multiplyScalar(L.f?-1:1).addScaledVector(right,L.s*.25);_b.addScaledVector(D,-_b.dot(D)).normalize();
   const K=_c.copy(A).addScaledVector(D,x).addScaledVector(_b,h),e1=K.clone().sub(A).normalize(),e2=foot.clone().sub(K).normalize();
   B[b].scale.setScalar(st);B[b+2].scale.setScalar(1/st);
   const q1=orient(l.d1,e1,right),qp=B[b].parent.getWorldQuaternion(_q);B[b].quaternion.copy(qp.invert().multiply(q1));
   const q2=orient(l.d2,e2,right);B[b+1].quaternion.copy(_q.copy(q1).invert().multiply(q2));
   _q2.setFromEuler(new T.Euler(pt,yw,s.roll||0,'YXZ'));B[b+2].quaternion.copy(_q.copy(q2).invert().multiply(_q2));B[b].updateMatrixWorld(true)});
  // tail: a chain of points dragged behind, resting on whatever is under it
  const tl=this.tail,seg=.0081*S;B[6].getWorldPosition(_a);const n=this.reset?1:clamp(Math.ceil(sp*dt/.02),1,5);
  _d.set(Math.sin(s.yaw),0,Math.cos(s.yaw));
  if(this.reset){tl.forEach((p,i)=>{p.p.copy(_a).addScaledVector(_d,-seg*i);p.p.y=Math.max(ground(p.p.x,p.p.z)+.004,_a.y-.012*i);p.o.copy(p.p)});this.tb=null;this.reset=false}
  // every link trails the one before it, springs gently back in line and never bends past a tail's limit
  {const b0=this.tb||(this.tb=_a.clone()),tgt=_a.clone(),dir=new V(),prev=new V();for(let it=1;it<=n;it++){const h=dt/n;tl[0].p.copy(b0).lerp(tgt,it/n);prev.copy(_d).negate().setY(-.30+.25*cr-R*.75).normalize();for(let i=1;i<=TAILN;i++){const q=tl[i-1].p,p=tl[i].p;dir.copy(p).sub(q);dir.y-=(i<3?.2:.9)*h*seg*18;dir.normalize();
    const cu=(Math.sin(T0*1.1-i*.5)*.10*(.35+idle)+sway*.9)*(i/TAILN+.3);_b.set(prev.x-prev.z*cu,i<4?prev.y:prev.y*.6,prev.z+prev.x*cu).normalize();dir.lerp(_b,1-Math.exp(-h*mixn(30,5,i/TAILN))).normalize();
    const lim=i==1?.35:.42,co=dir.dot(prev);if(co<Math.cos(lim)){_c.copy(dir).addScaledVector(prev,-co);if(_c.lengthSq()<1e-8)_c.set(prev.z,0,-prev.x);_c.normalize();dir.copy(prev).multiplyScalar(Math.cos(lim)).addScaledVector(_c,Math.sin(lim))}
    p.copy(q).addScaledVector(dir,seg);const gy=ground(p.x,p.z),r=mixn(.0045,.0012,i/TAILN)*S*.6+.002;if(p.y<gy+r&&gy-s.y<.12){p.y=gy+r;p.sub(q).normalize().multiplyScalar(seg).add(q)}prev.copy(p).sub(q).normalize()}}b0.copy(tgt)}
  const Q=B[0].getWorldQuaternion(new T.Quaternion());for(let i=0;i<TAILN;i++){_b.copy(tl[i+1].p).sub(tl[i].p).normalize();const a=JT[6+i],z1=-.001-(i+1)*.0081;_c.set(0,tailY(z1)-a[3],-.0081).normalize();const q=orient(_c,_b,right);B[6+i].quaternion.copy(_q.copy(Q).invert().multiply(q));Q.copy(q)}
  this.F.matrix.copy(fm||ID);this.F.updateMatrixWorld(true)}
}
const ID=new T.Matrix4();
// rotation that takes a rest direction to a new one while keeping the joint's hinge square to the body
function orient(d0,d1,right){const s0=new V().copy(XAX).addScaledVector(d0,-XAX.dot(d0)).normalize(),s1=new V().copy(right).addScaledVector(d1,-right.dot(d1)).normalize();_m.makeBasis(d0,s0,new V().crossVectors(d0,s0)).transpose();_m2.makeBasis(d1,s1,new V().crossVectors(d1,s1)).multiply(_m);return new T.Quaternion().setFromRotationMatrix(_m2)}
