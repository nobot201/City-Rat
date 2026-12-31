// Tower walls. One flat quad per wall; every pixel traces its own ray into the piers, reveals, frames and rooms.
import {tint,T,V,NOISE,tex,patch,lin,add,sunDir,R,rnd,pick,collider,WPV,surf,bbox,TR,cyl,box,plain} from './core.js';
export const ST={
 // m: window margins left,bottom,right,top (m) d: strip depth, window depth, strip margin x, chance of an air conditioner  f: frame width, panes across, panes up  irr: how often a bay has a small window or none
 deco:{s:'lime',tile:2.9,wall:0xd9cdb8,sp:0x8f8878,fr:0x2b2a28,gl:0x8fa3a8,m:[.62,.95,.62,.42],d:[.34,.22,.46,0],f:[.055,2,2],r:.86,bay:2.6,fl:3.6,spec:.09,blinds:.55,joint:[1.3,.9]},
 lime:{s:'lime',tile:2.5,wall:0xdcdad6,sp:0xcfccc6,fr:0x23302c,gl:0x8fa3a8,m:[.7,1.0,.7,.55],d:[.0,.32,.0,0],f:[.06,2,2],r:.82,bay:2.75,fl:3.7,spec:.08,blinds:.5,joint:[1.38,.62]},
 brick:{s:'brk1',tile:.94,wall:0x9a5a48,sp:0xb9ab94,fr:0xd9d4c6,gl:0x8fa3a8,m:[.72,.95,.72,.62],d:[.0,.2,.0,.12],f:[.07,1,2],r:.9,bay:2.7,fl:3.3,spec:.08,blinds:.6,lintel:1,gray:.88,brk:1},
 brown:{s:'brk2',tile:1.3,wall:0x7d5a48,sp:0xa8977c,fr:0x3a3a38,gl:0x8fa3a8,m:[.6,.9,.6,.55],d:[.0,.22,.0,.12],f:[.06,2,2],r:.9,bay:2.9,fl:3.4,spec:.08,blinds:.6,lintel:1,gray:.88,brk:1},
 tan:{s:'brky',tile:2.1,wall:0xb59a78,sp:0xc9bfa8,fr:0x3a3a38,gl:0x8fa3a8,m:[.6,.9,.6,.55],d:[.0,.22,.0,.15],f:[.06,2,2],r:.9,bay:2.9,fl:3.2,spec:.08,blinds:.6,lintel:1,gray:.6,brk:1},
 grid:{s:'conc',tile:3,wall:0xcfc9bb,sp:0xffffff,fr:0x1d1f20,gl:0x7f9298,m:[.32,.55,.32,.32],d:[.0,.62,.0,0],f:[.05,2,1],r:.8,bay:3.0,fl:3.55,spec:.12,blinds:.45},
 glass:{s:'brush',tile:3,wall:0x9aa4a8,sp:0x18242a,fr:0x9aa3a6,gl:0x7fb0bd,m:[.03,.95,.03,.03],d:[.0,.05,.0,0],f:[.035,1,1],r:.35,bay:1.5,fl:3.9,spec:.30,blinds:.25,curtain:1},
 dark:{s:'brush',tile:3,wall:0x2a2522,sp:0x15120f,fr:0x33291f,gl:0x9c8a70,m:[.1,1.05,.1,.05],d:[.16,.05,.09,0],f:[.03,1,1],r:.4,bay:1.45,fl:3.8,spec:.24,blinds:.35,curtain:1},
 white:{s:'lime',tile:2.5,wall:0xf0ece2,sp:0x39424a,fr:0x30363a,gl:0x86a5b5,m:[.0,1.25,.0,.12],d:[.42,.1,.34,0],f:[.04,1,1],r:.7,bay:2.4,fl:3.8,spec:.2,blinds:.35}
};
// a building of its own: brick, windows, sills, floor height all drawn at random within one trade
const jit=(c,k)=>{const q=lin(c),j=R(1-k,1+k);q.r*=j*R(.97,1.03);q.g*=j;q.b*=j*R(.96,1.04);return q.getHex()};
const REDS=[0x80503e,0x8c5a45,0x70463a,0x94654e,0x7a5342],TANS=[0xb49a7a,0xc2ab8a,0xa88d6c,0xbfae94,0x9d8a72],DARKS=[0x6a4a3e,0x5d4238,0x76604f,0x6b5a4e],PALES=[0xcfc9bc,0xd8d4c8,0xbdb7aa,0xc7bba4];
const brickOf=c=>pick([{...ST.brick},{...ST.brown},{...ST.tan}]);
export function spec(kind){const F=pick([0xe2ddd0,0x2c2f2e,0x3b2f28,0x24322d,0xcac5b8,0x7b7f80]);let s;
if(kind=='tenement'){s=brickOf();s.wall=jit(pick([...REDS,...REDS,...DARKS,...TANS]),.12);s.sp=pick([0xb5a58a,0x8c7a66,0xcfc8b8,s.wall,0x6e5a4c]);s.bay=R(2.0,2.7);s.fl=R(3.0,3.4);const w=R(.42,.52)*s.bay/2.4;s.m=[s.bay/2-w,R(.75,1.0),s.bay/2-w,R(.5,.75)];s.f=[.06,1,2];s.irr=R(0,.12);s.d=[0,R(.12,.24),0,R(.12,.4)];s.fr=F}
else if(kind=='prewar'){s=brickOf();s.wall=jit(pick([...TANS,...REDS,...DARKS,0xa5876a,0x8d6a50]),.12);s.sp=pick([0xc8bda4,0xb0a388,0x9c8c74]);s.bay=R(2.2,3.3);s.fl=R(3.0,3.3);const w=pick([.45,.55,.75])*R(.9,1.1);s.m=[s.bay/2-w,R(.75,.95),s.bay/2-w,R(.5,.7)];s.f=[.055,w>.65?2:1,2];s.irr=R(.2,.6);s.d=[0,R(.15,.26),0,R(.15,.45)];s.fr=F}
else if(kind=='postwar'){s=pick([{...ST.tan},{...ST.brick}]);s.wall=jit(pick([...PALES,...PALES,...TANS,0xa3543c]),.08);s.sp=s.wall;s.gray=.92;s.lintel=0;s.bay=R(3.1,4.4);s.fl=R(2.75,2.95);const w=R(.9,1.35);s.m=[s.bay/2-w,R(.8,1.0),s.bay/2-w,.38];s.f=[.05,pick([2,3]),1];s.irr=R(.15,.5);s.d=[0,.12,0,R(.1,.3)];s.fr=pick([0x8b8f90,0x2c2f2e,0xb7b5ad])}
else if(kind=='loft'){s=pick([{...ST.brick},{...ST.lime},{...ST.tan}]);s.wall=jit(pick([...TANS,...PALES,...REDS,0x70706a]),.12);s.sp=jit(s.wall,.25);s.bay=R(2.8,4.6);s.fl=R(3.8,4.4);s.m=[.35,R(.85,1.05),.35,.5];s.f=[.055,pick([3,4]),pick([2,3])];s.d=[R(.0,1)<.6?.28:0,.2,.3,.04];s.irr=0;s.fr=F}
else if(kind=='stone'){s={...ST.lime};s.wall=jit(pick([0xd6cbb6,0xc9bfae,0xb8ad9c,0xe0dacb]),.1);s.sp=jit(s.wall,.2);s.bay=R(2.3,3.2);s.fl=R(3.4,3.8);s.f=[.055,pick([1,2]),2];s.irr=R(0,.15);s.fr=F;if(rnd()<.45){s.d=[.3,.22,.4,.05];s.m=[.55,.95,.55,.42]}}
else if(kind=='office'){s={...pick([ST.white,ST.grid,ST.dark,ST.white])};s.wall=s.s=='lime'||s.s=='conc'?jit(pick([0xe6e2d8,0xc6c0b2,0xb0a896,0xd9d4c8]),.08):s.wall;s.bay*=R(.85,1.25);s.fl=R(3.5,4)}
else{s={...ST.glass};s.sp=pick([0x18242a,0x2a3a40,0x1a1f22,0x39443f]);s.gl=pick([0x7fb0bd,0x8fa8a0,0x7c97b0]);s.bay=R(1.3,1.8)}
s.blinds=R(.35,.75);const Z={tenement:[0,1],prewar:[2,2],postwar:[0,0],loft:[1,1],stone:[2,2],office:[1,1]}[kind]||[0,0];s.zb=Z[0];s.zt=Z[1];{const h=Math.abs(Math.sin(s.bay*91.7+s.fl*37.3)*4375.8)%1,q=({loft:[1,2],stone:[0,2,3],prewar:[0,0,3],office:[0,1]})[kind];s.pe=q?q[Math.floor(h*q.length)]:0}s.kind=kind;return s}
// what a building shows its neighbours: common brick and hardly any windows
export const party=s=>{const c=s.brk?s.wall:pick(REDS);return{...ST.brick,kind:'party',s:pick(['brk1','brk1','brky']),tile:s.s=='brky'?2.1:.94,wall:jit(rnd()<.35?pick([0xb9b1a2,0x9c8f80,0xcac5b8]):c,.2),sp:0x8a7a68,lintel:0,irr:R(1.05,1.45),bay:R(2.4,3.6),fl:s.fl,m:[.95,1.1,.95,.8],f:[.05,1,2],d:[0,.12,0,.2],fr:0x55524c,gray:.8,blinds:.6}};

