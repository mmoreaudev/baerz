{
/* liens : chargés depuis /api/links, modifiables dans /admin */
const NS='http://www.w3.org/2000/svg',ICONS=window.BAERZ_ICONS||{};
function renderLinks(list){const nav=document.querySelector('.links');nav.replaceChildren();
for(const l of list){const ic=ICONS[l.platform]||ICONS.link;if(!ic)continue;
const a=document.createElement('a');a.href=l.url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',ic.label);a.title=ic.label;
const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 24 24');const path=document.createElementNS(NS,'path');path.setAttribute('d',ic.d);svg.append(path);a.append(svg);nav.append(a)}}
fetch('/api/links',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject()).then(d=>renderLinks(d.links||[])).catch(()=>renderLinks(window.BAERZ_DEFAULT_LINKS||[]));

/* micro-texte latéral */
const hx=()=>Math.random().toString(16).slice(2,10);
const lines=n=>Array.from({length:n},(_,i)=>`0x${(4096+i*16).toString(16).padStart(6,'0')}  ${hx()} ${hx()}  ${['GET /archive','SYN ok','ACK 047','drop','∅','RECV 0B','lost','—'][i%8]}`).join('\n');
const L=lines(120);document.getElementById('sl').textContent=L+'\n'+L;
const R=Array.from({length:120},(_,i)=>`${String(i%24).padStart(2,'0')}:${String(i*7%60).padStart(2,'0')}  ${['⟡','∴','◇','⋆','·','⌁'][i%6]}  ${hx().toUpperCase()}`).join('\n');document.getElementById('sr').textContent=R+'\n'+R;

const clk=document.getElementById('clk');setInterval(()=>{clk.textContent=new Date().toLocaleTimeString('fr-FR')},1000);

const bio=document.querySelector('.bio');
const words=(el,txt,d)=>{el.innerHTML=txt.split(' ').map(w=>`<span class="w">${w}</span>`).join(' ');[...el.children].forEach((w,i)=>setTimeout(()=>w.classList.add('v'),i*d))};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const intro=document.getElementById('intro'),ip=intro.querySelector('p'),fl=document.querySelector('.flash');
let started=false;
document.querySelector('.gate').addEventListener('click',async()=>{if(started)return;started=true;document.body.classList.add('in');
intro.classList.add('on');await wait(900);
for(const l of ["certaines choses","ne s'effacent jamais."]){words(ip,l,260);await wait(2300);ip.style.transition='opacity .6s';ip.style.opacity=0;await wait(650);ip.style.opacity=1;ip.innerHTML=''}
fl.classList.add('go');intro.classList.remove('on');document.body.classList.add('rev');
await wait(1100);words(bio,bio.dataset.bio,200)});

/* flicker pellicule + brûlure */
const fk=document.querySelector('.flick'),bn=document.querySelector('.burn');
(function f(){fk.style.opacity=Math.random()<.08?(.06+Math.random()*.1):0;setTimeout(f,60+Math.random()*120)})();
(function b(){setTimeout(()=>{if(document.body.classList.contains('rev')){bn.classList.remove('go');void bn.offsetWidth;bn.classList.add('go')}b()},9000+Math.random()*9000)})();

/* poussière / braises */
{const d=document.getElementById('dust'),q=d.getContext('2d');let P=[];
function rs(){d.width=innerWidth;d.height=innerHeight}rs();addEventListener('resize',rs);
const mk=()=>({x:Math.random()*d.width,y:d.height+10,r:Math.random()*1.6+.3,vy:.2+Math.random()*.6,vx:(Math.random()-.5)*.3,a:0,ma:.2+Math.random()*.6,ember:Math.random()<.12,ph:Math.random()*6});
for(let i=0;i<70;i++){const p=mk();p.y=Math.random()*d.height;P.push(p)}
(function f(t){q.clearRect(0,0,d.width,d.height);
for(const p of P){p.y-=p.vy;p.x+=p.vx+Math.sin(t/1200+p.ph)*.25;p.a=Math.min(p.ma,p.a+.01);
const fl=.6+Math.sin(t/180+p.ph)*.4;q.globalAlpha=p.a*fl;q.fillStyle=p.ember?'#ff6a3d':'#e8f2f4';q.shadowColor=q.fillStyle;q.shadowBlur=p.ember?10:4;
q.beginPath();q.arc(p.x,p.y,p.r*(p.ember?1.4:1),0,7);q.fill();if(p.y<-10)Object.assign(p,mk())}
q.globalAlpha=1;requestAnimationFrame(f)})(0)}

/* glitch discret de la carte */
const card=document.getElementById('card');
(function g(){setTimeout(()=>{card.classList.add('glitch');setTimeout(()=>card.classList.remove('glitch'),300);g()},5000+Math.random()*7000)})();


/* œil noir et blanc, bavant */
const c=document.getElementById('eye'),x=c.getContext('2d');
const iris=document.createElement('canvas');iris.width=iris.height=512;
{const g=iris.getContext('2d'),R=256;const bg=g.createRadialGradient(R,R,40,R,R,R);bg.addColorStop(0,'#9a9a9a');bg.addColorStop(.45,'#555');bg.addColorStop(.85,'#1a1a1a');bg.addColorStop(1,'#000');
g.fillStyle=bg;g.beginPath();g.arc(R,R,R,0,7);g.fill();
for(let i=0;i<1500;i++){const a=Math.random()*6.283,r0=55+Math.random()*30,r1=r0+60+Math.random()*170,v=170+Math.random()*85|0;
g.strokeStyle=`rgba(${v},${v},${v},${Math.random()*.2})`;g.lineWidth=Math.random()*2;g.beginPath();g.moveTo(R+Math.cos(a)*r0,R+Math.sin(a)*r0);const w=a+(Math.random()-.5)*.08;g.lineTo(R+Math.cos(w)*r1,R+Math.sin(w)*r1);g.stroke()}
g.strokeStyle='rgba(0,0,0,.85)';g.lineWidth=18;g.beginPath();g.arc(R,R,R-9,0,7);g.stroke()}
let W,H,gx=0,gy=0,tx=0,ty=0,lid=1,nb=performance.now()+3500,bt=-1;
function rs(){W=c.width=c.clientWidth/2;H=c.height=c.clientHeight/2;x.fillStyle='#000';x.fillRect(0,0,W,H)}rs();addEventListener('resize',rs);
addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2});
(function wander(){if(Math.random()<.5){tx=(Math.random()-.5)*1.4;ty=(Math.random()-.5)*.8}setTimeout(wander,2500+Math.random()*3000)})();
function frame(t){gx+=(tx-gx)*.03;gy+=(ty-gy)*.03;
if(t>nb&&bt<0)bt=t;if(bt>=0){const p=(t-bt)/420;lid=p<.5?1-p*2:(p-.5)*2;if(p>=1){lid=1;bt=-1;nb=t+4500+Math.random()*5000}}
const cx=W/2,cy=H/2,ew=Math.min(W*.95,H*2.2),eh=ew*.36*Math.max(.02,lid);
x.globalAlpha=.16;x.fillStyle='#000';x.fillRect(0,0,W,H);
x.drawImage(c,0,1.2,W,H+1);
x.globalAlpha=.55;
x.save();x.beginPath();x.moveTo(cx-ew/2,cy);x.quadraticCurveTo(cx,cy-eh*1.25,cx+ew/2,cy);x.quadraticCurveTo(cx,cy+eh*1.25,cx-ew/2,cy);x.closePath();x.clip();
const sc=x.createRadialGradient(cx,cy,ew*.05,cx,cy,ew*.55);sc.addColorStop(0,'#bdbdbd');sc.addColorStop(.55,'#4a4a4a');sc.addColorStop(1,'#050505');x.fillStyle=sc;x.fillRect(0,0,W,H);
const ir=ew*.19,ix=cx+gx*ew*.15,iy=cy+gy*ew*.05;x.drawImage(iris,ix-ir,iy-ir,ir*2,ir*2);
const pr=ir*(.36+Math.sin(t/2400)*.06);x.fillStyle='#000';x.beginPath();x.arc(ix,iy,pr,0,7);x.fill();
x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(ix-ir*.36,iy-ir*.4,ir*.14,ir*.09,-.5,0,7);x.fill();
const sh=x.createLinearGradient(0,cy-eh,0,cy+eh);sh.addColorStop(0,'rgba(0,0,0,.85)');sh.addColorStop(.35,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.4)');x.fillStyle=sh;x.fillRect(0,0,W,H);
x.restore();x.globalAlpha=1;requestAnimationFrame(frame)}
requestAnimationFrame(frame);
const T='Bærzº';let ti=0,dir=1;setInterval(()=>{ti+=dir;if(ti>=T.length+3||ti<=0)dir*=-1;document.title='/'+T.slice(0,Math.max(0,Math.min(ti,T.length)))},380);
}
