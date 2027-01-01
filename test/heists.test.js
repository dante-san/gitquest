// Plays the heists without a browser, by typing. The first tests are the promise
// the game makes: whoever does what the card asks gets to the end.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fresh, begin, view, hint, type, save, close, retry, learned } from '../src/game.js';
import { text, complete } from '../src/shell.js';
import { MANUAL, entry } from '../src/manual.js';
import { HEISTS } from '../src/heists/index.js';
import { hd } from '../src/git.js';

const open = (name) => {
  const S = fresh(HEISTS.findIndex((h) => h.n === name));
  begin(S);
  return S;
};
const at = (S) => `${S.J.n}, step ${S.step + 1}: ${view(S).t}`;
const out = (S) => S.log.at(-1).o || '';
const edit = (S, k, body) => {
  type(S, `nano ${k}.txt`);
  assert.ok(S.ed, `nano ${k}.txt did not open: ${out(S)}`);
  return save(S, body);
};

// do the move the hints lead to
const follow = (S) => {
  if (S.st === 'caught') return retry(S);
  if (S.ed) close(S);
  const b = view(S).best;
  if (b.c) type(S, b.c);
  else assert.ok(edit(S, b.k, b.v), S.ed?.err);
};
const until = (S, goal) => {
  for (let n = 0; !goal(S); n++) {
    assert.ok(n < 60, 'going round in circles at ' + at(S));
    follow(S);
    assert.ok(!S.log.at(-1)?.bad, `${out(S)} (${at(S)})`);
  }
  return S;
};
const finish = (S) => until(S, () => S.st === 'won');
const step = (S, title) => until(S, () => view(S).t.includes(title));

test('doing what the card asks finishes every heist, and never gets you caught', () => {
  for (let game = 0; game < 20; game++)
    for (const h of HEISTS) {
      const S = finish(open(h.n));
      if (h.host === 'safe') assert.ok(S.n >= 1, 'the safe has to ring once, to teach reset');
      else assert.equal(S.n, 0, h.n);
    }
});

test('every step explains itself, never gives the answer away, and has hints that do', () => {
  for (const h of HEISTS) {
    assert.ok(h.goal && h.intro && h.clue && h.win && h.found, h.n);
    const S = open(h.n);
    while (S.st !== 'won') {
      const V = view(S);
      assert.ok(V.t && V.m, at(S));
      assert.ok(V.m.length < 260, 'too much text at ' + at(S));
      const line = V.best.c || `nano ${V.best.k}.txt`;
      if (line.split(' ').length > 2) assert.ok(!V.m.includes(line), 'the answer is in the text at ' + at(S));
      assert.ok(hint(S, V).at(-1).includes(line), 'no exact hint at ' + at(S));
      follow(S);
    }
  }
});

test('a command is explained before the player needs it', () => {
  for (const h of HEISTS) {
    const S = open(h.n);
    while (S.st !== 'won') {
      const V = view(S);
      const need = entry(V.best.c || 'nano x');
      if (V.best.c !== 'shoo')
        assert.ok(
          [...learned(S), ...(V.teach || [])].includes(need),
          `${need} is not taught before ${at(S)}`,
        );
      follow(S);
    }
  }
  for (const s of HEISTS.flatMap((h) => h.steps)) for (const k of s.teach || []) assert.ok(MANUAL[k], k);
});

test('each heist leads to the next one', () => {
  HEISTS.slice(1).forEach((h, i) => {
    const words = { 'corner-shop': 'shop', jeweller: 'jeweller' };
    assert.match(HEISTS[i].found.toLowerCase(), new RegExp(words[h.host] || h.host), h.n);
    assert.match(h.clue.toLowerCase(), new RegExp(h.host), h.n);
  });
});

test('the terminal helps with small mistakes, and does nothing by itself', () => {
  const S = open('The corner shop');
  const says = (line, re) => {
    type(S, line);
    assert.match(out(S), re, line);
  };
  says('git status', /Log in first/);
  says('ssh bakery', /no computer/);
  says('SSH corner-shop', /control box/);
  says('ls', /sign\.txt/);
  says('cat sign', /Did you mean sign\.txt/);
  says('cat sign.txt', /power = on/);
  says('status', /git status/);
  says('git comit -m "x"', /git commit/);
  says('gti status', /git/);
  says('git push', /later heist/);
  says('git add sign', /Did you mean sign\.txt/);
  says('git commit -m lights off', /quotes/);
  type(S, 'exit');
  assert.equal(S.st, 'play');
  assert.match(S.t, /Not yet/);
  type(S, 'echo "power = off" > sign.txt');
  assert.equal(S.w.sign, 'off');
  says('git diff', /- power = on\n\+ power = off/);
  type(S, 'git commit -m “off”'); // nothing added yet
  assert.match(out(S), /git add/);
  assert.equal(hd(S).w.sign, 'on');
  assert.equal(complete(S, 'git add si'), 'git add sign.txt ');
  assert.equal(complete(S, 'git sta'), 'git status ');
  finish(S);
});

