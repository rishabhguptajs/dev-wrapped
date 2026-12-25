/* Everything is cut paper, moved at 12 frames a second like stop-motion. Numbers come only from D (stats.json). */
const Q=new URLSearchParams(location.search),STILL=Q.has('still'),RM=STILL||matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=i=>document.getElementById(i),deck=$('deck'),FPS=12;if(STILL)document.documentElement.classList.add('shot');
const C={ink:'#151515',bone:'#f7ecd4',must:'#f0b52b',sun:'#ffd45f',red:'#d8321f',blue:'#2a4bd0',pink:'#f2a7b5',green:'#1f8a63',dark:'#1c3f36',night:'#16203f'};
const el=(t,a={},p)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),prog=(t,s,d)=>cl((t-s)/d),out=p=>1-(1-p)**3,back=p=>p<=0?0:p>=1?1:1+2.7*(p-1)**3+1.7*(p-1)**2,lerp=(a,b,p)=>a+(b-a)*p;
const jit=(k,i,a=1)=>RM?0:((k*7+i*13)%5-2)*.2*a;
const T=(e,x=0,y=0,r=0,s=1,cx=0,cy=0,sy=s)=>e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)} ${cx} ${cy}) translate(${cx} ${cy}) scale(${s.toFixed(3)} ${sy.toFixed(3)}) translate(${-cx} ${-cy})`);
/* scissor work */
const probe=el('path'),seen={};
function torn(d,amp=4,step=15){const key=d+amp;if(seen[key])return seen[key];const r=rng(d.length*31+amp);let o='';for(const sub of d.match(/M[^M]+/g)){probe.setAttribute('d',sub);const L=probe.getTotalLength(),n=Math.max(6,Math.min(420,L/step|0));for(let i=0;i<n;i++){const p=probe.getPointAtLength(L*i/n);o+=(i?'L':'M')+(p.x+(r()-.5)*2*amp).toFixed(1)+' '+(p.y+(r()-.5)*2*amp).toFixed(1)}o+='Z'}return seen[key]=o}
function paper(p,d,fill,{amp=4,sh=[8,11],raw}={}){const g=el('g',{},p),q=raw?d:torn(d,amp);if(sh)el('path',{d:q,fill:'#000',opacity:.26,transform:`translate(${sh})`},g);el('path',{d:q,fill,class:'face'},g);return g}
const box=(x,y,w,h)=>`M${x} ${y}H${x+w}V${y+h}H${x}Z`,disc=(x,y,r,ry=r)=>`M${x-r} ${y}A${r} ${ry} 0 1 1 ${x+r} ${y}A${r} ${ry} 0 1 1 ${x-r} ${y}Z`;
const tomb=(x,y,w,h)=>`M${x} ${y+h}V${y+w/2}A${w/2} ${w/2} 0 0 1 ${x+w} ${y+w/2}V${y+h}Z`;
/* words */
let say=[],S=null;const meas=document.createElement('canvas').getContext('2d'),font=(f,s,w)=>`${w} ${s}px ${f}`;
const width=(s,z,f='Cabin',w=500)=>(meas.font=font(f,z,w),meas.measureText(s).width);
function txt(p,s,x,y,z,{f='Cabin',w=f=='Cabin'?500:400,fill=C.ink,a='start',mute}={}){const t=el('text',{x,y,'font-size':z,'font-family':f,'font-weight':w,fill,'text-anchor':a},p);t.textContent=s;if(!mute)say.push(s);return t}
function para(p,s,x,y,z,max,o={}){const f=o.f||'Cabin',w=o.w||(f=='Cabin'?500:400),lh=o.lh||(f=='Cabin'?1.32:.98),L=[''];for(const q of s.split(' ')){const n=(L.at(-1)+' '+q).trim();if(L.at(-1)&&width(n,z,f,w)>max)L.push(q);else L[L.length-1]=n}L.forEach((l,i)=>txt(p,l,x,y+i*z*lh,z,{...o,mute:1}));say.push(s);return{n:L.length,end:y+(L.length-1)*z*lh}}
const head=(p,s,x,y,z,max,o={})=>para(p,s,x,y,z,max,{f:'Caslon',...o});
/* eyes */
let eyes=[],mx=0,my=.3;
function eye(p,x,y,r,{lid=C.red,iris=C.blue,white=C.bone,droop=0,own}={}){const g=el('g',{transform:`translate(${x} ${y})`},p),id='c'+(eye.n=(eye.n||0)+1);const cp=el('clipPath',{id},g);el('circle',{r},cp);
 el('path',{d:torn(disc(0,0,r),r*.012+.4,9),fill:white},g);const m=el('g',{'clip-path':`url(#${id})`},g),i=el('g',{},m);el('circle',{r:r*.6,fill:iris},i);el('circle',{r:r*.6,fill:'url(#dots)'},i);el('circle',{r:r*.31,fill:C.ink},i);el('circle',{cx:-r*.17,cy:-r*.21,r:r*.11,fill:C.bone},i);
 const l=el('path',{d:`M${-r*1.05} ${-r*2.4}H${r*1.05}V0Q0 ${-r*.62} ${-r*1.05} 0Z`,fill:lid},m);const e={i,l,r,droop,n:eye.n,own};if(own!=='fixed')eyes.push(e);return e}
