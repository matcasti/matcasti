(function(){
'use strict';
var d=document,H=d.documentElement,$=function(s){return d.querySelector(s)},$$=function(s){return Array.prototype.slice.call(d.querySelectorAll(s))};
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var L='es';

/* language */
var TX={
 es:{title:d.title,desc:$('meta[name=description]').content,q:'Buscar por título, revista o coautor',qa:'Buscar publicaciones',nav:'Secciones',t:'Momento del protocolo',play:'Reproducir',pause:'Pausar',figs:['Animar figuras','Pausar figuras'],feat:'Trabajos destacados',flt:'Filtros',ph:['Reposo','Ejercicio','Recuperación'],val:function(p,rr,hr){return p+': '+rr+' milisegundos entre latidos, '+hr+' latidos por minuto'},cnt:function(n,m){return n+' de '+m},tot:function(n){return n+' en total'},surf:'Superficie de probabilidad simulada de los intervalos RR durante reposo, ejercicio y recuperación',ou:'Trayectorias simuladas de un proceso de Ornstein-Uhlenbeck'},
 en:{title:'Matías Castillo-Aguilar, cardiac autonomic neuroscience',desc:'Matías Castillo-Aguilar, physiotherapist and researcher in cardiac autonomic neuroscience in Punta Arenas, Chile. Research, open tools, publications, blog and courses.',q:'Search by title, journal or co-author',qa:'Search publications',nav:'Sections',t:'Moment in the protocol',play:'Play',pause:'Pause',figs:['Animate figures','Pause figures'],feat:'Featured work',flt:'Filters',ph:['Rest','Exercise','Recovery'],val:function(p,rr,hr){return p+': '+rr+' milliseconds between beats, '+hr+' beats per minute'},cnt:function(n,m){return n+' of '+m},tot:function(n){return n+' in total'},surf:'Simulated probability surface of RR intervals during rest, exercise and recovery',ou:'Simulated paths of an Ornstein-Uhlenbeck process'}
};
function setLang(l,save){
 L=l;var x=TX[l];H.lang=l;H.setAttribute('data-l',l);d.title=x.title;$('meta[name=description]').content=x.desc;
 q.placeholder=x.q;q.setAttribute('aria-label',x.qa);$('#menu').setAttribute('aria-label',x.nav);T.setAttribute('aria-label',x.t);$('.feat').setAttribute('aria-label',x.feat);$('.chips').setAttribute('aria-label',x.flt);
 $('#surf').setAttribute('aria-label',x.surf);$('#ou').setAttribute('aria-label',x.ou);
 lab();flab();filter();readout();
 if(save){try{localStorage.setItem('mca-lang',l)}catch(e){}}
}

/* menu */
var nav=$('#menu'),bg=$('#burger');
function menu(o){nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',String(o))}
bg.addEventListener('click',function(){menu(!nav.classList.contains('open'))});
nav.addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);bg.focus()}});
d.addEventListener('click',function(e){if(nav.classList.contains('open')&&!e.target.closest('.top'))menu(false)});
if('IntersectionObserver' in window){
 var links=$$('#menu a'),io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;links.forEach(function(a){if(a.getAttribute('href')==='#'+e.target.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})})},{rootMargin:'-35% 0px -60% 0px'});
 ['inicio','investigacion','herramientas','publicaciones','drift','divulgacion','cursos','contacto'].forEach(function(i){var n=d.getElementById(i);if(n)io.observe(n)});
}

/* publications */
var q=$('#q'),cnt=$('#cnt'),empty=$('#empty'),mode='all',all=false,CUT=matchMedia('(max-width:599px)').matches?4:8,chips=$$('.chips button');
var norm=function(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2010\u2011]/g,'-')};
var items=$$('.yr li').map(function(n){return{n:n,t:norm(n.textContent),first:n.hasAttribute('data-first'),pre:n.hasAttribute('data-pre')}}),yrs=$$('.yr');
function filter(){
 var w=norm(q.value).split(/\s+/).filter(Boolean),k=0;
 items.forEach(function(i){var ok=(mode==='all'||i[mode])&&w.every(function(x){return i.t.indexOf(x)>-1});i.n.hidden=!ok;if(ok)k++;if(ok&&!all&&mode==='all'&&!w.length&&k>CUT)i.n.hidden=true});
 $('#more').hidden=all||mode!=='all'||w.length>0;
 yrs.forEach(function(y){y.hidden=!y.querySelector('li:not([hidden])')});
 empty.hidden=k>0;cnt.textContent=k<items.length?TX[L].cnt(k,items.length):TX[L].tot(k);
}
q.addEventListener('input',filter);
$('#more button').addEventListener('click',function(){all=true;filter();var a=items[CUT].n.querySelector('a');a.focus({preventScroll:true})});
window.addEventListener('beforeprint',function(){all=true;filter()});
chips.forEach(function(b){b.addEventListener('click',function(){mode=b.getAttribute('data-f');chips.forEach(function(c){c.setAttribute('aria-pressed',String(c===b))});filter()})});

