// The six jobs. Each one has:
//   start(S)  set the room up          acts(S)  things to do in the room
//   scene     draw it (see art.js)     git(S)   Git commands worth offering now
//   on(S, r)  react to a Git command   real     what the commands mean in real work
// `teach` lists the commands a job introduces. They are buttons in that job and
// fill-in-the-blank in every later one.

import { mk, hd, dirty, isAnc } from './git.js';
import { G, C, gem, pearls, painting, cone, bars, crown, sym, symN, museumS, safe, gala, garage, bank, casino } from './art.js';

const say=(S,t,m)=>{S.t=t;S.m=m}, caught=(S,t,m)=>{S.st='caught';S.n++;S.fx='alarm';say(S,t,m)}, win=(S,t,m)=>{S.st='won';S.fx='win';say(S,t,m)};
const other=S=>S.J.pair&&S.J.pair.find(b=>b!=S.on), ow=S=>{const b=S.br[other(S)];return b?S.cs[b].w:null};
const pull2=(S,a,b,names)=>{ // shared logic for "two nights" jobs
 const A=[],w=S.w,o=ow(S),d=dirty(S),has=w[a[0]]==a[1]||w[b[0]]==b[1],both=w[a[0]]==a[1]&&w[b[0]]==b[1];
 const oh=o&&(o[a[0]]==a[1]||o[b[0]]==b[1]),ob=o&&o[a[0]]==a[1]&&o[b[0]]==b[1];
 if(d)A.push({c:`git commit -am "${both?names[2]:w[a[0]]==a[1]?names[0]:names[1]}"`,l:'Freeze this moment'});
 else if(!both||ob){if(!S.br['plan-b']&&S.up&&!both)A.push({c:'git switch -c plan-b'+(has?' '+S.root:''),l:'Split the night in two'});
  if(S.br['plan-b']){if((has&&oh&&!both&&(!S.rem||S.on=='main'))||(ob&&!both))A.push({c:'git merge '+other(S),l:'Join both nights into one'});A.push({c:'git switch '+other(S),l:'Go to the other night'})}}
 else if(S.rem&&S.on!='main')A.push({c:'git switch main',l:'Go to the main night'});
 return A};
