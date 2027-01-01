// Ties a job to the Git engine: new game, what you can do now, and running a command.

import { git, mk, hd } from './git.js';
import { JOBS, say } from './jobs.js';

const fresh=(j,type)=>{const s={j,type:type||JOBS[j].type?1:0,w:{},cs:{},br:{},on:'main',k:0,stash:[],st:'play',n:0,up:0,log:[],hint:0,miss:{}};Object.defineProperty(s,'J',{value:JOBS[j]});JOBS[j].start(s);s.w0={...s.w};return s};
const knownVerbs=j=>JOBS.slice(0,j).flatMap(x=>x.teach);

function actions(S){const J=S.J;
 if(S.st=='won')return [];
 if(S.conf)return [S.conf.a,S.conf.b].map(v=>({l:J.V?.[S.conf.k]?.[v]??`${S.conf.k}: ${v}`,f(){const c=S.conf,w={...c.w,[c.k]:v};S.br[S.on]=mk(S,c.msg,w,[S.br[S.on],c.id],S.on);S.w={...w};S.conf=null;S.log.push({c:`git add ${c.k}.txt`,o:''},{c:`git commit -m "${c.msg}"`,o:`[${S.on} ${S.br[S.on]}] ${c.msg}`});S.fx='join';J.on(S,{ok:1,res:1})}}));
 if(S.st=='caught')return hd(S)?[{c:'git reset --hard',l:'Jump back to your last frozen moment'}]:[{l:'Start the night again',f(){S.st='play';J.again(S)}}];
 if(S.st=='oops')return [{l:'Try again',f:()=>J.oops(S)}];
 return [...J.acts(S),...J.git(S)]}
function run(S,c){const r=git(S,c);S.log.push({c,o:r.o});S.hint=0;
 if(r.ok){S.fx={commit:'freeze',reset:'rewind',merge:r.conf?'alarm':'join',switch:'join',revert:'rewind',stash:'click',push:'join',pull:'join'}[r.v]||'tap';if(r.v!='show'&&r.v!='log'&&r.v!='status')S.see=null;
  if(['status','branch','diff','add'].includes(r.v)||(r.v=='log'&&!S.J.list)||(r.v=='show'&&!S.J.list)){if(!S.J.list)S.see=null}else S.J.on(S,r)}
 else{const t=S.t,m=S.m;S.J.on(S,r);if(S.t==t&&S.m==m)say(S,'Git says no.',r.o.charAt(0).toUpperCase()+r.o.slice(1)+(/[.?!]$/.test(r.o)?'':'.'))}}

export { JOBS, fresh, knownVerbs, actions, run };
