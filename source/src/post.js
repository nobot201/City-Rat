import {HOLES} from './ground.js';
import {NU,dawn,T,V,ren,scene,cam,sun,sunDir,far,envLo,envHi,LOW,time,tex,SKYROT,NOISE,ugIn,ratP} from './core.js';
const HF=T.HalfFloatType,rt=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:HF,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const oc=new T.OrthographicCamera(-1,1,1,-1,0,1),qs=new T.Scene(),qm=new T.Mesh(tri);qm.frustumCulled=false;qs.add(qm);
const VS='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(f,u,o={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,...o});
const run=(m,t)=>{qm.material=m;ren.setRenderTarget(t);ren.render(qs,oc)};
// ---- sky dome from the photograph
export const sky=new T.Mesh(new T.SphereGeometry(600,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:{value:null},sd:{value:sunDir},ugIn,ratP,dawn},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}',
fragmentShader:`uniform sampler2D t;uniform vec3 sd;uniform float ugIn;uniform vec3 ratP;uniform float dawn;varying vec3 d;void main(){float ry=ratP.y;vec3 n=normalize(d);float u=(atan(n.z,n.x)-${SKYROT.toFixed(4)})/6.2831853+.5,el=asin(clamp(n.y,-1.,1.))/1.5707963;vec2 q=vec2(u,1.-(1.-el)*1024./1040.);vec3 c=textureLod(t,vec2(q.x,max(q.y,.002)),0.).rgb;c=pow(max(c,0.),vec3(1./2.2));vec3 e=c*c;float cl=dot(c,vec3(.33)),up=max(n.y,0.);
// city night: cloud lit from below by the street lamps, a hidden moon, then morning from the east
vec3 nt=mix(vec3(.085,.060,.046),vec3(.012,.015,.025),smoothstep(-.05,.62,up));nt*=.45+1.15*smoothstep(.25,.95,cl)*(1.-.55*up)+.25*up;float mo=max(dot(n,sd),0.);nt+=vec3(.30,.36,.48)*(pow(mo,700.)*2.5+pow(mo,24.)*.055)*smoothstep(.2,.9,cl+.2);
float ea=dot(normalize(n.xz),normalize(vec2(.35,-1.)))*.5+.5;vec3 dy=mix(vec3(.95,.46,.30)*(.35+1.5*pow(ea,3.)),vec3(.20,.30,.52),smoothstep(-.02,.55,up));dy=mix(dy,dy*vec3(1.35,.95,.85)+vec3(.12,.05,.05)*ea,smoothstep(.45,.9,cl)*(1.-up));
e=mix(nt,dy*1.15,dawn);if(ugIn>.5&&(n.y<.3||ry<-2.2))e=vec3(.004);gl_FragColor=vec4(e,0.);}`}));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);export const setSky=()=>{sky.material.uniforms.t.value=tex('sky.d')};
let main,aoA,aoB,airA,mips=[],W=0,H=0,lumA=rt(1,1),lumB=rt(1,1);export let scale=1;
const DEP=`uniform sampler2D td;uniform mat4 pi,vi,pm;uniform vec2 nf;varying vec2 v;
float dz(vec2 u){float d=texture2D(td,u).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
vec3 vp(vec2 u){float z=dz(u);vec4 q=pi*vec4(u*2.-1.,0.,1.);vec3 r=q.xyz/q.w;return r*(z/-r.z);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
const common={td:{value:null},pi:{value:cam.projectionMatrixInverse},pm:{value:cam.projectionMatrix},vi:{value:cam.matrixWorld},nf:{value:new T.Vector2(cam.near,cam.far)}};
const uA={...common,fs:{value:null},fm:far.m,sd:{value:sunDir},px:{value:new T.Vector2()},time,ns:{value:null},nm:{value:new T.Matrix4()},rad:{value:.5}};
// contact shading and light shafts, at half size
const mA=pass(`#include <packing>
uniform vec2 px;uniform float time,rad;`+DEP+NOISE+`
void main(){vec3 p=vp(v);
vec2 a=vec2(px.x,0.),b=vec2(0.,px.y);vec3 l=vp(v-a),r=vp(v+a),u=vp(v+b),d=vp(v-b);vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(d.z-p.z)<abs(u.z-p.z)?p-d:u-p;vec3 n=normalize(cross(dx,dy));
float ao=0.,j=ign(gl_FragCoord.xy)*6.2832;float z=-p.z;
for(int k=0;k<2;k++){float R=k==0?.16:1.3;float s=min(R/z*.9,.35);for(int i=0;i<7;i++){float f=(float(i)+.5+fract(j*3.7))/7.5,an=j+float(i)*2.399963+float(k);vec2 o=vec2(cos(an),sin(an)*px.y/px.x)*f*s;vec3 q=vp(v+o)-p;float L=length(q);ao+=max(dot(q,n)/max(L,1e-4)-.12,0.)*smoothstep(R*1.6,R*.2,L);}}
ao=1.-clamp(ao/14.*2.7,0.,.95);ao*=ao*.35+.65;
gl_FragColor=vec4(ao,0.,0.,z);}`,uA);
const mV=pass(`#define NA ${NU.aP.value.length}
#define ND ${NU.dP.value.length}
uniform vec4 aP[NA],aC[NA],dP[ND],dC[ND],dD[ND],kR[3],kI;uniform mat4 kM[3];uniform highp sampler2DShadow nS;uniform float dawn;`+DEP+`
void main(){vec3 p=vp(v);vec3 w=(vi*vec4(p,0.)).xyz,o=vi[3].xyz;float D=min(length(w),160.);vec3 dir=normalize(w),air=vec3(0.);
if(o.y>-.4){for(int i=0;i<NA;i++){vec4 P=aP[i];if(P.w<=0.)break;vec3 L=P.xyz-o;float b=dot(L,dir),h2=max(dot(L,L)-b*b,.0009),h=sqrt(h2+.10);float f=(atan((D-b)/h)+atan(b/h))/h;float t=clamp(b,0.,D);vec3 q=o+dir*t-P.xyz;float cn=1.;if(aC[i].w>.5)cn=.12+.88*smoothstep(-.1,.75,-q.y/(length(q)+.2));air+=aC[i].rgb*f*cn*.00020;}
float t0=ign(gl_FragCoord.xy+17.);for(int i=0;i<ND;i++){vec4 P=dP[i];if(P.w<=0.)break;vec3 L=P.xyz-o;float b=dot(L,dir),h2=dot(L,L)-b*b,R2=P.w*P.w;if(h2>R2)continue;float hw=sqrt(R2-h2),a0=max(b-hw,0.),a1=min(b+hw,D);if(a1<=a0)continue;float st=(a1-a0)/12.,s=0.;for(int k=0;k<12;k++){vec3 q=o+dir*(a0+(float(k)+t0)*st),l=q-P.xyz;float r=length(l);float c=smoothstep(dD[i].w,dC[i].w,dot(l/r,dD[i].xyz));if(c>0.){float v=1.;if(i==int(kI.z)){vec4 u=kM[2]*vec4(q,1.);u.xyz/=u.w;if(u.w>0.&&all(greaterThan(u.xy,vec2(.01)))&&all(lessThan(u.xy,vec2(.99))))v=texture(nS,vec3(kR[2].xy+u.xy*kR[2].z,u.z));}s+=c*v*(1.-r/P.w)/(r*r+.25);}}air+=dC[i].rgb*s*st*.0009*(1.+2.*pow(max(dot(-dir,dD[i].xyz),0.),4.));}
air*=1.-.8*dawn;}
gl_FragColor=vec4(min(air,vec3(20.)),-p.z);}`,{...common,...NU});
const uB={t:{value:null},px:{value:new T.Vector2()},d:{value:new T.Vector2()}};
const mB=pass(`uniform sampler2D t;uniform vec2 px,d;varying vec2 v;void main(){vec4 c=texture2D(t,v);float w=1.;vec3 s=c.rgb;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=texture2D(t,v+d*px*float(i));float k=exp(-abs(q.a-c.a)/(c.a*.03+.02))*(1.-abs(float(i))*.16);s+=q.rgb*k;w+=k;}gl_FragColor=vec4(s/w,c.a);}`,uB);
const uD={t:{value:null},px:{value:new T.Vector2()},first:{value:0}};
const mD=pass(`uniform sampler2D t;uniform vec2 px;uniform float first;varying vec2 v;vec3 s(vec2 o){vec3 c=texture2D(t,v+o*px).rgb;if(first>.5){c=min(c,vec3(60.));c/=1.+max(c.r,max(c.g,c.b))*.12;}return c;}void main(){gl_FragColor=vec4(s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625,1.);}`,uD);
const uU={t:{value:null},px:{value:new T.Vector2()}};
const mU=pass(`uniform sampler2D t;uniform vec2 px;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785398;c+=texture2D(t,v+vec2(cos(a),sin(a))*px*1.3).rgb;}gl_FragColor=vec4((c+texture2D(t,v).rgb*2.)*.1*.72,1.);}`,uU,{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,transparent:true});
// the eye gets used to the dark
const uL={t:{value:null},o:{value:null},k:{value:1},kk:{value:.2}};
const mL=pass(`uniform sampler2D t,o;uniform float k,kk;void main(){float s=0.,w=0.;for(int i=0;i<8;i++)for(int j=0;j<6;j++){vec2 u=(vec2(float(i),float(j))+.5)/vec2(8.,6.);float c=1.-length(u-vec2(.5,.45))*.9;s+=log(max(dot(texture2D(t,u).rgb,vec3(.25,.6,.15)),.004))*c;w+=c;}float e=clamp(kk/exp(s/w),.40,9.);gl_FragColor=vec4(mix(texture2D(o,vec2(.5)).r,e,k));}`,uL);
export const fx={hurt:{value:0},fade:{value:0},sat:{value:1},dbg:{value:0},gain:{value:1},foc:{value:1},ap:{value:.0036},mxc:{value:.011},con:{value:.33},lift:{value:1}};
const uC={...common,dawn,gz:NU.gz,key:{value:.2},tm:{value:null},tw:{value:null},tair:{value:null},tc:{value:null},ta:{value:null},tb:{value:null},tl:{value:null},px:{value:new T.Vector2()},time,sd:{value:sunDir},...fx};
const mC=pass(`uniform sampler2D tc,ta,tb,tl,tm,tw,tair;uniform float dawn,gz,foc,ap,mxc,con,lift;uniform vec2 px;uniform float time,hurt,fade,sat,dbg,gain;uniform vec3 sd;`+DEP+`
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
void main(){vec4 m=texture2D(tc,v);vec3 c=m.rgb;float z=dz(v);vec3 p=vp(v);
// upsample the half-size layer without bleeding across edges
float ao=0.;vec3 air=vec3(0.);float ws=0.;for(int i=0;i<4;i++){vec2 o=(vec2(float(i&1),float(i>>1))*2.-1.)*px;vec4 q=texture2D(ta,v+o);float w=1./(.004+abs(q.a-z)/z);ao+=q.r*w;air+=texture2D(tair,v+o).rgb*w;ws+=w;}ao/=ws;air/=ws;if(!(ao>=0.))ao=1.;if(!(dot(air,vec3(1.))>=0.))air=vec3(0.);c=max(c,0.);
// a real lens this close to its subject cannot keep the street behind it sharp
if(ap>0.){float cc=min(ap*abs(1./foc-1./z),mxc);if(cc>px.y*1.1){vec3 s=c;float w=1.,j=ign(gl_FragCoord.xy)*6.2832;float nt=cc<px.y*3.2?5.:12.;for(int i=0;i<12;i++){if(float(i)>=nt)break;float q=sqrt((float(i)+.5)/nt),a=j+float(i)*2.399963;vec2 u=v+vec2(cos(a)*px.x/px.y,sin(a))*q*cc;float zs=dz(u),cs=min(ap*abs(1./foc-1./zs),mxc);float k=zs>z*1.02?1.:smoothstep(q*cc*.6,q*cc,cs);vec3 e=min(max(texture2D(tc,u).rgb,0.),vec3(24.));s+=e*k;w+=k;}c=s/w;}}if(dbg>1.5){gl_FragColor=vec4(vec3(dbg>2.5?m.a:ao),1.);return;}
// wet ground mirrors the street: alpha holds how wet a pixel is
if(m.a>.03&&m.a<.99){vec3 n=normalize((vec4(0.,1.,0.,0.)*vi).xyz),r=reflect(normalize(p),n);float j=ign(gl_FragCoord.xy);vec3 hit=vec3(0.);float ok=0.,st=.12+z*.02;vec3 q=p+r*st*j;for(int i=0;i<22;i++){q+=r*st;st*=1.19;vec4 s=pm*vec4(q,1.);vec2 u=s.xy/s.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float d=dz(u)+q.z;if(d<0.&&d>-st*2.2){vec3 lo=q-r*st/1.19,hi=q;for(int k=0;k<5;k++){vec3 md=(lo+hi)*.5;vec4 s2=pm*vec4(md,1.);vec2 u2=s2.xy/s2.w*.5+.5;if(dz(u2)+md.z<0.){hi=md;u=u2;}else lo=md;}vec2 e=smoothstep(vec2(0.),vec2(.12),u)*smoothstep(vec2(1.),vec2(.88),u);{float ro=1.-smoothstep(.45,.9,m.a),sp=ro*(.012+.03*clamp(st*8.,0.,1.));vec3 w1=vec3(0.);for(int k=-2;k<=2;k++)w1+=texture2D(tw,u+vec2(0.,float(k)*sp)).rgb*.36;w1*=.2;hit=mix(min(texture2D(tc,u).rgb,vec3(14.)),mix(texture2D(tm,u).rgb*.33,w1,.75),ro);}ok=e.x*e.y;break;}}
float fr=.04+.96*pow(clamp(1.-dot(-normalize(p),n),0.,1.),5.);c=mix(c,hit*min(fr*1.5+.02,1.)+c*mix(1.,.5,smoothstep(.45,.9,m.a))*(1.-fr),ok*smoothstep(.0,.35,m.a));}
c*=mix(1.,ao,z<300.?1.:0.);
float fog=1.-exp(-max(z-10.,0.)*mix(.0032,.0022,dawn));vec3 wd=normalize((vi*vec4(p,0.)).xyz);if(z<590.)c=mix(c,vi[3].y<-.3?vec3(.010,.011,.010):mix(vec3(.040,.033,.034)+vec3(.03,.018,.01)*max(0.,1.-abs(wd.y)*3.),vec3(.62,.42,.36),dawn),fog*.9);
// the gas rolls up the avenue behind the crew
if(gz<900.){vec3 ro=vi[3].xyz,rd=wd;float L=min(length(p),80.),a=0.,j=ign(gl_FragCoord.xy);for(int i=0;i<10;i++){float t=(float(i)+j)*L*.1;vec3 q=ro+rd*t;float n=sin(q.x*.55+time*.3)*sin(q.z*.42-time*.42+q.y)+.5*sin(q.x*1.3-time*.5+q.z*.9);a+=smoothstep(-1.5,7.,q.z-gz+n*2.2)*smoothstep(8.8,2.,q.y+n*.8)*L*.1;}float ug=step(ro.y,-.3);c=mix(c,vec3(.105,.120,.055)*mix(mix(1.,1.9,dawn),.30,ug)+air*mix(1.3,.4,ug),1.-exp(-a*.16));}
c+=air;
c=mix(c,texture2D(tb,v).rgb*.30,.11)+texture2D(tb,v).rgb*.010;
c*=texture2D(tl,vec2(.5)).r*1.02*gain;c=aces(c*1.12);
float l=dot(c,vec3(.25,.62,.13));c=max(mix(vec3(l),c,1.03*sat),0.);c=mix(c,c*c*(3.-2.*c),con);c+=vec3(.0045,.0052,.0066)*(1.-c);c=mix(c*vec3(.93,1.0,1.09),c*vec3(.985,1.0,1.02),smoothstep(.02,.4,l));
vec2 q=v-.5;c*=1.-dot(q,q)*.34;c=mix(c,vec3(.35,.01,.0)*l*1.4,hurt*smoothstep(.12,.7,length(q)));
c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+fract(time)*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*.018*(1.2-l);gl_FragColor=vec4(c*(1.-fade),1.);}`,uC);
// last pass: smooth the stair-steps left on bright edges, then bring back fine detail
let ldr;const uF={t:{value:null},px:{value:new T.Vector2()}};const mF=pass(`uniform sampler2D t;uniform vec2 px;varying vec2 v;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec3 m=texture2D(t,v).rgb,n=texture2D(t,v+vec2(0.,px.y)).rgb,s=texture2D(t,v-vec2(0.,px.y)).rgb,e=texture2D(t,v+vec2(px.x,0.)).rgb,w=texture2D(t,v-vec2(px.x,0.)).rgb;float lm=L(m),nw=L(texture2D(t,v+vec2(-px.x,px.y)).rgb),ne=L(texture2D(t,v+px).rgb),sw=L(texture2D(t,v-px).rgb),se=L(texture2D(t,v+vec2(px.x,-px.y)).rgb);float ln=L(n),ls=L(s),le=L(e),lw=L(w),mn=min(lm,min(min(nw,ne),min(sw,se))),mx=max(lm,max(max(nw,ne),max(sw,se)));float m4=max(lm,max(max(ln,ls),max(le,lw)))-min(lm,min(min(ln,ls),min(le,lw)));vec3 c;
if(px.y<.0022&&m4>max(.045,mx*.11)){vec2 d=vec2(-((nw+ne+2.*ln)-(sw+se+2.*ls)),(ne+se+2.*le)-(nw+sw+2.*lw))*.5;float r=max((nw+ne+sw+se)*.03125,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.)*px;vec3 a=.5*(texture2D(t,v+d*(1./3.-.5)).rgb+texture2D(t,v+d*(2./3.-.5)).rgb),b=a*.5+.25*(texture2D(t,v-d*.5).rgb+texture2D(t,v+d*.5).rgb);float lb=L(b);c=lb<mn||lb>mx?a:b;}
else{vec3 k=(n+s+e+w)*.25;c=m+clamp((m-k)*.55,-.03,.03);}gl_FragColor=vec4(c,1.);}`,uF);
let MS=LOW?2:4;export const setMS=n=>{MS=n};export function resize(w,h,s=scale){scale=s;W=Math.max(2,Math.round(w*s));H=Math.max(2,Math.round(h*s));ren.setPixelRatio(1);ren.setSize(w,h,false);for(const t of[main,aoA,aoB,airA,ldr,...mips])t&&t.dispose();ldr=new T.WebGLRenderTarget(W,H,{depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});uF.px.value.set(1/W,1/H);const dt=new T.DepthTexture(W,H,T.UnsignedIntType);main=new T.WebGLRenderTarget(W,H,{type:HF,samples:MS,depthTexture:dt,minFilter:T.LinearFilter,magFilter:T.LinearFilter});const a=W>>1,b=H>>1;aoA=rt(a,b);aoB=rt(a,b);airA=rt(a,b);mips=[];for(let i=0,x=a,y=b;i<6&&y>4;i++,x>>=1,y>>=1)mips.push(rt(x,y));common.td.value=dt;uA.px.value.set(1/a,1/b);uB.px.value.set(1/a,1/b);uC.px.value.set(1/W,1/H);cam.aspect=w/h;cam.updateProjectionMatrix()}
let first=true;
// the big still surfaces are first laid down as bare depth, so nothing behind them is ever lit and shaded
export const PRE={on:false,s:new T.Scene(),L:[]};export function initPre(){const dm=new T.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2});dm.blending=T.NoBlending;
// the ground has openings, and they have to be open here too, or nothing under the street shows through them
const ds=dm.clone();ds.onBeforeCompile=s=>{s.vertexShader='varying vec3 hW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nhW=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 hW;\n'+s.fragmentShader.replace('#include <map_fragment>',HOLES.map(h=>`if(hW.x>${h[0].toFixed(3)}&&hW.x<${h[1].toFixed(3)}&&hW.z>${h[2].toFixed(3)}&&hW.z<${h[3].toFixed(3)})discard;`).join(''))};ds.customProgramCacheKey=()=>'holes';const W0=[];let tot=0;const area=g=>{const P=g.attributes.position.array,I=g.index&&g.index.array,n=I?I.length:P.length/3;let s=0;for(let i=0;i<n;i+=3){const a=(I?I[i]:i)*3,b=(I?I[i+1]:i+1)*3,c=(I?I[i+2]:i+2)*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2];s+=Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)*.5}return[s,n/3]};
for(const o of scene.children){if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!(o.layers.mask&1))continue;const m=o.material;if(Array.isArray(m)||m.transparent||m.alphaTest||m.side!=T.FrontSide||!m.isMeshStandardMaterial||!/^(fac|street|surf)/.test(m.userData.key||''))continue;const ar=area(o.geometry);tot+=ar[0];if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();W0.push([ar[0],o,ar[1]])}W0.sort((a,b)=>b[0]-a[0]);let got=0;for(const[ar,o]of W0){if(got>tot*.95)break;got+=ar;const q=new T.Mesh(o.geometry,/^street/.test(o.material.userData.key||'')?ds:dm);q.matrixAutoUpdate=false;q.matrix.copy(o.matrixWorld);q.matrixWorld.copy(o.matrixWorld);q.matrixWorldAutoUpdate=false;PRE.s.add(q);PRE.L.push([q,o])}PRE.s.matrixWorldAutoUpdate=false;PRE.on=PRE.L.length>0}
const o3=new T.Vector3();export function present(dt=.016){common.nf.value.set(cam.near,cam.far);ren.info.reset();ren.setRenderTarget(main);ren.setClearColor(0,0);ren.clear();const ac0=ren.autoClear;ren.autoClear=false;if(PRE.on){for(const q of PRE.L){const s=o3.copy(q[1].geometry.boundingSphere.center);q[0].visible=q[1].visible&&s.distanceTo(cam.position)-q[1].geometry.boundingSphere.radius<45&&s.distanceTo(cam.position)<150}ren.render(PRE.s,cam)}ren.render(scene,cam);ren.autoClear=ac0;
uA.fs.value=far.map.value;run(mA,aoA);uB.t.value=aoA.texture;uB.d.value.set(1,0);run(mB,aoB);uB.t.value=aoB.texture;uB.d.value.set(0,1);run(mB,aoA);run(mV,airA);uB.t.value=airA.texture;uB.d.value.set(1,0);run(mB,aoB);uB.t.value=aoB.texture;uB.d.value.set(0,1);run(mB,airA);
let s=main.texture,w=W,h=H;mips.forEach((m,i)=>{uD.t.value=s;uD.px.value.set(1/w,1/h);uD.first.value=i?0:1;run(mD,m);s=m.texture;w=m.width;h=m.height});const ac=ren.autoClear;ren.autoClear=false;for(let i=mips.length-1;i>0;i--){uU.t.value=mips[i].texture;uU.px.value.set(1/mips[i].width,1/mips[i].height);run(mU,mips[i-1])}ren.autoClear=ac;
uL.kk.value=cam.position.y<-.35?.34:.20+.15*Math.min(1,Math.max(0,(cam.position.y-8)/14))*(1-dawn.value)+.09*dawn.value;uL.t.value=mips[Math.min(3,mips.length-1)].texture;uL.o.value=lumA.texture;uL.k.value=first?1:1-Math.exp(-dt*1.6);first=false;run(mL,lumB);[lumA,lumB]=[lumB,lumA];
uC.tc.value=main.texture;uC.ta.value=aoA.texture;uC.tb.value=mips[0].texture;uC.tm.value=mips[1].texture;uC.tw.value=mips[Math.min(2,mips.length-1)].texture;uC.tair.value=airA.texture;uC.tl.value=lumA.texture;run(mC,ldr);uF.t.value=ldr.texture;run(mF,null)}
export const readapt=()=>{first=true};
// ---- light captured from the city itself
const pg=new T.PMREMGenerator(ren);const cubes={};
let PV=f=>f();export const setPV=f=>{PV=f};
export function probe(slot,x,y,z,size){const c=cubes[size]||(cubes[size]=new T.WebGLCubeRenderTarget(size,{type:HF,generateMipmaps:false}));const cc=new T.CubeCamera(.1,y>20?420:170,c);cc.position.set(x,y,z);cc.updateMatrixWorld(true);const nu=ren.shadowMap.needsUpdate;ren.shadowMap.needsUpdate=false;PV(()=>cc.update(ren,scene));ren.shadowMap.needsUpdate=nu;const o=pg.fromCubemap(c.texture);if(slot.rt)slot.rt.dispose();slot.rt=o;slot.value=o.texture;return o.texture}
// one shadow map for the whole district, drawn once; then the sun's own map follows the player closely
export function bakeSun(cx,cz,r=150){const S=LOW?2048:4096,c=sun.shadow.camera;sun.target.position.set(cx,0,cz);sun.position.copy(sun.target.position).addScaledVector(sunDir,330);Object.assign(c,{left:-r,right:r,top:r,bottom:-r,near:1,far:620});c.updateProjectionMatrix();sun.shadow.mapSize.set(S,S);sun.shadow.bias=-.0004;sun.updateMatrixWorld();sun.target.updateMatrixWorld();ren.shadowMap.needsUpdate=true;const t=rt(4,4);ren.setRenderTarget(t);ren.render(scene,cam);t.dispose();far.map.value=sun.shadow.map.texture;far.size.value.set(S,S);far.m.value.copy(sun.shadow.matrix);far.keep=sun.shadow.map;sun.shadow.map=null;
const n=LOW?1024:2048;sun.shadow.mapSize.set(n,n);sun.shadow.normalBias=.012;sun.shadow.bias=-.00035;Object.assign(c,{near:1,far:260});c.updateProjectionMatrix()}
const lr=new V();export function followSun(x,y,z,r=11){const c=sun.shadow.camera;if(c.right!==r){Object.assign(c,{left:-r,right:r,top:r,bottom:-r});c.updateProjectionMatrix()}
// move in whole texels so edges do not crawl
const st=2*r/sun.shadow.mapSize.x,zx=lr.copy(sunDir),ax=new V(0,1,0).cross(zx).normalize(),ay=zx.clone().cross(ax);const p=new V(x,y,z),u=Math.round(p.dot(ax)/st)*st-p.dot(ax),v=Math.round(p.dot(ay)/st)*st-p.dot(ay);p.addScaledVector(ax,u).addScaledVector(ay,v);sun.target.position.copy(p);sun.position.copy(p).addScaledVector(sunDir,170);sun.target.updateMatrixWorld();sun.updateMatrixWorld();ren.shadowMap.needsUpdate=true}

export const getMain=()=>main;

// the light around the rat is measured one cube face a frame and faded in, so it never jumps or stalls
const lp={i:-1,k:1,tmp:null,c:null,cc:null,s:0};
const uX={t:{value:null},a:{value:1}},mX=pass('uniform sampler2D t;uniform float a;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,a);}',uX,{transparent:true,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.ZeroFactor});
const face=i=>{const nu=ren.shadowMap.needsUpdate;ren.shadowMap.needsUpdate=false;PV(()=>{ren.setRenderTarget(lp.c,i);ren.render(scene,lp.cc.children[i])});ren.shadowMap.needsUpdate=nu};
const mixIn=(slot,a)=>{const r=slot.rt;r.viewport.set(0,0,r.width,r.height);r.scissor.set(0,0,r.width,r.height);r.scissorTest=false;uX.t.value=lp.tmp.texture;uX.a.value=a;const ac=ren.autoClear;ren.autoClear=false;run(mX,r);ren.autoClear=ac;ren.setRenderTarget(null)};
export function lightAt(slot,x,y,z,size,now){if(lp.s!=size){lp.s=size;lp.c=new T.WebGLCubeRenderTarget(size,{type:HF,generateMipmaps:false});lp.cc=new T.CubeCamera(.1,170,lp.c);lp.cc.coordinateSystem=ren.coordinateSystem;lp.cc.updateCoordinateSystem()}if(!now&&lp.i>=0)return;lp.cc.position.set(x,y,z);lp.cc.updateMatrixWorld(true);lp.i=0;if(now){for(let i=0;i<6;i++)face(i);lp.tmp=pg.fromCubemap(lp.c.texture,lp.tmp);mixIn(slot,1);lp.i=-1}}
export function lightTick(slot,dt){if(lp.i<0)return;if(lp.i<6){face(lp.i++);return}if(lp.i==6){lp.tmp=pg.fromCubemap(lp.c.texture,lp.tmp);lp.i=7;lp.k=0;return}const T0=.55,left=T0-lp.k,a=Math.min(1,dt/Math.max(left,1e-3));mixIn(slot,a);lp.k+=dt;if(a>=1)lp.i=-1}