const GL=`
varying vec2 vM;flat varying vec4 vFA,vFB,vFC,vFD,vFE,vFF;uniform float uTile,uR,uSpec;uniform vec2 uJ;uniform vec3 sunD;
#define SB(o,m) ((gS>>o)&m)
struct Hit{vec3 a;vec3 n;float r;float f;vec3 e;float sun;float ao;};
vec3 cW,cS,cF,cG;vec4 uM,uD,uF;float uBl;Hit gH;vec3 gLit;vec2 gBv;
int gS,gK;int gBd,gMo;float gSd,gN,gYb,gYc,gAo,gStr,gWet,gFine;vec3 gMac;vec4 gCov; // gCov: paint or cement over the brick, and how much of it
vec2 gO0,gO1,gW0,gW1;float gRise;
vec3 upk(float c){return pow(vec3(floor(c/65536.),floor(mod(c,65536.)/256.),mod(c,256.))/255.,vec3(2.2));}
// once per pixel: colours, and everything on the wall that is larger than a window
void setup(vec2 p,float pix){cW=upk(vFC.x);cS=upk(vFC.y);cF=upk(vFC.z);cG=upk(vFC.w);uBl=vFB.z;gS=int(vFB.w+.5);gK=SB(0,15);gSd=50.*h21(vec2(mod(vFC.x,1021.),mod(vFC.y,997.)));{float a=fract(gSd*3.17);gBd=a<.5?0:a<.75?1:2;gMo=int(fract(gSd*8.7)*4.);}float H=vFA.w,L=vFA.z,s=vFB.x;gN=floor((H-.8)/vFA.y+.5);gYb=float(SB(17,3))*vFA.y;gYc=SB(19,3)>0?(gN-float(SB(19,3)))*vFA.y:0.;
 float big=fbm(p*.045+s*7.),str=fbm(vec2(p.x*1.9+s+1.3*vn(p*vec2(.35,.09)+s),p.y*.13));gFine=vn(p*vec2(.8,1.7)+s*3.);gMac=vec3(mix(.66,1.2,big)*mix(.86,1.12,gFine));gStr=smoothstep(.42,.75,str)*mix(.25,1.05,fract(gSd*4.3));gCov=vec4(0.);
 float up=H-p.y;gAo=1.-.55*exp(-max(up-.3,0.)*1.7);if(gYb>0.&&p.y<gYb)gAo*=1.-.5*exp(-(gYb-p.y)*3.2);if(gYc>0.&&p.y<gYc)gAo*=1.-.5*exp(-(gYc-p.y)*3.2);
 if(vFB.y<1.){gAo*=1.-.5*exp(-p.y*1.3);gMac*=mix(vec3(1.),vec3(.74,.70,.64),smoothstep(9.,0.,p.y)*.5);}
 gWet=rain*(.35+.65*gStr);
 if(gK==8){
  // mended patches, soot at the top, long damp stains: no big wall keeps one colour
  for(int i=0;i<4;i++){float a=h21(vec2(s*3.1+float(i)*7.7,5.)),b=h21(vec2(s*1.7+float(i)*3.3,9.)),e=fract(a*37.);vec2 c0=vec2(L*mix(.08,.92,a),H*mix(.12,.95,b)),hf=vec2(1.2+3.2*e,1.0+3.4*fract(b*53.)),d=abs(p-c0+.35*(vn(p*vec2(1.1,1.9))-.5)+.14*(vn(vec2(floor(p.x/.215),floor(p.y/.073))*.7)-.5))-hf;gMac*=mix(vec3(1.),e<.45?vec3(1.42,1.38,1.30):e<.75?vec3(.60,.56,.54):vec3(1.12,.86,.72),smoothstep(.05,-.03-pix,max(d.x,d.y))*.85);}
  gMac*=mix(1.,.55,smoothstep(.46,.72,fbm(vec2(p.x*.42+s,p.y*.06)))*smoothstep(H*.15,H,p.y))*mix(.62,1.,smoothstep(0.,5.,H-p.y))*mix(.75,1.22,fbm(p*.13+s*2.));
  float h0=h21(vec2(s,1.)),h1=h21(vec2(s,2.)),h2=h21(vec2(s,3.)),w=.12*(vn(p*1.7)-.5)+.05*(vn(p*7.)-.5);vec2 q=p+w;
  if(H>13.&&h0<.72){ // the ghost of the house that once stood against this wall
   float y1=H*mix(.26,.62,h1)-vFB.y*.3,x0=L*mix(-.1,.18,h2),x1=x0+min(L*.9,mix(8.,15.,h1)),gb=h2<.4?.35*(min(abs(q.x-x0),abs(x1-q.x))):0.;float ins=min(min(q.x-x0,x1-q.x),y1+min(gb,2.2)-q.y);
   float sm=smoothstep(-.02,.03+pix,ins);vec3 c=h1<.5?vec3(.30,.285,.26):cW*.55+.03;float loss=smoothstep(.56,.62,fbm(floor(p/vec2(.1,.073))*vec2(.055,.05)+s*9.));gCov=vec4(c*(.8+.35*vn(p*.6+s)),sm*(1.-.85*loss));
   gMac*=1.-.55*(1.-smoothstep(.05,.13+pix,abs(ins+.04))); // tar line along the old roof
   if(ins>0.){float fy=mod(p.y+vFB.y,3.15);gMac*=1.-.3*(1.-smoothstep(.06,.12+pix,abs(fy-.2)))*(1.-smoothstep(.2,.5,pix));}
   float cx=mix(x0,x1,.7),fl=abs(abs(q.x-cx)-.55);if(p.y<H-.5)gMac*=1.-.42*(1.-smoothstep(.1,.24+pix,fl))*smoothstep(y1-6.,y1-3.,p.y)*(.6+.4*vn(p*vec2(3.,.6)));}
  else if(H>13.&&h0>.86){float y1=H*mix(.3,.5,h1);gCov=vec4(h2<.5?vec3(.42,.40,.36):vec3(.13,.05,.04),smoothstep(-.02,.03+pix,y1-q.y)*smoothstep(.62,.5,fbm(p*.9+s)));}
  if(vFB.y<1.&&h2>.35){float k=smoothstep(-.02,.02+pix,2.5+h1*1.2+w*.6-p.y);gCov=mix(gCov,vec4(h1<.35?vec3(.10,.11,.11):h1<.7?vec3(.26,.25,.23):vec3(.12,.045,.035),.94),k*(1.-.8*smoothstep(.6,.66,fbm(p*1.6+s*5.))));}}
}
// ---- interiors
float bx(vec2 q,vec2 c,vec2 h){vec2 d=abs(q-c)-h;return max(d.x,d.y);}
bool office(){return gK==6||gK==7||gK==0||gK==5&&fract(gSd*1.7)>.62;}
vec2 roomId(vec2 id){return vec2(floor(id.x/(office()?3.:1.+step(.55,h21(vec2(id.y,gSd))))),id.y);}
// colour and strength of the light in this room: most are out, few are alike
void lamps(vec2 id){vec2 r=roomId(id);float a=h21(r*vec2(1.3,1.7)+vFB.x*3.1),b=h21(r+vFB.x*1.9+40.),c=fract(b*61.7),pr=mix(.16,.46,fract(gSd*5.7));bool of=office();
 if(of){float fl=h21(vec2(id.y*3.7,gSd));pr=fl>.88?.86:fl>.72?.42:mix(.07,.2,fract(gSd*3.3));}
 pr=mix(pr,.10,dawn);if(a>pr){gLit=vec3(0.);return;}
 vec3 k;float s=mix(.16,1.25,b*b);
 if(of)k=c<.58?vec3(1.16,.93,.62):c<.76?vec3(.86,.98,.98):vec3(1.28,.82,.42);
 else{k=c<.34?vec3(1.42,.68,.24):c<.66?vec3(1.34,.82,.38):c<.79?vec3(1.16,.92,.62):c<.86?vec3(.86,.98,.98):c<.955?vec3(.26,.46,1.05):c<.96?vec3(1.2,.36,.34):vec3(1.2,.86,.5);if(c>.86)s=.22+.4*b;}
 gLit=k*s;}
vec3 room(vec2 q,vec3 v,vec2 B,vec2 id,float far){bool of=office(),lit=gLit.g>0.;vec3 avg=lit?gLit*.36:mix(vec3(.003,.004,.006),vec3(.05,.055,.06),dawn);if(far>=1.)return avg;
 vec2 rid=roomId(id);float nb=of?3.:1.+step(.55,h21(vec2(id.y,gSd))),h1=h21(rid*1.7+vFB.x*3.1),h2=fract(h1*37.7),h3=fract(h1*91.3),h4=fract(h1*213.7);
 vec2 rm=vec2(B.x*nb,min(B.y*.95,3.4));float x=q.x+B.x*(id.x-rid.x*nb),dp=of?5.+4.*h1:3.1+1.7*h1;
 vec3 iv=1./max(abs(v),vec3(1e-4));float tz=dp*iv.z,tx=(v.x>0.?rm.x-x:x)*iv.x,ty=(v.y>0.?rm.y-q.y:q.y)*iv.y,t=min(tz,min(tx,ty));if(ty<0.)t=min(tz,tx);vec3 h=vec3(x,q.y,0.)+v*t;
 vec3 wc=of?mix(vec3(.55,.54,.50),vec3(.40,.44,.46),h2):h2<.45?vec3(.60,.54,.44):h2<.6?vec3(.34,.42,.34):h2<.75?vec3(.36,.42,.50):h2<.86?vec3(.55,.30,.20):vec3(.62,.61,.58);
 vec3 lp=vec3(rm.x*mix(.3,.7,h3),rm.y-.62,dp*.45),c,em=vec3(0.);bool flo=h4<.4&&!of;if(flo)lp=vec3(rm.x*(h3<.5?.16:.84),1.5,dp*.72);
 if(ty<=tx&&ty<=tz&&ty>=0.){if(v.y>0.){c=vec3(.66,.65,.62);if(of){vec2 u=vec2(h.x/1.5,h.z/1.8);vec2 a=abs(fract(u)-.5);float s=smoothstep(.36,.33,a.x)*smoothstep(.14,.11,a.y)*step(.12,h21(floor(u)+rid));em=vec3(2.6)*mix(.45,1.1,fract(h1*17.3))*mix(s,.13,smoothstep(.015,.07,far));c*=.8+.2*step(.03,min(fract(u.x*2.5),fract(u.y*3.)));}}
  else{c=of?vec3(.13,.14,.15):vec3(.26,.15,.08)*(.7+.5*h21(vec2(floor(h.x*9.),rid.y)));if(!of&&bx(h.xz,vec2(rm.x*.5,dp*.5),vec2(rm.x*.3,dp*.25))<0.)c=mix(vec3(.30,.09,.07),vec3(.12,.17,.24),step(.5,h3));}}
 else if(tz<=tx){c=wc;float X=h.x,Y=h.y;if(!of&&h2>.9)c*=.85+.15*step(.5,fract(X*5.));
  if(of){c*=1.-.25*step(.97,fract(X/1.2));if(h3<.6&&Y<1.45){c=vec3(.24,.26,.29)*(.8+.4*h21(floor(vec2(X/1.4,1.))+rid));}else if(bx(vec2(mod(X,2.4),Y),vec2(1.2,1.75),vec2(.75,.42))<0.)c=h4<.5?vec3(.75):vec3(.12,.2,.26);}
  else{float dx0=rm.x*mix(.2,.8,h4);
   if(h3<.34){if(Y<.92)c=vec3(.42,.38,.32)*(.9-.35*step(.96,fract(X*1.8)))*(Y>.86?.45:1.);else if(Y>1.45&&Y<2.15)c=mix(vec3(.62,.58,.50),vec3(.20,.30,.30),step(.5,h2))*(1.-.4*step(.95,fract(X*1.8)));else if(Y<1.45)c=vec3(.70,.70,.66)*(1.-.2*step(.9,max(fract(X*7.),fract(Y*7.))));if(bx(vec2(X,Y),vec2(rm.x*.85,.9),vec2(.35,.9))<0.)c=vec3(.72,.73,.74);}
   else if(h3<.62&&bx(vec2(X,Y),vec2(rm.x-dx0,1.05),vec2(.62,1.05))<0.){float r=Y/.35,k=h21(vec2(floor(X*22.),floor(r))+rid);c=fract(r)<.1?vec3(.20,.12,.07):fract(r)<.45+.4*k?mix(vec3(.45,.12,.08),vec3(.12,.22,.32),fract(k*7.))*(.5+.8*fract(k*31.)):vec3(.05,.035,.03);}
   else{vec2 u=vec2(X-rm.x+dx0,Y-1.55);if(bx(u,vec2(0.),vec2(.42,.30))<0.)c=bx(u,vec2(0.),vec2(.37,.25))<0.?mix(vec3(.55,.45,.25),vec3(.12,.25,.35),smoothstep(-.2,.2,u.y+.15*sin(u.x*9.+h1*9.))):vec3(.07,.05,.04);}
   float dd=bx(vec2(X,Y),vec2(dx0,1.03),vec2(.43,1.03));if(dd<.07&&h4>.3)c=dd>0.?vec3(.6,.57,.5):h4>.75?vec3(.02):vec3(.36,.22,.12);}}
 else{c=wc*.86;if(!of){vec2 u=vec2(h.z-dp*.45,h.y-1.5);if(bx(u,vec2(0.),vec2(.3,.4))<0.)c=bx(u,vec2(0.),vec2(.25,.35))<0.?vec3(.35,.30,.22)*(.4+h3):vec3(.06);if(h4>.6&&h.y<.95&&h.z>dp*.3)c=vec3(.24,.13,.07);}}
 float d2=dot(h-lp,h-lp);vec3 li=of?gLit*(1.05-.055*h.z):gLit*(.26+1.5/(1.+1.5*d2));if(!lit)li=mix(vec3(.010,.013,.020),vec3(.25,.27,.3),dawn)*exp(-h.z*.5);
 c=c*li+em*gLit*step(.01,gLit.g);
 // things standing in the room, on one sheet half way in
 float zm=dp*.5,tm=zm*iv.z;if(tm<t){vec2 m=vec2(x,q.y)+v.xy*tm;vec3 o=vec3(-1.);float X=m.x,Y=m.y;
  if(of){float u=mod(X,1.7)-.85;if(bx(vec2(u,Y),vec2(0.,.74),vec2(.74,.03))<0.||abs(abs(u)-.7)<.03&&Y<.74)o=vec3(.30,.26,.21);else if(h21(vec2(floor(X/1.7),h1))<.75&&bx(vec2(u,Y),vec2(.1,1.02),vec2(.27,.17))<0.)o=vec3(.03);else if(length(vec2((u+.3)*1.3,Y-.85))<.32&&h2<.8)o=vec3(.05,.05,.06);}
  else{float sx=rm.x*mix(.35,.65,h2);if(h3>.34){float s=min(bx(vec2(X,Y),vec2(sx,.28),vec2(.85,.28)),bx(vec2(X,Y),vec2(sx,.62),vec2(.68,.24)));if(s<.0)o=mix(vec3(.34,.14,.10),vec3(.16,.22,.26),h4)*(.75+.4*step(.4,Y));}
   else if(bx(vec2(X,Y),vec2(sx,.74),vec2(.6,.025))<0.||abs(abs(X-sx)-.52)<.03&&Y<.74||bx(vec2(X,Y),vec2(sx+.75,.5),vec2(.03,.5))<0.)o=vec3(.24,.13,.07);
   if(h2>.7){vec2 u=vec2(X-rm.x*.12,Y);if(u.y<.35?abs(u.x)<.15:length(vec2(u.x,u.y-.95))<.55*vn(u*9.+h1*9.)+.12)o=u.y<.35?vec3(.35,.15,.08):vec3(.035,.075,.03);}}
  if(lit&&fract(h1*517.)<.07){vec2 u=vec2(X-rm.x*mix(.3,.7,h4),Y);float s=min(length((u-vec2(0.,1.62))*vec2(1.2,1.))-.115,min(max(abs(u.x)-.21+.1*smoothstep(1.25,1.5,u.y),max(u.y-1.5,.75-u.y)),max(abs(u.x)-.16,u.y-.8)));if(s<0.)o=u.y>1.5?vec3(.25,.15,.1):mix(vec3(.10,.12,.18),vec3(.3,.1,.08),h3)*(.5+.5*step(.85,u.y));}
  if(o.x>=0.)c=o*(lit?gLit*(of?.8:.55):vec3(.006,.008,.012));}
 if(!of&&lit){float tl=lp.z*iv.z;if(tl<t){vec2 m=vec2(x,q.y)+v.xy*tl-lp.xy;if(flo?abs(m.x)<.17-.25*m.y&&abs(m.y)<.15:length(m*vec2(1.,1.35))<.2)c=gLit*3.2;else if(flo?abs(m.x)<.014&&m.y<0.:abs(m.x)<.012&&m.y>0.)c*=.25;}}
 return mix(c,avg,far);}
// ---- masonry
void grain(vec2 p,float pix){if(pix<.02){float nr=1.-smoothstep(.004,.02,pix),gr=vn(p*210.)*.6+vn(p*430.)*.4,pt=smoothstep(.74,.86,vn(p*95.))*smoothstep(.45,.7,vn(p*6.));gH.a*=mix(1.,(.90+.2*fbm(p*4.))*(.86+.28*gr)*(1.-.22*pt),nr);gH.n=normalize(gH.n+vec3(vn(p*190.)-.5,vn(p*190.+31.)-.5,0.)*.24*nr);}}
void brickAt(vec2 p,vec3 c,float pix,bool sold){vec2 P=sold?p.yx:p;float row=floor(P.y/.073),ly=P.y-row*.073,w=.215,x=P.x,k,lx,hd=0.;int bd=gBd;
 if(bd==2&&!sold){x+=.16*mod(row,2.);k=floor(x/.32);lx=x-k*.32;k*=2.;if(lx>.215){lx-=.215;w=.105;k+=1.;hd=1.;}}else{if(bd==0&&!sold&&mod(row,6.)<.5){w=.1075;hd=.7;}else if(!sold)x+=.1075*mod(row,2.);k=floor(x/w);lx=x-k*w;}
 c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.14);float fd=1.-smoothstep(.012,.06,pix),h=h21(vec2(k,row)+gSd),h2=fract(h*57.3),j,d=min(min(lx,w-lx),min(ly,.073-ly));
 vec3 m=gMo==0?c*.5:gMo==1?mix(c,vec3(.24,.23,.21),.55):gMo==2?c*1.45:mix(c,vec3(.20,.16,.11),.5);
 float pt=smoothstep(.80,.81+pix,vn(vec2((floor(x/.215)+.5)*.215,row*.073)*vec2(.42,.6)+gSd*3.));m=mix(m,m*1.25+.02,pt);c=mix(c,c*vec3(1.10,1.14,1.16)+.006,pt);
 float lt=smoothstep(.1,.5,c.g);c*=1.+(h-.5)*mix(.62,.26,lt)*fd;c*=1.-(mix(.48,.2,lt)*step(.92,h2)+.20*hd)*fd;c=mix(c,c*vec3(1.16,.92,.76),(h2-.4)*fd);
 j=mix(clamp((.0052+pix*.5-d)/max(pix,.0025),0.,1.),.2,smoothstep(.018,.05,pix));gH.a=mix(c,m*.9,j);gH.r=mix(.90-.12*h,.97,j);gH.n=vec3(0.,0.,1.);
 if(pix<.014){vec2 e=vec2(lx<w*.5?lx:lx-w,ly<.0365?ly:ly-.073);if(sold)e=e.yx;vec2 g=(1.-smoothstep(vec2(.005),vec2(.013),abs(e)))*-sign(e);gH.n=normalize(vec3((g*.75+(vec2(h,h2)-.5)*.14)*(1.-smoothstep(.006,.014,pix)),1.));}grain(p,pix);}
void stoneAt(vec2 p,vec3 c,float pix,vec2 bs,float dep){vec2 q=p/bs;q.x+=.5*mod(floor(q.y),2.);vec2 i=floor(q),f=(fract(q)-.5)*bs,d=bs*.5-abs(f);float h=h21(i+gSd),m=min(d.x,d.y),w=dep*.5;float j=clamp((w+pix*.5-m)/max(pix,.003),0.,1.)*clamp(dep*1.6/pix,0.,1.);
 gH.a=c*(.82+.32*h)*(.72+.55*fbm(p*vec2(1.7,2.6)+h*9.))*(1.-.68*j);gH.r=.84;vec2 g=(1.-smoothstep(vec2(w),vec2(w+dep*.9+.006),d))*sign(f);gH.n=normalize(vec3(g*.8*smoothstep(dep*2.+.01,dep*.4,pix),1.));grain(p,pix);}
void texAt(vec2 p,vec2 dx,vec2 dy,vec3 c,float pix){vec2 u=p/uTile;gH.a=textureGrad(map,u,dx/uTile,dy/uTile).rgb;gH.a*=c;vec3 t=textureGrad(normalMap,u,dx/uTile,dy/uTile).xyz*2.-1.;gH.n=normalize(vec3(t.xy*.9,t.z));gH.r=clamp(textureGrad(roughnessMap,u,dx/uTile,dy/uTile).g*uR*1.15,.2,1.);
 if(uJ.x>0.){vec2 q=p/uJ;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5,d=(.5-abs(f))*uJ;float j=clamp((.006+pix*.5-min(d.x,d.y))/max(pix,.003),0.,1.)*clamp(.03/pix,0.,1.);gH.a*=(1.-.55*j)*(.86+.28*h21(floor(q)+gSd));gH.n=normalize(gH.n+vec3((1.-smoothstep(vec2(.004),vec2(.016),d))*sign(f)*.6*smoothstep(.03,.005,pix),0.));}grain(p,pix);}
// the wall itself at a point; cl: how the base storeys are faced
void wallAt(vec2 p,vec2 dx,vec2 dy,vec3 c,float pix,int cl){gH.f=.04;gH.e=vec3(0.);
 if(cl==1)stoneAt(p,cS,pix,vec2(1.15,.48),.045);else if(cl==2)stoneAt(p,cS,pix,vec2(1.4,.72),.012);
 else{
#ifdef BRICK
  float row=floor(p.y/.073);vec3 b=c;if(cl==3)b=mix(vec3(.10,.105,.10),mix(vec3(.30,.28,.24),vec3(.13,.045,.035),step(.66,fract(gSd*1.7))),step(.33,fract(gSd*1.7)));
  if(cl==4&&mod(row,11.)<2.5){float y=mod(p.y,.803);stoneAt(vec2(p.x+floor(p.y/.803)*.4,y+.14),cS,pix,vec2(.9,.5),.01);if(y>.205||y<.015)gH.a*=.5;}
  else{if(SB(16,1)==1&&cl==0&&mod(row,18.)<2.)b=mix(c,cS,.32);
   if(SB(15,1)==1&&cl==0&&gYc>0.&&p.y>gYc+.2){vec2 u=floor(p/vec2(.1075,.073));if(mod(u.x+u.y,10.)<1.||mod(u.x-u.y,10.)<1.)b*=mix(.60,1.,smoothstep(.05,.2,pix));}
   brickAt(p,b,pix,false);if(gCov.a>.0){gH.a=mix(gH.a,gCov.rgb*(.86+.28*gFine)*(.9+.1*gH.n.z),gCov.a);}}
#else
  texAt(p,dx,dy,c,pix);if(cl>2){float y=mod(p.y,.8);gH.a*=y<.05?.5:1.;}
#endif
 }}
void done(){gH.a*=gMac*gAo;gH.a*=1.-.21*gStr;gH.r=clamp(gH.r*mix(1.,.62,gWet),.12,1.);gH.a*=1.-.16*gWet;}
bool rc(vec2 q,vec2 a,vec2 b){vec2 h=(b-a)*.5,l=q-a-h,d=h-abs(l);float m=min(d.x,d.y);if(m<0.)return false;gBv=(d.x<d.y?vec2(sign(l.x),0.):vec2(0.,sign(l.y)))*(1.-smoothstep(.006,.04,m));return true;}
void stn(vec3 c,vec2 p){gH.a=c*(.74+.5*fbm(p*3.1+gSd));gH.n=normalize(vec3(gBv*.95,1.));gH.r=.82;gH.f=.04;}
float topY(float x){if(gRise<=0.)return gO1.y;float u=(x-(gO0.x+gO1.x)*.5)/((gO1.x-gO0.x)*.5);return gO1.y-gRise+gRise*sqrt(max(0.,1.-u*u));}
bool inO(vec2 g){return g.x>gO0.x&&g.x<gO1.x&&g.y>gO0.y&&g.y<topY(g.x);}
// the face of the wall round a window: lintel or arch, sill, panels, quoins, string courses
void front(vec2 p,vec2 q,vec2 id,vec2 dx,vec2 dy,float pix,vec3 c,int cl,bool win,bool rec){float L=vFA.z,sh=1.;vec2 B=vFA.xy;wallAt(p,dx,dy,c,pix,cl);bool party=gK==8,pl=gK==3||gK==6||gK==0;vec3 st=cS;
 if(SB(13,1)==1&&cl==0&&!rec){float x=min(p.x,L-p.x),k=mod(floor(p.y/.36),2.),w=min(k<.5?.36:.6,uM.x-.12),y=mod(p.y,.36);if(x<w&&w>.2){gBv=vec2(0.);if(rc(vec2(x,y),vec2(-.1,.008),vec2(w,.352))){gBv.x*=p.x<L*.5?1.:-1.;stn(st,p);}else gH.a*=.35;}else if(x<w+.05)sh*=.72;}
 if(win){vec2 o0=gW0,o1=gW1;float cx=(o0.x+o1.x)*.5,hw=(o1.x-o0.x)*.5,x=q.x-cx,ax=abs(x),y=q.y-o1.y;int ln=SB(10,7);if(cl==1||cl==2)ln=ln==5?5:3;
  // panel under the window
  if(!party&&!pl&&o0.y>.72&&(rec||gK==5||q.y+float(id.y)*B.y>gYc&&gYc>0.)&&rc(q,vec2(o0.x+.02,.16),vec2(o1.x-.02,o0.y-.3))){vec2 a=q-vec2(cx,(o0.y-.14)*.5),h=vec2(hw-.02,(o0.y-.46)*.5),d=h-abs(a);float m=min(d.x,d.y);vec3 pc=rec&&gK==4?mix(cF,cS,.35):mix(cW,cS,.7);stn(pc,p);if(m>.06){gH.n.xy=vec2(0.);gH.a*=.78;if(m<.1){gH.n=normalize(vec3((d.x<d.y?vec2(-sign(a.x),0.):vec2(0.,-sign(a.y)))*.8,1.));gH.a*=a.y>0.?.6:1.;}else{int o=int(gSd)%4;if(o==0){float r=abs(a.x)/h.x+abs(a.y)/h.y;gH.a*=abs(r-.62)<.12?1.35:.92;}else if(o==1){float r=length(vec2(mod(a.x+.2,.4)-.2,a.y));gH.a*=abs(r-.11)<.03?1.4:r<.04?1.4:.9;}else if(o==2)gH.n=normalize(vec3(sin(a.x*52.)*.5*smoothstep(.05,.01,pix),0.,1.));}}}
  // sill, its shadow and the dirt that runs from its ends
  float below=o0.y-q.y;if(below>0.&&!(rec&&uM.x<uD.z)){float ex=min(abs(q.x-o0.x+.05),abs(q.x-o1.x-.05)),nz=vn(vec2(p.x*23.,p.y*1.3)+gSd);
   gMac*=1.-.42*smoothstep(.13,.0,ex-.05*nz)*exp(-below*1.5)*smoothstep(.1,.16,below)*(.4+.9*nz);if(ax<hw)gMac*=1.-.30*smoothstep(.35,.8,nz)*exp(-below*1.1);
   if(h21(id*vec2(5.1,3.3)+vFB.x)<uD.w&&hw<1.1)gMac*=mix(vec3(1.),vec3(.42,.36,.30),smoothstep(.17,.02,abs(x+.1*(nz-.5)-.08))*exp(-below*.7));
   if(rc(q,vec2(o0.x-.11,o0.y-.15),vec2(o1.x+.11,o0.y+.02)))stn(party?mix(cW,cS,.5):st*1.08,p);else if(ax<hw+.11&&below<.5)sh*=mix(.42,1.,smoothstep(.13,.5,below));}
  if(gRise>0.){ // voussoirs, keystone, impost
   vec2 u=vec2(q.x-(gO0.x+gO1.x)*.5,q.y-(gO1.y-gRise));float w=(gO1.x-gO0.x)*.5,r=length(u/vec2(w,gRise)),th=.24;if(u.y>-.04&&r<1.+th/w){float a=atan(u.x/w,max(u.y,0.)/gRise)*w/.115,k=floor(a+.5),fa=abs(fract(a)-.0-.5);bool key=abs(u.x)<.085;vec3 vc=gK==4||cl==0&&gSd<18.?c*mix(.7,1.05,h21(vec2(k,3.))):st*(.88+.24*h21(vec2(k,3.)));gBv=vec2(0.);if(key)vc=st*1.12;stn(vc,p);gBv=vec2(0.);if(!key&&fa>.44)gH.a*=mix(.55,1.,smoothstep(.01,.05,pix));if(r>1.+(th-.03)/w)gH.a*=.6;gH.n=normalize(vec3(normalize(u+1e-4)*.35*smoothstep(1.+(th-.06)/w,1.+th/w,r),1.));sh=1.;}
   else if(u.y<=-.04&&u.y>-.19&&abs(u.x)<w+.24){gBv=vec2(0.);stn(st,p);}else if(r<1.+(th+.1)/w&&u.y>0.)sh*=.75;}
  else if(y>=0.){
   if(ln==0&&rc(q,vec2(o0.x-.14,o1.y-.01),vec2(o1.x+.14,o1.y+.23)))stn(party?mix(cW,cS,.4):st,p);
   else if(ln==1){float u=ax/(hw+.02),a0=.13*(1.-u*u);if(ax<hw+.10&&y<a0+.215){if(y<a0&&!party){gH.a=mix(cF,c,.35)*.8;gH.r=.5;gH.n=vec3(0.,0.,1.);sh*=.7;}else{brickAt(vec2(x*(1.-.12*(y-a0)),y-a0+.002),c*.82,pix,true);if(ax<.09&&!party&&gSd<25.){gBv=vec2(0.);stn(st,p);}}}else if(ax<hw+.12&&y<a0+.3)sh*=.85;}
   else if(ln==2){if(ax<hw+.11&&y<.215){brickAt(vec2(p.x,y+.002),c*(gSd<25.?.74:1.2),pix,true);}else if(ax<hw+.11&&y<.23)gH.a*=.6;}
   else if(ln==3){float e=hw+.06+y*.42;bool key=ax<.085+y*.12;if(y<(key?.40:.31)&&ax<e){float k=x/(1.+y*.5)/.24;stn(st*(key?1.15:.88+.24*h21(vec2(floor(k),id.y)+gSd)),p);gH.n=vec3(0.,0.,1.);float g=abs(fract(k)-.5);if(!key&&g>.47)gH.a*=mix(.5,1.,smoothstep(.01,.06,pix));if(key&&ax>.07+y*.12)gH.a*=.55;}else if(y<.45&&ax<e+.03)sh*=.82;}
   else if(ln==4&&ax<hw+.12&&y<.02){gH.a=vec3(.12,.05,.03);gH.r=.8;}
   else if(ln==4&&ax<hw+.1)gMac*=mix(vec3(1.),vec3(.85,.62,.48),exp(-y*9.)*vn(vec2(p.x*9.,1.)));}
  if(ln==5&&gRise<=0.&&below<0.&&ax<hw+.17&&y<.19){vec2 d=vec2(ax-hw,y);float m=max(d.x,d.y);if(m>0.){gBv=d.x>d.y?vec2(sign(x),0.):vec2(0.,1.);gBv*=smoothstep(.10,.17,m)-.8*(1.-smoothstep(.0,.05,m));stn(st*1.05,p);if(abs(m-.09)<.012)gH.a*=.55;}}
  if(q.x>o0.x&&q.x<o1.x&&q.y>o0.y&&q.y<o1.y&&gRise<=0.){float w=max(gO0.x-q.x,q.x-gO1.x);gBv=vec2(0.);stn(st,p);gH.n=normalize(vec3((q.x<gO0.x?-1.:1.)*smoothstep(.05,.0,w)*.5,0.,1.));sh=.9;}}
 if(SB(14,1)==1&&!party&&!rec&&id.y>=0.&&p.y<gN*B.y&&p.y>gYb){float y=q.y-vFD.y;if(abs(y+.06)<.08&&(!win||q.x<gW0.x||q.x>gW1.x||q.y<gW0.y)){gBv=vec2(0.,smoothstep(-.02,.02,y)-smoothstep(-.10,-.14,y));stn(st*1.08,p);sh=1.;}else if(y<-.14&&y>-.45)sh*=mix(.5,1.,smoothstep(-.14,-.42,y));}
 // string courses with a row of dentils
 for(int k=0;k<2;k++){float Y=k==0?gYb:gYc;if(Y<=0.||pl||party)continue;float y=p.y-Y;if(y>-.42&&y<.17){gBv=vec2(0.);if(y>-.15){stn(st*1.1,p);gBv=vec2(0.,smoothstep(.10,.17,y)-smoothstep(-.06,-.15,y));gH.n=normalize(vec3(gBv,1.));if(abs(y-.05)<.012)gH.a*=.5;sh=1.;}else{float u=mod(p.x,.26);if(u<.15&&y>-.33){stn(st*.8,p);sh=.75;}else sh=.42;}}}
 // iron stars where tie rods end
 if((party||gK==1)&&pix<.12){vec2 u=vec2(mod(p.x+B.x*.5,B.x*2.)-B.x*.5,q.y<B.y*.5?q.y:q.y-B.y);float r=length(u),a=atan(u.y,u.x);if(r<.17*(.62+.38*cos(a*5.))&&fract(gSd*9.1)<.5&&floor(p.y/B.y+.5)>1.5){gH.a=vec3(.03,.026,.024);gH.r=.6;}else if(r<.2)sh*=.7;}
 gH.ao*=sh;done();gH.a*=mix(1.,sh,.55);}
// a building of glass opposite, seen in the panes
vec3 mirror(vec2 p,vec3 v,vec3 n,float pix){vec3 r=vec3(v.xy+n.xy*2.*v.z,v.z);float d=58.;vec2 h=vec2(p.x,p.y+vFB.y)+r.xy/max(r.z,.12)*d;float c=floor(h.x/17.+gSd),top=18.+70.*h21(vec2(c,gSd)),w=pix*1.;vec3 s=mix(vec3(.034,.030,.034),vec3(.014,.017,.030),clamp(h.y/140.,0.,1.));if(h.y>top)return s;vec2 u=h/vec2(2.7,3.4),f=abs(fract(u)-.5);float l=step(.80,h21(floor(u)+c))*smoothstep(.33,.2,f.x)*smoothstep(.34,.2,f.y);l=mix(l,.06,smoothstep(.2,.9,pix));return vec3(.010,.010,.013)+l*mix(vec3(.9,.6,.3),vec3(.5,.65,.8),h21(floor(u)+3.))*.20;}
// blinds, curtains and what stands on the sill. w: place in the opening, returns how much of the room is covered
float dress(vec2 id,vec2 w,vec2 sz,float pix,out vec3 c){float a=h21(id*3.3+vFB.x),b=h21(id+vFB.x+21.),k=fract(b*7.7);c=k<.4?vec3(.70,.65,.54):k<.62?vec3(.58,.57,.54):k<.74?vec3(.58,.47,.36):k<.86?vec3(.26,.33,.40):vec3(.36,.40,.28);
 if(office()){c=mix(vec3(.50,.49,.45),vec3(.36,.37,.37),fract(gSd*1.3))*(.92+.16*b);k=.9;a=mix(a,h21(roomId(id)*2.3+vFB.x),.55)*1.5;b=mix(b,h21(roomId(id)+vFB.x),.6);}
 if(a>uBl)return 0.;float t=a/uBl;if(office())t=t<.7?.5:.1;if(t<.36){float y=1.-b*b*.95-.05;if(w.y/sz.y<y)return 0.;c*=.92;if(w.y/sz.y<y+.035/sz.y)c*=.5;return 1.;}
 if(t<.62){float y=k<.4?0.:1.-b;if(w.y/sz.y<y)return 0.;c=mix(c,vec3(.62,.60,.55),.7);float s=fract(w.y*20.);c*=mix(.62+.38*smoothstep(.1,.6,s),.86,smoothstep(.01,.05,pix));return mix(s>.82?.35:1.,.9,smoothstep(.01,.05,pix));}
 if(t<.88){float e=mix(.14,.42,b)*sz.x*(.88+.12*w.y/sz.y),x=min(w.x,sz.x-w.x);if(x>e)return 0.;c*=mix(.72+.4*sin(w.x*70.+3.*sin(w.y*2.)),.78,smoothstep(.02,.07,pix));return .96;}
 c=vec3(.62,.60,.56)*mix(.86+.14*sin(w.x*90.),.9,smoothstep(.01,.05,pix));return .72;}
void pane(vec2 id,vec2 q,vec2 g,vec2 w,vec2 sz,vec2 pc,vec3 v,vec2 B,vec2 p,float pix,float open,float tilt){vec2 pid=id*3.+floor(w/sz*pc),tl=h22(pid+vFB.x*5.)-.5;gH.n=normalize(vec3(tl*tilt+(vec2(vn(p*.9+pid),vn(p.yx*.9+pid+4.))-.5)*.016,1.));gH.r=.035+.09*gStr*rain;gH.f=uSpec;gH.a=vec3(.008);if(open>0.){gH.f=.02;gH.r=.9;}
 lamps(id);vec3 cc,rc=vec3(0.);float k=dress(id,w,sz,pix,cc);if(open>0.)k*=.5;if(k<1.)rc=room(g,v,B,id,clamp(pix*2.5-.35,0.,1.));
 if(k>0.){float gl=.36+.34*exp(-2.*length(w/sz-vec2(.5,.75)));rc=mix(rc,cc*(gLit*gl+mix(vec3(.004),vec3(.34),dawn)),k);gH.a=mix(gH.a,cc*.42,k);}
 if(open<=0.&&!office()&&pix<.06&&h21(id+vFB.x+61.)<.17&&w.y<.42){for(int i=0;i<3;i++){float h=h21(id+float(i)*7.3+gSd),x=w.x-sz.x*(.2+.3*float(i)+.12*(h-.5)),ht=.08+.12*h;if(h>.72)continue;bool pot=abs(x)<.055&&w.y<ht,lf=h<.45&&length(vec2(x,w.y-ht-.09))<.16*vn(vec2(x,w.y)*28.+h*50.)+.02;if(pot||lf){vec3 o=lf?vec3(.030,.058,.022):h<.3?vec3(.30,.12,.06):vec3(.20,.22,.24);rc=o*(gLit*.35+.012);gH.a=o*.5;}}}
 gH.e=rc*mix(cG,vec3(1.),.45)*.6;}
#ifdef CURTAIN
void fac(vec2 p,vec3 v,vec3 S,vec2 B,vec2 dx,vec2 dy,float pix){uM=vFD;uD=vFE;uF=vFF;gH.sun=1.;gH.ao=1.;gH.e=vec3(0.);gH.f=.3;vec2 id=floor(p/B),q=p-id*B;float D=uD.x>0.?.24:.15,hw=uD.x>0.?.055:.032,e=min(q.x,B.x-q.x);float fa=smoothstep(.05,.18,pix);vec3 mc=mix(mix(cF,cW,.4),cS+.02,fa*.75);D*=1.-fa;bool top=p.y>gN*B.y;
 float mf=floor(gN*(.42+.16*fract(gSd*.37)));bool me=gN>13.&&(id.y==mf||id.y==gN-1.);
 if(e<hw){gH.a=mc*(.8+.2*gFine);gH.n=normalize(vec3((q.x<B.x*.5?1.:-1.)*smoothstep(hw*.4,hw,e)*.6*(1.-fa),0.,1.));gH.r=mix(.34,.7,fa);gH.f=mix(.3,.06,fa);gH.ao=mix(1.,gAo,.6);return;}
 float t=D/v.z;vec2 g=q+v.xy*t;if(fa<1.&&(g.x<hw||g.x>B.x-hw)){float k=((v.x>0.?B.x-hw:hw)-q.x)/v.x;gH.a=mc*.7;gH.n=vec3(v.x>0.?-1.:1.,0.,0.);gH.r=.4;gH.ao=.45+.5*(1.-v.z*k/D);return;}
 float sd=mix(smoothstep(0.,.15,min(g.x-hw,B.x-hw-g.x)),.8,fa);gH.ao=(.6+.4*sd)*mix(1.,gAo,.7);float ys=g.y;vec2 i2=id;if(ys<0.){ys+=B.y;i2.y-=1.;}else if(ys>B.y){ys-=B.y;i2.y+=1.;}
 if(me||top){float s=fract(ys*6.5);gH.a=mix(cS,mc,.35)*mix(.35+.8*smoothstep(.1,.9,s),.72,smoothstep(.02,.08,pix));gH.n=normalize(vec3(0.,mix(.8*s,.3,smoothstep(.02,.08,pix)),1.));gH.r=.5;gH.f=.12;if(abs(ys-B.y*.5)<.04||ys<.06)gH.a=mc*.8;return;}
 float sp=uM.y,tr=min(min(ys,abs(ys-sp)),B.y-ys);if(tr<.03){gH.a=mc*.9;gH.r=mix(.36,.7,fa);gH.f=mix(.3,.06,fa);gH.n=normalize(vec3(0.,.4*(1.-fa),1.));return;}
 vec2 cell=i2*vec2(1.,2.)+vec2(0.,step(sp,ys)),tl=h22(cell+vFB.x)-.5;vec3 nn=normalize(vec3(tl*.030+(vec2(vn(p*.8+cell),vn(p.yx*.8+cell))-.5)*.022,1.));float fr=uSpec*.45+(1.-uSpec*.45)*pow(1.-v.z,5.);
 if(ys<sp){lamps(i2);gH.a=cS*(.7+.6*h21(cell+7.))+vec3(.01);gH.r=mix(.08,.2,fa);gH.f=uSpec*.8;gH.n=nn;gH.e=gLit*.012*cG;}
 else{pane(i2,q,vec2(g.x,ys),vec2(g.x-hw,ys-sp),vec2(B.x-hw*2.,B.y-sp),vec2(1.),v,B,p,pix,0.,.03);gH.n=nn;gH.r=.04;}
 gH.e+=mirror(p,v,nn,pix)*fr*mix(vec3(1.),cG*1.6,.6)*(.75+.5*h21(cell+31.));}
#else
void fac(vec2 p,vec3 v,vec3 S,vec2 B,vec2 dx,vec2 dy,float pix){uM=vFD;uD=vFE;uF=vFF;gH.sun=1.;gH.ao=1.;gH.e=vec3(0.);vec3 m0=gMac;vec2 id=floor(p/B),l=p-id*B;vec2 q=l;bool rec=false;
 bool ib=p.y<gYb,ic=gYc>0.&&p.y>gYc;int cl=ib?(vFB.y>8.&&SB(4,7)!=2?0:SB(4,7)):0;gRise=0.;
 if(p.y>vFA.w-.8||p.x<.0||p.x>vFA.z){front(p,vec2(-9.),id,dx,dy,pix,cW,0,false,false);gMac=m0;return;}
 // first step in: the bays between the piers
 if(uD.x>0.){float a=uD.z,b=B.x-uD.z;if(l.x<a||l.x>b){front(p,vec2(-9.),id,dx,dy,pix,cW,cl,false,false);float e=min(abs(l.x-a),abs(l.x-b));gH.n=normalize(gH.n+vec3((l.x<a?1.:-1.)*smoothstep(.03,.0,e)*.7,0.,0.));gMac=m0;return;}
  float t=uD.x/v.z,hx=l.x+v.x*t;if(hx<a||hx>b){t=((v.x>0.?b:a)-l.x)/v.x;float z=v.z*t;vec2 h=p+v.xy*t;wallAt(vec2(z+p.x,h.y),dx,dy,cW,pix,cl);gH.n=vec3(v.x>0.?-1.:1.,0.,0.);gH.ao=1.-.5*z/uD.x;gH.sun=step(0.,gH.n.x*S.x);done();return;}
  q=l+v.xy*t;rec=true;float sx=q.x+S.x*(uD.x/max(-S.z,.02));gH.sun=smoothstep(a-.02,a+.02,sx)*(1.-smoothstep(b-.02,b+.02,sx));p+=v.xy*t;gH.ao=.66+.34*smoothstep(0.,.3,min(q.x-a,b-q.x));}
 if(q.y<0.){q.y+=B.y;id.y-=1.;}else if(q.y>B.y){q.y-=B.y;id.y+=1.;}
 float hz=float(ib?1:ic?2:0);
 if(uF.w>0.){float ch=h21(vec2(id.x*1.37+.5,vFB.x+3.));float k0=min(uF.w*.45,.35),mid=(uM.x+B.x-uM.z)*.5;if(ch<k0){uM.x=mid-.3;uM.z=B.x-mid-.3;uM.y+=.3;uF.y=1.;hz=0.;}else if(ch<uF.w*.62+max(uF.w-1.,0.)*.5){uM.x=99.;}}
 if(ib)uM.y=max(.42,uM.y-.38);bool win=uM.x<90.;gO0=uM.xy;gO1=B-uM.zw;gW0=gO0;gW1=gO1;float sw=gO1.x-gO0.x;
 if(win&&hz>0.){int cr=ic?SB(7,7):cl==1&&fract(gSd*2.9)<.5&&id.y==float(SB(17,3))-1.?1:0;if(cr==1||cr==2){gRise=min(cr==1?sw*.5:sw*.2,(gO1.y-gO0.y)*.45);gO1.y=min(gO1.y+.06,B.y-.36);gW1=gO1;}
  else if(cr>2){float n=cr==4&&sw>1.9?3.:2.,mw=.17,w1=(sw-mw*(n-1.))/n;if(w1>.42){float k=clamp(floor((q.x-gO0.x+mw*.5)/(w1+mw)),0.,n-1.);gO0.x+=k*(w1+mw);gO1.x=gO0.x+w1;uF.y=w1>.9?2.:1.;if(fract(gSd*7.7)<.6){gRise=w1*.5;}}}}
 vec3 wc=rec?cS:cW;if(!win||!inO(q)){front(p,q,id,dx,dy,pix,wc,cl,win,rec);gMac=m0;return;}
 // second step in: the window opening
 vec2 o0=gO0,o1=gO1,sz=o1-o0;float D=uD.y+(cl==1||cl==2?.1:0.),t=D/v.z,s0=gH.sun,a0=gH.ao;vec2 g=q+v.xy*t;float hw=h21(id*vec2(2.7,4.1)+vFB.x+77.);bool old=gK==1||gK==2||gK==4||gK==8;
 if((gK==8?hw<.16:old&&hw<.018)&&gRise<=0.){front(p,vec2(-9.),id,dx,dy,pix,mix(cW*1.25,cS,.35),0,false,false);float e=min(min(q.x-o0.x,o1.x-q.x),o1.y-q.y);gH.a*=.55+.45*smoothstep(0.,.10,e);gMac=m0;return;} // bricked up
 // an air conditioner, as deep as the opening
 if(h21(id*vec2(5.1,3.3)+vFB.x)<uD.w&&sz.x<2.2&&sz.x>.7&&gRise<=0.){vec2 bc=vec2((o0.x+o1.x)*.5,o0.y+.22);vec3 lo=vec3(bc-vec2(.33,.215),.015),hi=vec3(bc+vec2(.33,.215),D+.05),iv=1./(v+vec3(1e-5)),ta=(lo-vec3(q,0.))*iv,tb=(hi-vec3(q,0.))*iv,mn=min(ta,tb),mx=max(ta,tb);float tn=max(mn.x,max(mn.y,mn.z)),tf=min(mx.x,min(mx.y,mx.z));
  if(tn<tf&&tn>0.&&tn<t){vec3 h=vec3(q,0.)+v*tn;vec2 u=h.xy-bc;vec3 ac=mix(vec3(.46,.44,.39),vec3(.26,.24,.20),h21(id+4.));gH.f=.04;gH.r=.55;gH.a=ac*(.7+.4*vn(p*5.))*(1.-.35*smoothstep(.0,-.2,u.y)*gStr);if(mn.z>=max(mn.x,mn.y)){gH.n=vec3(0.,0.,1.);vec2 d=vec2(.33,.215)-abs(u);if(min(d.x,d.y)>.035){gH.a*=mix(.30+.75*step(.42,fract(u.y*36.)),.72,smoothstep(.008,.02,pix));if(u.x>.17)gH.a=ac*(abs(u.y)<.06?.3:.8);}else if(min(d.x,d.y)<.01)gH.a*=.6;gH.ao=1.;}else{bool sx=mn.x>mn.y;gH.n=sx?vec3(-sign(v.x),0.,0.):vec3(0.,-sign(v.y),0.);gH.ao=.6;if(sx)gH.a*=.55+.45*step(.4,fract(h.z*30.));}gH.r*=mix(1.,.6,gWet);return;}}
 if(!inO(g)){vec2 vs=v.xy+vec2(v.x<0.?-1e-6:1e-6,v.y<0.?-1e-6:1e-6),w=((step(0.,v.xy)*sz+o0)-q)/vs;float k=min(w.x,w.y);vec3 n=w.x<w.y?vec3(v.x>0.?-1.:1.,0.,0.):vec3(0.,v.y>0.?-1.:1.,0.);
  if(gRise>0.&&(q.y+v.y*k>topY(clamp(q.x+v.x*k,o0.x+.001,o1.x-.001))-.002)){float a=0.,b=min(k,t);for(int i=0;i<6;i++){float m=(a+b)*.5;if(inO(q+v.xy*m))a=m;else b=m;}k=a;vec2 u=q+v.xy*k-vec2((o0.x+o1.x)*.5,o1.y-gRise);n=vec3(-normalize(u/vec2(sz.x*sz.x*.25,gRise*gRise)+vec2(0.,1e-4)),0.);}
  float z=v.z*k;vec2 h=q+v.xy*k;wallAt(vec2(p.x+z,p.y+v.y*k),dx,dy,wc,pix,cl);if(n.y>0.9){gBv=vec2(0.);stn(cS,p);gH.r=mix(.8,.3,rain);}gH.n=n;done();gH.ao=.45+.5*(1.-z/D);
  vec2 sp=h+S.xy*(z/max(-S.z,.02));gH.sun=s0*step(0.,dot(gH.n,S))*step(o0.x,sp.x)*step(sp.x,o1.x)*step(sp.y,o1.y);return;}
 vec2 sp=g+S.xy*(D/max(-S.z,.02));gH.sun=s0*smoothstep(o0.x-.03,o0.x+.03,sp.x)*(1.-smoothstep(o1.x-.03,o1.x+.03,sp.x))*(1.-smoothstep(o1.y-.03,o1.y+.03,sp.y));
 // the sashes. One window in eight is a cheap replacement, some stand open, a few are boarded up
 vec2 w=g-o0,c=vec2(uF.y,uF.z);float fw=uF.x,rt=topY(g.x)-g.y;vec3 fc=cF;float hr=h21(id*vec2(3.1,1.9)+vFB.x+13.);bool rp=old&&hr<.14;if(rp){fc=hr<.08?vec3(.62,.62,.60):vec3(.09,.075,.06);c=hr<.05?vec2(1.):hr<.1?vec2(1.,2.):vec2(2.,1.);fw=hr<.05?.075:.05;}
 gH.ao=.5+.5*smoothstep(0.,D*1.4+.06,min(min(w.x,sz.x-w.x),min(rt,(sz.y-w.y)*.7)));gH.f=.04;gH.sun=1.*gH.sun;
 if(old&&hw>(gK==1||gK==8?.982:.994)){float s=fract(w.x/.61);gH.a=vec3(.30,.20,.11)*(.7+.5*vn(vec2(w.x*3.,w.y*26.)))*(s<.02?.4:1.);gH.r=.85;gH.n=vec3(0.,0.,1.);gH.a*=1.-.4*gStr;return;}
 vec2 m=abs(fract(w/sz*c+.5)-.5)*sz/c;if(gRise>0.)m.y=min(m.y,rt*.8);float open=0.;
 if(uF.z>1.5&&c.x<2.5&&hw>.5&&hw<(gK==5?.52:.60)&&sz.x<1.9){float oh=sz.y*(.08+.32*fract(hw*83.));if(w.y<oh){open=1.;m.y=1.;m.x=min(w.x,sz.x-w.x);}else if(w.y<oh+fw*1.4)m.y=0.;else if(w.y<sz.y*.5)m.y=1.;}
 if(uF.z>1.5&&w.y<sz.y*.5&&w.y>sz.y*.5-.09)gH.ao*=.6; // the lower sash sits behind the upper one
 float fr=min(m.x,m.y);if(fr<fw){gH.a=fc*(.74+.4*vn(p*9.))*(1.-.35*gStr);vec2 s=sign(fract(w/sz*c+.5)-.5);gH.n=normalize(vec3(m.x<m.y&&m.x<fw?s.x*smoothstep(fw*.4,fw,m.x):0.,m.y<=m.x?s.y*smoothstep(fw*.4,fw,m.y):0.,1.1));gH.r=.45;gH.f=.05;if(fr>fw*.8)gH.a*=.7;return;}
 pane(id,q,g,w,sz,c,v,B,p,pix,open,.012);
 if(open<=0.)gH.e+=mix(vec3(.010,.010,.012),vec3(.034,.033,.042),smoothstep(-.1,.5,v.y+gH.n.y*2.))*(.05+.95*pow(1.-v.z,5.))*.8*(1.-.5*step(.01,gLit.g));}
#endif
`;
// ornament of a building, drawn from its own measures (never from the shared random stream). Packed: kind 4 bits, base cladding 3, crown windows 3, lintel 3, quoins, sill course, diaper, brick bands; wall() adds storeys in base 2, in crown 2
const KN=['','tenement','prewar','postwar','loft','stone','office','curtain','party'],SM=new WeakMap();
function sty(s){let r=SM.get(s);if(r)return r;const w=s.wall|0,u=i=>{const v=Math.sin(s.bay*127.1+s.fl*311.7+(w%997)*.731+(w>>8)%991*.377+i*74.7)*43758.5453;return v-Math.floor(v)},of=(i,a)=>a[Math.floor(u(i)*a.length)],k=s.kind||(s.curtain?'curtain':s==ST.deco||s==ST.lime?'stone':'office');
// base: 1 rusticated stone, 2 smooth stone, 3 painted brick, 4 brick with stone bands   crown: 1 round arch, 2 segmental arch, 3 pair, 4 triple   lintel: 0 stone, 1 brick arch, 2 soldier course, 3 splayed with keystone, 4 steel angle, 5 stone frame
const base=of(1,{tenement:[3,3,4,2,0],prewar:[1,2,2,1,4],loft:[2,4,1,3],stone:[1,1,2]}[k]||[0]),crown=of(2,{tenement:[1,2,1,0],prewar:[1,3,3,2],loft:[2,1,4,2],stone:[1,3,4]}[k]||[0]),lint=of(3,{tenement:[0,1,3,2,1],prewar:[2,0,3,2],postwar:[4],loft:[2,1,0],stone:[5,3,5],party:[1,2]}[k]||[4]);
const old=k=='tenement'||k=='prewar'||k=='stone',b=(i,p)=>u(i)<p?1:0;const v=KN.indexOf(k)|base<<4|crown<<7|lint<<10|(old?b(4,.42):0)<<13|(old||k=='loft'?b(5,.3):0)<<14|(k!='postwar'&&k!='party'?b(6,.45):0)<<15|(k=='prewar'||k=='tenement'||k=='postwar'?b(7,.28):0)<<16;
SM.set(s,v);return v}
const mats={};
export function fmat(s){const id=[s.s,s.tile,s.r,s.spec,s.joint||0,s.curtain|0,s.brk|0].join();if(mats[id])return mats[id];const m=new T.MeshStandardMaterial({map:tex('s_'+s.s+'.d'),normalMap:tex('s_'+s.s+'.n'),roughnessMap:tex('s_'+s.s+'.m'),roughness:1});
const U={uTile:{value:s.tile},uR:{value:s.r},uSpec:{value:s.spec},uJ:{value:new T.Vector2(...(s.joint||[0,0]))},sunD:{value:sunDir}};
m.userData.key='fac'+(s.curtain?'c':'')+(s.brk?'b':'');m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);WPV(sh);sh.vertexShader='attribute vec4 fA,fB,fC,fD,fE,fF;varying vec2 vM;flat varying vec4 vFA,vFB,vFC,vFD,vFE,vFF;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvM=uv;vFA=fA;vFB=fB;vFC=fC;vFD=fD;vFE=fE;vFF=fF;');
sh.fragmentShader=(s.curtain?'#define CURTAIN\n':'')+(s.brk?'#define BRICK\n':'')+'float fSun;\n#define SUNMUL fSun\nvarying vec3 wP;varying vec3 wNn;\n'+NOISE+sh.fragmentShader.replace('#include <metalnessmap_pars_fragment>','#include <metalnessmap_pars_fragment>\n'+GL)
.replace('#include <map_fragment>',`vec3 fN,fE;float fR,fF,fAO;{vec3 n=normalize(wNn),t=normalize(cross(vec3(0.,1.,0.),n)),d=normalize(wP-cameraPosition);vec3 v=vec3(dot(d,t),d.y,max(-dot(d,n),.02)),S=vec3(dot(sunD,t),sunD.y,-dot(sunD,n));
vec2 dx=dFdx(vM),dy=dFdy(vM);float pix=max(length(dx),length(dy));int N=pix>.045?4:1;setup(vM,pix);vec3 a=vec3(0.),nn=vec3(0.),e=vec3(0.);float r=0.,f=0.,s=0.,ao=0.;
for(int i=0;i<4;i++){if(i>=N)break;vec2 o=N==1?vec2(0.):i==0?vec2(-.375,-.125):i==1?vec2(.125,-.375):i==2?vec2(.375,.125):vec2(-.125,.375);fac(vM+dx*o.x+dy*o.y,v,S,vFA.xy,dx,dy,pix);a+=gH.a;nn+=gH.n;e+=gH.e;r+=gH.r;f+=gH.f;s+=gH.sun;ao+=gH.ao;}
float k=1./float(N);diffuseColor.rgb=a*k;fE=e*k;fR=r*k;fF=f*k;fSun=s*k;fAO=ao*k;nn=normalize(nn);fN=normalize((viewMatrix*vec4(t*nn.x+vec3(0.,1.,0.)*nn.y+n*nn.z,0.)).xyz);}`)
.replace('#include <roughnessmap_fragment>','float roughnessFactor=fR;').replace('#include <normal_fragment_maps>','normal=fN;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=fE;')
.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=mix(vec3(fF),fF*mix(vec3(1.),cG*1.5,.6),step(.06,fF));')
.replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=fAO;reflectedLight.indirectSpecular*=mix(fAO,1.,.35);')};return mats[id]=patch(m)}
// how a front divides, bottom to top. Shared by the shader and by the real relief in build.js: base storeys, shaft, crown storeys.
// zb/zt: storeys in base / crown. pe: a pier every pe bays (0 none), drawn as real geometry on bay lines
export const zones=(s,f)=>{const t=f>4?Math.min(s.zt|0,Math.floor(f/4)):0,b=f>3?Math.min(s.zb|0,Math.max(0,f-t-2)):0;return{b,t}};
let sd=1;
// one wall, seen from outside: starts at (x,z), runs L metres along the direction to its right
export function wall(k,x,y,z,ry,L,H,o={}){const s=k.s?k:ST[k],n=Math.max(1,Math.round(L/(o.bay||s.bay))),f=Math.max(1,Math.round((H-.8)/(o.fl||s.fl))),bw=L/n,fh=(H-.8)/f;const g=new T.BufferGeometry(),q=o.seed||(sd=(sd*7.31+1.7)%97);
g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,L,0,0,L,H,0,0,H,0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,L,0,L,H,0,H],2));const zn=zones(s,f),deco=sty(s)+zn.b*131072+zn.t*524288,A=[],B=[];for(let i=0;i<4;i++){A.push(bw,fh,L,H);B.push(q,y,s.blinds,deco)}const X=(n,...v)=>g.setAttribute(n,new T.Float32BufferAttribute([...v,...v,...v,...v],4));const kx=bw/(o.bay||s.bay);X('fC',s.wall,s.sp,s.fr,s.gl);X('fD',s.m[0]*kx,s.m[1],s.m[2]*kx,s.m[3]);X('fE',...s.d);X('fF',...s.f.slice(0,3),s.irr||0);g.setAttribute('fA',new T.Float32BufferAttribute(A,4));g.setAttribute('fB',new T.Float32BufferAttribute(B,4));g.setIndex([0,1,2,0,2,3]);add(fmat(s),g,TR(x,y,z,ry));return{bw,fh,n,f}}
// four walls of a box-shaped tier, with its roof and a parapet that casts a real shadow
export function tier(k,x0,z0,x1,z1,y0,y1,o={}){const s=k.s?k:ST[k],W=x1-x0,D=z1-z0,H=y1-y0,q=o.seed||(sd=(sd*7.31+1.7)%97),u={...o,seed:q};const sk=o.skip||'';
if(!sk.includes('s'))wall(k,x0,y0,z1,0,W,H,u);if(!sk.includes('e'))wall(k,x1,y0,z1,Math.PI/2,D,H,u);if(!sk.includes('n'))wall(k,x1,y0,z0,Math.PI,W,H,u);if(!sk.includes('w'))wall(k,x0,y0,z0,-Math.PI/2,D,H,u);
const mt=o.trim||trim(k),far=o.far,p=.35,h=o.par===undefined?.9:o.par;
box(o.roof||(o.roof=surf('tar',2.4,{dirt:.6})),(x0+x1)/2,y1-.12,(z0+z1)/2,W-.1,.12,D-.1,{c:.001,solid:!far});
if(h>0){const c=far?.001:.02;for(const[x,z,w,d]of[[(x0+x1)/2,z1-p/2+.12,W+.24,p],[(x0+x1)/2,z0+p/2-.12,W+.24,p],[x1-p/2+.12,(z0+z1)/2,p,D-.46],[x0+p/2-.12,(z0+z1)/2,p,D-.46]]){box(mt,x,y1-.35,z,w,h+.35,d,{c,solid:!far})}
if(!far||o.cor){const b=.28;for(const[x,z,w,d]of[[(x0+x1)/2,z1+.12,W+.7,b],[(x0+x1)/2,z0-.12,W+.7,b],[x1+.12,(z0+z1)/2,b,D+.2],[x0-.12,(z0+z1)/2,b,D+.2]])box(mt,x,y1-.62,z,w,.26,d,{c:.03,solid:!far})}}
if(!far)collider((x0+x1)/2,y0+H/2-.1,(z0+z1)/2,W,H-.2,D)}
let TB,CB;export function trim(k){const s=k.s?k:ST[k];return s.curtain?tint(CB||(CB=plain(0xffffff,.4,.6,{name:'cv'})),s.wall):tint(TB||(TB=surf('lime',2.4,{color:0xffffff,dirt:.85,gray:.9,lum:.29,id:'trV'})),s.brk?s.sp:s.wall)}
