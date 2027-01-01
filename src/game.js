// Ties a heist to the Git engine: a new game, what you can do now, running a command.

import { git } from './git.js';
import { HEISTS } from './heists/index.js';
import { say } from './heists/story.js';

const fresh = (j, type) => {
  const s = { j, type: type ? 1 : 0, k: 0, st: 'play', n: 0, log: [], hint: 0, miss: {}, used: {} };
  Object.defineProperty(s, 'J', { value: HEISTS[j] });
  HEISTS[j].start(s);
  return s;
};

function actions(S) {
  const J = S.J;
  if (S.st == 'won') return [];
  if (S.st == 'caught')
    return [
      {
        l: 'Hide and try again',
        f() {
          S.st = 'play';
          J.again(S);
        },
      },
    ];
  if (S.conf) return conflictActions(S);
  return [...J.git(S), ...(S.st == 'alarm' ? [] : J.acts(S))];
}

// A conflict can happen in any heist with branches, so it is handled here. A
// heist can add its own buttons (picks), advice (tip) and story (on).
function conflictActions(S) {
  const files = Object.values(S.conf.f),
    A = [];
  if (files.every((x) => x.added))
    A.push({
      c: `git commit -m "Merge ${S.conf.b}"`,
      l:
        S.on == 'main'
          ? `Save the merge, and the real ${S.J.place || 'place'} obeys`
          : 'Save the merge in your copy',
    });
  else if (files.every((x) => x.pick != null)) A.push({ c: 'git add .', l: 'Mark them all as settled' });
  A.push({ c: 'git merge --abort', l: 'Call it off for now', alt: 1 });
  return A;
}
// the answers offered for one file: [label, value]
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
  const n = Object.values(S.conf.f).filter((x) => x.pick == null).length;
  say(
    S,
    n ? `${n} left to settle.` : 'All settled.',
    n
      ? 'Read both versions. Yours is not always the right one.'
      : 'Tell Git you are happy with this, then save.',
  );
}
const conflictStory = (S, r) => {
  if (r.conf) {
    const names = Object.keys(S.conf.f).join(' and ');
    say(
      S,
      'Two answers to one question.',
      `You changed ${names} here and in ${S.conf.b}, in different ways, and Git won't guess which you meant. The top one is from ${S.on}, the bottom one from ${S.conf.b}. You decide.`,
    );
  } else if (r.abort)
    say(S, 'As if nothing happened.', 'Calling it off is always allowed. Merge again when you are ready.');
  else if (r.v == 'add') say(S, 'Settled.', 'Git is happy. Save it to finish the merge.');
};

function run(S, c) {
  const b = S.on,
    id = S.br[b],
    r = git(S, c);
  if (S.br[b] != id) S.back = { b, id }; // so the owner can put it back
  S.log.push({ c, o: r.o });
  S.hint = 0;
  S.miss = {};
  if (!r.ok)
    return say(
      S,
      'Git says no.',
      r.o.charAt(0).toUpperCase() + r.o.slice(1) + (/[.?!"]$/.test(r.o) ? '' : '.'),
    );
  S.used[r.v] = (S.used[r.v] || 0) + 1;
  S.fx =
    {
      commit: 'freeze',
      reset: 'rewind',
      restore: 'click',
      add: 'click',
      switch: 'tap',
      merge: r.conf ? 'alarm' : 'join',
    }[r.v] || 'tap';
  if (!S.J.picks && (r.conf || r.abort || (S.conf && r.v == 'add'))) return conflictStory(S, r);
  S.J.on(S, r);
}

export { fresh, actions, run, choices, settle };
