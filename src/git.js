// A small Git that runs in memory. No DOM, no story.
// The state S holds: cs (commits by id), br (branches), on (current branch),
// w (the room as files: name -> value), stash, rem (head of the shared remote)
// and conf (an unsettled merge conflict).
// Simplified on purpose: merge, pull, revert and stash pop need a clean room,
// and `commit` takes every change, so `git add` does nothing.

const IDS='a1f0 c37b e5d2 f908 b6c4 d15e 7ae3 92bd 4f0a 8d71 3c6e 5b29 e0a7 16fc ab34 c9d8'.split(' ');
const st=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]])), eq=(a,b)=>st(a)==st(b);
const hd=S=>S.cs[S.br[S.on]], dirty=S=>{const h=hd(S);return !eq(S.w,h?h.w:S.w0)};
const mk=(S,m,w,p,b,by='You')=>{const id=IDS[S.k]||(0x2000+S.k*977).toString(16);S.k++;S.cs[id]={id,m,w:{...w},p,b,by,d:p.length?1+Math.max(...p.map(x=>S.cs[x].d)):0,n:S.k};return id};
const anc=(S,id,o=new Set)=>{if(id&&!o.has(id)){o.add(id);S.cs[id].p.forEach(p=>anc(S,p,o))}return o}, isAnc=(S,a,b)=>anc(S,b).has(a);
const lca=(S,a,b)=>{const B=anc(S,b);return [...anc(S,a)].filter(x=>B.has(x)).sort((x,y)=>S.cs[y].n-S.cs[x].n)[0]};
const line=(S,id)=>{const o=[];while(id){o.push(S.cs[id]);id=S.cs[id].p[0]}return o};
function join(S,id,msg){ // merge commit id into current branch
 const me=S.br[S.on];if(isAnc(S,id,me))return {ok:1,o:'Already up to date.',same:1};
 if(isAnc(S,me,id)){S.br[S.on]=id;S.w={...S.cs[id].w};return {ok:1,o:'Fast-forward',ff:1}}
 const b=S.cs[lca(S,me,id)].w,a=S.cs[me].w,t=S.cs[id].w,w={},bad=[];
 new Set([...Object.keys(a),...Object.keys(t)]).forEach(k=>{const v=a[k]===t[k]?a[k]:a[k]===b[k]?t[k]:t[k]===b[k]?a[k]:(bad.push(k),a[k]);if(v!==undefined)w[k]=v});
 if(bad.length){S.conf={k:bad[0],a:a[bad[0]],b:t[bad[0]],w,id,msg};return {ok:1,conf:1,o:`CONFLICT: both changed ${bad[0]}.txt`}}
 S.br[S.on]=mk(S,msg,w,[me,id],S.on);S.w=w;return {ok:1,o:'Merge made.'}}
