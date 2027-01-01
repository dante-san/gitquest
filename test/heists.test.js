// Plays the heists without a browser. The first tests are the promise the game
// makes: whoever just follows the steps gets to the end.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fresh, begin, view, change, settle, choices, doIt, run, retry } from '../src/game.js';
import { HEISTS } from '../src/heists/index.js';
import { hd, hist } from '../src/git.js';

const open = (name, type) => {
  const S = fresh(
    HEISTS.findIndex((h) => h.n === name),
    type,
  );
  begin(S);
  return S;
};
const stepName = (S) => `${S.J.n}, step ${S.step + 1}: ${view(S).t}`;

// do the move the game points at
const follow = (S) => {
  if (S.st === 'caught') return retry(S);
  const b = view(S).best;
  if (b.c) run(S, b.c);
  else if (b.pick) settle(S, b.pick, b.v ?? choices(S, b.pick)[0][1]);
  else if (b.a) doIt(S, b);
  else change(S, b.k, b.v ?? b.vs.find((v) => v !== S.w[b.k] && !S.bads?.[b.k + v]));
};
const finish = (S) => {
  for (let n = 0; S.st !== 'won'; n++) {
    assert.ok(n < 60, 'going round in circles at ' + stepName(S));
    follow(S);
    assert.notEqual(S.t, 'Git says no.', `${S.m} (${S.J.n}, step ${S.step + 1})`);
  }
  return S;
};
const until = (S, title) => {
  for (let n = 0; !view(S).t.includes(title); n++) {
    assert.ok(n < 60, `never reached "${title}"`);
    follow(S);
  }
  return S;
};

test('following the steps finishes every heist, and never gets you caught', () => {
  for (let game = 0; game < 20; game++)
    HEISTS.forEach((h, j) => {
      const S = fresh(j, game % 2);
      begin(S);
      finish(S);
      if (!h.dials) assert.equal(S.n, 0, h.n);
      else assert.ok(S.n >= 1, 'the safe has to ring once, to teach reset');
    });
});

test('every step says what to do and why, and a guided step has one thing to press', () => {
  HEISTS.forEach((h, j) => {
    const S = fresh(j);
    assert.ok(h.goal && h.intro);
    begin(S);
    while (S.st !== 'won') {
      const v = view(S);
      assert.ok(v.t && v.m, stepName(S));
      assert.ok(v.controls.length && v.best, stepName(S));
      if (!v.free) assert.equal(v.controls.length, 1, stepName(S));
      assert.ok(v.m.length < 230, `too much text at ${stepName(S)}`);
      follow(S);
    }
  });
});

test("the bakery: saving the cat's bad changes gets you caught, after a warning", () => {
  const S = until(open('The bakery'), 'Keep the two good');
  run(S, 'git add oven.txt');
  assert.match(S.t, /sure/);
  run(S, 'git restore sprinklers.txt');
  run(S, 'git add .');
  run(S, 'git commit -m "oops"');
  assert.equal(S.st, 'caught');
  retry(S);
  assert.match(view(S).t, /Keep the two good/);
  finish(S);
});

test('the townhouse: a mistake in the copy is free, in the real house it is not', () => {
  const S = until(open('The townhouse'), 'find a plan');
  change(S, 'robot', 'dock');
  change(S, 'lights', 'off');
  run(S, 'git commit -am "dark"');
  assert.equal(S.st, 'play');
  until(S, 'do it for real');
  change(S, 'lights', 'off');
  run(S, 'git commit -am "dark"');
  assert.equal(S.st, 'caught');
  finish(S);
});

test('the museum: the order of the merges matters', () => {
  const S = until(open('The museum'), 'Which half');
  run(S, 'git merge lasers');
  assert.equal(S.st, 'caught');
  finish(S);
  assert.equal(S.n, 1);
});