function look(k){eyes.forEach(e=>{const t=k/FPS,w=RM?0:Math.sin(t*.9+e.n)*.18;e.i.setAttribute('transform',`translate(${((mx+w)*e.r*.3).toFixed(1)} ${(my*e.r*.26).toFixed(1)})`);const c=(t+e.n*1.7)%5,sh=!RM&&t>1.5&&c<.25;e.l.setAttribute('transform',`translate(0 ${(sh?e.r*1.35:e.droop*e.r).toFixed(1)})`)})}
/* big paper numbers with eyes in the holes */
function gw(s){let w=0;for(const c of s)w+=(GL[c]||GL[' ']).w*.965;return w}
function big(p,s,x,y,w,fill,{maxh=900,a='l',lid=C.red,iris=C.blue,quiet,eyeless,face,sh=[14,18]}={}){s=String(s);const b=[...s].reduce((m,c)=>Math.max(m,-GL[c].b[1]),0),k=Math.min(w/gw(s),maxh/b),g=el('g',{},p),x0=a=='c'?x-gw(s)*k/2:a=='r'?x-gw(s)*k:x;if(!quiet)say.push(s);
 const draw=str=>{eyes=eyes.filter(e=>e.own!==g);g.replaceChildren();let u=0;const q=el('g',{transform:`translate(${x0} ${y}) scale(${k})`},g);[...str].forEach((c,i)=>{const G=GL[c]||GL[' '];const h=el('g',{class:'gl','data-i':i,'data-u':u+G.w/2,transform:`translate(${u} 0)`},q);if(G.d){el('path',{d:G.d,fill:'#000',opacity:.26,transform:`translate(${sh[0]/k} ${sh[1]/k})`,'fill-rule':'evenodd'},h);el('path',{d:G.d,fill,'fill-rule':'evenodd'},h);if(!eyeless&&(!G.x||face))G.e.forEach(e=>eye(h,e[0],e[1],e[2],{lid,iris,own:g}))}u+=G.w*.965})};draw(s);
 return{g,k,h:b*k,w:gw(s)*k,x:x0,count(t,d=1.3){if(RM)return;const v=String(Math.round(+s*out(prog(t,.15,d)))).padStart(s.length,'0');if(v!==g.dataset.v){g.dataset.v=v;draw(v)}}}}
const enter=(e,t,s,cx,cy,r=0,k=0,i=0)=>{const p=back(prog(t,s,.55));T(e,0,(1-p)*260,r+(1-p)*-14+jit(k,i),Math.max(.001,lerp(.4,1,p)),cx,cy);e.style.opacity=t<s&&!RM?0:1};
const fade=(e,t,s)=>e.style.opacity=t>=s?1:0;
const fill=(p,c)=>el('rect',{x:-3000,y:-1500,width:7080,height:4900,fill:c},p);
function rays(p,c,cx,cy,n=22){const g=el('g',{},p);for(let i=0;i<n;i++){const q=a=>`${cx+3600*Math.cos(a/n*6.2832)} ${cy+3600*Math.sin(a/n*6.2832)}`;el('path',{d:`M${cx} ${cy}L${q(i)}L${q(i+.5)}Z`,fill:c},g)}return k=>T(g,0,0,k*.2,1,cx,cy)}
const hill=(p,y,c,s=0,o)=>paper(p,`M-2200 ${y+40}C-1200 ${y-60} -400 ${y+50+s} 180 ${y-s}S820 ${y-50} 1240 ${y+20}S2300 ${y-40} 3300 ${y+40}V3400H-2200Z`,c,{amp:5,sh:[0,-9],...o});