const JOBS=[
{n:'The safe',p:'Freeze time before you try something risky.',teach:['commit','reset'],loot:C(0,0,44,'#1f7078')+G(0,-2,pearls,.72),
 start(S){S.w={open:0};S.bad=[[],[],[]];S.good=[null,null,null];say(S,'Three dials, and you have no idea.','Each one stops at a star, a moon or a crown. One wrong turn and the alarm goes off. Try your luck.')},
 scene:safe,
 acts(S){const d=S.w.open;if(d==3)return [{l:'Take the pearls',f(){win(S,'The pearls are yours!','Nobody guesses a safe in one go. You froze each bit of progress, so a mistake only ever cost you one step.')}}];
  return symN.map((n,i)=>({row:1,ic:sym[i],l:n,a:`Turn dial ${d+1} to the ${n.toLowerCase()}`,off:S.bad[d].includes(i),known:S.good[d]===i,f(){let ok;if(S.good[d]!==null)ok=i==S.good[d];else if(S.bad[d].length==2)ok=1;else if(!S.up)ok=0;else if(d==1&&!S.rw)ok=0;else ok=Math.random()<.45;
   if(ok){S.good[d]=i;S.w.open++;S.fx='click';say(S,'Click.',S.w.open==3?'The door swings open.':`Dial ${d+1} is open. Freeze this moment, or push your luck?`)}
   else{S.bad[d].push(i);caught(S,'Alarm!',hd(S)?'Wrong turn. But you froze a moment earlier.':S.up?'You had nothing frozen, so the whole night is lost.':'The lights come on, and the safe scrambles itself. If only you could jump back and turn it the other way.')}}}))},
 git(S){return S.up&&(dirty(S)||!hd(S))?[{c:`git commit -am "${S.w.open?`dial ${S.w.open} open`:'at the safe'}"`,l:'Freeze this moment'}]:[]},
 again(S){S.w={open:0};S.bad=[[],[],[]];S.good=[null,null,null];const f=!S.up;S.up=1;say(S,f?'You found a power.':'A new night.','You can freeze a moment and come back to it. What you learned stays with you.')},
 on(S,r){if(r.v=='commit')say(S,'Moment frozen.',S.w.open?'Whatever happens next, this much is safe.':'Now take a risk. You can always come back here.');if(r.v=='reset'){S.rw=1;say(S,'You are back.',S.w.open?'The open dials stayed open, and you remember which turn was wrong.':'You remember which turn was wrong. Freeze again after each dial that opens.')}},
 real:[['git commit','Saves your project at this moment, with a note.'],['git reset --hard','Throws away unsaved changes and returns to the last save.']]},

{n:'The museum',p:'Live the same night twice, then make both true.',teach:['switch','merge'],loot:G(0,0,gem,.72),pair:['main','plan-b'],V:{guard:{sleep:'He is asleep with his cocoa',cat:'He is out chasing the cat'}},
 start(S){S.w={key:0,wire:0,guard:'watch'};S.root=S.br.main=mk(S,'start',S.w,[],'main');say(S,'The diamond is right there.','Lasers and a lock protect it, and the guard is watching. You froze this moment already, so try something.')},
 scene:museumS,
 job(S,k){const w=S.w,o=ow(S);if(w.key||w.wire)return caught(S,'Caught!',k=='wire'?'You let the cat loose. It lands on the sleeping guard, and he wakes up. Cocoa and cat can never work on the same night.':'You wait with the cocoa. He comes back with the cat and looks right at you. Cocoa and cat can never work on the same night.');
  if(o&&o[k])return say(S,'You did that in the other timeline.','Use this night for the other job.');w[k]=1;w.guard=k=='key'?'sleep':'cat';say(S,k=='key'?'You have the key.':'The alarm is off.',k=='key'?'He is fast asleep, but the lasers are still on.':'He ran off after the cat, but the case is still locked.')},
 acts(S){const w=S.w,A=[];if(w.key&&w.wire)return [{l:'Take the diamond',f(){w.got=1;win(S,'The diamond is yours!','Two tricks that could never work on one night. You lived both nights, then joined them.')}}];
  if(!w.key)A.push({l:'Give the guard cocoa, take the key',h:'key',f:()=>this.job(S,'key')});if(!w.wire)A.push({l:'Let the cat loose, cut the alarm',h:'wire',f:()=>this.job(S,'wire')});
  A.push({l:'Grab the diamond',f(){caught(S,'Caught!',w.key?'The key turns, and the lasers scream. You needed the alarm off too.':w.wire?'No lasers, but the case is locked. He hears you rattle it. You needed the key too.':'Lasers, a lock and a guard looking right at you. You need the key, and you need the alarm off.')}});return A},
 git:S=>pull2(S,['key',1],['wire',1],['got the key','alarm off','both']),
 on(S,r){const o=ow(S),t=other(S);if(r.v=='reset'){const f=!S.up;S.up=1;say(S,'You are back.',o?'This timeline is just as you froze it.':f?'One night only has room for one trick. So what if you had two nights?':'Just as you froze it.')}
  if(r.v=='commit')say(S,'Moment frozen.',o?(o.key||o.wire?'One night has the key. The other has the alarm off. Now make both true.':`In ${t}, the night is still young. Go there.`):(S.up=1,'This half is safe. Now you need a second night for the other half.'));
  if(r.nw)say(S,'Now there are two nights.',`You are in ${S.on}. Nothing you do here touches the other one. ${o&&o.key?'Cut the alarm this time.':o&&o.wire?'Get the key this time.':'Do one job here and the other job there.'}`);
  else if(r.v=='switch')say(S,`You are in ${S.on}.`,S.w.key?'Here you have the key.':S.w.wire?'Here the alarm is off.':'Here nobody has moved yet. Do the other job.');
  if(r.conf)say(S,'The two nights disagree.','Key: taken. Alarm: off. Git joined those by itself. But the guard is asleep in one night and chasing a cat in the other. This is a merge conflict, and only you can settle it. Which is true?');
  if(r.res)say(S,'Both nights are now one.','You have the key and the alarm is off. Nothing stands between you and the diamond.')},
 real:[['git switch -c','Starts a branch: a separate copy where you can try things safely.'],['git merge','Joins two branches. If both changed the same thing, you choose.']]},

{n:'The gala',p:'Hide half-finished work in a second.',teach:['stash'],loot:G(0,0,painting,.24),pair:['thief','waiter'],
 start(S){S.w={screws:0,drink:0};S.ph=0;const r=mk(S,'doors open',S.w,[],'thief');S.br={thief:r,waiter:r};S.on='thief';say(S,'You are a waiter tonight. Mostly.','The Laughing Cat hangs on four screws. In one timeline you are a thief, in the other an honest waiter. Get unscrewing.')},
 scene:gala,
 acts(S){const w=S.w,A=[];if(S.on=='waiter'){if(!w.drink&&S.ph==1)A.push({l:'Pour the guard a lemonade',f(){w.drink=1;const p=S.ph;S.ph=p==1?2:p;say(S,p==1?'He takes his lemonade and smiles.':'A lemonade, poured.','Good service. Freeze it before you leave this timeline.')}});return A}
  if(w.screws<4)A.push({l:w.screws?'Take out the next screw':'Take out the first screw',h:'screw',f(){if(S.ph==1)return caught(S,'Caught!','He watches you take out a screw. That was not in the job description.');w.screws++;if(w.screws==2&&!S.ph){S.ph=1;S.fx='alarm';return say(S,'Someone is coming!','The guard walks in. "Waiter! Where is my lemonade?" The painting hangs crooked behind you. You must become a waiter, right now.')}say(S,`${4-w.screws} ${w.screws==3?'screw':'screws'} to go.`,w.screws==4?'It is loose. Take it.':'It tilts a little.');if(w.screws==4)S.t='All four are out.'}});
  else A.push({l:'Take the painting',f(){w.got=1;win(S,'The Laughing Cat is yours!','You were interrupted halfway, hid the mess, did something else, and picked up exactly where you left off.')}});return A},
 git(S){const A=[],d=dirty(S);if(S.on=='waiter'){if(d)A.push({c:'git commit -am "served lemonade"',l:'Freeze this moment'});else A.push({c:'git switch thief',l:'Go back to being a thief'});return A}
  if(S.ph==1){if(d)A.push({c:'git stash',l:'Hide everything unfinished in your coat'});A.push({c:'git switch waiter',l:'Become the waiter'})}
  if(S.ph==2&&S.stash.length&&!d)A.push({c:'git stash pop',l:'Take it back out of your coat'});return A},
 on(S,r){if(!r.ok)return 0;if(r.v=='switch'&&S.on=='waiter'&&S.ph==1&&S.w.screws)return caught(S,'The mess came with you!','You are the waiter now, but the painting is still half undone. Unfinished changes follow you when you switch. He looks at it, then at you.');
  if(r.v=='reset'){S.ph=0;say(S,'The painting hangs straight again.','But your screws are lost, because you never froze or hid them. Next time he comes in, hide your work first.')}
  if(r.pop)say(S,'Right where you left off.','Two screws out, two to go, and nobody is watching.');else if(r.v=='stash')say(S,'It looks perfect.','Your work is in your coat and the painting hangs straight. "Lovely cat," he says. "Now, my lemonade?"');
  if(r.v=='switch')say(S,S.on=='waiter'?'You are the waiter.':'You are the thief again.',S.on=='waiter'?'A clean timeline. Nobody here has touched a painting.':S.ph==2?(S.stash.length?'The guard is happy and gone. Your work is still in your coat.':'The guard is happy and gone.'):'He is still waiting.');
  if(r.v=='commit')say(S,'Moment frozen.',S.on=='waiter'?'The honest waiter did an honest job. Back to the other one.':'Frozen, half-open frame and all.')},
 real:[['git stash','Puts unfinished changes away so you can switch to something urgent.'],['git stash pop','Brings them back.']]},

{n:'The getaway',p:'Find out who ruined the plan, and undo only that.',teach:['log','show','revert'],loot:G(0,4,cone,.62),list:1,
 V:{van:{1:'one van, slightly stolen'},tyres:{1:'four new tyres'},snacks:{1:'crisps and a banana'},beacon:{1:'a police light in the roof'},fuel:{1:'a full tank'},paint:{1:'an ice cream van disguise'}},
 start(S){let w={},p=[];[['Found a van','Mina',{van:1}],['Fitted new tyres','You',{tyres:1}],['Packed snacks','Rico',{snacks:1,beacon:1}],['Filled the tank','Mina',{fuel:1}],['Painted it pink','You',{paint:1}]].forEach(([m,by,c])=>{w={...w,...c};p=[mk(S,m,w,p,'main',by)]});S.br.main=S.tip=p[0];S.w=w;say(S,'The van is ready. Time to leave town.','Your crew spent five nights on it. Nobody looks twice at an ice cream van.')},
 scene:garage,
 acts(S){const w=S.w;if(S.see)return [{l:'Back to tonight',f(){S.see=null;say(S,'Tonight.','The list is still here.')}}];
  return [{l:'Drive away',f(){const f=S.tried;S.tried=1;const stop=(t,m)=>{S.st='oops';S.n++;S.fx='alarm';say(S,t,m)};
   if(!w.tyres)return stop('You sit there.','It has no tyres.');if(!w.fuel)return stop('It coughs twice and stops.','No fuel. Going back in time also undid the good work that came later.');if(!w.paint)return stop('They know this van.','Without the pink paint, every police officer in town has its picture.');
   if(w.beacon)return stop('Caught!',f?'The police light is still up there.':'You turn the key, and a police light pops out of the roof. Somebody on your crew did this. But which night?');
   win(S,'You are away!','One bad step undone, and all the good work kept. The snacks are gone too, sadly.')}}]},
 oops(S){S.st='play';say(S,'Back in the garage.',S.w.beacon?(S.logd?'Look through the nights.':'Every night of work was frozen with a note. Ask to see them.'):'Something good is missing now. You can jump to any moment you know the code for.')},
 git(S){const A=[],w=S.w,c=S.see&&S.cs[S.see];if(!S.logd&&S.tried)A.push({c:'git log --oneline',l:'List every night of work'});
  if(c&&c.p.length){if(isAnc(S,c.id,S.br.main)){A.push({c:'git revert '+c.id,l:'Undo this night only'});A.push({c:'git reset --hard '+c.p[0],l:'Go back to before this night'})}}
  if(!c&&(!w.fuel||!w.paint||!w.tyres))A.push({c:'git reset --hard '+S.tip,l:'Return to the night you came from'});return A},
 on(S,r){if(r.v=='log'){S.logd=1;say(S,'Five nights of work.','Newest first. The notes all sound innocent, so open one to see what really changed.')}
  if(r.v=='show'){const c=S.cs[r.id];say(S,c.w.beacon&&c.p.length&&!S.cs[c.p[0]].w.beacon&&c.by=='Rico'?'Snacks, Rico? Really?':c.m+'.',c.by=='Rico'?'The note says snacks. The change says otherwise.':'This is the van as it was that night.')}
  if(r.v=='revert'){S.see=null;say(S,r.id&&S.cs[r.id].by=='Rico'?'The police light is gone.':'That night is undone.',r.id&&S.cs[r.id].by=='Rico'?'And everything after it is still here: the fuel and the paint. Your undo is on the list as a new night.':'The van is a little different now.')}
  if(r.v=='reset'){S.see=null;say(S,'You jumped.',S.w.beacon?'Everything is as it was, police light included.':'The police light is gone. Is anything else?')}},
 real:[['git log','Lists every save, newest first.'],['git show','Shows what one save really changed.'],['git revert','Undoes one save and keeps everything after it.']]},

{n:'The bank',p:'Share one plan with a partner.',teach:['push','pull'],loot:G(0,8,bars,.78),
 start(S){S.w={cam:'on'};S.rem=S.br.main=mk(S,'the plan',S.w,[],'main');S.pos=0;say(S,'You are inside. Mina is in the van.','She can switch off the camera and crack the vault, but only if she knows what they look like. You share one plan, and she only sees what you send.')},
 scene:bank,
 send(S,m,c){S.rem=mk(S,m,{...S.cs[S.rem].w,...c},[S.rem],'mina','Mina')},
 acts(S){const w=S.w,A=[];if(!S.pos){if(!w.photo)A.push({l:'Photograph the camera',h:'cam',f(){w.photo=1;S.fx='click';say(S,'Click.','It is only on your phone so far. Freeze it, then send it.')}});A.push({l:'Walk to the vault',f(){if(w.cam=='on')return caught(S,'Caught!','You walk right through the camera. It has to be off first.');S.pos=1;say(S,'You are at the vault.','There is a keypad. Mina will want to see it.')}})}
  else{if(!w.pad)A.push({l:'Photograph the keypad',h:'pad',f(){w.pad=1;S.fx='click';say(S,'Click.','Freeze it and send it to Mina.')}});A.push({l:'Open the vault',f(){if(!w.code)return caught(S,'Caught!','You press 1-2-3-4. It was not 1-2-3-4. You need the code from Mina.');win(S,'The gold is yours!','Two people, one plan. You sent your part, took in hers, and nobody wrote over anybody.')}})}return A},
 git(S){const A=[],h=S.br.main;if(dirty(S))return [{c:`git commit -am "${S.w.pad?'keypad photo':'camera photo'}"`,l:'Freeze this moment'}];const a=S.rem!=h&&!isAnc(S,h,S.rem),b=!isAnc(S,S.rem,h);if(a&&!(b&&S.rej))A.push({c:'git push',l:'Send your part to Mina'});if(b&&(S.buzz||S.rej))A.push({c:'git pull',l:'Bring in what Mina sent'});return A},
 on(S,r){const w=S.w;if(r.rej){S.rej=1;S.buzz=1;return say(S,'Mina changed the plan too.','She sent something while you were working. Git won\'t let you write over it, so bring hers in first, then send yours.')}
  if(!r.ok)return 0;
  if(r.v=='commit'){if(w.pad&&!S.s2){S.s2=1;this.send(S,'guard at lunch',{lunch:1})}say(S,'Moment frozen.','Only you can see it until you send it.')}
  if(r.v=='push'){if(w.pad&&!S.s3){S.s3=1;this.send(S,'vault code',{code:1});S.buzz=1;say(S,'Mina has the photo.','"Oh, I know that one," she says. Her answer is waiting for you.')}else if(w.photo&&!S.s1){S.s1=1;this.send(S,'cameras off',{cam:'off'});S.buzz=1;say(S,'Mina has the photo.','Her laptop rattles for a moment. Then she sends something back.')}else say(S,'Sent.','Mina sees what you see.')}
  if(r.v=='pull'){const j=S.rej;S.rej=0;S.buzz=0;say(S,w.code?'You have the code.':j?'The guard is at lunch.':w.cam=='off'?'The camera goes dark.':'You are up to date.',w.code?'Open it.':j?'Good to know. Now your plan has her news and your photo, so send it.':w.cam=='off'?'Mina did it, and now your plan has it too. Walk on.':'Nothing new from Mina.')}
  if(r.v=='reset')say(S,'You are back.','Just as you froze it.')},
 real:[['git push','Sends your saves to the shared project.'],['git pull','Brings in what others sent. Do it first if your push is rejected.']]},

{n:'The casino',p:'Everything at once. No buttons, you type.',teach:[],type:1,loot:G(0,2,crown,.68),pair:['main','plan-b'],V:{boss:{dance:'The boss is still dancing',fuse:'The boss is looking for the fuse'}},
 start(S){S.w={badge:0,lights:'on',boss:'watch'};S.up=1;S.root=S.br.main=mk(S,'start',S.w,[],'main');S.rem=mk(S,'vault code',{...S.w,code:1},[S.root],'mina','Mina');S.buzz=1;say(S,'The last job: the crown.','The vault needs the boss\'s badge, darkness and a code. The boss will dance, or hunt for a fuse, but never both on one night. Mina has sent the code. When you have the crown, send word and she will drive up.')},
 scene:casino,
 acts(S){const w=S.w,o=ow(S),A=[];if(w.crown)return A;const two=()=>w.badge||w.lights=='out';
  if(!w.badge)A.push({l:'Ask the boss to dance, take the badge',f(){if(two())return caught(S,'Caught!','Nobody dances in the dark. The torch swings round and finds you.');if(o&&o.badge)return say(S,'You did that in the other timeline.','Use this night for the lights.');w.badge=1;w.boss='dance';say(S,'You have the badge.','The boss has not had this much fun in years. The lights are still on, though.')}});
  if(w.lights=='on')A.push({l:'Pull the fuse, lights out',h:'fuse',f(){if(two())return caught(S,'Caught!','The music stops. So does the dancing. The boss looks at the badge in your hand.');if(o&&o.lights=='out')return say(S,'You did that in the other timeline.','Use this night for the badge.');w.lights='out';w.boss='fuse';say(S,'Darkness.','The boss is stumbling around with a torch. You still need the badge.')}});
  A.push({l:'Enter the vault',f(){const m=[!w.badge&&'the badge',w.lights=='on'&&'darkness',!w.code&&'the code from Mina'].filter(Boolean);if(m.length)return caught(S,'Caught!',`The vault stays shut and the alarm does not. You still need ${m.join(' and ').replace(/ and (?=.* and )/,', ')}.`);w.crown=1;say(S,'The crown fits.','Now freeze it, and send word to Mina.')}});return A},
 git(S){const w=S.w,A=pull2(S,['badge',1],['lights','out'],['got the badge','lights out',w.crown?'got the crown':'both']),h=S.br[S.on];if(!dirty(S)&&S.on=='main'){if(!isAnc(S,S.rem,h))A.push({c:'git pull',l:'Bring in what Mina sent'});else if(w.crown)A.unshift({c:'git push',l:'Send word to Mina'})}return A},
 on(S,r){const w=S.w,o=ow(S);if(r.rej)return say(S,'Mina changed the plan too.','Bring hers in first.');if(!r.ok)return 0;
  if(r.v=='push'){if(w.crown)return win(S,'You did it!','The van is at the door. You typed every command yourself: freeze, split, join, settle, pull and push. That is how teams use Git every day.');say(S,'Sent.','Mina nods. She is still waiting for the crown.')}
  if(r.v=='commit')say(S,'Moment frozen.',w.crown?'Now send word to Mina.':o&&(o.badge||o.lights=='out')?'Both halves exist, in two different nights.':'This half is safe.');
  if(r.v=='reset')say(S,'You are back.','Just as you froze it.');
  if(r.v=='pull'&&!r.conf)say(S,'You have the code.','Mina is good at this.');
  if(r.v=='switch')say(S,r.nw?'Now there are two nights.':`You are in ${S.on}.`,w.badge?'Here you have the badge.':w.lights=='out'?'Here it is dark.':'Here nobody has moved yet.');
  if(r.v=='merge'&&!r.conf)say(S,'The nights are joined.',w.badge&&w.lights=='out'?'You have the badge, and it is dark.':'');
  if(r.conf)say(S,'The two nights disagree.','Badge: taken. Lights: out. Git joined those. But what is the boss doing?');
  if(r.res)say(S,'Both nights are now one.',w.code?'Badge, darkness, code. Go.':'Badge and darkness. You still need the code from Mina.')},
 real:[['The whole set','commit, reset, switch, merge, stash, log, show, revert, push and pull. These cover most working days with Git.']]}];

export { JOBS, say, other };
