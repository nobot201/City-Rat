// the drawn map: one sheet for the street, one for what lies under it
import {MAPB} from './build.js';import {HOLES} from './ground.js';import {CP} from './level.js';import {strays} from './life.js';
const X0=-135,Z0=-300,W=270,D=430,S=4;let up=null,dn=null;
const sheet=f=>{const c=document.createElement('canvas');c.width=W*S;c.height=D*S;const g=c.getContext('2d');g.scale(S,S);g.translate(-X0,-Z0);f(g);return c};
const R=(g,c,x0,z0,x1,z1)=>{g.fillStyle=c;g.fillRect(x0,z0,x1-x0,z1-z0)};
function build(){up=sheet(g=>{R(g,'#4a4e52',X0,Z0,X0+W,Z0+D);R(g,'#8d9297',-15,Z0,15,Z0+D);for(const z of[180,90,0,-90,-180,-270])R(g,'#8d9297',X0,z-9,X0+W,z+9);R(g,'#c9ccd0',-9,Z0,9,Z0+D);for(const z of[180,90,0,-90,-180,-270])R(g,'#c9ccd0',X0,z-5,X0+W,z+5);
R(g,'#8d9297',-60,-44.5,-15,-40.5);R(g,'#a58a5e',15,-61,46,-31);R(g,'#8d9297',17,-133,26,-130);
for(const[x0,z0,x1,z1,h]of MAPB){const k=Math.max(0,Math.min(1,(h-10)/70)),v=Math.round(58-26*k);g.fillStyle=`rgb(${v},${v+4},${v+9})`;g.fillRect(x0,z0,x1-x0,z1-z0);g.strokeStyle='#15181b';g.lineWidth=.5;g.strokeRect(x0+.25,z0+.25,x1-x0-.5,z1-z0-.5)}
g.strokeStyle='#c89b1c';g.lineWidth=.5;g.beginPath();g.moveTo(0,Z0);g.lineTo(0,Z0+D);g.stroke()});
dn=sheet(g=>{R(g,'#16191c',X0,Z0,X0+W,Z0+D);g.globalAlpha=.16;for(const[a,b,c,d]of MAPB)R(g,'#fff',a,b,c,d);g.globalAlpha=1;R(g,'#6f757b',-5,-216,5,132);R(g,'#c9ccd0',-11.8,-84,-4.6,-12);R(g,'#c9ccd0',4.6,-84,11.8,-12);
g.strokeStyle='#0039a6';g.lineWidth=1.3;for(const x of[-2.35,2.35]){g.beginPath();g.moveTo(x,-216);g.lineTo(x,132);g.stroke()}
const sw='#3f8f6b';R(g,sw,-22.5,-152,-19.5,9);R(g,sw,19.5,-152,22.5,-91);for(const[a,z,b]of[[-19.5,-7.5,-9],[-37.6,-42.5,-22],[-19.5,-88,-4.8],[4.8,-97,19.5],[4.8,-140,13]])R(g,sw,Math.min(a,b),z-.9,Math.max(a,b),z+.9)})}

// view: centre, metres shown, rotation
export function drawMap(cv,o){if(!up)build();const g=cv.getContext('2d'),w=cv.width,h=cv.height,k=Math.min(w,h)/o.span,under=o.y<-1;g.setTransform(1,0,0,1,0,0);g.fillStyle=under?'#16191c':'#4a4e52';g.fillRect(0,0,w,h);const c=Math.cos(o.rot),s=Math.sin(o.rot);const P=(x,z)=>{const dx=(x-o.cx)*k,dz=(z-o.cz)*k;return[w/2+dx*c-dz*s,h/2+dx*s+dz*c]};
g.setTransform(k*c,k*s,-k*s,k*c,...P(X0,Z0));g.imageSmoothingEnabled=true;g.drawImage(under?dn:up,0,0,W,D);g.setTransform(1,0,0,1,0,0);
const u=o.unit;const dot=(x,z,r,f,st)=>{const[a,b]=P(x,z);if(a<-9||b<-9||a>w+9||b>h+9)return;g.beginPath();g.arc(a,b,r*u,0,7);g.fillStyle=f;g.fill();if(st){g.lineWidth=1.6*u;g.strokeStyle=st;g.stroke()}};
for(const q of HOLES){const[a,b]=P((q[0]+q[1])/2,(q[2]+q[3])/2),r=3.4*u;g.fillStyle='#ff6319';g.fillRect(a-r,b-r,r*2,r*2);g.lineWidth=1.2*u;g.strokeStyle='#fff';g.strokeRect(a-r,b-r,r*2,r*2)}
CP.forEach((q,i)=>{if(o.found.has(i))dot(q.hx,q.hz,4.2,i==o.cp?'#00c853':'#00933c','#fff')});
if(!under)for(const q of strays)if(q.f.g.visible)dot(q.x,q.z,q.st==2?4.8:3.4,'#ee352e','#fff');
{let[a,b]=P(o.home.x,o.home.z);const m=11*u;if(o.clamp){const dx=a-w/2,dz=b-h/2,L=Math.max(Math.abs(dx)/(w/2-m),Math.abs(dz)/(h/2-m),1);a=w/2+dx/L;b=h/2+dz/L}const r=8*u;g.beginPath();g.arc(a,b,r,0,7);g.fillStyle='#fccc0a';g.fill();g.lineWidth=1.6*u;g.strokeStyle='#0c0d0e';g.stroke();g.fillStyle='#0c0d0e';g.beginPath();g.moveTo(a,b-r*.62);g.lineTo(a+r*.6,b);g.lineTo(a+r*.4,b);g.lineTo(a+r*.4,b+r*.5);g.lineTo(a-r*.4,b+r*.5);g.lineTo(a-r*.4,b);g.lineTo(a-r*.6,b);g.fill()}
const[a,b]=P(o.x,o.z);g.save();g.translate(a,b);g.rotate(o.rot+Math.PI-o.yaw);const r=8*u;g.beginPath();g.moveTo(0,-r);g.lineTo(r*.72,r*.8);g.lineTo(0,r*.4);g.lineTo(-r*.72,r*.8);g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=2*u;g.lineJoin='round';g.strokeStyle='#0c0d0e';g.stroke();g.restore();
if(o.labels){g.font=`700 ${13*u}px "Helvetica Neue",Helvetica,Arial,sans-serif`;g.textAlign='center';for(const[t,x,z]of o.labels){const[p,q]=P(x,z),m=g.measureText(t).width/2+6*u;g.fillStyle='#0c0d0e';g.fillRect(p-m,q-10*u,m*2,19*u);g.fillStyle='#fff';g.fillText(t,p,q+4.500*u)}}}