/* ---------------- slides ---------------- */
const slides=[
function cover(g){fill(g,C.blue);const ry=rays(g,'#3a5ce0',540,1000),Y1=String(D.year).slice(0,2),Y2=String(D.year).slice(2);
 const a=big(g,Y1,62,930,960,C.bone,{maxh:640,quiet:1}),b=big(g,Y2,62,1600,960,C.must,{maxh:620,quiet:1});say.push(D.year);
 const h=el('g',{},g);head(h,D.copy.cover_title,64,225,92,960,{fill:C.bone});
 const f=el('g',{},g);para(f,D.copy.cover_line,66,1730,44,950,{fill:C.bone});if(!STILL)txt(f,'Tap to start cutting',66,1800,44,{w:700,fill:C.sun});
 return(t,k)=>{ry(k);[a,b].forEach((n,j)=>n.g.querySelectorAll('.gl').forEach((q,i)=>{const p=back(prog(t,.15+(j*2+i)*.22,.5)),u=+q.dataset.u;q.setAttribute('transform',`translate(${u} ${(1-p)*1700}) rotate(${(1-p)*40+[-3,2,3,-2][j*2+i]+jit(k,i+j*2,2)}) translate(${-u} 0) translate(${i*(a.w/a.k)/2*0+(+q.dataset.i?off(j?Y2:Y1,i):0)} 0)`)}));fade(h,t,1.1);fade(f,t,1.5)};
 function off(s,i){return gw(s.slice(0,i))}},

function commits(g){fill(g,C.bone);const n=big(g,D.commits,54,640,972,C.ink,{maxh:430});
 const h=el('g',{},g);head(h,D.copy.commits_title,58,760,80,960);
 const L=el('g',{},g);const e=para(L,D.copy.commits_line,60,950,44,900);
 [[C.red,60],[C.blue,86],[C.pink,112]].forEach(([c,x])=>el('path',{d:torn(box(x,1000,34,34),3,9),fill:c},L));txt(L,`${D.mine} for me`,165,1031,44,{w:700});if(D.work){el('path',{d:torn(box(520,1000,40,34),3,9),fill:C.ink},L);txt(L,`${D.work} for work`,578,1031,44,{w:700})}
 const r=rng(9),pile=el('g',{},g),N=D.commits,cols=[C.red,C.blue,C.pink,C.green,C.must];const kinds=Array.from({length:N},(_,i)=>i<D.mine).map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
 const P=kinds.map((mine,i)=>{const f=i/N,x=540+(r()+r()+r()-1.5)*lerp(880,560,f),y=1925-f*lerp(740,300,Math.min(1,Math.abs(x-540)/540))-r()*50,z=lerp(30,48,r())*Math.min(1,Math.sqrt(900/N)*1.08);let d='';const m=3+(r()*3|0);for(let j=0;j<m;j++){const a=(j+r()*.5)/m*6.283;d+=(j?'L':'M')+(Math.cos(a)*z).toFixed(0)+' '+(Math.sin(a)*z*.8).toFixed(0)}
  const q=el('g',{},pile);el('path',{d:d+'Z',transform:'translate(4 6)',opacity:.22},q);el('path',{d:d+'Z',fill:mine?cols[r()*5|0]:C.ink},q);return{q,x,y:Math.max(1130,y),r:r()*360,s:.2+f*2.1,done:0}});hill(g,1945,C.ink,0,{sh:null});
 return(t,k)=>{n.count(t);fade(h,t,.5);fade(L,t,1);for(const p of P){if(p.done)continue;const q=prog(t,p.s,.5);if(q==1)p.done=1;p.q.setAttribute('transform',`translate(${p.x.toFixed(0)} ${lerp(p.y-1900,p.y,q*q).toFixed(0)}) rotate(${(p.r+(1-q)*200).toFixed(0)})`)}}},

function streak(g){fill(g,C.pink);const n=big(g,D.streak.n,54,600,640,C.blue,{maxh:400});const h=el('g',{},g);head(h,D.copy.streak_title,58,725,92,960);const s=el('g',{},g);para(s,D.copy.streak_line,60,915,44,940);
 const N=Math.min(24,D.streak.n),per=Math.max(5,Math.ceil(N/2)),W=1080/per,cols=[C.red,C.bone,C.must,C.green,C.ink,C.blue],dolls=[];
 for(let i=0;i<N;i++){const row=i/per|0,c=i%per,x=c*W+W/2,y=row?1335:1010,q=W/180;const d=`M-22 74L-90 100V136L-34 128L-62 268H-14L0 200L14 268H62L34 128L90 136V100L22 74Z`;const o=el('g',{},g),b=el('g',{transform:`translate(${x} ${y}) scale(${q} 1)`},o);const col=cols[(i+row*2)%6];paper(b,d,col,{amp:2.5,sh:[6,8]});paper(b,disc(0,42,42),col,{amp:2,sh:[6,8]});if(i<N-1)eye(b,0,42,24,{lid:col==C.red?C.ink:C.red,iris:col==C.blue?C.green:C.blue});else{[-14,14].forEach(u=>el('path',{d:`M${u-9} 34l18 16m0 -16l-18 16`,stroke:col==C.ink?C.bone:C.ink,'stroke-width':6,fill:'none'},b))}dolls.push({o,x,y,last:i==N-1})}
 const nb=el('g',{},g);paper(nb,box(90,1660,900,190),C.bone,{amp:5});para(nb,D.copy.busiest_note,130,1738,46,820,{w:700});
 return(t,k)=>{n.count(t,.9);fade(h,t,.5);fade(s,t,.9);dolls.forEach((d,i)=>{const p=back(prog(t,.7+i*.13,.35));T(d.o,0,0,d.last&&p>=1?9:jit(k,i,3),Math.max(.001,p),d.x-540/per,d.y+100,1)});enter(nb,t,2.7,540,1750,-2,k,3)}},

function months(g){fill(g,C.dark);const h=el('g',{},g);head(h,D.copy.months_title,58,240,98,980,{fill:C.bone});const M=D.months,mxn=Math.max(1,...M.map(m=>m.n)),cols=[C.red,C.must,C.pink,C.blue,C.sun,C.green],top=445,H=(1680-top)/12;
 const rows=M.map((m,i)=>{const y=top+i*H,o=el('g',{},g),w=lerp(90,790,m.n/mxn),c=m.name?cols[i%6]:C.ink,lab=(m.name||(m.n?'work':'nothing'))+(m.also?` and ${m.also}`:'');txt(o,m.m,58,y+64,46,{f:'Caslon',fill:C.bone});const b=el('g',{},o);paper(b,box(190,y+8,w,H-20),c,{amp:4,sh:[6,8]});
  const inside=width(lab,42,'Cabin',700)<w-40,light=c==C.ink||c==C.blue||c==C.red||c==C.green;const l=el('g',{},o);txt(l,lab,inside?212:190+w+20,y+63,42,{w:700,fill:inside?(light?C.bone:C.ink):C.bone});const nx=inside?190+w+18:190+w+20+width(lab,42,'Cabin',700)+16;txt(l,m.n,nx,y+63,42,{fill:C.sun});return{b,l,y}});
 const f=el('g',{},g);para(f,D.copy.months_note,60,1755,38,960,{fill:C.bone});
 return(t,k)=>{rows.forEach((r,i)=>{const p=back(prog(t,.4+i*.16,.4));r.b.setAttribute('transform',`translate(190 0) scale(${Math.max(.001,p)} 1) translate(-190 0) rotate(${jit(k,i,.8)} 190 ${r.y})`);fade(r.l,t,.7+i*.16)});fade(f,t,2.7)}},

function interests(g){fill(g,C.must);const h=el('g',{},g);const e=head(h,D.copy.interests_title,58,240,96,980);
 const K={},tint=[C.blue,C.red,C.pink,C.green,C.bone,C.ink,C.night];Object.keys(D.themes).filter(k=>k!=D.hidden_theme).forEach((k,i)=>K[k]=tint[i%7]);K[D.hidden_theme]='#8a7a55';const M=D.months.filter(m=>m.personal),mxn=Math.max(...M.map(m=>m.personal)),B=1330,W=972/M.length,cs=[];
 const s=el('g',{},g);para(s,D.copy.interests_line,60,e.end+85,42,940);
 M.forEach((m,i)=>{let y=B;const o=el('g',{},g),x=54+i*W;Object.keys(K).forEach(k=>{const v=m.themes[k];if(!v)return;const hh=v/mxn*620;y-=hh;paper(o,box(x+5,y,W-12,hh+3),K[k],{amp:3,sh:[7,3]})});if(i==M.length-1)eye(o,x+W/2,y+70,44,{lid:C.red});txt(o,m.m,x+W/2,B+54,42,{f:'Caslon',a:'middle'});cs.push({o,x:x+W/2})});
 const L=el('g',{},g);let lx=60,ly=1480;Object.entries(D.themes).forEach(([k,v])=>{const s=`${k} ${v}`,w=width(s,40,'Cabin',700)+95;if(lx+w>1060){lx=60;ly+=64}el('path',{d:torn(box(lx,ly-32,40,38),3,9),fill:K[k]},L);txt(L,s,lx+54,ly,40,{w:700});lx+=w});
 const N=el('g',{},g);paper(N,box(60,1650,960,180),C.ink,{amp:5});para(N,D.copy.languages_line,100,1725,42,880,{fill:C.bone});
 return(t,k)=>{fade(s,t,.6);cs.forEach((c,i)=>{const p=back(prog(t,.6+i*.2,.45));T(c.o,0,(1-p)*1000,jit(k,i,.8),1,c.x,B)});fade(L,t,2.2);enter(N,t,2.7,540,1740,1.2,k,2)}},

function planes(g){fill(g,C.blue);const ry=rays(g,'#3658de',540,1500,18);const n=big(g,D.started,54,560,560,C.bone,{maxh:370,iris:C.green,face:1});const h=el('g',{},g);head(h,D.copy.planes_title,640,300,96,420,{fill:C.bone});const s=el('g',{},g);const e=para(s,D.copy.planes_line,60,670,46,960,{fill:C.bone});
 const cols=[C.bone,C.must,C.pink,C.sun],P=[],fly=Math.min(25,D.shipped+D.alive),nc=fly>14?5:4;for(let i=0;i<fly;i++){const row=i/nc|0,c=i%nc;P.push({x:nc==4?130+c*245+(row%2?60:0):110+c*200+(row%2?60:0),y:nc==4?890+row*132+(c%2)*42:860+row*112+(c%2)*34,r:-16+(i*37%22),i,ok:1})}
 hill(g,1470,C.green,20);for(let i=0;i<D.dead;i++)P.push({x:105+i*(880/Math.max(1,D.dead-1)),y:1462+(i%2)*28,r:62+(i*29%40),i:i+fly});
 P.forEach(p=>{p.o=el('g',{},g);const q=el('g',{transform:`scale(${p.ok?(nc==4?1:.78):D.dead>9?.62:.92})`},p.o),c=p.ok?cols[p.i%4]:C.red;paper(q,'M96 -8L-84 -62L-44 2Z',c,{amp:1.5,sh:[7,12]});paper(q,'M96 -8L-44 2L-62 60Z',c,{amp:1.5,sh:null});el('path',{d:'M96 -8L-44 2L-62 60Z',fill:'#000',opacity:.2},q);el('path',{d:'M96 -8L-44 2L-34 34Z',fill:'#000',opacity:.25},q)});
 const f=hill(g,1560,C.dark,-10),w=el('g',{},g);txt(w,'Shipped',60,1650,46,{w:700,fill:C.sun});para(w,D.copy.ships_line,60,1700,36,970,{fill:C.bone});
 return(t,k)=>{ry(k);n.count(t,.8);fade(h,t,.4);fade(s,t,.7);P.forEach((p,j)=>{const q=prog(t,.5+j*Math.min(.1,2/P.length),.8),b=out(q),bob=RM||!p.ok?0:Math.sin(t*1.7+j)*14;if(p.ok)T(p.o,lerp(-300,p.x,b),lerp(1900,p.y,b)+bob,p.r+(1-b)*-30+jit(k,j,2));else T(p.o,lerp(-300,p.x,q),lerp(1500,p.y,q)-Math.sin(q*3.1416)*620,lerp(-50,p.r,q)+(q==1?0:0))});fade(w,t,2.4)}},

function graves(g){fill(g,C.must);const ry=rays(g,C.sun,330,640),N=D.buried,NN=D.graves.length;let upd=()=>{};
 if(N==8){paper(g,'M330 215C500 215 575 330 545 450C530 520 500 555 470 580C560 625 625 720 605 850C585 990 470 1070 330 1070C190 1070 75 990 55 850C35 720 100 625 190 580C160 555 130 520 115 450C85 330 160 215 330 215Z',C.ink,{amp:5});eye(g,330,400,118);eye(g,330,810,170);say.push('8')}else big(g,N,54,700,760,C.ink,{maxh:480,face:1});
 const tears=el('g',{},g);const h=el('g',{},g);N==8?head(h,D.copy.graves_title,640,310,112,430):head(h,D.copy.graves_title,58,815,92,980);
 const s=el('g',{},g);para(s,D.copy.graves_line,N==8?643:60,N==8?660:900,42,N==8?400:530);
 const w=el('g',{},g);if(D.copy.last_words){paper(w,box(636,N==8?950:875,410,250),C.bone,{amp:5});para(w,D.copy.last_words,668,N==8?1014:939,41,350,{w:700})}
 hill(g,1420,C.red,15);const per=Math.max(3,Math.ceil(NN/2)),pal=[C.bone,C.blue,C.pink,C.bone,C.green,C.bone,C.pink,C.blue],G=[];
 [0,1].forEach(row=>{D.graves.slice(row*per,(row+1)*per).forEach((v,j)=>{const i=row*per+j,W=1036/per,x=18+j*W+6,w=W-14,y=(row?1540:1250)+(i*41%50),c=pal[i%8],ink=c==C.blue||c==C.green?C.bone:C.ink,o=el('g',{},g);paper(o,tomb(x,y,w,420),c,{amp:4});let z=58;while(width(v.name,z,'Caslon',400)>w-34)z--;txt(o,v.name,x+w/2,y+w/2+22,z,{f:'Caslon',a:'middle',fill:ink});let dz=30;while(width(v.dates,dz,'Cabin',700)>w-40)dz--;txt(o,v.dates,x+w/2,y+w/2+66,dz,{w:700,a:'middle',fill:ink});G.push({o,cx:x+w/2,cy:y+420,r:[-4,3,-2,4,3,-3,2,-4][i%8]})});hill(g,row?1865:1650,row?C.ink:C.dark,row?5:12)});
 return(t,k)=>{ry(k);fade(h,t,.3);fade(s,t,.8);enter(w,t,2.6,840,1060,-3,k,1);G.forEach((q,i)=>{const p=back(prog(t,.4+i*.17,.5));T(q.o,0,(1-p)*640,q.r+jit(k,i),1,q.cx,q.cy)});tears.replaceChildren(...[0,1,2].map(i=>{const p=RM?(i+.2)/3:(t*.55+i/3)%1,y=(N==8?960:560)+p*p*(N==8?470:850),x=N==8?255+i*75:[215,300,590][i];return el('path',{d:`M${x} ${y-46}C${x+34} ${y} ${x+24} ${y+34} ${x} ${y+34}S${x-34} ${y} ${x} ${y-46}Z`,fill:C.blue,stroke:C.bone,'stroke-width':5})}))}},

function pig(g){fill(g,C.bone);const ry=rays(g,'#fff6e2',540,1150);const h=el('g',{},g);head(h,D.copy.comeback_title,58,240,104,960);const nm=big(g,D.comeback.name,54,590,972,C.red,{sh:[9,11]});
 const s=el('g',{},g);para(s,D.copy.comeback_line,60,690,44,950);
 const coins=Array.from({length:Math.min(4,D.comeback.back)},(_,i)=>{const o=el('g',{},g);paper(o,disc(0,0,78),C.must,{amp:3});paper(o,disc(0,0,56),C.sun,{amp:2,sh:null});txt(o,i+1,0,27,78,{f:'Caslon',a:'middle',mute:1});return o});
 const P=el('g',{},g);paper(P,'M845 1290C930 1240 960 1330 905 1345C870 1350 880 1290 935 1300L940 1280C850 1250 830 1370 910 1372C1000 1370 990 1210 850 1262Z',C.pink,{amp:2});[[300,1580],[430,1610],[660,1610],[780,1580]].forEach(([x,y],i)=>paper(P,box(x-42,y-60,84,190),i%3?'#e38d9e':C.pink,{amp:3}));paper(P,disc(540,1370,350,270),C.pink,{amp:5});paper(P,'M330 1190L300 1040L440 1130Z','#e38d9e',{amp:3});paper(P,'M520 1130L590 1010L640 1140Z','#e38d9e',{amp:3});paper(P,disc(265,1410,110,88),'#e38d9e',{amp:3});[225,300].forEach(x=>el('ellipse',{cx:x,cy:1410,rx:15,ry:25,fill:C.ink},P));eye(P,400,1290,64,{lid:C.red});el('path',{d:torn(box(665,1158,180,20),2,9),fill:C.ink,transform:'rotate(17 755 1168)'},P);
 hill(g,1690,C.green,8);const f=el('g',{},g);para(f,D.copy.comeback_foot,60,1815,44,960,{fill:C.bone,w:700});
 return(t,k)=>{ry(k);fade(s,t,.8);fade(f,t,3.6);T(nm.g,0,0,jit(k,3,.6),Math.max(.001,back(prog(t,.2,.5))),540,520);let sq=0;coins.forEach((c,i)=>{const p=prog(t,1.2+i*.75,.6);if(RM){T(c,750+(i-(coins.length-1)/2)*180,985-(i%2)*30,[-10,8,-5][i%3]);return}const b=t-(1.8+i*.75);if(b>0&&b<.35)sq=Math.sin(b/.35*3.14)*.07;T(c,750+(1-p)*(i%2?500:-600),lerp(500,1190,p*p),p*400);c.style.opacity=p>=1||p<=0?0:1});if(!RM&&t>4)coins.forEach((c,i)=>{c.style.opacity=1;T(c,750+(i-(coins.length-1)/2)*180,985-(i%2)*30+Math.sin(t*2+i)*8,[-10,8,-5][i%3])});T(P,0,0,jit(k,1,.8),1+sq,540,1640,1-sq)}},

function talk(g){fill(g,C.pink);const h=el('g',{},g);head(h,D.copy.talk_title,58,235,108,980);const l1=el('g',{},g);txt(l1,D.copy.talk_git,60,330,44,{w:700});
 const cols=[C.bone,C.ink,C.must,C.blue,C.bone],B=[];let y=375;D.msgs.forEach((m,i)=>{const o=el('g',{},g),z=i==4?42:52,L=[''];for(const q of m.split(' ')){const n=(L.at(-1)+' '+q).trim();if(L.at(-1)&&width(n,z,'Cabin',700)>800)L.push(q);else L[L.length-1]=n}const w=Math.max(...L.map(a=>width(a,z,'Cabin',700)))+76,hh=L.length*z*1.2+38,x=i%2?1022-w:58,c=cols[i%5];paper(o,box(x,y,w,hh),c,{amp:4});paper(o,i%2?`M${x+w-90} ${y+hh-6}h50l20 40Z`:`M${x+40} ${y+hh-6}h50l-70 40Z`,c,{amp:1,sh:null});L.forEach((a,j)=>txt(o,a,x+38,y+z*1.02+16+j*z*1.2,z,{w:700,fill:c==C.ink||c==C.blue?C.bone:C.ink,mute:1}));say.push(m);B.push({o,cx:x+w/2,cy:y+hh/2,r:[-2,2,-1.5,2,-1][i%5]});y+=hh+34});
 const m=el('g',{},g);const jaw=el('g',{},m);paper(m,'M-2200 1290C-700 1200 200 1230 540 1200S1700 1230 3300 1290V3400H-2200Z',C.red,{amp:6,sh:[0,-10]});const hole=el('path',{fill:C.ink},m);const teeth=el('g',{},m);[0,1,2,3,4,5].forEach(i=>paper(teeth,box(205+i*113,1300,104,70+(i%2)*14),C.bone,{amp:3,sh:null}));const b=big(m,D.mouth.n,0,0,350,C.must,{maxh:220,eyeless:1,sh:[8,10]}),bro=big(m,D.mouth.word,0,0,290,C.bone,{maxh:220,sh:[8,10],eyeless:1}),tm=big(m,'×',0,0,64,C.bone,{sh:[5,6],quiet:1});
 const f=el('g',{},m);txt(f,D.copy.mouth_label,60,1712,44,{w:700,fill:C.bone});para(f,D.copy.mouth_line,60,1772,42,960,{fill:C.bone});
 return(t,k)=>{B.forEach((q,i)=>enter(q.o,t,.4+i*.35,q.cx,q.cy,q.r,k,i));const p=out(prog(t,2.2,.6));T(m,0,(1-p)*900);const o=RM?1:.86+.14*Math.abs(Math.sin(k*.9)),d=1320+300*o;hole.setAttribute('d',torn(`M130 1310Q540 1270 950 1310L935 ${d-70}Q920 ${d+45} 540 ${d+50}Q160 ${d+45} 145 ${d-70}Z`,3));T(bro.g,185,1375+175*o);T(tm.g,488,1375+175*o);T(b.g,566,1375+175*o);b.count(t-2.2,1.2)}},

function vanish(g){fill(g,C.night);const h=el('g',{},g);const r=rng(5);for(let i=0;i<70;i++){const x=-900+r()*2900,y=-200+r()*1250;if(x>20&&x<1060&&y>120&&y<860)continue;el('path',{d:`M${x} ${y-9}l3 6l6 3l-6 3l-3 6l-3 -6l-6 -3l6 -3Z`,fill:C.sun,opacity:.7},h)}
 const mo=el('g',{},g);paper(mo,disc(890,745,120),C.sun,{amp:4});const e=eye(mo,890,745,62,{lid:C.must,droop:.3});
 const a=el('g',{},g);const q=head(a,D.copy.vanish_title,58,245,112,960,{fill:C.bone});const s=el('g',{},g);const e1=para(s,D.copy.vanish_line,60,q.end+90,44,680,{fill:C.bone});para(s,D.copy.night_line,60,e1.end+80,44,680,{fill:C.bone});
 const order=Array.from({length:20},(_,i)=>(i+9)%24),mxn=Math.max(...D.hours),W=1080/20,B=1690,cols=[C.red,C.pink,C.must,C.green,C.blue],T0=[],gi=D.gap_start-9;
 const c=el('g',{},g);order.forEach((hr,i)=>{const v=D.hours[hr],hh=v/mxn*560+4,o=el('g',{},c),x=i*W,gap=i>=gi&&i<gi+4,col=gap?C.bone:cols[i%5];paper(o,box(x+2,B-hh,W-3,hh+60),col,{amp:2.5,sh:[5,0]});if(!gap)for(let wy=B-hh+26;wy<B-20;wy+=46)[13,32].forEach((u,j)=>{if((hr*7+wy+j|0)%3)el('rect',{x:x+u,y:wy,width:9,height:17,fill:C.night,opacity:.65},o)});T0.push(o)});
 const n=el('g',{},g);paper(n,box(gi*W-62,1290,340,128),C.bone,{amp:5});txt(n,D.copy.vanish_sign,gi*W+108,1372,54,{f:'Caslon',a:'middle'});el('path',{d:`M${(gi+2)*W} 1425v130m-22 -34l22 34l22 -34`,stroke:C.bone,'stroke-width':9,fill:'none'},n);
 hill(g,1700,C.ink,2,{sh:null});const ax=el('g',{},g);[['9 AM',0],...(gi>6?[['1 PM',4]]:[]),[D.gap_from,gi],[D.gap_to,gi+4],['4 AM',19]].forEach(([l,i])=>txt(ax,l,cl(i*W+W/2,60,1012),1762,38,{fill:C.bone,a:'middle',w:700}));const f=el('g',{},g);para(f,D.copy.latest_line,60,1836,42,980,{fill:C.sun});
 return(t,k)=>{T0.forEach((o,i)=>T(o,0,(1-back(prog(t,.5+i*.07,.4)))*760));T(mo,0,(1-out(prog(t,.2,1)))*300,jit(k,2,2),1,890,745);fade(s,t,.9);enter(n,t,2.3,(gi+2)*W,1350,-3,k,2);fade(f,t,2.8)}},

function comet(g){const late=t=>t>=4.2||RM;fill(g,C.ink);const A=D.copy.not.map((v,i)=>[...v,[C.pink,C.must,C.bone][i]]).map((v,i)=>{const o=el('g',{},g),y=420+i*390;paper(o,box(80,y,920,310),v[2],{amp:6});txt(o,v[0],130,y+145,84,{f:'Caslon'});txt(o,v[1],132,y+235,38);return{o,y}});
 const R=el('g',{},g);fill(R,C.night);const ry=rays(R,'#1d2a52',700,1010,20);const q=el('g',{},R);const cols=[C.red,C.must,C.pink,C.bone,C.blue,C.red,C.sun],tail=cols.map((c,i)=>{const o=(i-3)*62;return paper(q,`M${700+o*.62} ${1010-o*.72}L${-900+o*2.2} ${430-o*3+i*30}L${-900+o*2.2+60} ${580-o*3+i*30}L${735+o*.62} ${1060-o*.72}Z`,c,{amp:5})});paper(q,disc(720,1030,262),C.must,{amp:6});paper(q,disc(720,1030,215),C.sun,{amp:5,sh:null});eye(q,720,1030,150);
 const h=el('g',{},R);txt(h,D.copy.personality_label,60,215,46,{fill:C.bone,w:700});const n=big(R,D.copy.personality,54,420,972,C.bone,{maxh:230,sh:[10,12]});
 const f=el('g',{},R);D.copy.traits.forEach(([a,b],i)=>{const y=1430+i*112;txt(f,a,60,y,66,{f:'Caslon',fill:C.sun});txt(f,b,410,y-3,41,{fill:C.bone})});
 return(t,k)=>{A.forEach((a,i)=>{enter(a.o,t,.2+i*1.15,540,a.y+150,[-3,2,-2][i],k,i)});if(!late(t)){R.style.display='none';return}R.style.display='';A.forEach(a=>a.o.style.display='none');ry(k);const u=RM?9:t-4.2,p=out(prog(u,0,.7));T(q,lerp(-1500,0,p),lerp(-900,0,p)+(RM?0:Math.sin(u*2)*10));tail.forEach((e,i)=>T(e,0,0,RM?0:Math.sin(k*.8+i)*.9,1,720,1030));T(n.g,0,0,jit(k,1,.8),Math.max(.001,back(prog(u,.7,.45))),540,350);fade(h,u,.6);[...f.children].forEach((e,i)=>fade(e,u,1.3+(i>>1)*.35))}},

function summary(g){fill(g,C.red);const ry=rays(g,'#e2452f',540,960);const H0=el('g',{},g);head(H0,D.copy.summary_title,58,215,92,960,{fill:C.bone});
 const S0=el('g',{},g);txt(S0,D.copy.summary_name,60,525,72,{f:'Caslon',fill:C.bone});txt(S0,D.copy.personality,1020,525,72,{f:'Caslon',fill:C.sun,a:'end'});
 const defs=[[D.commits,'commits',54,560,560,380,C.bone,C.ink,-2],[D.started,'projects started',640,570,386,310,C.must,C.ink,2.5],[D.shipped,'shipped',640,905,386,270,C.blue,C.bone,-2],[D.dead,"didn't make it",54,965,270,280,C.ink,C.bone,2],[D.streak.n,'day streak',348,965,268,280,C.pink,C.ink,-2.5]],P=defs.map(([v,l,x,y,w,h,c,i,r])=>{const o=el('g',{},g);paper(o,box(x,y,w,h),c,{amp:6});const nh=h-125;big(o,v,x+w/2,y+nh+30,w-56,i,{maxh:nh,a:'c',lid:c==C.ink||c==C.blue?C.red:C.green,sh:[5,6]});txt(o,l,x+w/2,y+h-28,w>300?42:36,{w:700,a:'middle',fill:i});return{o,cx:x+w/2,cy:y+h/2,r}});
 const B=el('g',{},g);paper(B,box(54,1268,972,218),C.bone,{amp:6});para(B,D.copy.summary_line,96,1332,42,890,{w:700});
 const F0=el('g',{},g);para(F0,D.copy.summary_foot,60,1650,42,960,{fill:C.bone});
 return(t,k)=>{ry(k);P.forEach((p,i)=>enter(p.o,t,.2+i*.2,p.cx,p.cy,p.r,k,i));enter(B,t,1.3,540,1360,1,k,7);fade(F0,t,1.7)}}
];

