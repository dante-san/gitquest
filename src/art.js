// All artwork: small SVG helpers, characters, loot and one scene function per job.
// A scene takes (state, world, {caught, won, on, see}) and returns an <svg> string.

export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`, R=(x,y,w,h,f,r=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`,
 C=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`, G=(x,y,s,k=1,e='')=>`<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})" ${e}>${s}</g>`,
 E=(x,y,a,b,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const ln=(d,c,w,e='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;

/* ---------- heist art ---------- */
const skin='#f0b98d';
const thief=up=>E(0,2,44,7,'#0004')+ln('M-12 -50V-4M12 -50V-4','#17131a',17)+P('M-26 0h24v-8q-20 -4 -24 8zM26 0h-24v-8q20 -4 24 8z','#000')+
 P('M-27 -44Q-32 -108 0 -110Q32 -108 27 -44Z','#17131a')+ln('M-27 -84Q0 -76 27 -84M-28 -64Q0 -56 28 -64','#fff4de',7)+
 (up?ln('M-24 -96L-32 -150M24 -96L32 -150','#17131a',13)+C(-33,-155,8,'#17131a')+C(33,-155,8,'#17131a'):ln('M-25 -94L-40 -58M25 -94L42 -66','#17131a',13)+C(-41,-54,8,'#17131a')+C(44,-62,8,'#17131a'))+
 C(0,-130,25,skin)+P('M-26 -134Q-26 -162 0 -162Q26 -162 26 -134Z','#17131a')+R(-27,-140,54,9,'#2f2833',4)+P('M-25 -131h50v9q-14 8 -25 0q-11 8 -25 0z','#17131a')+C(-10,-125,4.5,'#fff')+C(11,-125,4.5,'#fff')+C(-8,-125,2.2,'#000')+C(13,-125,2.2,'#000')+ln('M-6 -112Q2 -108 9 -113','#8c4b33',3);
const head=s=>C(0,-158,27,skin)+P('M-30 -166Q-30 -192 0 -192Q30 -192 30 -166Z','#1b3a66')+P('M-32 -168H34Q40 -160 30 -160H-30Z','#0f2442')+C(0,-180,6,'#f2c14e')+(s?ln('M-16 -155h10M6 -155h10','#3b1d12',3):C(-9,-155,3.5,'#111')+C(11,-155,3.5,'#111'))+P('M-16 -143Q0 -153 16 -143Q0 -137 -16 -143Z','#5a2c17');
const torso=P('M-34 -50Q-38 -130 0 -132Q38 -130 34 -50Z','#1b3a66')+P('M0 -132Q38 -130 34 -50H6Z','#142d52')+R(-35,-66,70,9,'#0b1b33')+[-116,-98,-80].map(y=>C(0,y,3.6,'#f2c14e')).join('');
const guard=()=>E(0,2,48,7,'#0004')+ln('M-14 -50V-4M14 -50V-4','#142d52',21)+P('M-30 0h28v-9H-20zM30 0H2v-9h18z','#000')+torso+ln('M-30 -112L-44 -74','#1b3a66',16)+ln('M30 -112L54 -88','#1b3a66',16)+C(58,-86,9,skin)+R(56,-94,26,13,'#ddd',3)+head();
const asleep=()=>E(0,2,58,8,'#0004')+R(-44,-96,12,96,'#4a210f',4)+R(-44,-48,84,12,'#6b3419',4)+R(28,-40,10,40,'#4a210f')+ln('M-4 -46H40V-4','#142d52',22)+P('M28 0h34v-9H28z','#000')+G(0,6,torso,.9)+G(8,6,`<g transform="rotate(16 0 -140)">${head(1)}</g>`)+ln('M26 -104L30 -62','#1b3a66',16)+R(26,-68,20,20,'#fff4de',3)+ln('M46 -62q10 4 0 10','#fff4de',4)+`<g fill="#fff4de" font-family="Bowlby One,Impact,sans-serif"><text x="52" y="-180" font-size="24">z</text><text x="74" y="-206" font-size="34">Z</text></g>`;
const cat=()=>P('M-34 -14Q-30 -38 6 -34Q10 -56 20 -42L30 -54Q46 -34 30 -26Q30 -8 16 -14Z','#ff9a3d')+ln('M-32 -20Q-62 -28 -54 -58','#ff9a3d',8)+ln('M-22 -14L-34 0M-10 -14L-4 0M14 -16L8 0M24 -18L38 -4','#ff9a3d',7)+C(28,-38,2.6,'#000')+ln('M-14 -34l3 12M-2 -35l2 12','#c9661b',4);
const key=ln('M0 14V52M0 40h12M0 50h9','#f2c14e',6)+`<circle r="12" fill="none" stroke="#f2c14e" stroke-width="6"/>`;
const gem=P('M-44 -12L-24 -36H24L44 -12L0 42Z','#57d6e4')+P('M-24 -36L-44 -12H-16ZM24 -36L44 -12H16Z','#a8f3f8')+P('M-24 -36H24L16 -12H-16Z','#e2feff')+P('M-16 -12H16L0 42Z','#8be9f2')+P('M44 -12H16L0 42Z','#2fb0c2');
const checks=(()=>{let s='';const ys=[336,352,376,410,460],X=(c,y)=>400+(c-9)*92*(y-210)/190;for(let r=0;r<4;r++)for(let c=-2;c<20;c++)if((r+c)%2==0)s+=P(`M${X(c,ys[r])} ${ys[r]}L${X(c+1,ys[r])} ${ys[r]}L${X(c+1,ys[r+1])} ${ys[r+1]}L${X(c,ys[r+1])} ${ys[r+1]}Z`,'#2a1014');return s})();
const frame=(x,y,w,h,s)=>R(x+6,y+8,w,h,'#0003')+R(x,y,w,h,'#d9a441',3)+R(x+4,y+4,w-8,h-8,'#a87524',2)+R(x+11,y+11,w-22,h-22,'#f3e1bb')+s;
function museum(w,o={}){
 let s=R(0,0,800,340,'#c9283c');for(let x=0;x<800;x+=80)s+=R(x,0,40,340,'#be2236');
 s+=R(0,0,800,16,'#f3e1bb')+R(0,16,800,6,'#a87524')+R(0,282,800,54,'#8f1628')+R(0,278,800,7,'#f3e1bb')+R(0,336,800,124,'#f3e1bb')+checks;
 s+=frame(214,62,104,130,P('M225 73h82v108h-82z','#8fc6cf')+C(266,112,19,'#f5d3ae')+P('M232 181Q236 136 266 136Q296 136 300 181Z','#493a7a')+P('M245 110Q246 86 266 88Q288 86 287 112Q278 98 266 99Q252 98 245 110Z','#43220f'));
 s+=frame(482,74,110,84,P('M493 85h88v62h-88z','#f6c07a')+C(556,106,11,'#fff4de')+P('M493 147v-20l24 -22 22 20 16 -12 26 24v10z','#3c6f78'));
 s+=P('M384 22H416L490 400H310Z','#fff','opacity=".17"')+P('M310 400H490L506 424H294Z','#0003')+R(322,388,156,16,'#fff4de',2)+R(338,252,124,138,'#fff4de')+R(418,252,44,138,'#d9c396')+R(326,240,148,16,'#fff4de',2)+R(430,240,44,16,'#d9c396');
 if(!w.got)s+=G(400,198,gem,1.05);
 s+=R(340,128,120,112,'#e9ffff',4,'opacity=".2"')+`<rect x="340" y="128" width="120" height="112" rx="4" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>`+ln('M352 222V150L366 138','#fff',4,'opacity=".7"');
 s+=w.key?'':R(386,262,28,24,'#f2c14e',4)+ln('M392 262v-8a8 8 0 0 1 16 0v8','#a87524',5)+C(400,273,4,'#3b1d12');
 if(!w.wire)s+=`<g class="fl">${ln('M292 150L508 224M292 224L508 150M292 300L508 300M292 352L508 352','#ffef5c',3.5)}</g>`;
 s+=R(286,130,10,250,'#2a1014',3)+R(504,130,10,250,'#2a1014',3);
 s+=`<g class="hit" data-h="key">${R(108,128,70,96,'#5b2a12',6)+R(114,134,58,84,'#7a3b1b',4)+C(143,150,5,'#f3e1bb')+(w.key?'':G(143,164,key,.9))}</g>`;
 s+=`<g class="hit" data-h="wire">${(w.wire?ln('M667 214V240Q667 250 658 254M667 282V330','#ffef5c',5):ln('M667 214V330','#ffef5c',5))+R(628,126,78,92,'#d4d0c8',6)+R(634,132,66,80,'#aaa59b',4)+C(667,156,14,w.wire?'#4b4641':'#ff4d3d')+(w.wire?'':C(662,151,4,'#fff'))+R(644,182,46,8,'#4b4641',3)+R(644,196,46,8,'#4b4641',3)}</g>`;
 const tx=o.won?560:w.key&&w.wire?560:w.key?74:w.wire?600:52;
 if(o.caught){const gx=tx<300?tx+150:tx-150;s+=R(0,0,800,460,'#1a0207',0,'opacity=".55"')+E(tx,420,92,18,'#fff7c9','opacity=".8"')+P(`M${tx-60} 0H${tx+60}L${tx+92} 420H${tx-92}Z`,'#fff7c9','opacity=".4"')+G(gx,436,guard(),tx<300?-1:1)+G(tx,424,thief(1))}
 else{ if(w.guard=='watch')s+=P('M298 342L470 402H262Z','#fff7c9','opacity=".35"')+G(226,436,guard()); if(w.guard=='sleep')s+=G(212,432,asleep()); if(w.guard=='cat')s+=G(186,436,guard(),-1)+G(64,440,cat(),-1);
  s+=G(tx,440,thief(o.won)); if(o.won)s+=G(tx,252,gem,.8); }
 return `<svg viewBox="0 0 800 460" role="img" aria-label="Museum at night. Key ${w.key?'taken':'on its hook'}, alarm ${w.wire?'cut':'on'}, guard ${({watch:'watching',sleep:'asleep',cat:'chasing a cat'})[w.guard]}.">${s}</svg>`}

const svg=(s,l)=>`<svg viewBox="0 0 800 460" role="img" aria-label="${esc(l)}">${s}</svg>`;
const bob=s=>`<g class="bob">${s}</g>`;
const notes=(x,y)=>[[0,0],[44,-26],[-40,-18]].map(([a,b])=>G(x+a,y+b,E(0,0,8,6,'#7fe9f2')+ln('M7 0V-28Q16 -24 18 -14','#7fe9f2',4))).join('');
function spot(tx,who=guard,ty=424){const l=tx<400,gx=l?tx+150:tx-150;return R(0,0,800,460,'#1a0207',0,'opacity=".55"')+E(tx,ty-4,92,18,'#fff7c9','opacity=".8"')+P(`M${tx-60} 0H${tx+60}L${tx+92} ${ty-4}H${tx-92}Z`,'#fff7c9','opacity=".4"')+G(gx,436,who(),l?-1:1)+G(tx,ty,thief(1))}
const sym=[P('M0 -20L6 -6L21 -5L9 5L13 20L0 11L-13 20L-9 5L-21 -5L-6 -6Z','#f2c14e'),P('M8 -19A20 20 0 1 0 8 19A15 15 0 1 1 8 -19Z','#cfe9ff'),P('M-20 15V-12L-9 0L0 -17L9 0L20 -12V15Z','#ff9a3d')],symN=['Star','Moon','Crown'];
const pearls=(()=>{let s='';for(let i=0;i<15;i++){const a=Math.PI*(.06+i*.88/14);s+=C(-Math.cos(a)*44,Math.sin(a)*42-22,i==7?9:6.5,'#fff')+C(-Math.cos(a)*44-2,Math.sin(a)*42-24,2,'#d7c8f0')}return s})();
const catpic=R(-120,-80,240,160,'#8fd0c9')+R(-120,30,240,50,'#3c6f78')+G(8,64,cat(),2.1)+ln('M58 -12q8 8 16 0','#000',3);
const painting=R(-136,-96,272,192,'#d9a441',4)+R(-130,-90,260,180,'#a87524',3)+catpic;
const bars=[[-26,0],[26,0],[0,-22]].map(([x,y])=>P(`M${x-24} ${y+20}l7 -20h34l7 20z`,'#f2c14e')+P(`M${x-17} ${y}h34l-4 -6h-26z`,'#ffe08a')).join('');
const cone=P('M-20 -6H20L0 46Z','#d9953f')+ln('M-12 4L8 26M12 4L-8 26','#a9692a',3)+C(-10,-16,16,'#ff9fbd')+C(11,-16,16,'#fff4de')+C(0,-32,16,'#8be0d3')+C(0,-50,6,'#d8293f');
const crown=P('M-44 26V-22L-22 4L0 -34L22 4L44 -22V26Z','#f2c14e')+P('M0 -34L22 4L44 -22V26H0Z','#d9a032')+R(-44,20,88,12,'#a87524',2)+C(-44,-24,6,'#fff4de')+C(0,-37,7,'#d8293f')+C(44,-24,6,'#fff4de')+C(0,10,7,'#57d6e4')+C(-24,13,5,'#d8293f')+C(24,13,5,'#d8293f');

function safe(S,w,o){const n=w.open;
 let s=R(0,0,800,350,'#1f7078');for(let x=0;x<800;x+=100)s+=R(x+8,20,84,240,'#237c85',4);s+=R(0,286,800,64,'#15535a')+R(0,280,800,7,'#f3e1bb')+R(0,350,800,110,'#6b3b22');for(let i=0;i<5;i++)s+=R(0,350+i*i*5+i*3,800,2.5,'#4a2614');
 [[40,120],[40,220]].forEach(([x,y],j)=>{s+=R(x,y,170,10,'#4a2614',2);for(let i=0;i<4;i++)s+=R(x+8+i*40,y-26-(i*7+j*5)%16,30,26+(i*7+j*5)%16,['#d8293f','#f2c14e','#fff4de','#ff9a3d'][(i+j)%4],3)+R(x+8+i*40,y-14,30,4,'#0003')});
 s+=R(620,96,140,110,'#4a2614',4)+R(628,104,124,94,'#16233f')+C(716,134,18,'#f6ead2')+P('M628 198V168h20v-20h22v32h24v-16h28v34z','#0a1120')+R(686,104,6,94,'#4a2614');
 s+=E(410,420,210,14,'#0004')+R(252,84,310,326,'#3a4650',12)+R(264,96,286,302,'#55646f',8)+R(262,402,40,18,'#242c33',3)+R(512,402,40,18,'#242c33',3);
 if(o.won||n==3){s+=R(284,116,246,262,'#151b20',6)+R(284,240,246,8,'#55646f');if(!o.won)s+=E(408,232,60,10,'#8b2635')+G(408,206,pearls,1.1);s+=R(300,300,60,76,'#8a4f2b',3)+R(440,318,70,58,'#f2c14e',3);s+=P('M530 110L610 78V416L530 384Z','#6d7e8a')+P('M540 122L600 98V396L540 372Z','#5b6a75')+G(572,246,ln('M-14 0H14M0 -26V26','#d9dfe3',7))}
 else{s+=R(282,114,250,266,'#71828e',6)+R(290,122,234,250,'#667783',5);
 [0,1,2].forEach(i=>{const x=332+i*76,done=i<n,cur=i==n;s+=C(x,148,8,done?'#7fe9f2':'#1e262c')+C(x,200,33,'#242c33')+C(x,200,27,done?'#0e3a40':cur?'#fff4de':'#9aa7b0');if(done&&S.good)s+=G(x,200,sym[S.good[i]??0],.95);else s+=`<text x="${x}" y="212" text-anchor="middle" font-family="Bowlby One,Impact,sans-serif" font-size="32" fill="#242c33">?</text>`});
 s+=C(408,304,16,'#242c33')+[0,60,120].map(a=>`<g transform="rotate(${a} 408 304)">${ln('M364 304H452','#d9dfe3',8)}${C(364,304,8,'#d9dfe3')}${C(452,304,8,'#d9dfe3')}</g>`).join('')+C(408,304,12,'#9aa7b0')}
 if(o.caught)s+=spot(176);else s+=G(176,440,bob(thief(o.won)))+(o.won?G(176,258,pearls,.9):'');
 return svg(s,`A big safe with three dials, ${n} open.`)}

const waiterBits=R(-16,-92,32,48,'#fff')+P('M0 -104l-14 -7v14zM0 -104l14 -7v14z','#d8293f');
function gala(S,w,o){const wtr=(o.on||S.on)=='waiter',g=S.ph==1;
 let s=R(0,0,800,350,'#d4628b');for(let x=0;x<800;x+=64)s+=R(x,0,32,350,'#ca557f');
 s+=ln('M0 20Q100 74 200 20Q300 74 400 20Q500 74 600 20Q700 74 800 20','#fff4de',3);for(let i=0;i<16;i++){const x=25+i*50,t=(x%200)/200,y=20+4*27*t*(1-t);s+=P(`M${x-13} ${y}h26l-13 28z`,['#f2c14e','#7fe9f2','#fff4de'][i%3])}
 s+=R(0,286,800,64,'#8d2f55')+R(0,280,800,7,'#fff4de')+R(0,350,800,110,'#3b1a2e');for(let i=0;i<9;i++)s+=P(`M${i*100-40} 460L${i*70+120} 350h6L${i*100-28} 460Z`,'#542743');
 if(!w.got){s+=`<g class="hit" data-h="screw"><g transform="translate(360 186) rotate(${w.screws*2.2})">${R(-130,-86,272,192,'#0003',4)}${painting}${[[-126,-86],[126,-86],[126,86],[-126,86]].map(([x,y],i)=>i<w.screws?C(x,y,5,'#3b1d12'):C(x,y,8,'#e6edf1')+ln(`M${x-4} ${y-4}L${x+4} ${y+4}`,'#55646f',3)).join('')}</g></g>`}
 else s+=`<rect x="226" y="92" width="268" height="188" fill="#b94872" stroke="#9c385f" stroke-width="4" stroke-dasharray="10 8"/>`;
 s+=E(690,424,90,10,'#0005')+R(612,316,156,104,'#fff4de',2)+P('M612 316H768V340Q748 356 729 340Q710 356 690 340Q671 356 651 340Q632 356 612 340Z','#f2c14e')+P('M700 316l-6 -66h46l-6 66z','#e9fbff','opacity=".75"')+P('M698 316l-3 -42h44l-4 42z','#ffe45c')+ln('M740 262q20 4 -6 36','#e9fbff',5)+C(716,272,9,'#fff4a8');
 if(!w.drink)s+=P('M646 316l-4 -36h28l-4 36z','#e9fbff','opacity=".7"');
 const x=wtr?560:w.got?600:170;
 if(o.caught)s+=spot(x);
 else{if(g){s+=G(wtr?440:400,438,guard(),-1);if(w.drink)s+=''}
  else if(w.drink&&wtr)s+=G(420,438,guard(),-1)+G(362,352,P('M-10 20l-4 -34h28l-4 34z','#ffe45c'));
  s+=G(x,440,bob(thief(o.won||(w.got&&!o.caught))+(wtr?waiterBits:'')));if(w.got)s+=G(x,236,painting,.55)}
 return svg(s,`A gala. Painting with ${4-w.screws} screws left${g?', and the guard is waiting':''}.`)}

function garage(S,w,o){
 let s=R(0,0,800,360,'#dd9434');for(let y=0;y<360;y+=30)for(let x=(y/30)%2?-35:0;x<800;x+=70)s+=R(x+1,y+1,67,27,(x+y*3)%4==0?'#d48829':'#e09a3c',2);
 s+=R(480,40,290,320,'#7a4212',4);if(o.won)s+=R(492,52,266,308,'#ffd9a0')+C(680,140,34,'#fff6df')+P('M492 360V270Q570 220 640 262T758 250V360Z','#8fae5d');else for(let i=0;i<10;i++)s+=R(492,52+i*31,266,27,i%2?'#b9c2c8':'#a9b4bb',2);
 s+=R(40,70,150,110,'#7a4212',4)+R(48,78,134,94,'#a8653a');[[64,92,20,50],[96,88,8,60],[120,92,26,26],[154,88,10,62]].forEach(a=>s+=R(...a,'#55646f',3));
 s+=R(0,360,800,100,'#4b3a35')+P('M330 360H800L800 460H240Z','#5b4741')+ln('M400 410H480M540 410H620M680 410H760','#f2c14e',6);
 const dx=o.won?170:0,body=w.paint?'#ffc4d6':'#8d99a2',b2=w.paint?'#f08fb0':'#74818b';
 let v=E(390,412,230,14,'#0005')+P('M190 190Q190 168 212 168H476Q500 168 514 190L556 262L596 276Q608 282 608 298V382H190Z',body)+R(190,300,418,30,w.paint?'#fff4de':b2)+R(190,346,418,36,b2)+P('M476 190H500L538 260H476Z','#bdeaf2')+P('M476 190H488L510 260H476Z','#e3fbff')+ln('M464 184V374','#0003',4)+R(440,290,18,6,'#333',3)+C(600,312,10,'#fff6c9')+R(600,350,18,22,'#333',4);
 if(w.paint)v+=R(224,200,190,82,'#fff4de',6)+R(224,188,190,20,'#d8293f',4)+[0,1,2,3,4].map(i=>R(224+i*38,188,19,20,'#fff')).join('')+G(270,246,cone,.66)+`<text x="298" y="252" font-family="Bowlby One,Impact,sans-serif" font-size="26" fill="#d8293f">ICES</text>`+G(300,134,cone,1.1);
 else v+=R(224,196,190,80,b2,6);
 if(w.snacks)v+=R(206,330,0,0,'#fff')+`<g transform="translate(150 372)">${R(-26,-14,52,50,'#b57a44',3)+P('M-26 -14h52l-8 -10h-36z','#cf965c')+R(-16,-34,10,24,'#f2c14e',2)+R(2,-38,12,28,'#d8293f',2)}</g>`;
 if(w.beacon&&(S.tried||o.see))v+=R(408,156,64,12,'#222',3)+`<g class="fl">${P('M412 156Q412 126 440 126V156Z','#ff3d3d')+P('M468 156Q468 126 440 126V156Z','#3d7bff')+C(440,134,60,'#ff6b6b','opacity=".25"')}</g>`;
 [272,532].forEach(x=>v+=w.tyres?C(x,384,34,'#1d1a1b')+C(x,384,16,'#c9d2d8')+C(x,384,5,'#55646f'):R(x-24,382,48,32,'#a4503c',2));
 if(!w.fuel)v+=G(640,384,R(-20,-34,40,54,'#d8293f',5)+R(-8,-44,22,12,'#a51e31',3)+ln('M-10 -18L10 6M10 -18L-10 6','#fff4de',5));
 s+=G(dx,0,v);
 if(o.caught)s+=spot(110);else if(!o.won)s+=G(82,440,bob(thief()));else s+=G(494+dx,300,`<g transform="scale(.55)"><g>${C(0,-130,25,'#f0b98d')+P('M-26 -134Q-26 -162 0 -162Q26 -162 26 -134Z','#17131a')+P('M-25 -131h50v9q-14 8 -25 0q-11 8 -25 0z','#17131a')+C(-8,-125,4,'#fff')+C(11,-125,4,'#fff')}</g></g>`);
 return svg(s,`A getaway van${w.paint?' painted as an ice cream van':''}${w.fuel?'':', with no fuel'}.`)}

const mina=E(0,2,40,6,'#0004')+P('M-34 0Q-36 -76 0 -78Q36 -76 34 0Z','#f2c14e')+P('M0 -78Q36 -76 34 0H8Z','#d9a032')+C(0,-146,15,'#2b1526')+P('M-32 -66Q-38 -136 0 -136Q38 -136 32 -66Z','#2b1526')+C(0,-98,25,'#b9774c')+P('M-26 -102Q-20 -126 4 -124Q26 -120 26 -100Q6 -102 -4 -112Q-12 -102 -26 -102Z','#2b1526')+`<circle cx="-9" cy="-96" r="9" fill="none" stroke="#fff4de" stroke-width="3"/><circle cx="13" cy="-96" r="9" fill="none" stroke="#fff4de" stroke-width="3"/>`+C(-9,-96,3,'#111')+C(13,-96,3,'#111')+ln('M-5 -82Q3 -77 10 -82','#6b2f1f',3)+ln('M-27 -100Q-28 -132 0 -133Q28 -132 27 -100','#d8293f',6)+R(-34,-108,12,24,'#d8293f',5)+R(23,-108,12,24,'#d8293f',5);
function bank(S,w,o){const cam=w.cam=='on',p=S.pos;
 let s=R(0,0,540,350,'#3c6a99');for(let x=10;x<540;x+=106)s+=R(x,0,36,350,'#cfdbe6')+R(x+24,0,12,350,'#a9bccd')+R(x-7,0,50,18,'#e6eef5')+R(x-7,266,50,18,'#e6eef5');
 s+=R(0,284,540,66,'#274a70')+R(0,350,540,110,'#d9e2ea');for(let i=0;i<7;i++)s+=P(`M${i*110-60} 460L${i*80+20} 350h34L${i*110-14} 460Z`,'#b4c4d3');
 s+=C(430,232,112,'#22384f')+C(430,232,102,o.won?'#101a24':'#9fb0bd');
 if(o.won)s+=G(412,290,bars,1.3)+G(460,234,bars,.9)+E(430,324,80,8,'#0006');else{s+=C(430,232,80,'#8698a6');for(let i=0;i<8;i++)s+=C(430+Math.cos(i*.785)*91,232+Math.sin(i*.785)*91,6,'#55646f');s+=[0,60,120].map(a=>`<g transform="rotate(${a} 430 232)">${ln('M386 232H474','#e6edf1',8)}</g>`).join('')+C(430,232,15,'#55646f')}
 s+=`<g class="hit" data-h="pad">${R(300,206,36,54,'#22384f',4)+R(305,211,26,12,w.code?'#7fe9f2':'#d8293f',2)+[0,1,2,3,4,5].map(i=>R(305+(i%3)*9,229+(i/3|0)*12,7,8,'#e6edf1',1)).join('')}</g>`;
 if(cam)s+=P('M212 84L130 410H360Z','#ff5d5d','opacity=".28"');
 s+=`<g class="hit" data-h="cam">${R(206,22,10,40,'#22384f')+G(212,72,R(-34,-14,58,28,'#22384f',5)+R(24,-9,14,18,'#101a24',2)+C(-22,0,5,cam?'#ff4d3d':'#3a4650'))}</g>`;
 s+=R(540,0,260,460,'#2b1526')+R(534,0,10,460,'#170a14')+R(560,60,220,120,'#40213a',6)+R(572,70,92,62,'#0e3a40',3)+R(676,70,92,62,'#0e3a40',3)+ln(cam?'M578 122L600 92L622 112L656 82':'M578 102H656','#7fe9f2',4)+C(722,100,18,'#1f7078')+ln('M722 100L734 88','#7fe9f2',4)+[0,1,2,3,4,5].map(i=>C(584+i*34,156,6,['#d8293f','#f2c14e','#7fe9f2'][i%3])).join('');
 s+=G(670,420,bob(mina),1.15)+R(580,398,180,62,'#5b2f52',4)+P('M622 400l8 -48h80l8 48z','#c9d2d8')+C(670,376,7,'#fff');
 if(S.buzz)s+=P('M588 196h92q12 0 12 12v24q0 12 -12 12h-20l6 22l-26 -22h-52q-12 0 -12 -12v-24q0 -12 12 -12z','#fff4de')+`<text x="634" y="227" text-anchor="middle" font-family="Karla,sans-serif" font-weight="700" font-size="21" fill="#24110f">Sent it!</text>`;
 const x=p?250:66;
 if(o.caught)s+=spot(x);else s+=G(x,440,bob(thief(o.won)))+(o.won?G(x,262,bars):'');
 return svg(s,`Inside a bank. Camera ${w.cam}. Mina sits in the van with a laptop.`)}

const boss=(x='')=>E(0,2,50,7,'#0004')+ln('M-14 -50V-4M14 -50V-4','#d9c396',21)+P('M-30 0h28v-9H-20zM30 0H2v-9h18z','#3b1d12')+P('M-38 -46Q-42 -130 0 -132Q42 -130 38 -46Z','#fff4de')+P('M0 -132Q42 -130 38 -46H6Z','#e3d2aa')+P('M-12 -131L0 -84L12 -131Z','#d8293f')+(x=='dance'?ln('M-32 -114L-66 -158M32 -114L66 -84','#fff4de',16)+C(-68,-162,9,'#d99a6c')+C(68,-82,9,'#d99a6c'):ln('M-32 -114L-46 -70M32 -114L46 -70','#fff4de',16)+C(-47,-66,9,'#d99a6c')+C(47,-66,9,'#d99a6c'))+C(0,-156,27,'#d99a6c')+P('M-30 -160Q-40 -206 4 -204Q46 -204 32 -176Q14 -184 2 -174Q-14 -166 -24 -172Z','#2b1526')+(x=='dance'?ln('M-15 -154q5 -6 10 0M6 -154q5 -6 10 0','#111',3)+P('M-10 -142Q1 -128 12 -142Z','#fff'):C(-9,-154,3.5,'#111')+C(11,-154,3.5,'#111')+ln('M-15 -163l10 3M17 -163l-10 3','#2b1526',4)+ln('M-7 -138H10','#7b2d2d',3));
const badge=R(-15,-10,30,38,'#7fe9f2',4)+C(0,4,7,'#0e3a40')+R(-9,15,18,4,'#0e3a40')+ln('M-8 -10L0 -26L8 -10','#d8293f',4);
function casino(S,w,o){const dark=w.lights=='out';
 let s=R(0,0,800,350,'#7a2d6b');for(let x=0;x<800;x+=80)for(let y=0;y<350;y+=80)s+=P(`M${x+40} ${y}L${x+80} ${y+40}L${x+40} ${y+80}L${x} ${y+40}Z`,'#843474');
 s+=R(0,300,800,50,'#4d1843')+R(0,294,800,7,'#f2c14e')+R(0,350,800,110,'#b3263c');for(let i=0;i<9;i++)for(let j=0;j<2;j++)s+=E(40+i*100-j*50,384+j*46,26,9,'#f2c14e','opacity=".5"');
 s+=R(150,20,300,62,'#d8293f',10)+`<text x="300" y="64" text-anchor="middle" font-family="Bowlby One,Impact,sans-serif" font-size="38" fill="#fff4de">CASINO</text>`;for(let i=0;i<16;i++)s+=C(160+i*18.6,16,5,dark?'#5b2a12':i%2?'#fff4de':'#f2c14e')+C(160+i*18.6,86,5,dark?'#5b2a12':i%2?'#f2c14e':'#fff4de');
 [28,118].forEach((x,k)=>{s+=R(x,180,78,200,'#d9a441',10)+R(x+6,188,66,60,'#fff4de',5)+[0,1,2].map(i=>G(x+18+i*21,218,sym[(i+k)%3],.44)).join('')+R(x+6,258,66,34,'#a51e31',4)+R(x+6,302,66,66,'#a87524',4)+ln(`M${x+78} 250h10V214`,'#d9dfe3',6)+C(x+88,208,9,'#d8293f')});
 s+=C(628,226,106,'#4d1843')+C(628,226,96,o.won||w.crown?'#1d0a19':'#d9a441');
 if(o.won||w.crown)s+=R(590,270,76,50,'#fff4de',3)+E(628,270,40,8,'#d8293f');else{s+=C(628,226,74,'#c08c2e');for(let i=0;i<10;i++)s+=C(628+Math.cos(i*.628)*85,226+Math.sin(i*.628)*85,6,'#7a4f12');s+=G(628,226,crown,.9)}
 s+=`<g class="fl">${C(628,106,10,dark?'#3b1d12':'#ff4d3d')}</g>`+R(700,262,0,0,'#000');
 s+=`<g class="hit" data-h="fuse">${R(746,150,44,70,'#a9b4bb',4)+R(752,156,32,58,'#8698a6',3)+(dark?'':R(762,166,12,38,'#f2c14e',3))+(dark?C(768,172,4,'#222')+C(768,198,4,'#222'):'')}</g>`;
 if(dark)s+=R(0,0,800,460,'#140518',0,'opacity=".62"');
 const x=w.crown?560:w.badge&&dark?520:dark?660:w.badge?250:238;
 if(o.caught)s+=spot(x,boss);
 else{if(w.boss=='watch')s+=G(420,436,boss()+G(-20,-98,badge,.7));
 if(w.boss=='dance')s+=G(w.badge&&dark?360:400,436,`<g class="sway">${boss('dance')}</g>`)+notes(w.badge&&dark?360:400,220);
 if(w.boss=='fuse')s+=P('M352 352L180 300V420Z','#fff7c9','opacity=".5"')+G(380,436,boss()+(w.badge?'':G(-20,-98,badge,.7)),-1)+R(336,344,26,13,'#ddd',3);
 s+=G(x,440,bob(thief(o.won)+(w.crown?G(0,-166,crown,.6):w.badge?G(-4,-84,badge,.7):'')))}
 return svg(s,`A casino. Lights ${w.lights}. Vault ${w.crown?'open':'closed'}.`)}
const museumS=(S,w,o)=>museum(w,o);
const hero=()=>{let s=C(905,170,118,'#ffd9b0')+C(870,140,16,'#f5c391')+C(940,205,24,'#f5c391')+C(925,120,9,'#f5c391');
 const B=(l,c,win)=>l.forEach(([x,w,h],k)=>{s+=R(x,520-h,w,h+40,c);if(win)for(let i=0;i<(w-16)/26-.5;i++)for(let j=0;j<(h-20)/36-1;j++)if((i*5+j*3+k)%4<1)s+=R(x+14+i*26,520-h+20+j*36,11,17,'#f2c14e',1)});
 B([[-10,110,180],[90,80,250],[180,130,160],[300,90,230],[400,120,190],[520,80,270],[610,120,200],[730,90,250],[830,120,170],[1100,110,260],[960,130,210]],'#a81a30');
 s+=P('M530 250l30 -60l30 60z','#a81a30');
 B([[-10,150,120],[150,110,175],[270,150,105],[430,120,150],[560,110,95],[1060,150,140]],'#5e0c19',1);
 s+=R(680,352,420,200,'#24060d')+R(668,340,444,16,'#3a0b15')+R(1020,270,46,72,'#24060d')+R(1014,262,58,12,'#3a0b15')+R(700,300,70,42,'#24060d')+P('M694 300h82l-41 -26z','#3a0b15');for(let i=0;i<7;i++)s+=R(712+i*54,384,26,40,i==3?'#f2c14e':'#3a0b15',2)+R(712+i*54,448,26,40,i==5?'#f2c14e':'#3a0b15',2);
 s+=ln('M905 340Q905 340 905 340','#000',1)+G(890,342,thief(1),1.15)+G(890,128,gem,.95);
 return `<svg viewBox="0 0 1200 520" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${s}</svg>`};

export { G, C, ln, gem, pearls, painting, cone, bars, crown, sym, symN, museumS, safe, gala, garage, bank, casino, hero };
