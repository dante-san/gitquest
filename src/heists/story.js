// What every heist can do to the player: tell, catch, and let them win.

import { put, goTo, hd } from '../git.js';

const say = (S, t, m) => {
    S.t = t;
    S.m = m;
  },
  caught = (S, t, m, ins) => {
    S.st = 'caught';
    S.n++;
    S.ins = ins ? 1 : 0;
    S.fx = 'alarm';
    say(S, t, m);
  },
  win = (S, t, m) => {
    S.st = 'won';
    S.fx = 'win';
    say(S, t, m);
  };
const undo = (S, clean) => {
  const { b, id } = S.back;
  S.br[b] = id;
  if (S.on == b) {
    if (clean) goTo(S, id);
    else S.idx = { ...hd(S).w };
  }
}; // the owner puts it back
const begin = (S, w, cs) => {
  S.all = {};
  S.on = 'main';
  S.br = {};
  (cs || [{ id: 'a1f0', m: 'Opened up', by: 'The owner', w: { ...w } }]).forEach((c) => {
    S.br.main = put(S, { ...c, w: { ...c.w }, p: c.p || (S.br.main ? [S.br.main] : []), b: 'main' });
  });
  goTo(S, S.br.main);
};

export { say, caught, win, undo, begin };
