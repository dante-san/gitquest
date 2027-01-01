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
  return [...J.git(S), ...(S.st == 'alarm' ? [] : J.acts(S))];
}
function run(S, c) {
  const was = S.br.main,
    r = git(S, c);
  if (S.br.main != was) S.back = was;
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
  S.J.on(S, r);
}

export { fresh, actions, run };
