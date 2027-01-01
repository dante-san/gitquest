// Small helpers every heist uses.

import { put, goTo, hd, f, stg, dirty } from '../git.js';

// the story line after a command. tone: '' (fine), 'note' or 'bad'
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
  (cs || [{ id: 'a1f0', m: 'Installed', by: 'Nightlatch', w }]).forEach((c) => {
    S.br.main = put(S, { ...c, w: { ...c.w }, p: S.br.main ? [S.br.main] : [], b: 'main' });
  });
  goTo(S, S.br.main);
};

// the player's own branch: the one they are on, or were on last
const mine = (S) =>
  S.br[S.own] ? S.own : Object.keys(S.br).find((b) => b !== 'main' && !(S.J.others || []).includes(b));

// The next move towards these file values: edit, then add, then commit.
// With `all`, adding and committing happen in one command.
const note = (S, ks) => ks.map((k) => `${k} ${S.w[k]}`).join(', ');
const commitAll = (S) => ({ c: `git commit -am "${note(S, dirty(S)) || 'save'}"` });
const towards = (S, goal, all) => {
  for (const [k, v] of Object.entries(goal)) if (S.w[k] !== v) return { k, v };
  if (all) return commitAll(S);
  const k = Object.keys(goal).find((k) => S.idx[k] !== goal[k]);
  return { c: k ? 'git add ' + f(k) : `git commit -m "${note(S, stg(S)) || 'save'}"` };
};
const has = (w, goal) => Object.entries(goal).every(([k, v]) => w[k] === v);

// the first and the last step of every heist
const login = (m, teach) => ({
  t: 'Log in',
  m,
  teach,
  best: (S) => ({ c: 'ssh ' + S.J.host }),
  done: (S) => S.in,
});
const leave = (t, m, at, teach) => ({ t, m, at, teach, on: 'main', best: () => ({ c: 'exit' }) });

export { say, caught, win, undo, begin, commitAll, towards, has, mine, login, leave };
