// Plays every heist to the end without a browser, wrong turns included, so a
// story change that makes a heist impossible to finish fails here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fresh, actions, run, choices, settle } from '../src/game.js';
import { hd, hist, unst } from '../src/git.js';
import { HEISTS } from '../src/heists/index.js';

const open = (name) => fresh(HEISTS.findIndex((h) => h.n === name));

// 'git ...'     runs a command
// 'file=value'  changes a file, or settles it during a conflict
// '! text'      checks that you were just caught, with this title
// anything else presses the button whose label contains it
const play = (S, ...steps) => {
  for (const s of steps) {
    const file = s.match(/^(\w+)=(.+)$/);
    if (s.startsWith('git ')) run(S, s);
    else if (s.startsWith('! ')) {
      assert.equal(S.st, 'caught', `expected "${s}", got "${S.t}"`);
      assert.match(S.t, new RegExp(s.slice(2)));
    } else if (file) {
      const [, k, v] = file;
      assert.ok(k in S.w, `no file called ${k}`);
      if (S.conf) settle(S, k, v);
      else {
        S.w[k] = v;
        S.J.edit(S, k);
      }
    } else {
      const a = actions(S).find((a) => !a.c && a.l.includes(s));
      assert.ok(a, `"${s}" is not offered after "${S.t}"`);
      a.f();
    }
  }
  return S;
};
const won = (S) => assert.equal(S.st, 'won', `${S.t} ${S.m}`);
const refused = (S, cmd, why) => {
  run(S, cmd);
  assert.match(S.log.at(-1).o, why);
};

test('the corner shop: the order of your saves matters', () => {
  const S = open('The corner shop');
  play(S, 'sign=off', 'git status', 'door=unlocked', 'git add .', 'git commit -m "both"', '! Clunk', 'Hide');
  play(S, 'git restore --staged .', 'git add sign.txt', 'git commit -m "sign off"', 'git commit -am "door"');
  play(S, 'Walk in', '! Ding-dong', 'Hide', 'chime=quiet', 'git commit -am "quiet"', 'Walk in');
  won(S);
});

test('the bakery: keep the useful change, put back the rest', () => {
  const S = play(open('The bakery'), 'mixer=on', 'Shoo', 'git diff');
  play(S, 'git add oven.txt', 'git commit -m "oven"', '! 9,000', 'Hide');
  play(S, 'git restore oven.txt sprinklers.txt', 'git commit -am "mixer and door"', 'Sneak');
  won(S);
});

test('the safe: it always opens, and never on the first guess', () => {
  for (let n = 0; n < 50; n++) {
    const S = play(open('The safe'), 'git log');
    let alarms = 0;
    for (const [dial, guesses] of [
      ['dial1', n % 2 ? ['star', 'moon'] : ['moon', 'star']],
      ['dial2', ['crown', 'star']],
      ['dial3', ['moon', 'star']],
    ]) {
      const order = dial === 'dial3' ? [S.w.dial1] : guesses;
      for (const v of order) {
        play(S, `${dial}=${v}`, 'git commit -am "try"');
        if (S.st !== 'alarm') break;
        alarms++;
        play(S, 'git reset --hard HEAD~1');
      }
    }
    play(S, 'Take');
    won(S);
    assert.ok(alarms >= 1, 'reset should be needed at least once');
  }
});

test('the townhouse: mistakes in a copy are free', () => {
  const S = play(open('The townhouse'), 'robot=clean', 'git commit -am "x"', '! war on the vacuum', 'Hide');
  play(S, 'robot=dock', 'git switch -c test', 'robot=clean', 'git commit -am "x"');
  assert.equal(S.st, 'play');
  play(
    S,
    'git switch main',
    'feeder=drop',
    'window=open',
    'git commit -am "food"',
    'Climb in',
    '! comes down',
  );
  play(S, 'Hide', 'lights=off', 'git commit -am "dark"', 'Climb in');
  won(S);
});

test('the townhouse: a finished branch can be merged instead', () => {
  const S = play(open('The townhouse'), 'git switch -c mine', 'lights=off', 'feeder=drop', 'window=open');
  play(S, 'git commit -am "plan"', 'git switch main', 'git merge mine', 'Climb in');
  won(S);
  assert.equal(S.n, 0);
});

test('the museum: both halves, in the right order', () => {
  const S = play(open('The museum'), 'git branch', 'git switch -c guard');
  play(S, 'radio=lullaby', 'heating=warm', 'coffee=off', 'git commit -am "sleepy"', 'git switch main');
  play(S, 'git merge lasers', '! laser panel', 'Hide', 'git merge guard', 'git merge lasers', 'Take');
  won(S);
});