/* heartbeat model shared by the name and the surface */
var N=620,seed=71;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function gs(){return Math.sqrt(-2*Math.log(rnd()||1e-9))*Math.cos(6.283185*rnd())}
function st(u){return 1/(1+Math.exp(-u))}
function mu(u){return 905-455*st((u-.29)*48)+390*st((u-.67)*22)}
function vag(u){return 1-.9*st((u-.28)*60)+.72*st((u-.72)*20)}
function sdv(u){return 14+9*vag(u)}
var path=[],ns=0;
for(var i=0;i<N;i++){var u0=i/(N-1);ns=.9*ns+.43*gs();path.push(mu(u0)+46*vag(u0)*Math.sin(i*.42)+sdv(u0)*.7*ns)}
var ln=[];for(i=0;i<40;i++)ln.push(gs());

/* name: every letter is as wide as its beat is long */
var let_=$$('#nm i'),last=[];
function name(u,sh){
 var m=mu(u),v=vag(u);
 let_.forEach(function(n,j){
  var rr=m+74*v*Math.sin(6.283*j/4.3+sh)+22*v*ln[j],w=Math.max(50,Math.min(150,50+(rr-430)*.175));
  w=Math.round(w*2)/2;if(w!==last[j]){last[j]=w;n.style.fontStretch=w+'%'}
 });
}

/* surface */
var cv=$('#surf'),cx=cv.getContext('2d'),CW=0,CH=0,G=null;
var RL=340,RH=1080,NP=64;
function dens(u){
 var o=[],m=mu(u),a=46*vag(u)*1.35,s=sdv(u)*1.25;
 for(var k=0;k<=NP;k++){var r=RL+(RH-RL)*k/NP,z=0;for(var p=0;p<10;p++){var c=m+a*Math.sin((p+.5)/10*Math.PI-Math.PI/2),e=(r-c)/s;z+=Math.exp(-.5*e*e)}o.push(z/10/s*20)}
 return o;
}
function size(){
 var b=cv.getBoundingClientRect(),r=Math.min(2,window.devicePixelRatio||1);
 if(!b.width)return;
 CW=b.width;CH=b.height;cv.width=Math.round(CW*r);cv.height=Math.round(CH*r);cx.setTransform(r,0,0,r,0,0);
 var n=CW<600?64:112;G=[];for(var i=0;i<n;i++)G.push({u:i/(n-1),z:dens(i/(n-1))});
}
function pt(u,rn,z){return[CW*(.015+.70*u+.27*rn),CH*(.80+.17*u-.60*rn)-z*CH*.30]}
function col(u,a){var w=Math.max(0,Math.min(1,(905-mu(u))/455));return'rgba('+Math.round(207+48*w)+','+Math.round(238-147*w)+','+Math.round(245-171*w)+','+a+')'}
function slice(u,z,stroke,lw,fill){
 cx.beginPath();for(var k=0;k<=NP;k++){var p=pt(u,k/NP,z[k]);if(k)cx.lineTo(p[0],p[1]);else cx.moveTo(p[0],p[1])}
 if(fill){cx.fillStyle=fill;cx.fill()}
 cx.strokeStyle=stroke;cx.lineWidth=lw;cx.stroke();
}
function zAt(u,r){var m=mu(u),a=46*vag(u)*1.35,s=sdv(u)*1.25,z=0;for(var p=0;p<10;p++){var e=(r-m-a*Math.sin((p+.5)/10*Math.PI-Math.PI/2))/s;z+=Math.exp(-.5*e*e)}return z/10/s*20}
function draw(u){
 if(!G)return;cx.clearRect(0,0,CW,CH);cx.lineJoin='round';
 G.forEach(function(g){slice(g.u,g.z,col(g.u,g.u<=u?.95:.34),1.15,'#2b0815')});
 var n=Math.round(u*(N-1)),i,p;
 cx.beginPath();for(i=0;i<=n;i++){var v=i/(N-1);p=pt(v,(path[i]-RL)/(RH-RL),zAt(v,path[i]));if(i)cx.lineTo(p[0],p[1]);else cx.moveTo(p[0],p[1])}
 cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.stroke();
 slice(u,dens(u),col(u,1),CW<600?3:4);
 if(p){cx.beginPath();cx.arc(p[0],p[1],CW<600?5:6.5,0,6.3);cx.fillStyle='#fff';cx.fill()}
}

