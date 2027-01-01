// Plays every job to the end without a browser, so a story change that makes a
// job impossible to finish fails here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fresh, actions, run } from '../src/game.js';

const act = (S, label) => {
  const a = actions(S).find(a => !a.c && a.l.includes(label));
  assert.ok(a, `"${label}" is not offered. Offered: ${actions(S).map(a => a.c || a.l).join(' | ')}`);
  a.f();
};
// 'git ...' runs a command, anything else presses a room button
const play = (S, steps) => { for (const s of steps) s.startsWith('git ') ? run(S, s) : act(S, s); return S; };
const last = S => S.log.at(-1).o;

test('the safe: freeze after each dial and it always opens', () => {
  for (let n = 0; n < 50; n++) {
    const S = fresh(0);
    for (let i = 0; S.st !== 'won'; i++) {
      assert.ok(i < 60, 'never opened');
      const A = actions(S), freeze = A.find(a => a.c);
      if (freeze) run(S, freeze.c); else (A.find(a => a.known) || A.find(a => !a.off)).f();
    }
    assert.ok(S.n >= 2, 'the alarm should go off before and after learning commit');
  }
});

test('the museum: two nights, a conflict and a diamond', () => {
  const S = play(fresh(1), ['cocoa', 'cat loose']);
  assert.equal(S.st, 'caught');
  play(S, ['git reset --hard', 'git switch -c plan-b', 'cat loose', 'git commit -am "alarm off"', 'git switch main', 'cocoa', 'git commit -am "got the key"', 'git merge plan-b']);
  assert.equal(S.conf.k, 'guard');
  play(S, ['asleep', 'Take the diamond']);
  assert.equal(S.st, 'won');
});

test('the gala: unfinished work follows you unless you stash it', () => {
  const S = play(fresh(2), ['first screw', 'next screw', 'git switch waiter']);
  assert.equal(S.st, 'caught');
  play(S, ['git reset --hard', 'git switch thief', 'first screw', 'next screw', 'git stash', 'git switch waiter', 'lemonade', 'git commit -am "served"', 'git switch thief', 'git stash pop', 'next screw', 'next screw', 'Take the painting']);
  assert.equal(S.st, 'won');
});

test('the getaway: reset loses good work, revert keeps it', () => {
  const S = play(fresh(3), ['Drive', 'Try again', 'git log --oneline', 'git show e5d2', 'git reset --hard c37b', 'Drive']);
  assert.equal(S.st, 'oops');
  play(S, ['Try again', 'git reset --hard b6c4', 'git revert e5d2', 'Drive']);
  assert.equal(S.st, 'won');
});

test('the bank: a push is rejected until you pull', () => {
  const S = play(fresh(4), ['Photograph the camera', 'git commit -am "camera"', 'git push', 'git pull', 'Walk', 'Photograph the keypad', 'git commit -am "keypad"', 'git push']);
  assert.match(last(S), /rejected/);
  play(S, ['git pull', 'git push', 'git pull', 'Open the vault']);
  assert.equal(S.st, 'won');
});

test('the casino: works whichever order you do it in', () => {
  play(fresh(5), ['dance', 'git commit -m badge', 'git switch -c plan-b a1f0', 'fuse', 'git commit -m dark', 'git switch main', 'git merge plan-b', 'dancing', 'git pull', 'Enter', 'git commit -m crown', 'git push'])
    .st === 'won' || assert.fail('main first');
  play(fresh(5), ['git pull', 'dance', 'git commit -m badge', 'git checkout -b plan-b a1f0', 'fuse', 'git commit -m dark', 'git merge main', 'fuse', 'git switch main', 'git merge plan-b', 'Enter', 'git commit -m crown', 'git push'])
    .st === 'won' || assert.fail('pull first');
});

test('git says no when the real one would', () => {
  const S = fresh(1);
  for (const [cmd, why] of [['commit -m x', /Start with "git"/], ['git comit', /not a command/], ['git commit -am "x"', /nothing to commit/], ['git switch nope', /no branch/], ['git push', /No remote/]]) {
    run(S, cmd);
    assert.match(last(S), why);
  }
  play(S, ['git switch -c plan-b', 'cat loose', 'git commit -am "alarm off"', 'git switch main', 'cocoa', 'git switch plan-b']);
  assert.match(last(S), /overwritten/);
  assert.equal(S.on, 'main');
});
