import {T,V,NOISE,tex,patch,lin,add,scene,LOW,rnd,R,seed,pick,TR,surf,box,plain,cyl,prop} from './core.js';
// streets: the avenue runs along z (|x|<9), three side streets cross it. Buildings start at |x|=15.
export const SIDE=[[270,5],[180,5],[90,5],[0,5],[-90,5],[-180,5],[-270,5],[-360,5],[-450,5]],AV=9,KERB=.15;
export const isRoad=(x,z)=>Math.abs(x)<AV||SIDE.some(([c,w])=>Math.abs(z-c)<w);
export const alley=(x,z)=>x<-15&&x>-60&&z<-40.5&&z>-44.5;
export const floorH=(x,z)=>alley(x,z)?.06:isRoad(x,z)?0:KERB;
// openings in the street: stairs, drains, a manhole left open, the vent shaft
export const HOLES=[[-13.75,-12.05,-24.7,-20.3],[12.05,13.75,-68.2,-63.8],[-21.5,-20.5,4.25,4.92],[-21.5,-20.5,-85.75,-85.08],[20.5,21.5,-94.92,-94.25],[-36.9,-36.1,-41.7,-40.9],[12.1,12.9,-140.4,-139.6],[20.1,20.9,-131.9,-131.1],[-9.7,-9.05,-8.0,-7.0]];
export const hole=(x,z)=>{for(const h of HOLES)if(x>h[0]&&x<h[1]&&z>h[2]&&z<h[3])return true;return false};
export const puddles=[[-9.6,-41,1.5,.55],[-24,-42.4,2.1,1.1],[-37,-42.7,1.5,.9],[7.6,-34,1.1,.5],[-3,-46,1.4,.7],[2.7,-22,1.7,.6],[-6,-12,1.4,.6],[11,-66,1.1,.7],[7.8,-58,1.5,.5],[12.5,-104,1.2,.8]];
const U={hA:{value:null},hW:{value:null},aD:{value:null},aN:{value:null},wD:{value:null},wN:{value:null},pd:{value:puddles.map(p=>new T.Vector4(...p))}};
const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1});m.userData.key='street'+LOW;m.userData.wet='gWet';
m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
s.vertexShader='varying vec3 wP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwP=(modelMatrix*vec4(transformed,1.)).xyz;');
s.fragmentShader=`varying vec3 wP;uniform sampler2D hA,hW,aD,aN,wD,wN;uniform vec4 pd[${puddles.length}];uniform float time;float gWet,gR,gAO,gsP=0.,cl0=0.;vec2 gsN=vec2(0.);vec3 gN;\n`+NOISE+`
float side(float z){float d=1e3;${SIDE.map(([c,w])=>`d=min(d,abs(z-(${c.toFixed(1)}))-${w.toFixed(1)});`).join('')}return d;}
float line(float x,float c,float w,float px){return smoothstep(w+px,w-px*.5,abs(x-c));}
float crackd(vec2 p){vec2 q=p+vec2(vn(p*1.7),vn(p*1.7+9.))*.9+vec2(vn(p*7.),vn(p*7.+3.))*.16;vec2 i=floor(q*.33),f=fract(q*.33);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=h22(i+g);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
`+s.fragmentShader.replace('#include <map_fragment>',`{vec2 p=wP.xz;${HOLES.map(h=>`if(p.x>${h[0].toFixed(3)}&&p.x<${h[1].toFixed(3)}&&p.y>${h[2].toFixed(3)}&&p.y<${h[3].toFixed(3)})discard;`).join('')}vec3 vd=cameraPosition-wP;float dist=length(vd);vec3 vn3=vd/dist;float pa=length(dFdx(p)),pb=length(dFdy(p)),px=min(min(pa,pb)*.8+.1*max(pa,pb),.4);
float sd=side(p.y),ax=abs(p.x),rd=min(ax-9.,sd);bool al=p.x<-15.&&p.x>-60.&&p.y<-40.5&&p.y>-44.5;bool road=rd<0.||al;
float near=smoothstep(6.,1.5,dist),st2=vn(p*31.);vec2 q=p;
#ifndef LO
if(near>0.){vec2 o=vn3.xz/max(vn3.y,.22);float H=road?.008:.005;float h=0.;for(int i=0;i<5;i++){float k=road?texture2D(hA,q/1.7).r:texture2D(hW,q/3.).r;q=p+o*(k-.7)*H*near;}}
#endif
vec3 c,n;float r;float big=fbm(p*.13),mid=fbm(p*.9+3.),fine=fbm(p*5.);float wet=0.,groove=0.;
if(road){vec2 u=q/1.7;c=texture2D(aD,u).rgb*1.5;c=mix(c,texture2D(aD,u*.37+.3).rgb*1.5,.35);c=mix(vec3(dot(c,vec3(.34))),c,.32)*vec3(1.,1.,1.02);c=mix(vec3(.105),c,.72);n=texture2D(aN,u).xyz*2.-1.;n.xy*=1.05;r=.93;
 // stones show through where tyres polish the lanes
 float st=vn(q*150.)*vn(q*77.+4.);c*=.80+st*.6*near+.28*(1.-near)*.5;
 float lane=al?0.:abs(fract((ax-0.)/3.3)-.5)*3.3;float track=al?0.:smoothstep(.5,.15,abs(lane-.78))*step(ax,6.6);c*=mix(1.08,.80,track*.8)*mix(.72,1.3,big);r-=track*.12;
 // oil down the middle of each lane
 float oil=al?smoothstep(.55,.8,mid)*.5:smoothstep(.55,.0,abs(lane-1.65+0.))*smoothstep(.35,.7,mid)*.5;c*=1.-oil*.6;r-=oil*.25;
 // trench repairs: rectangles of fresher tar with sealed edges
 vec2 g=p/vec2(3.3,9.),gi=floor(g),gf=fract(g);vec2 h=h22(gi+3.);if(h.x>.62&&!al){vec2 e=min(gf-.12,.62+.3*h.y-gf)*vec2(3.3,9.);float d=min(e.x,e.y);float in1=smoothstep(-px,px,d);c=mix(c,c*vec3(.62,.63,.66),in1);float ed=line(d,0.,.035,px);c=mix(c,vec3(.018),ed*.9*clamp(.06/(px+.001),0.,1.));r=mix(r,.45,ed);}
 float ck=crackd(p*.8);float cw=(.006+.02*big);float cr=clamp(cw*4./(px+.001),0.,1.)*smoothstep(cw+px*.2,cw*.3,ck)*smoothstep(.35,.6,fbm(p*.21+2.));c=mix(c,vec3(.02),cr*.85);n.xy+=cr*vec2(.5,.3);
 // paint, worn away where wheels pass
 float wear=smoothstep(.30,.62,fine*.6+mid*.4+st*.18)*.9+.1;float P=0.;vec3 pc=vec3(.74,.73,.68);
 if(!al){float inA=step(ax,9.),mouth=step(sd,4.6+0.);float cwk=step(4.6,sd-0.)*0.;
  float zs=sd;if(ax<8.7){float cx=smoothstep(.5-px,.5+px,zs)*smoothstep(3.7+px,3.7-px,zs);P=max(P,cx*line(fract(p.x/1.2)*1.2,.6,.3,px));P=max(P,line(zs,5.1,.22,px)*step(.0,p.x*(p.y>${'0.'}?1.:1.)+20.));}
  if(sd<4.8){float cx=smoothstep(.5-px,.5+px,ax-9.)*smoothstep(3.7+px,3.7-px,ax-9.);P=max(P,cx*line(fract(p.y/1.2)*1.2,.6,.3,px));}
  if(sd>5.6&&ax<9.){float y2=max(line(p.x,.13,.055,px),line(p.x,-.13,.055,px));if(y2>P){P=y2;pc=vec3(.72,.44,.05);}P=max(P,line(ax,3.3,.055,px)*step(fract(p.y/9.),.35));P=max(P,line(ax,6.65,.05,px)*.9);}
  if(ax>9.&&sd<4.8&&ax>13.4){float y2=max(line(p.y-${'0.'},.12,.05,px),line(p.y,-.12,.05,px));}
 }
 c=mix(c,pc*(.8+.35*fine),P*wear*.93);r=mix(r,.62,P*wear);
 // dirt gathers against the kerb
 float gut=al?smoothstep(.7,.0,min(p.y+44.5,-40.5-p.y)):smoothstep(.9,0.,-rd);c=mix(c,vec3(.050,.042,.032)*(.6+fine),gut*smoothstep(.3,.6,mid+.2)*.75);wet=max(wet,gut*smoothstep(.52,.66,fbm(p*.35+8.))*.8);if(al)wet=max(wet,smoothstep(.50,.62,fbm(p*.6+1.))*.75);
}else{float bay=1.5;vec2 f=vec2(ax-9.02,p.y);if(sd<ax-9.)f=vec2(sd-.02,p.x);vec2 id=floor(f/bay),l=(f-id*bay);vec2 e=min(l,bay-l);float jd=min(e.x,e.y);
 vec2 u=q/3.+h22(id)*3.;c=texture2D(wD,u).rgb;c=mix(vec3(dot(c,vec3(.33))),c,.6)*1.9*vec3(1.03,1.,.95);n=texture2D(wN,u).xyz*2.-1.;n.xy*=1.1;r=.92;c*=mix(.80,1.13,h21(id+2.))*mix(.75,1.2,big);
 float sp=vn(q*130.);c*=.86+.28*sp*near+.14*(1.-near);
 // the stones and sand in worn concrete, seen from a rat's height
 float cl=smoothstep(4.6,1.2,dist);cl0=cl;if(cl>0.){vec2 g1=q*74.,i1=floor(g1),f1=fract(g1)-.5,h1=h22(i1);vec2 o1=f1-(h1-.5)*.55;float r1=.16+.34*h21(i1+5.),in1=smoothstep(r1,r1*.55,length(o1*vec2(1.,.9+.2*h1.y))),pr=step(.42,h21(i1+9.));float tn=h21(i1+2.);vec3 sc=tn<.30?vec3(.40,.37,.33):tn<.55?vec3(.115,.112,.115):tn<.75?vec3(.33,.27,.20):vec3(.22,.21,.20);c=mix(c,sc,in1*pr*cl*(tn>.30&&tn<.55?.30:.5));gsN=o1*in1*pr*cl*1.5;
  float g2=vn(q*310.),g3=vn(q*620.+3.);c*=1.+cl*((g2-.5)*.55+(g3-.5)*.35);gsN+=(vec2(vn(q*260.+4.),vn(q*260.+17.))-.5)*.75*cl;
  float pit=smoothstep(.80,.90,vn(q*52.+8.))*cl;c*=1.-.62*pit;gsP=pit;}n.xy+=gsN;
 groove=smoothstep(.009+px,.003,jd)*clamp(.02/(px+.001),0.,1.);n.xy+=smoothstep(.03,.0,jd)*(1.-groove)*(e.x<e.y?vec2(l.x<bay*.5?-1.:1.,0.):vec2(0.,l.y<bay*.5?-1.:1.))*.6;c=mix(c,vec3(.035,.032,.028),groove*.9);c*=1.-.25*smoothstep(.12,0.,jd)*mid;
 // steel-faced granite kerb
 float kd=min(ax-9.,sd);if(kd<.18){vec3 k=vec3(.30,.29,.28)*(.7+.5*vn(q*60.)*vn(q*23.)+.3*mid);float jt=smoothstep(.01+px,.004,abs(fract((ax-9.<sd?p.y:p.x)/1.8)-.5)*1.8);c=mix(k,vec3(.04),jt);n=normalize(vec3((vn(q*40.)-.5)*.6,(vn(q*40.+7.)-.5)*.6,1.));c*=1.-.5*smoothstep(.02,.0,abs(kd-.18));r=.75;}
 // chewing gum, drips, damp
 vec2 gg=p*3.1,gi=floor(gg),gf=fract(gg)-.5;vec2 gh=h22(gi);float gm=step(.70,gh.x)*smoothstep(.10+px*3.,.06,length(gf+(gh-.5)*.6)*(1.+.3*vn(gg*4.)));c=mix(c,c*vec3(.34,.33,.33),gm*.8);
 float stn=smoothstep(.56,.75,fbm(p*.7+4.));c*=1.-.42*stn;float ck=crackd(p*.6+20.);c=mix(c,vec3(.04),clamp(.04/(px+.001),0.,1.)*smoothstep(.012+px*.2,.002,ck)*step(.72,h21(id+5.))*.8);
 wet=smoothstep(.60,.70,fbm(p*.4+12.))*.55;}
float see=skySee(vec3(p.x,wP.y+.02,p.y)),film=rain*see*(road?mix(.72,1.,smoothstep(.3,.6,mid)):mix(.50,.95,smoothstep(.35,.62,mid*.6+big*.4)));wet=max(wet*mix(.35,1.,see),film);
float ph=road?texture2D(hA,q/1.7).r:texture2D(hW,q/3.).r;float pu=0.;for(int i=0;i<${puddles.length};i++){vec2 d=(p-pd[i].xy)/pd[i].zw;float e=length(d)+(fbm(p*1.7+float(i))-.5)*1.1;pu=max(pu,smoothstep(1.,.82,e+(ph-.5)*.25));wet=max(wet,smoothstep(1.45,.95,e)*.8);}
{float lows=smoothstep(.635,.70,fbm(p*.42+31.)+(.5-ph)*.10)*see*rain;pu=max(pu,lows*(al?1.:.9));wet=max(wet,lows);}c*=mix(1.,.42,wet);r=mix(r,.42,wet*.0);{float rr=road?mix(.40,.20,smoothstep(.62,.42,texture2D(hA,q/1.7).r+.12*st2)):mix(.42,.19,smoothstep(.35,.62,mid));r=mix(r,rr,wet);n.xy*=1.-.62*wet;n.xy+=gsN*.16*wet;r=min(1.,r+gsP*.2+cl0*.10*wet);}n.xy*=1.-.75*pu;if(pu>.5){n.xy*=.0;if(see>.4&&dist<9.){vec2 rp=p*5.,ri=floor(rp);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=ri+vec2(float(x),float(y)),h=h22(g+floor(time*1.3+h21(g)*9.)*.37);float ph=fract(time*1.3+h21(g)*9.);vec2 dl=rp-g-h;float L=length(dl),w=ph*.9;n.xy+=dl/max(L,.01)*sin((L-w)*26.)*exp(-abs(L-w)*9.)*(1.-ph)*.16*rain;}}n.xy+=(vec2(vn(p*6.+time*.3),vn(p*6.+9.-time*.27))-.5)*.012;}r=mix(r,.03,smoothstep(.3,.8,pu));c*=1.-.5*pu;
// darkness at the foot of walls and kerbs
float ao=1.;if(road&&!al)ao=mix(.45,1.,smoothstep(0.,.22,-rd));if(!road)ao*=mix(.5,1.,smoothstep(.0,.6,15.-ax+step(15.,ax)*2.));if(al)ao=mix(.4,1.,smoothstep(0.,.5,min(p.y+44.5,-40.5-p.y)));
gAO=ao*(1.-.7*groove);gWet=max(smoothstep(.2,.9,pu),wet*.42*smoothstep(.45,.15,r));gR=r;n=normalize(n);gN=normalize((viewMatrix*vec4(n.x,n.z,-n.y*-1.,0.)).xyz);diffuseColor.rgb=max(c,0.)*.62;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <normal_fragment_maps>','normal=gN;')
.replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=gAO;reflectedLight.indirectSpecular*=mix(gAO,1.,.4);');if(LOW)s.fragmentShader='#define LO\n'+s.fragmentShader};patch(m);
export function buildGround(){U.aD.value=tex('s_asph2.d');U.aN.value=tex('s_asph2.n');U.wD.value=tex('s_walk.d');U.wN.value=tex('s_walk.n');U.hA.value=tex('s_asph2.h');U.hW.value=tex('s_walk.h');const q=(x0,x1,z0,z1,y)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);const o=new T.Mesh(g,m);o.position.set((x0+x1)/2,y,(z0+z1)/2);o.receiveShadow=true;o.castShadow=false;o.updateMatrixWorld();scene.add(o)};
const L=560;q(-AV,AV,-L,L,0);for(const s of[1,-1]){for(const[c,w]of SIDE)q(s>0?AV:-L,s>0?L:-AV,c-w,c+w,0);const zs=[L,...SIDE.flatMap(([c,w])=>[c+w,c-w]),-L];for(let i=0;i<zs.length;i+=2){const z1=zs[i],z0=zs[i+1];if(s<0&&z1>-40.5&&z0<-44.5){q(-L,-AV,-40.5,z1,KERB);q(-L,-AV,z0,-44.5,KERB);q(-15,-AV,-44.5,-40.5,KERB);q(-60,-15,-44.5,-40.5,.06);q(-L,-60,-44.5,-40.5,KERB)}else q(s>0?AV:-L,s>0?L:-AV,z0,z1,KERB);
// kerb faces
const g=surf('gran',1.1,{color:0xb9b6b0,dirt:.9,id:'kerb'});const len=z1-z0,n=Math.max(1,Math.round(Math.min(len,560)/1.8));const za=Math.min(z1,280),zb=Math.max(z0,-460);if(za>zb)box(g,s*(AV+.07),-.05,(za+zb)/2,.16,.2+.003,za-zb,{c:.022,solid:false});for(const z of[z1,z0])if(Math.abs(z)<260)box(g,s*(AV+40),-.05,z+(z==z1?-.07:.07),80,.203,.16,{c:.022,solid:false})}}
// alley step up to the street
box(surf('gran',1.1,{id:'kerb'}),-15.05,-.05,-42.5,.2,.2,4,{c:.02,solid:false})}
// small rubbish, thickest along the gutters and walls
export const BEDS=[];export function litter(){seed(77);const N=LOW?1500:5200;const peb=new T.IcosahedronGeometry(1,0),p=peb.attributes.position;for(let i=0;i<p.count;i++){const k=.75+.5*Math.abs(Math.sin(p.getX(i)*9+p.getY(i)*17+p.getZ(i)*5));p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.7,p.getZ(i)*k)}peb.computeVertexNormals();
const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();const spot=()=>{const k=rnd();if(k<.3){const s=pick([1,-1]);return[s*(AV-.05-rnd()*rnd()*.9),R(-110,20)]}if(k<.5)return[R(-52,-15.2),pick([1,-1])>0?-40.6-rnd()*rnd()*.8:-44.4+rnd()*rnd()*.8];if(k<.62)return[R(-52,-15.2),R(-44.4,-40.6)];if(k<.8){const s=pick([1,-1]);return[s*(14.95-rnd()*rnd()*.8),R(-110,20)]}return[R(-15,15),R(-110,20)]};
const mk=(g,mat,n,f)=>{const c=new T.Color();const B={};for(let i=0;i<n;i++){const[x,z]=spot(),y=floorH(x,z);f(i,x,y,z,c);const k=(x<-16?'a'+Math.floor(x/9):x<0?'w':'e')+Math.floor(z/10);(B[k]=B[k]||[]).push([M.clone(),c.clone()])}
// in small beds: from a few steps away a crumb is nothing, and the bed is left out
for(const k in B){const L=B[k],q=new T.InstancedMesh(g,mat,L.length);L.forEach(([m,c],i)=>{q.setMatrixAt(i,m);q.setColorAt(i,c)});q.receiveShadow=true;q.castShadow=false;q.computeBoundingSphere();scene.add(q);BEDS.push(q)}};
mk(peb,patch(new T.MeshStandardMaterial({roughness:.95,flatShading:true})),N,(i,x,y,z,c)=>{const s=.003+.011*rnd()**3;M.compose(new V(x,y+s*.35,z),q.setFromEuler(e.set(rnd()*6,rnd()*6,rnd()*6)),new V(s,s,s));c.setScalar(.08+.3*rnd())});
const but=new T.CylinderGeometry(.0042,.0042,.032,7);but.rotateZ(Math.PI/2);const b=but.attributes.position,col=[];for(let i=0;i<b.count;i++){const f=b.getX(i)>.006;col.push(...(f?[.55,.28,.09]:[.75,.73,.68]))}
{const g=but.toNonIndexed();const pp=g.attributes.position,cc=[];for(let i=0;i<pp.count;i+=3){const f=(pp.getX(i)+pp.getX(i+1)+pp.getX(i+2))/3>.0;for(let k=0;k<3;k++)cc.push(...(f?[.5,.25,.07]:[.72,.7,.64]))}g.setAttribute('color',new T.Float32BufferAttribute(cc,3));mk(g,patch(new T.MeshStandardMaterial({roughness:.9,vertexColors:true})),(N*.13)|0,(i,x,y,z,c)=>{M.compose(new V(x,y+.004,z),q.setFromEuler(e.set(0,rnd()*6,0)),new V(1,1,1));c.setScalar(.6+.4*rnd())})}
const lf=new T.PlaneGeometry(1,1,3,2);lf.rotateX(-Math.PI/2);const l=lf.attributes.position;for(let i=0;i<l.count;i++)l.setY(i,.12*Math.cos(l.getX(i)*5)+.1*l.getZ(i));lf.computeVertexNormals();const u=lf.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.45+.3*u.getX(i),.58+.40*u.getY(i));
mk(lf,patch(new T.MeshStandardMaterial({map:tex('leaf.d'),alphaTest:.5,side:T.DoubleSide,roughness:.8})),(N*.16)|0,(i,x,y,z,c)=>{const s=.05+.05*rnd();M.compose(new V(x,y+s*.12,z),q.setFromEuler(e.set(R(-.25,.25),rnd()*6,R(-.25,.25))),new V(s,s,s*1.2));c.setRGB(...pick([[1.9,.55,.2],[1.7,.95,.2],[1.2,.45,.25],[.9,.9,.4],[1.5,.7,.3]])).multiplyScalar(.5+.6*rnd())});
// crumpled receipts and wrappers
const pg=new T.PlaneGeometry(1,.7,5,4);pg.rotateX(-Math.PI/2);const pp=pg.attributes.position;for(let i=0;i<pp.count;i++)pp.setY(i,.09*Math.sin(i*12.99)+.05);pg.computeVertexNormals();mk(pg,patch(new T.MeshStandardMaterial({roughness:.85,side:T.DoubleSide})),(N*.035)|0,(i,x,y,z,c)=>{const s=R(.05,.13);M.compose(new V(x,y+.002,z),q.setFromEuler(e.set(0,rnd()*6,0)),new V(s,s,s));c.setHex(pick([0xe8e4d8,0xd9d2c0,0xc9b48c,0xb8432e,0xe6e6e6,0x3f6f9a]))})}