/* controls */
var T=$('#t'),pl=$('#play'),pos=60,run=0,goal=null,ph=$$('.phs button'),t0=0,sh=.6,tq=0,hv=true;
function phase(u){return u<.27?0:u<.63?1:2}
function readout(){
 var u=pos/(N-1),rr=Math.round(mu(u)/5)*5,hr=Math.round(60000/rr),k=phase(u);
 $('#vRR').textContent=rr;$('#vHR').textContent=hr;T.setAttribute('aria-valuetext',TX[L].val(TX[L].ph[k],rr,hr));
 ph.forEach(function(b,j){b.setAttribute('aria-pressed',String(j===k))});
}
function lab(){$('#pl').textContent=run?TX[L].pause:TX[L].play;$('#pi').setAttribute('d',run?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4l13 8-13 8z')}
function show(){T.value=Math.round(pos);var u=pos/(N-1);name(u,sh);draw(u);readout()}
function tick(now){
 tq=0;if(!hv||(!run&&goal===null))return;
 var dt=Math.min(60,now-(t0||now));t0=now;sh+=dt*.0016;
 if(goal!==null){var s=goal-pos,m=dt*.55;if(Math.abs(s)<=m){pos=goal;goal=null}else pos+=s>0?m:-m}
 else{pos+=dt*(N-1)/15000;if(pos>=N-1){pos=N-1;run=0;lab()}}
 show();if(run||goal!==null)tq=requestAnimationFrame(tick);
}
function go(){if(!tq&&hv){t0=0;tq=requestAnimationFrame(tick)}}
if('IntersectionObserver' in window)new IntersectionObserver(function(e){hv=e[e.length-1].isIntersecting;if(hv&&(run||goal!==null))go()}).observe($('.hero'));
function play(){goal=null;if(pos>=N-2)pos=0;run=1;lab();go()}
function pause(){run=0;goal=null;lab()}
pl.addEventListener('click',function(){if(run)pause();else play()});
T.addEventListener('input',function(){pause();pos=+T.value;sh=.6+pos*.02;show()});
ph.forEach(function(b){b.addEventListener('click',function(){var g=+b.getAttribute('data-t');pause();if(still){pos=g;show()}else{var idle=goal===null;goal=g;if(idle)go()}})});
var rw=0,rt;window.addEventListener('resize',function(){if(window.innerWidth===rw)return;rw=window.innerWidth;clearTimeout(rt);rt=setTimeout(function(){size();show()},120)});
rw=window.innerWidth;

/* drift and diffusion */
var th=$('#th'),si=$('#si'),op=$$('#oug path'),W=[];
op.forEach(function(){var a=[];for(var i=0;i<200;i++)a.push(gs());W.push(a)});
function ou(){
 var a=.004+.16*Math.pow(th.value/100,1.6),s=.01+.36*Math.pow(si.value/100,1.4);
 op.forEach(function(n,k){var x=(k/(op.length-1)-.5)*5,o='';for(var i=0;i<200;i++){o+=(i?'L':'M')+(i*6.03).toFixed(1)+' '+Math.max(2,Math.min(298,150-x*46)).toFixed(1);x+=-a*x+s*W[k][i]}n.setAttribute('d',o)});
}
th.addEventListener('input',ou);si.addEventListener('input',ou);

/* research figures: each one moves the way its subject does */
var FG=$$('.fig svg').map(function(n){return{n:n,t:0,on:false}}),fgo=!still,fraf=0,fl=0;
var NS='http://www.w3.org/2000/svg';
function arr(l){return Array.prototype.slice.call(l)}
function el(t,c,p,a){var n=d.createElementNS(NS,t);if(c)n.setAttribute('class',c);for(var k in a||{})n.setAttribute(k,a[k]);p.appendChild(n);return n}
function pts(n){return n.getAttribute('d').slice(1).split('L').map(function(s){var p=s.split(' ');return[+p[0],+p[1]]})}
function dd(a){return a.map(function(p,i){return(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('')}
function at(a,x){var i=Math.max(0,Math.min(a.length-1.001,x)),k=Math.floor(i),f=i-k;return[a[k][0]+(a[k+1][0]-a[k][0])*f,a[k][1]+(a[k+1][1]-a[k][1])*f]}
function dot(n,p,r){n.setAttribute('cx',p[0].toFixed(1));n.setAttribute('cy',p[1].toFixed(1));if(r!==undefined)n.setAttribute('r',r)}
function cl(x){return x<0?0:x>1?1:x}
function layer(n,id){
 var ps=arr(n.querySelectorAll('path')),c=el('clipPath','',n,{id:id}),r=el('rect','',c,{x:0,y:0,width:520,height:320}),g=el('g','',n,{'clip-path':'url(#'+id+')'});
 ps.forEach(function(p){g.appendChild(p.cloneNode(true))});
 return{r:r,g:g};
}
/* a cycle opens on the finished figure, fades it, runs, and holds at the end */
function sweep(t,run,hold){t%=.5+run+hold;return t<.5?{x:1,o:1-t/.5}:{x:cl((t-.5)/run),o:1}}
var MK=[
 /* SPARK: beats arrive, both drives are inferred, and the forecast stays open ahead */
 function(n){
  var rr=pts(n.querySelector('.w')),v=pts(n.querySelector('.i')),s=pts(n.querySelector('.c')),k=layer(n,'c0'),g=el('g','',n),
   fv=el('path','bi',g),fs=el('path','bc',g),dr=el('circle','fw',g),dv=el('circle','fi',g),ds=el('circle','fc',g);
  function fan(q,p,w,m){var a=[],b=[],i,x,y;for(i=0;i<=16;i++){x=p[0]+i*3.6;if(x>506)break;y=w+m*Math.sqrt(i);a.push([x,p[1]-y]);b.push([x,p[1]+y])}q.setAttribute('d',dd(a.concat(b.reverse()))+'Z')}
  return function(t){
   var w=sweep(t,9.5,2),i=w.x*(rr.length-1),p=at(rr,i),a=at(v,i),b=at(s,i),live=w.x<1?1:0;
   k.r.setAttribute('width',(live?p[0]:520).toFixed(1));k.g.setAttribute('opacity',w.o.toFixed(2));
   g.setAttribute('opacity',live);if(!live)return;
   dot(dr,p,5);dot(dv,a,5);dot(ds,b,5);fan(fv,a,7.5,6);fan(fs,b,5.4,5);
  };
 },
 /* STATE: people leave the resting equilibrium, reach the exercise one and come back */
 function(n){
  var li=arr(n.querySelectorAll('.li')),lc=arr(n.querySelectorAll('.lc')),LAG=[-7,4,-3,9,-10,6,1,0];
  var P=arr(n.querySelectorAll('.g')).concat(n.querySelector('.w')).map(function(p,k){
   var a=pts(p),m=a.length,j,f,q;
   for(j=0;j<24;j++){f=(j+1)/24;q=a[m-24+j];a[m-24+j]=[q[0]+(a[0][0]-q[0])*f,q[1]+(a[0][1]-q[1])*f]}
   return{a:a,l:LAG[k],big:k===7};
  });
  P.forEach(function(p){p.t=el('path','w tl',n);p.c=el('circle','fw',n);if(!p.big){p.t.setAttribute('style','opacity:.4;stroke-width:1.5');p.c.setAttribute('opacity','.85')}});
  return function(t){
   var M=230,h=t*19,near=0;
   P.forEach(function(p){
    var x=(h+p.l+M)%M,q=[],i,z;for(i=26;i>=0;i-=2)q.push(at(p.a,(x-i+M)%M));
    p.t.setAttribute('d',dd(q));z=q[q.length-1];dot(p.c,z,p.big?7:3.6);if(p.big)near=cl((z[1]-50)/217);
   });
   li.forEach(function(e){e.setAttribute('style','stroke-opacity:'+(.9-.65*near).toFixed(2))});
   lc.forEach(function(e){e.setAttribute('style','stroke-opacity:'+(.25+.7*near).toFixed(2))});
  };
 },
 /* immune interface: the baseline profile sets off, and shapes, each response */
 function(n){
  var c=arr(n.querySelectorAll('circle')),r=c.map(function(q){return+q.getAttribute('r')}),A=arr(n.querySelectorAll('path')).map(pts),
   k=layer(n,'c2'),g=el('g','',n),D=c.map(function(q){return el('circle',q.getAttribute('class'),g,{r:4.5})});
  return function(t){
   var w=sweep(t,6.4,2.2),u=w.x*6.4,f=cl((u-1.1)/5.3),live=w.x<1&&u>1.1?1:0;
   c.forEach(function(q,i){var z=w.x<1?cl((u-i*.09)/.7):0;q.setAttribute('r',(r[i]+5*Math.sin(Math.PI*z)).toFixed(1))});
   k.r.setAttribute('width',(w.x===1?520:64+f*442).toFixed(1));k.g.setAttribute('opacity',w.o.toFixed(2));
   g.setAttribute('opacity',live);if(live)D.forEach(function(q,i){dot(q,at(A[i],f*80))});
  };
 },
 /* RR dynamics: beats fall into place, then the model settles onto them */
 function(n){
  var c=arr(n.querySelectorAll('.d')),z=n.querySelector('.c'),A=pts(z),base=150,was=[];
  return function(t){
   t%=11.6;var out=t<.7,u=t-.7,s=t/.7,e;
   c.forEach(function(q,i){
    var a=out?1-s:cl((u-i*.028)/.35),v=Math.round(a*20)/20;if(was[i]===v)return;was[i]=v;
    q.setAttribute('opacity',v);q.setAttribute('r',(2.4+3.6*(out?0:1-v)).toFixed(1));
   });
   if(out)e=1-s*s*(3-2*s);else if(u<4.6)e=0;else if(u<8)e=1-Math.exp(-2.1*(u-4.6))*Math.cos(5.2*(u-4.6));else e=1;
   z.setAttribute('d',dd(A.map(function(p){return[p[0],base+(p[1]-base)*e]})));
  };
 }
];
FG.forEach(function(f,i){f.i=i});
function figs(now){
 fraf=0;if(!fgo)return;
 var dt=Math.min(120,now-(fl||now))/1000,any=false;fl=now;
 FG.forEach(function(f){
  if(!f.on)return;any=true;
  if(!f.go){f.go=MK[f.i](f.n);f.n.setAttribute('class','f'+f.i)}
  f.t+=dt;f.go(f.t);
 });
 if(any)fraf=requestAnimationFrame(figs);
}
function kick(){if(fgo&&!fraf){fl=0;fraf=requestAnimationFrame(figs)}}
function flab(){$('#fl').textContent=TX[L].figs[fgo?1:0];$('#fi').setAttribute('d',fgo?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4l13 8-13 8z')}
$('#fp').addEventListener('click',function(){fgo=!fgo;flab();kick()});
window.addEventListener('beforeprint',function(){FG.forEach(function(f){if(f.go){f.t=0;f.go(0)}})});
if('IntersectionObserver' in window){
 var fo=new IntersectionObserver(function(es){es.forEach(function(e){FG.forEach(function(f){if(f.n===e.target)f.on=e.isIntersecting})});kick()},{threshold:.25});
 FG.forEach(function(f){fo.observe(f.n)});
}else{FG.forEach(function(f){f.on=true});kick()}

/* start */
$('#lang').addEventListener('click',function(){setLang(L==='es'?'en':'es',true)});
var pref=null;try{pref=localStorage.getItem('mca-lang')}catch(e){}
var ask=/[?&]lang=(es|en)\b/.exec(location.search);if(ask)pref=ask[1];
size();setLang(pref==='en'||pref==='es'?pref:'es');ou();show();
if(!still&&!d.hidden)setTimeout(function(){if(pos===60&&!run&&goal===null)play()},900);
}());