/* ---------------- moving between slides ---------------- */
let cur=-1,cleanup=null,upd=null,t0=0,lastK=-1;
function make(i){say=[];eyes=[];const w=document.createElement('div');w.className='wrap';const s=el('svg',{class:'slide',viewBox:Q.has('square')?'0 420 1080 1080':'0 0 1080 1920',preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'},w);const df=el('defs',{},s);df.innerHTML='<pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="6" cy="6" r="3.2" fill="#151515" opacity=".5"/></pattern>';const g=el('g',{},s);upd=slides[i](g);window.__say=say.slice();$('say').textContent=say.join('. ');return w}
const st=n=>`steps(${n})`,jag=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i%2)).join(',');
const layer=()=>{const o=document.createElement('div');o.className='over';deck.appendChild(o);return o};
const an=(e,k,o)=>e.animate(k,{duration:600,easing:st(9),fill:'both',...o});
/* each returns [animations, extra nodes to remove]; a = leaving, b = arriving */
const TR={
 blink(a,b){const o=layer(),A=[];['top','bottom'].forEach(s=>{const i=document.createElement('i');i.style.cssText=`${s}:0;left:-15%;width:130%;height:64%;background:${C.red};border-radius:${s=='top'?'0 0 50% 50%/0 0 26% 26%':'50% 50% 0 0/26% 26% 0 0'}`;o.appendChild(i);const h=s=='top'?'-110%':'110%';A.push(an(i,[{transform:`translateY(${h})`},{transform:'none',offset:.45},{transform:'none',offset:.55},{transform:`translateY(${h})`}],{duration:900,easing:st(12)}))});A.push(an(b,[{opacity:0},{opacity:0,offset:.499},{opacity:1,offset:.5},{opacity:1}],{duration:900,easing:'linear'}));return[A,[o]]},
 rise(a,b){const p=jag(24,(x,j)=>`${x*100}% ${j?1.6:0}%`);b.style.clipPath=`polygon(${p},100% 110%,0 110%)`;return[[an(b,[{transform:'translateY(103%) rotate(4deg)'},{transform:'none'}],{duration:650})],[]]},
 fall(a,b){deck.appendChild(a);a.style.transformOrigin='4% 0';return[[an(a,[{transform:'none'},{transform:'rotate(9deg)',offset:.3},{transform:'rotate(5deg)',offset:.45},{transform:'translateY(130%) rotate(28deg)'}],{duration:850,easing:st(11)})],[]]},
 page(a,b){deck.appendChild(a);a.style.transformOrigin='0 50%';return[[an(a,[{transform:'perspective(1600px) rotateY(0)'},{transform:'perspective(1600px) rotateY(-100deg)'}],{duration:650})],[]]},
 throw(a,b){deck.appendChild(a);return[[an(a,[{transform:'none'},{transform:'scale(.35) rotate(-14deg)',offset:.4},{transform:'translate(130%,-90%) scale(.12) rotate(35deg)'}],{duration:850,easing:st(12)})],[]]},
 stamp(a,b){return[[an(b,[{transform:'translateY(-110%) rotate(-7deg)'},{transform:'none',offset:.6},{transform:'translateY(-3%) rotate(1deg)',offset:.78},{transform:'none'}],{duration:700})],[]]},
 spin(a,b){return[[an(b,[{transform:'scale(.02) rotate(-540deg)'},{transform:'none'}],{duration:800,easing:st(13)})],[]]},
 iris(a,b){return[[an(b,[{clipPath:'circle(0% at 50% 74%)'},{clipPath:'circle(18% at 50% 74%)',offset:.4},{clipPath:'circle(14% at 50% 74%)',offset:.55},{clipPath:'circle(125% at 50% 74%)'}],{duration:850,easing:st(12)})],[]]},
 blinds(a,b){const o=layer(),A=[],n=8;for(let j=0;j<n;j++){const i=document.createElement('i');i.style.cssText=`top:0;height:100%;left:${j*100/n}%;width:${100/n+.3}%;background:${j%2?C.ink:C.night};transform-origin:${j%2?'0 0':'0 100%'}`;o.appendChild(i);A.push(an(i,[{transform:'scaleY(0)'},{transform:'scaleY(1)',offset:.42},{transform:'scaleY(1)',offset:.55},{transform:'scaleY(0)'}],{duration:900,delay:j*25}))}A.push(an(b,[{opacity:0},{opacity:0,offset:.499},{opacity:1,offset:.5},{opacity:1}],{duration:1000,easing:'linear'}));return[A,[o]]},
 rip(a,b){const e=[...Array(29)].map((_,i)=>[50+(i%2?2.2:-2.2)+Math.sin(i)*2,i/28*100]);const c=a.cloneNode(true);[a,c].forEach(x=>deck.appendChild(x));a.style.clipPath=`polygon(0 0,${e.map(p=>p[0]+'% '+p[1]+'%')},0 100%)`;c.style.clipPath=`polygon(100% 0,${e.map(p=>p[0]+'% '+p[1]+'%')},100% 100%)`;const f=s=>[{transform:'none'},{transform:`translateX(${s*3}%) rotate(${s*1.5}deg)`,offset:.35},{transform:`translateX(${s*115}%) rotate(${s*16}deg)`}];return[[an(a,f(-1),{duration:950,easing:st(13)}),an(c,f(1),{duration:950,easing:st(13)})],[c]]},
 shove(a,b){return[[an(b,[{transform:'translateX(-100%)'},{transform:'none'}],{duration:320,easing:st(6)})],[]]}};
const ORDER=[null,'blink','rise','page','fall','throw','stamp','spin','iris','blinds','rip','stamp'];
let old=null;
function go(i){i=cl(i,0,slides.length-1);if(i===cur)return;if(cleanup)cleanup();const a=old,fw=i>cur,b=make(i);deck.appendChild(b);old=b;const first=cur<0;cur=i;t0=performance.now()+(first||RM?0:350);lastK=-1;tick(performance.now(),1);
 if(a){if(RM)a.remove();else{const[A,x]=TR[fw?ORDER[i]:'shove'](a,b);let done=0;const end=cleanup=()=>{if(done)return;done=1;A.forEach(q=>q.cancel());x.forEach(n=>n.remove());a.remove();b.style.clipPath='';cleanup=null};Promise.all(A.map(q=>q.finished)).then(end,()=>{})}}
 $('bars').innerHTML=slides.map((_,j)=>`<i class="${j<=i?'d':''}"></i>`).join('');$('prev').disabled=!i;$('next').disabled=i==slides.length-1;if(!STILL)history.replaceState(null,'','#'+(i+1))}
function tick(now,force){const t=RM?99:Math.max(0,(now-t0)/1000),k=RM?0:t*FPS|0;if(k!==lastK||force){lastK=k;upd(RM?99:k/FPS,k);look(k)}}
const nxt=()=>go(cur+1),prv=()=>go(cur-1);let px=null,py=0;
deck.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY});
addEventListener('pointerup',e=>{if(px===null)return;const dx=e.clientX-px,dy=e.clientY-py;px=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))dx<0?nxt():prv();else if(Math.abs(dx)<12&&Math.abs(dy)<12&&!e.button)e.clientX<innerWidth*.3?prv():nxt()});
addEventListener('pointercancel',()=>px=null);
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;if(RM)look(0)});
$('next').onclick=nxt;$('prev').onclick=prv;
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const b=e.target.closest?.('button');const f={ArrowRight:nxt,ArrowDown:nxt,PageDown:nxt,ArrowLeft:prv,ArrowUp:prv,PageUp:prv,Home:()=>go(0),End:()=>go(99),...(b?{}:{' ':nxt,Enter:nxt})}[e.key];if(f){e.preventDefault();f()}});
addEventListener('hashchange',()=>go((+location.hash.slice(1)||1)-1));
Promise.all(['400 40px Caslon','500 40px Cabin','700 40px Cabin'].map(f=>document.fonts.load(f))).then(()=>{go((+location.hash.slice(1)||1)-1);window.__ready=1;if(!RM)requestAnimationFrame(function l(n){tick(n);requestAnimationFrame(l)})});
window.__go=go;window.__cur=()=>cur;
