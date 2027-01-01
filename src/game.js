// Runs a heist: which step the player is on, what they can press now, and what a
// Git command does. No page here, so the tests can play without a browser.

import { git, hist, hd, unst, dirty } from './git.js';
import { HEISTS } from './heists/index.js';
import { say, undo } from './heists/story.js';

const val = (x, S) => (typeof x === 'function' ? x(S) : x);

// st: brief (the goal), play, alarm (must undo now), caught, won
const fresh = (j, type) => {
  const S = {
    j,
    type: type ? 1 : 0,
    k: 0,
    st: 'brief',
    step: 0,
    n: 0,
    log: [],
    show: 0,
    miss: {},
    used: {},
    filled: {},
  };
  Object.defineProperty(S, 'J', { value: HEISTS[j] });
  say(S, '', '');
  S.J.start(S);
  return S;
};
const begin = (S) => {
  S.st = 'play';
  advance(S);
};

function advance(S) {
  if (S.st !== 'play' && S.st !== 'alarm') return;
  const { steps } = S.J;
  while (S.step < steps.length - 1 && steps[S.step].done(S)) {
    S.step++;
    S.show = 0;
    S.miss = {};
  }
}

// What the player sees now: title, text, goals, and controls. A control is
//   { k, vs }      a switch for one file        { c, l }  a Git command
//   { row, ... }   one change to keep or undo   { a, f }  something to do in the room
//   { pick }       a conflict in one file
// `best` is the control to point at when the player asks for help.
function view(S) {
  const step = S.J.steps[S.step];
  if (S.st === 'alarm' && !step.alarm) {
    const back = { c: 'git reset --hard ' + hist(S)[1].id, l: 'Jump back to the save before' };
    return {
      t: 'Wrong one. Undo it, quickly!',
      m: 'You know how: jump back to the save before this one.',
      controls: [back],
      best: back,
    };
  }
  if (S.blocked && dirty(S).length) {
    const clean = { c: 'git reset --hard HEAD', l: 'Drop the unsaved changes' };
    return {
      t: 'You have unsaved changes',
      m: "Git stopped, because going on would overwrite them. You don't need them here, so go back to your last save.",
      controls: [clean],
      best: clean,
    };
  }
  if (S.conf && !step.conflict) return conflict(S);
  const away = step.on === 'main' ? S.on !== 'main' : step.on === 'copy' && S.on === 'main';
  if (away) {
    const b =
      step.on === 'main'
        ? 'main'
        : Object.keys(S.br).find((b) => b !== 'main' && !(S.J.others || []).includes(b));
    const go = { c: 'git switch ' + b, l: 'Go there' };
    return {
      t: 'You are in the wrong place',
      m: `This step happens in ${b}, and you are in ${S.on}.`,
      controls: [go],
      best: go,
    };
  }
  const controls = val(step.now, S);
  return {
    t: val(step.t, S),
    m: val(step.m, S),
    at: val(step.at, S),
    goals: val(step.goals, S),
    controls,
    best: step.best ? step.best(S) : controls[0],
    free: step.free,
  };
}

// A conflict the heist did not plan, which can only happen when typing.
function conflict(S) {
  const files = Object.entries(S.conf.f);
  const open = files.filter(([, x]) => x.pick == null).map(([k]) => ({ pick: k }));
  const abort = { c: 'git merge --abort', l: 'Call the merge off' };
  const finish = files.every(([, x]) => x.added)
    ? { c: `git commit -m "Merge ${S.conf.b}"`, l: 'Finish the merge' }
    : { c: 'git add .', l: 'Mark them as settled' };
  const controls = open.length ? [...files.map(([k]) => ({ pick: k })), abort] : [finish, abort];
  return {
    t: 'Two answers to one question',
    m: `The same file was changed in ${S.on} and in ${S.conf.b}, and Git won't guess which one you meant. You decide.`,
    controls,
    best: open[0] || finish,
  };
}

// the answers offered for one file in a conflict: [label, value]
const choices = (S, k) => {
  const c = S.conf.f[k];
  return S.J.picks
    ? S.J.picks(k, c, S)
    : [
        [`Keep ${S.on}`, c.ours],
        [`Keep ${S.conf.b}`, c.theirs],
      ];
};
function settle(S, k, v) {
  Object.assign(S.conf.f[k], { pick: v, added: 0 });
  S.w[k] = v;
  say(S, 'Settled.', `${k}.txt now says: ${v}`);
  advance(S);
}

// change a file on the laptop
function change(S, k, v) {
  if (S.w[k] === v) return;
  S.w[k] = v;
  say(S, 'Changed, on your laptop only.', `The ${S.J.place} hasn't noticed yet.`);
  S.J.edit?.(S, k, v);
  advance(S);
}

function doIt(S, c) {
  say(S, '', '');
  c.f(S);
  advance(S);
}

const RESULT = {
  add: ['Ready to save.', ''],
  restore: ['Put back.', ''],
  reset: ['You jumped back.', ''],
  branch: ['Those are all your branches.', ''],
};
function run(S, c) {
  const b = S.on,
    id = S.br[b],
    r = git(S, c);
  if (S.br[b] !== id) S.back = { b, id }; // so the owner can put it back
  S.log.push({ c, o: r.o });
  S.miss = {};
  S.blocked = !r.ok && /overwritten/.test(r.o);
  if (!r.ok) {
    S.show = 1;
    return say(
      S,
      'Git says no.',
      r.o.charAt(0).toUpperCase() + r.o.slice(1) + (/[.?!"]$/.test(r.o) ? '' : '.'),
      'bad',
    );
  }
  S.used[r.v] = (S.used[r.v] || 0) + 1;
  S.fx = { commit: 'save', reset: 'rewind', merge: r.conf ? 'alarm' : 'join' }[r.v] || 'tap';
  say(S, ...(RESULT[r.v] || ['', '']));
  if (r.v === 'switch') say(S, `You are in ${S.on} now.`, '');
  if (r.abort) say(S, 'As if nothing happened.', 'Calling a merge off is always allowed.');
  S.J.on?.(S, r);
  advance(S);
}

// After being caught: back to the last checkpoint, with the next move shown.
function retry(S) {
  S.st = 'play';
  say(S, '', '');
  if (S.J.again) S.J.again(S);
  else undo(S);
  while (S.step > 0 && !S.J.steps[S.step].checkpoint) S.step--;
  advance(S);
  S.show = 1;
}

// Has the player met this command before? Then, on a "your turn" step, they fill
// in the missing word once. After that it is a button again.
const practised = (S, verb) =>
  (S.used[verb] || HEISTS.slice(0, S.j).some((h) => h.teach.includes(verb))) && !S.filled[verb];

export { fresh, begin, view, change, settle, choices, doIt, run, retry, practised, unst, hd };
