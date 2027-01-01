// Short synth sounds. Browsers only allow these after a click or a key press.

let quiet = false;
let ac;
const SND = {
  freeze: [
    [880, 0.08],
    [1320, 0.16],
  ],
  rewind: [
    [700, 0.05],
    [560, 0.05],
    [430, 0.05],
    [320, 0.1],
  ],
  alarm: [
    [620, 0.12, 'square'],
    [440, 0.12, 'square'],
    [620, 0.12, 'square'],
  ],
  click: [[1500, 0.03, 'square']],
  join: [
    [440, 0.1],
    [554, 0.1],
    [659, 0.1],
    [880, 0.2],
  ],
  win: [
    [523, 0.1],
    [659, 0.1],
    [784, 0.1],
    [1047, 0.3],
  ],
  tap: [[300, 0.03]],
};
function play(n) {
  if (quiet || !SND[n]) return;
  try {
    ac = ac || new AudioContext();
    ac.resume?.();
    let t = ac.currentTime;
    SND[n].forEach(([f, d, ty]) => {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = ty || 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(ty ? 0.04 : 0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.06);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + d + 0.08);
      t += d;
    });
  } catch {}
}

const toggle = () => (quiet = !quiet);

export { play, toggle };
