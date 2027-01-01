// The page: job list, game panel, timeline drawing and input.

import './style.css';
import { esc, ln, hero } from './art.js';
import { hd, dirty, anc, isAnc, line } from './git.js';
import { JOBS, fresh, knownVerbs, actions, run } from './game.js';
import { other } from './jobs.js';
import { play, toggle } from './sound.js';

const $=i=>document.getElementById(i);
const KEY='gitquest-heist';let done=[];try{done=JSON.parse(localStorage.getItem(KEY))||[]}catch{}
let S=null;

function graph(S){const ids=new Set;Object.values(S.br).forEach(b=>anc(S,b,ids));if(!ids.size||S.J.list)return '';
 const L=[...ids].map(i=>S.cs[i]),h=hd(S),d=dirty(S)&&S.st=='play',lanes=S.J.pair||['main','mina'],y=b=>40+Math.max(0,lanes.indexOf(b))*66,mx=Math.max(...L.map(c=>c.d))+(d||S.conf?1:0),lo=Math.max(0,mx-3),X=x=>40+(x-lo)*92;
 const two=L.some(c=>y(c.b)>40)||(S.J.pair&&S.br[S.J.pair[1]]&&S.on==S.J.pair[1]);let e='',n='';
 const edge=(a,b,ya,yb,ds)=>{const x1=X(a),x2=X(b);e+=ln(ya==yb?`M${x1} ${ya}H${x2}`:`M${x1} ${ya}C${x1+46} ${ya} ${x2-60} ${yb} ${x2} ${yb}`,yb>40&&ya<=yb?'#7fe9f2':'#fff4de',4,ds?'stroke-dasharray="5 7"':'')};
 const node=(x,yy,t,me,gh)=>{n+=`<circle cx="${X(x)}" cy="${yy}" r="11" fill="${gh?'#5e0c19':me?'#7fe9f2':'#fff4de'}" stroke="#fff4de" stroke-width="3" ${gh?'stroke-dasharray="4 4"':''}/><text x="${X(x)}" y="${yy==40?yy-19:yy+29}" text-anchor="middle">${esc(t.length>13?t.slice(0,12)+'…':t)}</text>`};
 L.forEach(c=>{if(c.d<lo)return;c.p.forEach(p=>{const q=S.cs[p];if(q.d>=lo)edge(q.d,c.d,y(q.b),y(c.b));else e+=ln(`M8 ${y(c.b)}H${X(c.d)}`,'#fff4de',4)});node(c.d,y(c.b),c.m,c==h&&!d)});
 if(d){const a=h?h.d:-1,yy=y(S.on);if(h)edge(a,a+1,y(h.b),yy,1);node(a+1,yy,'not frozen',0,1)}
 if(S.conf){const o=S.cs[S.conf.id],nx=Math.max(h.d,o.d)+1;edge(h.d,nx,y(h.b),y(S.on),1);edge(o.d,nx,y(o.b),y(S.on),1);node(nx,y(S.on),'?',0,1)}
 return `<svg viewBox="-12 0 392 ${two?142:62}" role="img" aria-label="Your timeline so far" fill="#fff4de" font-family="Karla,sans-serif" font-size="14" font-weight="700" style="width:100%;max-width:420px">${e+n}</svg>`}
const diff=(S,c)=>{const b=c.p.length?S.cs[c.p[0]].w:{},V=S.J.V||{},t=(k,v)=>esc(V[k]?.[v]??v);return `<pre aria-label="What changed"><i>Author: ${esc(c.by)}</i>${Object.keys({...b,...c.w}).filter(k=>b[k]!==c.w[k]).map(k=>`<i>${k}.txt</i>${b[k]!==undefined?`<i class="del">- ${t(k,b[k])}</i>`:''}${c.w[k]!==undefined?`<i class="add">+ ${t(k,c.w[k])}</i>`:''}`).join('')}</pre>`};
const wonActs=S=>{const J=S.J;
 return [...(S.j<5?[{l:'Next job: '+JOBS[S.j+1].n,f(){location.hash='job-'+(S.j+2)},nav:1}]:[]),...(J.type?[{l:'Play it again',f:()=>load(S.j)}]:[{l:S.type?'Play again with buttons':'Play again, typing the commands',f:()=>load(S.j,!S.type)}])];};
