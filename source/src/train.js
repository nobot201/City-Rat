// two subway trains: stainless cars with lit insides, sliding doors, turning wheels and people on board
import {SEE,T,V,scene,add,bbox,cyl,TR,collider,canvasTex,patch,lin,plain,mix,clamp,smooth,time,cam,TRL,LOW} from './core.js';
import {mergeGeometries} from './core.js';import {M} from './world.js';import {setPose} from './phys.js';import {puff} from './fxp.js';import {figure,anim,pose} from './life.js';
// car: x across, y from the floor, z along. the doors on +x open; -z leads
const CL=15.4,GAP=.35,N=4,W=1.36,DZ=[-5,0,5],DW=1.3,DH=1.95,SH=2.02,CAR=CL+GAP,LEN=N*CAR,RAIL=-.925,WR=.4,BOG=5.1,AX=.95;
let sd=9;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rn();
const arcY=x=>SH+.4*Math.sqrt(Math.max(0,1-(x/W)**2));
function mats(){
const st=canvasTex(1024,1024,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8b8f92');g.addColorStop(.3,'#a9adb0');g.addColorStop(.7,'#9a9da0');g.addColorStop(.86,'#7c7a76');g.addColorStop(1,'#4e4a45');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){c.fillStyle=`rgba(${rn()<.5?'255,255,255':'20,22,24'},${rr(.02,.075)})`;c.fillRect(rn()*w,rn()*h,rr(60,420),1)}for(let i=0;i<240;i++){const x=rn()*w,y=rr(.25,.9)*h;const q=c.createLinearGradient(0,y,0,y+rr(60,240));q.addColorStop(0,'rgba(52,42,30,.22)');q.addColorStop(1,'rgba(52,42,30,0)');c.fillStyle=q;c.fillRect(x,y,rr(1,7),240)}for(let i=0;i<60;i++){c.strokeStyle='rgba(235,238,240,.22)';c.beginPath();const x=rn()*w,y=rn()*h;c.moveTo(x,y);c.lineTo(x+rr(-40,40),y+rr(-9,9));c.stroke()}});st.wrapS=st.wrapT=T.RepeatWrapping;
const fl=canvasTex(512,512,(c,w,h)=>{c.fillStyle='#2a2d31';c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){c.fillStyle=['#5a6068','#3d4650','#6d7074','#1a1c1f'][(rn()*4)|0];c.fillRect(rn()*w,rn()*h,2,2)}for(let i=0;i<26;i++){c.fillStyle='rgba(10,9,8,.3)';c.beginPath();c.ellipse(rn()*w,rn()*h,rr(3,22),rr(3,12),rn()*3,0,7);c.fill()}});fl.wrapS=fl.wrapT=T.RepeatWrapping;
const ads=canvasTex(2048,128,(c,w,h)=>{c.fillStyle='#d8d6cc';c.fillRect(0,0,w,h);const A=[['#b5231c','#fff','DENTIST TODAY','no wait, no pain'],['#f0c419','#1b1b1b','STORAGE $49','first month free'],['#15375e','#e8edf2','NIGHT SCHOOL','classes start Monday'],['#e9e4d6','#2c5b3a','GREEN MARKET','every Saturday, 9 to 4'],['#2a2a2e','#e0b45a','INJURED?','call before you sign'],['#5b2a63','#f4e6f4','THE LATE SHOW','eight a week']];A.forEach((a,i)=>{const x=i*w/6+5;c.fillStyle=a[0];c.fillRect(x,6,w/6-10,h-12);c.fillStyle=a[1];c.font='bold 44px Arial';c.fillText(a[2],x+16,60,w/6-40);c.font='26px Arial';c.fillText(a[3],x+16,98,w/6-40)})});ads.wrapS=T.RepeatWrapping;
const led=canvasTex(512,64,(c)=>{c.fillStyle='#050505';c.fillRect(0,0,512,64);c.fillStyle='#ff9a24';c.font='bold 40px monospace';c.fillText('MERCER LOCAL',118,46);c.fillStyle='#b44ad0';c.beginPath();c.arc(54,32,26,0,7);c.fill();c.fillStyle='#fff';c.font='bold 38px Arial';c.fillText('7',43,46);for(let x=0;x<512;x+=4){c.fillStyle='rgba(0,0,0,.45)';c.fillRect(x,0,1,64)}for(let y=0;y<64;y+=4){c.fillStyle='rgba(0,0,0,.45)';c.fillRect(0,y,512,1)}});
const S=(o)=>patch(new T.MeshStandardMaterial(o)),glow=(c,k,o={})=>S({color:lin(c),emissive:lin(c),emissiveIntensity:k,...o});
return{steel:S({map:st,color:0xffffff,roughness:.4,metalness:.3}),rib:S({map:st,color:0xffffff,roughness:.34,metalness:.25}),dark:plain(0x15171a,.55,.2),rub:plain(0x08090a,.9),und:plain(0x1d1a17,.95,.1),glass:S({color:lin(0x1b2426),roughness:.04,metalness:0,transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false}),wind:S({color:lin(0x07090a),roughness:.05,transparent:true,opacity:.72,depthWrite:false}),
line:glow(0xb9b7ab,.2,{roughness:.55}),floor:S({map:fl,color:0xffffff,emissive:0xffffff,emissiveMap:fl,emissiveIntensity:.3,roughness:.42}),seat:glow(0x34557f,.16,{roughness:.42}),seat2:glow(0xb07a34,.16,{roughness:.42}),pole:S({color:lin(0xd9dcde),emissive:lin(0x8a8c8e),emissiveIntensity:.12,roughness:.16,metalness:.9}),lamp:S({color:0,emissive:lin(0xf4fbff),emissiveIntensity:5.5}),ads:S({map:ads,emissive:0xffffff,emissiveMap:ads,emissiveIntensity:.26,roughness:.4}),led:S({color:0,emissive:0xffffff,emissiveMap:led,emissiveIntensity:2.6,roughness:.3}),head:S({color:0,emissive:lin(0xfff3d6),emissiveIntensity:26}),tail:S({color:0,emissive:lin(0xff1a10),emissiveIntensity:9}),yel:plain(0xd9a512,.6),wheel:S({color:lin(0x4a4038),roughness:.5,metalness:.7}),tread:S({color:lin(0xc4c8ca),roughness:.18,metalness:.95})}}
// ---- shapes gathered by material
const kit=()=>{const L={},put=(k,g,m)=>{g=g.index?g.clone():(g=>{g.setIndex([...Array(g.attributes.position.count).keys()]);return g})(g.clone());for(const a in g.attributes)if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);if(m)g.applyMatrix4(m);(L[k]=L[k]||[]).push(g)};
const b=(k,x,y,z,w,h,d,c=.004,ry=0,rx=0,rz=0)=>put(k,c?bbox(w,h,d,c):new T.BoxGeometry(w,h,d),TR(x,y,z,ry,rx,rz)),rod=(k,p,q,r,n=8)=>{const A=new V(...p),B=new V(...q),d=B.clone().sub(A),l=d.length();put(k,cyl(r,l,n),new T.Matrix4().compose(A.add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()),new V(1,1,1)))};
return{L,put,b,rod}};
// stainless and lining textures are laid on by position so panels line up
const lay=(g,sx=3.6)=>{const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i));b>.75?u.setXY(i,p.getZ(i)/sx,.8+p.getX(i)*.03):u.setXY(i,(a>.5?p.getZ(i):p.getX(i))/sx,clamp((p.getY(i)+.5)/3,0,1))}return g};
const rect=(P,x0,x1,y0,y1,r=.04)=>{P.moveTo(x0+r,y0);P.lineTo(x1-r,y0);P.quadraticCurveTo(x1,y0,x1,y0+r);P.lineTo(x1,y1-r);P.quadraticCurveTo(x1,y1,x1-r,y1);P.lineTo(x0+r,y1);P.quadraticCurveTo(x0,y1,x0,y1-r);P.lineTo(x0,y0+r);P.quadraticCurveTo(x0,y0,x0+r,y0);return P};
const WIN=[];for(const c of[-2.5,2.5])for(const s of[-1,1])WIN.push([c+s*.78-.7,c+s*.78+.7]);for(const s of[-1,1])WIN.push([s*6.55-.55,s*6.55+.55]);const WY=[.92,1.66];
const slab=(sh,d)=>new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:4});
// side panel with its holes, standing at x..x+d
const side=(q,x0,d,grow=0)=>{const s=new T.Shape(),e=CL/2-(grow?.07:0),y0=grow?-.03:-.42;s.moveTo(-e,y0);s.lineTo(e,y0);s.lineTo(e,SH);s.lineTo(-e,SH);s.closePath();for(const[a,b]of WIN)s.holes.push(rect(new T.Path(),a-grow,b+grow,WY[0]-grow,WY[1]+grow,.05));for(const z of DZ)s.holes.push(rect(new T.Path(),z-DW/2,z+DW/2,0,DH,.01));const g=slab(s,d);g.rotateY(Math.PI/2);g.translate(q>0?x0:-x0-d,0,0);return g};
// one leaf of a door, centre at its middle
const leaf=(K,x,z,s)=>{const w=DW/2-.004,sh=rect(new T.Shape(),-w/2,w/2,.012,DH-.008,.01);sh.holes.push(rect(new T.Path(),-.17,.17,.88,1.68,.06));const g=slab(sh,.034);g.rotateY(Math.PI/2);g.translate(x-.017,0,z);K.put('steel',lay(g));K.b('glass',x,1.28,z,.008,.82,.36,0);for(const a of[-1,1]){K.b('rub',x,1.28,z+a*.178,.046,.82,.018,.003);K.b('rub',x,1.28+a*.408,z,.046,.018,.36,.003)}K.b('rub',x,DH/2,z-s*(w/2-.006),.042,DH-.03,.02,.004);K.b('yel',x+.019,.2,z,.002,.05,w-.08,0)};
function car(K,first,last){
for(const q of[1,-1]){K.put('steel',lay(side(q,W-.045,.045)));K.put('line',side(q,W-.135,.02,.02));
// ribbed skirt and shoulder, between the doors
const cut=[[-CL/2+.05,-5-DW/2-.06],[-5+DW/2+.06,-DW/2-.06],[DW/2+.06,5-DW/2-.06],[5+DW/2+.06,CL/2-.05]];for(const[a,b]of cut){for(let i=0;i<9;i++)K.b('rib',q*(W+.004),.06+i*.082,(a+b)/2,.022,.05,b-a,.009);for(let i=0;i<3;i++)K.b('rib',q*(W+.004),1.78+i*.07,(a+b)/2,.018,.04,b-a,.007)}
K.b('rib',q*(W+.006),-.2,0,.024,.34,CL-.1,.01);K.b('dark',q*(W+.002),-.4,0,.02,.05,CL-.04,.006);
for(const[a,b]of WIN){const m=(a+b)/2,l=b-a;K.b('glass',q*(W-.03),1.29,m,.008,.76,l,0);for(const s of[-1,1]){K.b('rub',q*(W-.018),1.29,m+s*(l/2-.008),.05,.76,.022,.004);K.b('rub',q*(W-.018),1.29+s*.366,m,.05,.022,l,.004)}if(l>1.2)K.b('rub',q*(W-.02),1.47,m,.03,.016,l,.003)}
for(const z of DZ){for(const s of[-1,1])K.b('steel',q*(W+.004),DH/2,z+s*(DW/2+.022),.03,DH+.04,.045,.006);K.b('steel',q*(W+.004),DH+.03,z,.03,.05,DW+.09,.006);K.b('rib',q*(W+.012),-.018,z,.06,.032,DW+.02,.006);K.b('yel',q*(W-.05),.004,z,.09,.008,DW-.02,.002);
// lamps over the door, inside threshold
K.b('dark',q*(W+.012),DH+.03,z,.016,.035,.12,.004)}
if(q<0)for(const z of DZ)for(const s of[-1,1])leaf(K,-(W-.07),z+s*DW/4,-s);
// adverts over the windows
{const g=new T.PlaneGeometry(CL-.5,.24),u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*2.2+(q>0?0:.4));K.put('ads',g,TR(q*(W-.19),1.86,0,-q*Math.PI/2,.28))}
{const z=q*2.5;K.b('dark',q*(W+.008),1.93,z*.0+ -2.5*q,.03,.16,.92,.006);const g=new T.PlaneGeometry(.86,.115);K.put('led',g,TR(q*(W+.0245),1.93,-2.5*q,q*Math.PI/2))}
// benches
for(const[a,b]of[[-5+DW/2+.16,-DW/2-.16],[DW/2+.16,5-DW/2-.16],[-CL/2+.12,-5-DW/2-.16],[5+DW/2+.16,CL/2-.12]]){const l=b-a,m=(a+b)/2,n=Math.round(l/.45);K.b('steel',q*(W-.24),.19,m,.2,.36,l-.05,.01);for(let i=0;i<n;i++){const z=a+(i+.5)*l/n,k=(i+(q>0))%5==2?'seat2':'seat';K.b(k,q*(W-.36),.42,z,.44,.05,l/n-.012,.022,0,0,q*.05);K.b(k,q*(W-.165),.66,z,.045,.46,l/n-.012,.02,0,0,-q*.12)}for(const e of[a,b]){const x=q*(W-.56);K.rod('pole',[x,.36,e],[x,arcY(x)-.42,e],.016,10);K.rod('pole',[q*(W-.14),.95,e],[x,.95,e],.013);K.b('glass',q*(W-.35),.68,e,.4,.5,.008,0)}
K.rod('pole',[q*(W-.56),1.78,a],[q*(W-.56),1.78,b],.016,10);for(let z=a+.3;z<b;z+=.9)K.rod('pole',[q*(W-.56),1.78,z],[q*(W-.56),2.0,z],.01,6)}
K.b('line',q*.74,1.995,0,.34,.03,CL-.3,.008);K.b('lamp',q*.74,1.975,0,.2,.018,CL-1,0)}
{const f=new T.BoxGeometry(W*2-.1,.06,CL-.06),p=f.attributes.position,u=f.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/1.3,p.getZ(i)/1.3);K.put('floor',f,TR(0,-.03,0))}K.b('line',0,2.03,0,W*2-.2,.03,CL-.1,0);
for(const z of[-2.5,2.5,0])K.rod('pole',[0,0,z],[0,2.02,z],.019,12);
for(let z=-6;z<=6;z+=2)K.b('dark',0,2.012,z,.5,.012,.3,.003);
// roof
{const g=new T.CylinderGeometry(W,W,CL,28,1,true,-Math.PI/2,Math.PI);g.scale(1,1,.4/W);g.rotateX(-Math.PI/2);g.translate(0,SH-.002,0);K.put('steel',lay(g));for(const x of[-1.05,-.7,-.35,0,.35,.7,1.05])K.b('rib',x,arcY(x)-.003,0,.03,.014,CL-.1,.004,0,0,-x*.33);for(const z of[-4.6,4.6]){K.b('steel',0,arcY(0)+.02,z,1.5,.09,2.2,.03);for(let i=0;i<9;i++)K.b('dark',0,arcY(0)+.066,z-.9+i*.225,1.3,.01,.07,.002)}}
// ends
for(const e of[-1,1]){const cab=e<0?first:last,z=e*CL/2;const s=new T.Shape();s.moveTo(-W,-.42);s.lineTo(W,-.42);s.lineTo(W,SH);for(let i=1;i<16;i++){const x=W*Math.cos(Math.PI*i/16);s.lineTo(x,arcY(x))}s.lineTo(-W,SH);s.closePath();s.holes.push(rect(new T.Path(),-.34,.34,.86,1.74,.05));if(cab)for(const q of[-1,1])s.holes.push(rect(new T.Path(),q>0?.5:-1.2,q>0?1.2:-.5,.9,1.72,.07));const g=slab(s,.05);g.translate(0,0,e<0?z:z-.05);K.put('steel',lay(g));
K.b('wind',0,1.3,z-e*.02,.68,.88,.01,0);for(const q of[-1,1]){K.b('rub',q*.4,.94,z+e*.006,.022,1.94,.03,.004);K.b('rub',q*.335,1.3,z,.018,.88,.06,.004);K.b('rub',0,1.3+q*.435,z,.68,.018,.06,.004);K.rod('pole',[q*.47,.55,z+e*.045],[q*.47,1.5,z+e*.045],.011);for(const y of[.55,1.5])K.rod('pole',[q*.47,y,z],[q*.47,y,z+e*.05],.011)}
K.b('steel',0,.0,z+e*.03,1.3,.05,.1,.01);for(let i=0;i<5;i++)K.b('rib',0,-.12-i*.062,z+e*.05,2.5,.036,.13,.012);
// coupler, hoses
K.b('und',0,-.5,z+e*.12,.24,.2,.4,.03);K.b('und',0,-.5,z+e*.29,.34,.3,.1,.03);K.b('und',0,-.42,z-e*.45,.5,.16,1.1,.02);for(const q of[-1,1]){const c=new T.QuadraticBezierCurve3(new V(q*.36,-.38,z),new V(q*.4,-.78,z+e*.1),new V(q*.3,-.52,z+e*.17));K.put('rub',new T.TubeGeometry(c,10,.018,6))}
if(cab){for(const q of[-1,1]){K.b('wind',q*.85,1.31,z-e*.02,.7,.82,.01,0);for(const a of[-1,1]){K.b('rub',q*.85+a*.345,1.31,z,.018,.82,.06,.004);K.b('rub',q*.85,1.31+a*.405,z,.7,.018,.06,.004)}K.rod('dark',[q*.85-.2,.95,z+e*.04],[q*.85+.1,1.5,z+e*.04],.008,6);
// lamps in a housing
K.b('dark',q*.98,.3,z+e*.02,.5,.24,.06,.03);for(const o of[-.12,.12]){const f=cyl(.078,.05,20);K.put('steel',cyl(.096,.05,20),TR(q*.98+o,.3,z+e*.045,0,Math.PI/2));K.put(e<0?'head':o*q>0?'tail':'dark',f,TR(q*.98+o,.3,z+e*.05,0,Math.PI/2))}}
K.b('dark',0,1.95,z+e*.02,1.5,.26,.05,.02);{const g2=new T.PlaneGeometry(1.42,.19);K.put('led',g2,TR(0,1.95,z+e*.0465,e<0?Math.PI:0))}
K.b('dark',0,1.0,z-e*1.2,W*2-.3,2.0,.04,0)}else{for(const q of[-1,1]){K.b('rub',q*.52,1.0,z+e*.09,.05,2.0,.16,.02);for(let i=0;i<4;i++)K.b('dark',q*(1.0),.15+i*.42,z+e*.085,.72,.02,.02,.004)}K.b('rub',0,2.02,z+e*.09,1.1,.05,.16,.02)}}
// under the floor
K.b('und',0,-.13,0,W*2-.1,.14,CL-.1,.01);for(const q of[-1,1])K.b('und',q*.5,-.26,0,.12,.16,CL-.3,.01);
for(const[x,z,w,h,d]of[[.85,-1.9,.8,.4,1.5],[-.85,-1.5,.8,.42,1.9],[.85,.3,.75,.36,1.1],[-.8,1.2,.8,.4,1.2],[.8,2.0,.85,.42,1.0],[0,-.2,.5,.3,2.6]]){K.b('und',x,-.2-h/2,z,w,h,d,.03);if(x){K.b('dark',x+Math.sign(x)*w/2,-.2-h/2,z,.014,h-.1,d-.14,.004);for(const s of[-1,1])K.b('steel',x+Math.sign(x)*(w/2+.008),-.24,z+s*d*.3,.02,.05,.05,.004)}}
for(const q of[-1,1])K.rod('und',[q*.3,-.36,-3.3],[q*.3,-.36,3.3],.028);K.put('und',cyl(.16,1.3,16),TR(-.35,-.42,3.0,0,Math.PI/2));
// bogies
for(const s of[-1,1]){const z=s*BOG;K.b('und',0,-.44,z,1.9,.16,.5,.03);K.b('und',0,-.28,z,.6,.2,.6,.03);for(const q of[-1,1]){const x=q*.98;K.b('und',x,-.5,z,.12,.16,2.5,.03);K.b('und',x,-.42,z,.13,.18,.9,.03);for(const a of[-AX,AX]){K.b('und',x+q*.05,RAIL+WR,z+a,.17,.24,.28,.04);K.put('steel',cyl(.07,.03,14),TR(x+q*.145,RAIL+WR,z+a,0,0,Math.PI/2));K.b('und',q*.72,RAIL+WR+.1,z+a+Math.sign(a)*(WR+.05),.12,.3,.05,.01)}for(const a of[-.27,.27]){for(let i=0;i<6;i++){const g=new T.TorusGeometry(.062,.012,5,14);g.rotateX(Math.PI/2);K.put('steel',g,TR(x+q*.02,-.41+i*.038,z+a))}}K.rod('dark',[x+q*.09,-.52,z-.5],[x+q*.09,-.24,z-.36],.028)}
for(const a of[-1,1])K.put('und',cyl(.23,.7,16),TR(.0,RAIL+WR+.02,z+a*.5,0,0,Math.PI/2));
// shoe on the live rail
for(const q of[-1,1]){K.b('und',q*1.13,-.68,z,.2,.09,.34,.02);K.b('steel',q*1.29,-.76,z,.2,.022,.24,.006)}}}
// ---- both trains share one set of shapes
export function trains({G,T0,P,HZ,mover}){sd=9;const MT=mats();const merge=L=>{const o=[];for(const k in L)o.push([k,mergeGeometries(L[k])]);return o};
const all={};for(let i=0;i<N;i++){const K=kit();car(K,i==0,i==N-1);const z=(i-(N-1)/2)*CAR;for(const k in K.L)for(const g of K.L[k]){g.translate(0,0,z);(all[k]=all[k]||[]).push(g)}}const body=merge(all);
const lv=[1,-1].map(s=>{const K=kit();for(let i=0;i<N;i++)for(const z of DZ)leaf(K,W-.07,(i-(N-1)/2)*CAR+z+s*DW/4,-s);return merge(K.L)});
const wh=(()=>{const K=kit();for(const q of[-1,1]){const x=q*.72;K.put('wheel',cyl(WR-.03,.1,28),TR(x,0,0,0,0,Math.PI/2));K.put('tread',cyl(WR,.11,36,WR-.008,true),TR(x,0,0,0,0,-q*Math.PI/2));K.put('wheel',cyl(WR+.028,.026,36),TR(x-q*.066,0,0,0,0,Math.PI/2));K.put('dark',cyl(.12,.15,16),TR(x,0,0,0,0,Math.PI/2));for(let i=0;i<5;i++){const a=i*1.2566;K.put('dark',cyl(.045,.112,10),TR(x,Math.cos(a)*.23,Math.sin(a)*.23,0,0,Math.PI/2))}}K.put('wheel',cyl(.07,1.95,12),TR(0,0,0,0,0,Math.PI/2));return merge(K.L)})();
const FL=P-T0;// floor height over the track bed
const RID=[['Business_Male_01',-1.05,-.45,1.2],['Female_Adult_09',.7,.35,-1.9],['Male_Adult_18',-4.1,.42,-1.4],['Female_Adult_07',4.0,-.4,1.7],['Male_Adult_03',-.9,.4,-1.3],['Business_Female_04',3.9,.38,-2.0]];
for(const s of[1,-1]){const g=new T.Group();g.rotation.y=s>0?0:Math.PI;scene.add(g);const X=s*2.35;const mk=(k,q,o=g)=>{const m=new T.Mesh(q,MT[k]);m.layers.set(1);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;if(k=='glass')m.renderOrder=3;o.add(m);return m};
const tilt=new T.Group();g.add(tilt);for(const[k,q]of body)mk(k,q,tilt);const doors=lv.map(L=>{const o=new T.Group();tilt.add(o);for(const[k,q]of L)mk(k,q,o);return o});
const ax=[];for(let i=0;i<N;i++)for(const b of[-BOG,BOG])for(const a of[-AX,AX])ax.push((i-(N-1)/2)*CAR+b+a);const wm=wh.map(([k,q])=>{const m=new T.InstancedMesh(q,MT[k],ax.length);m.layers.set(1);m.frustumCulled=false;g.add(m);return m});
const men=(LOW?RID.slice(0,3):RID).map(([k,z,x,ry],i)=>{const f=figure(k,1);f.g.scale.setScalar(.01);const c=[1,2,0,1,2,2][i],Z=(c-(N-1)/2)*CAR+z*.98+(Math.abs(z)<1.5?1.25*Math.sign(z):0);f.g.position.set(x,0,Z);f.g.rotation.y=ry;tilt.add(f.g);const A=anim(/Female/.test(k)?'f_cell_phone_textmessage':'m_idle_neutral_01');pose(f,A,i*1.7);return{f,A,t:i*1.7,Z}});
// what the rat touches: one block while it moves, a room while the doors are open
const c=mover(X,T0+.42+1.55,0,W*2,2.75,LEN-GAP,{});c.nocam=1;const S=-48,room=[];const rm=(x,y,z,w,h,d,o={})=>{const q=collider(X+s*x,P+y,S+s*z,w,h,d,o);q.off=true;room.push(q)};
for(let i=0;i<N;i++){const z=(i-(N-1)/2)*CAR;rm(0,-.15,z,W*2,.3,CL);rm(-W+.07,1,z,.14,2,CL);rm(0,2.1,z,W*2,.2,CL,{nocam:1});for(const e of[-1,1])rm(0,1,z+e*(CL/2-.03),W*2,2,.08);const cut=[[-CL/2,-5-DW/2],[-5+DW/2,-DW/2],[DW/2,5-DW/2],[5+DW/2,CL/2]];for(const[a,b]of cut){rm(W-.07,1,z+(a+b)/2,.14,2,b-a);for(const q of[-1,1])rm(q*(W-.37),.22,z+(a+b)/2,.46,.45,b-a-.3)}}
const inside=p=>p.y>P-.12&&p.y<P+2&&Math.abs(p.x-X)<W-.02&&Math.abs(p.z-S)<LEN/2;
// timetable: coasts in at 13 m/s, brakes, stands, pulls away
const V0=13,BR=1.25,AC=1.05,FAR=205,tb=V0/BR,db=V0*V0/2/BR,tc=(FAR-db)/V0,A1=tc+tb,DW0=12.5,B1=A1+DW0,ta=V0/AC,da=V0*V0/2/AC,te=(FAR-da)/V0,C1=B1+ta+te,per=Math.ceil(C1+5),ph=s>0?A1-3:A1-3-per/2;
const at=u=>u<tc?[FAR-V0*u,V0]:u<A1?[.5*BR*(A1-u)**2,BR*(A1-u)]:u<B1?[0,0]:u<B1+ta?[-.5*AC*(u-B1)**2,AC*(u-B1)]:[-(da+V0*(u-B1-ta)),V0];
let was=false,roll=0,lastU=0,op=0;const m4=new T.Matrix4(),qx=new T.Quaternion(),ex=new V(1,0,0),vp=new V(),one=new V(1,1,1);
const h={k:'train',x:X,v:0,s,per,ph,A1,B1,S,W,LEN,half:LEN/2,P,up(dt,b){const u=(((time.value+ph)%per)+per)%per,d=-s;let on=u<C1;if(u>=C1||u<.2)h.skip=G.sigT>0;if(h.skip)on=false;const[q,v]=on?at(u):[-999,0];h.v=v;h.on=on;const z=on?S-d*q:-999;h.z=z;h.t=u;
const open=on?smooth(A1+.9,A1+2.1,u)*(1-smooth(B1-2.4,B1-1.1,u)):0;h.open=open;const st=open>.92;
g.visible=on&&SEE.dn;setPose(c,X,on?T0+.42+1.55:-60,on?z:0);c.off=!on||st;if(!on||was===false)c.dv.set(0,0,0);was=on;for(const r of room)r.off=!st;
TRL[s>0?0:1].set(X,P+.3,on?z+d*(LEN/2+.1):0,on?d:0);
const p=b.p,under=p.y<-1.5,near=under&&Math.abs(p.z-S)<40;
if(near&&on){const cr=t=>lastU<t&&u>=t&&u-t<1;if(cr(A1-3.2))G.sfx('brake',X,P,p.z);if(cr(A1+.8)){G.sfx('chime',X,P,p.z);G.sfx('slide',X,P,p.z)}if(cr(B1-3.6)){G.sfx('chime',X,P,p.z);if(inside(p)||Math.abs(p.x-X)<4)G.say('Stand clear of the closing doors',3)}if(cr(B1-2.3))G.sfx('slide',X,P,p.z)}lastU=u;
// doors shut with the rat on board: round the loop and out on the other platform
if(on&&op>.92&&!st&&u>B1-3&&inside(p)&&!G.dead){const dz=clamp(p.z,S-22,S+22);b.reset(-s*5.0,P,Math.round((dz-S)/CAR-.5)*CAR+CAR/2+S,-s*Math.PI/2);time.value+=per/2-DW0+3.4;G.t+=per/2-DW0+3.4;G.moved(-s*Math.PI/2);G.say('Once round the loop, and off on the other side',4)}op=open;
if(!on)return;
const dz=Math.max(0,Math.abs(p.z-z)-LEN/2);if(under){G.rumble=Math.max(G.rumble||0,Math.min(1,v/15)*Math.max(0,1-dz/50));
if(v>.4&&dz<.2&&Math.abs(p.x-X)<W+.05&&p.y>T0+.36&&p.y<P+2.4)G.kill('train');if(v>.4&&dz<.1&&Math.abs(Math.abs(p.x-X)-.72)<.12&&p.y<T0+.75)G.kill('train');
if(v>3&&Math.random()<dt*30&&dz<30)puff('dust',p.x+(Math.random()-.5)*4,T0+.2,p.z+(Math.random()-.5)*6,0,.6,d*v*.3,.8)}
if(!g.visible)return;g.position.set(X,P,z);roll+=v*dt/WR;const k=v/V0;tilt.rotation.z=Math.sin(u*3.1)*.0035*k;tilt.position.y=Math.sin(u*7.3)*.004*k;doors[0].position.z=open*(DW/2-.05);doors[1].position.z=-open*(DW/2-.05);
qx.setFromAxisAngle(ex,-roll);ax.forEach((a,i)=>{m4.compose(vp.set(0,RAIL+WR,a),qx,one);for(const w of wm)w.setMatrixAt(i,m4)});for(const w of wm)w.instanceMatrix.needsUpdate=true;
for(const m of men){const D=Math.abs(z+s*m.Z-cam.position.z);m.f.g.visible=D<34;if(D<22){m.t+=dt;pose(m.f,m.A,m.t)}}
if(v>4&&dz<25&&Math.random()<dt*2.2){const a=ax[(Math.random()*ax.length)|0];for(let i=0;i<7;i++)puff('spark',X-s*1.35,T0+.33,z+s*a,(Math.random()-.5)*1.6,Math.random()*1.3,d*v*.35+(Math.random()-.5)*2)}}};
HZ.push(h);(G.trains=G.trains||[]).push(h)}}
