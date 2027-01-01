// Short synth sounds. Browsers only allow these after a click or key press.

let quiet=false;
let ac;const SND={freeze:[[880,.08],[1320,.16]],rewind:[[700,.05],[560,.05],[430,.05],[320,.1]],alarm:[[620,.12,'square'],[440,.12,'square'],[620,.12,'square']],click:[[1500,.03,'square']],join:[[440,.1],[554,.1],[659,.1],[880,.2]],win:[[523,.1],[659,.1],[784,.1],[1047,.3]],tap:[[300,.03]]};
function play(n){if(quiet||!SND[n])return;try{ac=ac||new AudioContext;ac.resume?.();let t=ac.currentTime;SND[n].forEach(([f,d,ty])=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty||'triangle';o.frequency.value=f;g.gain.setValueAtTime(ty?.04:.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d+.06);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.08);t+=d})}catch{}}
const toggle=()=>(quiet=!quiet);

export { play, toggle };