const mask=c=>c.replace(/^git (\w)(\w+)/,(m,a,b)=>'git '+a+'_'.repeat(b.length));
function draw(){const J=S.J,A=S.A=S.st=='won'?wonActs(S):actions(S),el=$('g'),o={caught:S.st=='caught'||(S.st=='oops'&&S.w.beacon),won:S.st=='won',on:S.on},see=S.see&&S.cs[S.see];
 const room=A.filter(a=>!a.c),g=A.filter(a=>a.c),kv=knownVerbs(S.j),ix=a=>A.indexOf(a);
 const cw=S.conf?{...S.conf.w,[S.conf.k]:'none'}:S.w;
 const pair=J.pair&&S.br[J.pair[1]]&&!S.conf&&S.st!='won'&&S.br[J.pair[0]]&&!(J.pair[0]=='main'&&Object.values(S.cs).some(c=>c.p.length>1&&c.b!='mina'&&isAnc(S,S.br[other(S)],c.id)));
 const swi=A.findIndex(a=>a.c=='git switch '+other(S)),tap=swi>=0&&!S.type&&!kv.includes('switch');
 const gitUI=g.map(a=>{const v=a.c.split(' ')[1];if(!kv.includes(v))return `<button class="git" data-i="${ix(a)}"><code>${esc(a.c)}</code><small>${esc(a.l)}</small></button>`;
  const m=S.miss[a.c]||0,rest=a.c.split(' ').slice(2).join(' ');return `<form class="blank" data-i="${ix(a)}"><label for="b${ix(a)}">${esc(a.l)}</label><span>git <input id="b${ix(a)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${m>1?v:m?v[0]+'…':'?'}"> ${esc(rest)}</span><button>Go</button>${m?`<em>${m>1?`It is "${v}".`:`Not that one. It starts with "${v[0]}".`}</em>`:''}</form>`}).join('');
 const rowA=room.filter(a=>a.row),colA=room.filter(a=>!a.row);
 const list=J.list&&S.logd&&S.st=='play'?`<ul class="nights">${line(S,S.br[S.on]).map(c=>`<li><button data-c="git show ${c.id}" aria-pressed="${c.id==S.see}" ${S.type?'disabled':''}><code>${c.id}</code><span>${esc(c.m)}</span></button></li>`).join('')}</ul>`:'';
 const ended=S.st=='won';
 el.innerHTML=`<div><div class="stage">${J.scene(S,see?see.w:cw,{...o,see:!!see})}<div class="fx ${S.fx||''}"></div>${J.list?(see?`<span class="cap">${esc(see.m)}</span>`:''):(Object.keys(S.br).length>1||S.conf)&&!ended?`<span class="cap">${S.conf?'Joining both nights':'You are in '+S.on}</span>`:''}</div>
 ${pair?`<div class="worlds still">${J.pair.map(b=>{const me=b==S.on;return `<button aria-pressed="${me}" ${!me&&tap?`data-i="${swi}"`:'disabled'}>${J.scene({...S,ph:J.pair[0]=='thief'?0:S.ph,on:b},me?S.w:S.cs[S.br[b]].w,{on:b})}<span>${b}${me?' (you are here)':''}</span></button>`}).join('')}</div>`:''}</div>
 <div class="side"><p class="msg" aria-live="polite"><b>${esc(S.t)}</b>${esc(S.m)}</p>${see?diff(S,see):''}${ended?'':graph(S)}${list}
 <div class="acts">${rowA.length?`<div class="row">${rowA.map(a=>`<button data-i="${ix(a)}" aria-label="${esc(a.a)}" ${a.off?'disabled':''} class="${a.known?'known':''}"><svg viewBox="-24 -24 48 48" aria-hidden="true">${a.ic}</svg>${esc(a.l)}</button>`).join('')}</div>`:''}${colA.map(a=>`<button data-i="${ix(a)}">${esc(a.l)}</button>`).join('')}${S.type?'':gitUI}</div>
 ${S.type&&!ended&&!S.conf&&S.st!='oops'&&(g.length||list||J.type)?`<form class="free"><input id="cmd" aria-label="Type a Git command" placeholder="git ..." autocomplete="off" autocapitalize="none" spellcheck="false"><button>Run</button></form>${S.hint?`<pre>${g.map(a=>esc(S.hint>1?a.c:mask(a.c))+'  '+esc(a.l)).join('\n')||(list?'git s___ and a code from the list':'Do something in the room first.')}</pre>`:''}${S.hint<2?`<button data-hint="1">${S.hint?'Show me the whole command':'Give me a hint'}</button>`:''}`:''}
 ${ended?`<p>${S.n?`Times caught: ${S.n}. ${S.n>4?'Every one taught you something.':'Good thieves learn fast.'}`:'Never caught. Impressive.'}</p><dl>${J.real.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:''}</div>
 <div class="term" ${S.log.length?'':'hidden'}>${S.log.slice(-4).map(l=>`<p>${esc(l.c)}</p>${l.o?`<div>${esc(l.o)}</div>`:''}`).join('')}</div>`;
 play(S.fx);S.fx='';
 if(ended&&!done.includes(S.j)){done.push(S.j);try{localStorage.setItem(KEY,JSON.stringify(done))}catch{}}}
function load(j,type){S=fresh(j,type);$('jt').textContent=JOBS[j].n;draw()}
function hub(){const nx=[0,1,2,3,4,5].find(i=>!done.includes(i))??-1;
 $('hero').innerHTML=hero()+`<div><div class="in" style="position:static"><h1>The Heist</h1><p>You are a thief who can control time. Six jobs, and you will get caught.</p><a class="big" href="#job-${nx<0?6:nx+1}">${nx<0?'Rob the casino again':done.length?'Next job: '+JOBS[nx].n:'Start the first job'}</a></div></div>`;
 $('jobs').innerHTML=JOBS.map((J,i)=>{const s=fresh(i);return `<a href="#job-${i+1}" class="still ${i==nx?'next':''}">${J.scene(s,s.w,{on:s.on})}${done.includes(i)?`<svg class="loot" viewBox="-44 -44 88 88" role="img" aria-label="Done">${J.loot}</svg>`:''}<h2>${J.n}</h2><p>${J.p}</p></a>`}).join('')}
function route(){const m=location.hash.match(/^#job-([1-6])$/);$('hub').hidden=!!m;$('play').hidden=!m;if(m){const j=m[1]-1;if(!S||S.j!=j||S.st=='won')load(j);else draw()}else hub();scrollTo(0,0)}
const after=inp=>{draw();if(inp){const n=$('g').querySelector('form input')||$('g').querySelector('.acts button:not(:disabled)');n&&n.focus({preventScroll:true})}};
$('g').addEventListener('click',e=>{const b=e.target.closest('button[data-i],[data-c],[data-hint],[data-h]');if(!b||b.disabled)return;
 if(b.dataset.hint){S.hint++;return after(1)}
 if(b.dataset.c){run(S,b.dataset.c);return after()}
 const a=b.dataset.h?S.A.find(a=>a.h==b.dataset.h):S.A[+b.dataset.i];if(!a)return;S.fx='tap';
 if(a.c)run(S,a.c);else{const s=S;a.f();if(a.nav||S!==s)return}after(!b.dataset.h)});
$('g').addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=f.querySelector('input').value.trim();if(!v)return;
 if(f.className=='free'){run(S,v.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/^Git\b/,'git').replace(/^git (\w+)/,(m,a)=>'git '+a.toLowerCase()));return after(1)}
 const a=S.A[+f.dataset.i],w=a.c.split(' ')[1],x=v.toLowerCase().replace(/^git\s+/,'').split(' ')[0];
 if(x==w||(w=='switch'&&x=='checkout')){S.miss={};run(S,a.c);after(1)}else{S.miss[a.c]=(S.miss[a.c]||0)+1;S.fx='click';draw();$('b'+f.dataset.i).focus({preventScroll:true})}});
$('again').addEventListener('click',()=>load(S.j,S.type&&!S.J.type));
$('snd').addEventListener('click',e=>{e.target.textContent=toggle()?'Sound off':'Sound on'});
addEventListener('hashchange',route);
route();