test('the jewellery shop: every wrong choice is noticed', () => {
  const S = play(open('The jewellery shop'), 'git switch main', 'git merge plan');
  const save = ['git add .', 'git commit -m "Merge plan"'];
  const both = 'Fixed the door. Nothing to report.';
  assert.deepEqual(Object.keys(S.conf.f), ['patrol', 'door', 'logbook']);
  refused(S, 'git commit -m "too soon"', /both versions/);
  play(S, 'patrol=never', 'door=unlocked', `logbook=${both}`, ...save, '! never wrote', 'Hide');
  play(S, 'patrol=23:00', 'logbook=Nothing to report.', ...save, '! my line', 'Hide');
  play(S, 'logbook=Fixed the door.', ...save, '! phone rings', 'Hide');
  play(S, `logbook=${both}`, 'door=double-locked', ...save, '! rattle', 'Hide');
  play(S, 'door=unlocked', ...save, 'Take');
  won(S);
});

test('the jewellery shop: settling it on your own branch works too', () => {
  const S = play(open('The jewellery shop'), 'git merge main', 'patrol=23:00', 'door=unlocked');
  play(S, 'logbook=Fixed the door. Nothing to report.', 'git add .', 'git commit -m "settled"');
  play(S, 'git switch main', 'git merge plan', 'Take');
  won(S);
});

test('every heist can draw itself on every step of its history', () => {
  HEISTS.forEach((h, j) => {
    const S = fresh(j);
    for (const c of Object.values(S.all)) assert.match(h.scene(S, c.w, {}), /^<svg[\s\S]*<\/svg>$/);
  });
});

test('the museum: a conflict you cause yourself can be settled', () => {
  const S = play(open('The museum'), 'git branch', 'git switch -c guard', 'radio=lullaby', 'heating=warm');
  play(S, 'coffee=off', 'git commit -am "sleepy"', 'git switch main', 'radio=rock', 'git commit -am "dance"');
  play(S, 'git merge guard');
  assert.deepEqual(
    choices(S, 'radio').map((c) => c[1]),
    ['rock', 'lullaby'],
  );
  play(S, 'radio=lullaby', 'git add .', 'git commit -m "settled"', 'git merge lasers', 'Take');
  won(S);
});

test('getting caught on a branch of your own in an Easy heist', () => {
  const S = play(
    open('The corner shop'),
    'git switch -c mine',
    'door=unlocked',
    'git commit -am "door"',
    '! Clunk',
    'Hide',
  );
  assert.equal(S.on, 'mine');
  assert.equal(hd(S).w.door, 'locked');
});

// Presses, changes and types things at random. Nothing may crash, and there
// must always be something left to do.
test('a player who tries everything never gets stuck', () => {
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
      'git reset --hard HEAD~1',
      'git reset --hard HEAD',
      'git branch',
      'git branch ' + branch,
      'git switch ' + branch,
      'git switch -c ' + branch,
      'git merge ' + branch,
      'git merge --abort',
      'git dance',
    ]);
  };
  const wins = new Set();
  for (let game = 0; game < 1200; game++) {
    const S = fresh(game % HEISTS.length);
    const typing = game % 3 === 0;
    const trail = [];
    try {
      for (let n = 0; n < 70 && S.st !== 'won'; n++) {
        const offered = actions(S);
        const moves = offered.map((a) => () => (trail.push(a.c || a.l), a.c ? run(S, a.c) : a.f()));
        if (S.conf)
          for (const k of Object.keys(S.conf.f))
            for (const [, v] of choices(S, k)) moves.push(() => (trail.push(`${k}=${v}`), settle(S, k, v)));
        else if (S.st === 'play' && S.ph !== 1)
          for (const [k, values] of Object.entries(S.J.opts))
            for (const v of values)
              if (v !== S.w[k])
                moves.push(() => {
                  trail.push(`${k}=${v}`);
                  S.w[k] = v;
                  if (S.dif) S.dif = unst(S).map((k) => [k, S.idx[k], S.w[k]]);
                  S.J.edit(S, k);
                });
        if (typing && S.st !== 'caught' && S.ph !== 1)
          for (let i = 0; i < 3; i++) moves.push(() => (trail.push(typed(S)), run(S, trail.at(-1))));
        // the alarm shows a way back next to each earlier save
        if (S.st === 'alarm')
          for (const c of hist(S).slice(1, 4))
            moves.push(() => (trail.push('reset ' + c.id), run(S, 'git reset --hard ' + c.id)));
        assert.ok(moves.length, 'nothing left to do');
        pick(moves)();
        assert.ok(S.t, 'no message');
        for (const id of Object.values(S.br)) S.J.scene(S, S.all[id].w, {});
        S.J.scene(S, hd(S).w, { caught: S.st === 'caught', won: S.st === 'won', inside: S.ins });
      }
    } catch (e) {
      e.message += `\nin ${S.J.n}, game ${game}: ${trail.slice(-12).join(' ; ')}`;
      throw e;
    }
    if (S.st === 'won') wins.add(S.J.n);
  }
  assert.deepEqual([...wins].sort(), HEISTS.map((h) => h.n).sort());
});