test('the jewellery shop: every wrong answer is noticed, and only that one is asked again', () => {
  for (const [file, value] of [
    ['patrol', 'never'],
    ['door', 'double-locked'],
    ['logbook', 'Fixed the door.'],
    ['logbook', 'Nothing to report.'],
  ]) {
    const S = until(open('The jewellery shop'), 'When does the guard');
    while (view(S).best.pick !== file) follow(S);
    settle(S, file, value);
    while (S.st === 'play') follow(S);
    assert.equal(S.st, 'caught', `${file}=${value}`);
    retry(S);
    assert.equal(view(S).best.pick, file);
    finish(S);
  }
});

test('the jewellery shop: settling it on your own branch works too', () => {
  const S = open('The jewellery shop', 1);
  run(S, 'git merge main');
  settle(S, 'patrol', '23:00');
  settle(S, 'door', 'unlocked');
  settle(S, 'logbook', 'Fixed the door. Nothing to report.');
  run(S, 'git add .');
  run(S, 'git commit -m "settled"');
  finish(S);
});

test('getting caught or lost on a branch of your own', () => {
  const S = open('The corner shop', 1);
  run(S, 'git switch -c mine');
  finish(S);
  const T = until(open('The museum', 1), 'Which half');
  run(T, 'git switch lasers');
  assert.match(view(T).t, /wrong place/);
  finish(T);
});

// Presses, changes and types things at random, then follows the steps to the
// end. Nothing may crash, and no mess may be impossible to get out of.
test('whatever a player does first, the steps still lead to the end', () => {
  let seed = 7;
  const pick = (list) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return list[Math.floor((seed / 2 ** 32) * list.length)];
  };
  const typed = (S) => {
    const file = pick(Object.keys(S.w)) + '.txt';
    const branch = pick([...Object.keys(S.br), 'mine', 'other']);
    return pick([
      'git status',
      'git add .',
      'git add ' + file,
      'git commit -m "x"',
      'git commit -am "x"',
      'git diff',
      'git log',
      'git restore ' + file,
      'git restore --staged ' + file,
      'git branch',
      'git branch ' + branch,
      'git switch ' + branch,
      'git switch -c ' + branch,
      'git merge ' + branch,
      'git merge --abort',
      'git reset --hard HEAD',
      'git dance',
    ]);
  };
  for (let game = 0; game < 1200; game++) {
    const typing = game % 3 === 0;
    const S = fresh(game % HEISTS.length, typing);
    const trail = [];
    const log = (what, f) => () => (trail.push(what), f());
    begin(S);
    try {
      for (let n = 0; n < 40 && S.st !== 'won'; n++) {
        const moves = [];
        if (S.st === 'caught') moves.push(log('retry', () => retry(S)));
        else
          for (const c of view(S).controls) {
            if (c.c) moves.push(log(c.c, () => run(S, c.c)));
            if (c.a) moves.push(log(c.a, () => doIt(S, c)));
            if (c.pick)
              for (const [, v] of choices(S, c.pick))
                moves.push(log(`${c.pick}=${v}`, () => settle(S, c.pick, v)));
            if (c.k)
              for (const v of c.vs || S.J.opts[c.k]) moves.push(log(`${c.k}=${v}`, () => change(S, c.k, v)));
            if (c.row)
              for (const line of [
                `git add ${c.row}.txt`,
                `git restore ${c.row}.txt`,
                `git restore --staged ${c.row}.txt`,
              ])
                moves.push(log(line, () => run(S, line)));
          }
        assert.ok(moves.length, 'nothing to press');
        if (typing && S.st !== 'caught' && S.ph !== 1)
          for (let i = 0; i < 3; i++) {
            const line = typed(S);
            moves.push(log(line, () => run(S, line)));
          }
        pick(moves)();
        for (const id of Object.values(S.br)) S.J.scene(S, S.all[id].w, {});
      }
      // now be good
      for (let n = 0; S.st !== 'won'; n++) {
        trail.push('follow');
        assert.ok(n < 60, 'the steps go round in circles at ' + stepName(S));
        follow(S);
      }
      assert.ok(hd(S) && hist(S).length);
    } catch (e) {
      e.message += `\nin ${S.J.n}, game ${game}: ${trail
        .filter((t) => t !== 'follow')
        .slice(-14)
        .join(' ; ')}\n${S.t} ${S.m}`;
      throw e;
    }
  }
});