function git(S,line0){ // returns {ok,o,v}
 const q=line0.match(/"([^"]*)"|'([^']*)'/),t=line0.trim().split(/\s+/),v=t[1]==='checkout'?'switch':t[1],no=o=>({ok:0,o,v});
 const find=x=>S.br[x]||(S.cs[x]&&x);
 if(t[0]!=='git')return no(`${t[0]}: command not found. Start with "git".`);
 if(S.conf&&!['status','log','show'].includes(v))return no('You have a conflict. Settle it first.');
 if(S.st=='caught'&&!['reset','status','log'].includes(v))return no('You are caught. Jump back first.');
  const h=hd(S),cl=!dirty(S);
 const move=id=>{const n={...S.cs[id].w};for(const k of new Set([...Object.keys(S.w),...Object.keys(h.w)]))if(S.w[k]!==h.w[k]){if(n[k]!==h.w[k])return 0;if(S.w[k]===undefined)delete n[k];else n[k]=S.w[k]}S.w=n;return 1};
 const stop='Your changes here would be overwritten. Commit them or stash them first.';
 if(v=='commit'){if(!/\s-\w*m\b/.test(line0))return no('Give the moment a name: git commit -am "a name"');const m=q?(q[1]??q[2]):t.slice(t.findIndex(x=>/^-\w*m$/.test(x))+1).join(' ');if(!m)return no('The name is empty.');if(cl&&h)return no('nothing to commit, working tree clean');
  const id=mk(S,m,S.w,h?[h.id]:[],S.on);S.br[S.on]=id;return {ok:1,v,o:`[${S.on} ${id}] ${m}`}}
 if(v=='add')return {ok:1,v,o:''};
 if(v=='status')return {ok:1,v,o:`On branch ${S.on}\n`+(cl?'nothing to commit, working tree clean':'Changes not committed: '+Object.keys(S.w).filter(k=>!h||h.w[k]!==S.w[k]).map(k=>k+'.txt').join(', '))};
 if(v=='branch')return t[2]?no('Use git switch -c to make one and go there.'):{ok:1,v,o:Object.keys(S.br).map(b=>(b==S.on?'* ':'  ')+b).join('\n')};
 if(v=='log')return h?{ok:1,v,o:line(S,h.id).slice(0,6).map(c=>c.id+' '+c.m).join('\n')}:no('There are no commits yet.');
 if(v=='diff')return {ok:1,v,o:cl?'':Object.keys(S.w).filter(k=>h&&h.w[k]!==S.w[k]).map(k=>`${k}.txt: ${h.w[k]} -> ${S.w[k]}`).join('\n')};
 if(v=='show'){const c=find(t[2]||S.on);if(!c)return no(`unknown commit "${t[2]}"`);S.see=c;return {ok:1,v,o:S.cs[c].m,id:c}}
 if(v=='reset'){if(!t.includes('--hard'))return no('Add --hard, or the room stays as it is.');const x=t.slice(2).find(a=>a!='--hard'),c=x&&!/^HEAD$/i.test(x)?find(x):h&&h.id;if(!c)return no(x?`unknown commit "${x}"`:'There is nothing to jump back to.');S.br[S.on]=c;S.w={...S.cs[c].w};S.st='play';return {ok:1,v,o:`HEAD is now at ${c} ${S.cs[c].m}`,id:c}}
 if(v=='switch'){const mkb=t[2]=='-c'||t[2]=='-b',n=mkb?t[3]:t[2];if(!n)return no('Which timeline?');
  if(mkb){if(S.br[n])return no(`a branch named "${n}" already exists`);const at=t[4]?find(t[4]):h&&h.id;if(!at)return no('Freeze a moment first.');if(!h||!move(at))return no(h?stop:'Freeze a moment first.');S.br[n]=at;S.on=n;return {ok:1,v,nw:1,o:`Switched to a new branch '${n}'`}}
  if(!S.br[n])return no(`there is no branch called "${n}"`);if(n==S.on)return no(`Already on '${n}'`);if(!move(S.br[n]))return no(stop);S.on=n;return {ok:1,v,o:`Switched to branch '${n}'`}}
 if(v=='merge'){if(!t[2]||!S.br[t[2]])return no('Merge which branch?');if(!cl)return no('Freeze this moment first, then merge.');const r=join(S,S.br[t[2]],'both nights');return {...r,v}}
 if(v=='stash'){if(t[2]=='pop'){if(!S.stash.length)return no('No stash entries found.');if(!cl)return no('Freeze what you have here first.');const d=S.stash.pop();S.w={...S.w,...d};return {ok:1,v,pop:1,o:'Dropped stash@{0}'}}
  if(cl)return no('No local changes to save');const d={};Object.keys(S.w).forEach(k=>{if(S.w[k]!==h.w[k])d[k]=S.w[k]});S.stash.push(d);S.w={...h.w};return {ok:1,v,o:`Saved working directory on ${S.on}`}}
 if(v=='revert'){const c=S.cs[find(t[2])];if(!c)return no('Revert which one?');if(!c.p.length)return no('That was the very first step. Undoing it leaves nothing.');if(!cl)return no('Freeze this moment first.');const b=S.cs[c.p[0]].w,ks=Object.keys({...b,...c.w}).filter(k=>b[k]!==c.w[k]),bad=ks.find(k=>S.w[k]!==c.w[k]);if(bad)return no(`conflict: ${bad}.txt has changed again since then`);const w={...S.w};ks.forEach(k=>{if(b[k]===undefined)delete w[k];else w[k]=b[k]});S.br[S.on]=mk(S,`Revert "${c.m.replace(/"/g,'')}"`,w,[h.id],S.on);S.w=w;return {ok:1,v,id:c.id,o:`[${S.on} ${S.br[S.on]}] Revert "${c.m}"`}}
 if(v=='pull'||v=='push'){if(!S.rem)return no('No remote. You are working alone tonight.');if(S.on!='main')return no('Switch to main first.');
  if(v=='pull'){if(!cl)return no('Freeze your changes first, then pull.');const r=join(S,S.rem,"Joined Mina's");return {...r,v}}
  if(S.rem==h.id)return no('Everything up-to-date');if(!isAnc(S,S.rem,h.id))return {ok:0,v,rej:1,o:'rejected: the shared plan has changes you do not have. Pull first.'};S.rem=h.id;return {ok:1,v,o:'main -> main'}}
 return no(`git: '${v||''}' is not a command that helps here`)}

export { git, mk, hd, dirty, anc, isAnc, line };
