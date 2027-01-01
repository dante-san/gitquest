// Small helpers every heist uses.

import { put, goTo, hd, f, stg, dirty } from '../git.js';

// the result line above the step. tone: '' (fine) or 'bad'
const say = (S, t, m = '', tone = '') => Object.assign(S, { t, m, tone });
const caught = (S, t, m) => {
  S.st = 'caught';
  S.n++;
  S.fx = 'alarm';
  say(S, t, m, 'bad');
};
const win = (S, t, m) => {
  S.st = 'won';
  S.fx = 'win';
  say(S, t, m);
};
// the owner puts it back
const undo = (S, clean) => {
  const { b, id } = S.back;
  S.br[b] = id;
  if (S.on === b) {
    if (clean) goTo(S, id);
    else S.idx = { ...hd(S).w };
  }
};
const begin = (S, w, cs) => {
  Object.assign(S, { all: {}, on: 'main', br: {} });
  (cs || [{ id: 'a1f0', m: 'Opened up', by: 'The owner', w }]).forEach((c) => {
    S.br.main = put(S, { ...c, w: { ...c.w }, p: S.br.main ? [S.br.main] : [], b: 'main' });
  });
  goTo(S, S.br.main);
};

const note = (S, ks) => ks.map((k) => `${k} ${S.w[k]}`).join(', ');
// Git commands as controls
const add = (k, l = 'Choose this change') => ({ c: 'git add ' + f(k), l });
const commit = (S, l = 'Save it') => ({ c: `git commit -m "${note(S, stg(S))}"`, l });
const commitAll = (S, l = 'Add and save in one go') => ({
  c: `git commit -am "${note(S, dirty(S)) || 'save'}"`,
  l,
});

// The next move towards these file values: change, then add, then commit.
// With `all`, adding and committing happen in one command.
const towards = (S, goal, all) => {
  for (const [k, v] of Object.entries(goal)) if (S.w[k] !== v) return { k, v };
  if (all) return commitAll(S);
  const k = Object.keys(goal).find((k) => S.idx[k] !== goal[k]);
  return k ? add(k) : commit(S);
};
const has = (w, goal) => Object.entries(goal).every(([k, v]) => w[k] === v);

export { say, caught, win, undo, begin, add, commit, commitAll, towards, has };