test('the editor says what is wrong with a file', () => {
  const S = open('The corner shop');
  type(S, 'ssh corner-shop');
  for (const [body, re] of [
    ['power = of', /doesn't understand "of"/],
    ['', /empty/],
    ['power = on\npower = off', /2 lines/],
    ['light = off', /start with "power = "/],
  ]) {
    assert.equal(edit(S, 'sign', body), false);
    assert.match(S.ed.err, re);
    close(S);
  }
  assert.ok(edit(S, 'sign', '# my own comment\n Power: "OFF"'));
  assert.equal(S.w.sign, 'off');
});

test("the bakery: saving the cat's bad changes gets you caught, after a warning", () => {
  const S = step(open('The bakery'), 'keep two');
  type(S, 'git add .');
  assert.match(S.t, /sure/);
  type(S, 'git commit -m "oops"');
  assert.equal(S.st, 'caught');
  retry(S);
  assert.match(view(S).t, /keep two/);
  finish(S);
});

test('the townhouse: barking is free on your branch, and not in the real house', () => {
  const S = step(open('The townhouse'), 'dog hates');
  edit(S, 'robot', 'clean');
  type(S, 'git commit -am "vacuum"');
  assert.equal(S.st, 'play');
  type(S, 'git switch main');
  type(S, 'git merge test');
  assert.equal(S.st, 'caught');
  finish(S);
});

test('the museum: the order of the merges matters, and Mina keeps her files', () => {
  const S = step(open('The museum'), 'Which half');
  type(S, 'nano lasers.txt');
  assert.match(out(S), /Mina/);
  type(S, 'git merge lasers');
  assert.equal(S.st, 'caught');
  finish(S);
  assert.equal(S.n, 1);
});

test('the jeweller: every wrong answer is noticed, and only that one is asked again', () => {
  for (const [file, value] of [
    ['patrol', 'time = never'],
    ['door', 'lock = double-locked'],
    ['logbook', 'Fixed the door.'],
    ['logbook', 'Nothing to report.'],
  ]) {
    const S = step(open('The jewellery shop'), 'Conflict 1');
    until(S, () => view(S).best.k === file);
    assert.match(text(S, file), /<<<<<<< main\n.*\n=======\n.*\n>>>>>>> plan/);
    assert.equal(edit(S, file, text(S, file)), false, 'the markers have to go');
    assert.ok(save(S, value));
    until(S, () => S.st !== 'play');
    assert.equal(S.st, 'caught', `${file}: ${value}`);
    retry(S);
    assert.equal(view(S).best.k, file);
    finish(S);
  }
});

test('the jeweller: settling it on your own branch works too', () => {
  const S = open('The jewellery shop');
  type(S, 'ssh jeweller');
  type(S, 'git merge main');
  edit(S, 'patrol', '23:00');
  edit(S, 'door', 'unlocked');
  edit(S, 'logbook', 'Nothing to report.\nFixed the door.');
  type(S, 'git add .');
  type(S, 'git commit -m "settled"');
  finish(S);
});

// Types and edits at random, then does what the card asks. Nothing may crash,
// and no mess may be impossible to get out of.
const games = (from, to) => () => {
  let seed = from + 7;
  const pick = (list) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return list[Math.floor((seed / 2 ** 32) * list.length)];
  };
  const line = (S) => {
    const file = pick(Object.keys(S.w)) + '.txt';
    const b = pick([...Object.keys(S.br), 'mine', 'other']);
    return pick(
      `git status;git add .;git add ${file};git commit -m "x";git commit -am "x";git diff;git log;git restore ${file};git restore --staged ${file};git restore .;git branch;git branch ${b};git switch ${b};git switch -c ${b};git checkout ${b};git merge ${b};git merge --abort;git reset --hard HEAD;git reset --hard HEAD~1;git dance;ls;cat ${file};nano ${file};exit;help;clear;echo on > ${file};ssh ${S.J.host};git;<b>`.split(
        ';',
      ),
    );
  };
  for (let game = from; game < to; game++) {
    const S = fresh(game % HEISTS.length, game % 2);
    const trail = [];
    begin(S);
    try {
      for (let n = 0; n < 40 && S.st !== 'won'; n++) {
        if (S.st === 'caught') retry(S);
        else if (S.ed) {
          const { vals } = S.J.files[S.ed.k];
          const body = pick([
            S.ed.text,
            '',
            'junk = 1',
            ...(Array.isArray(vals) ? vals : ['180', '9000', 'Some text.']),
          ]);
          trail.push(`[${S.ed.k}: ${body}]`);
          if (!save(S, body)) close(S);
        } else if (pick([0, 0, 1])) {
          trail.push('follow ' + JSON.stringify(view(S).best));
          follow(S);
        } else {
          trail.push(line(S));
          type(S, trail.at(-1));
        }
        for (const id of Object.values(S.br)) S.J.scene(S, S.all[id].w, {});
        if (S.st === 'play' || S.st === 'alarm') assert.ok(hint(S, view(S)).length);
      }
      for (let n = 0; S.st !== 'won'; n++) {
        assert.ok(n < 60, 'the steps go round in circles at ' + at(S));
        follow(S);
      }
    } catch (e) {
      e.message += `\nin ${S.J.n}, game ${game}: ${trail.slice(-14).join(' ; ')}\n${out(S)} ${S.t} ${S.m}`;
      throw e;
    }
  }
};
for (let i = 0; i < 4; i++)
  test(
    `whatever a player types first, the card still leads to the end, part ${i + 1}`,
    games(i * 600, i * 600 + 600),
  );
