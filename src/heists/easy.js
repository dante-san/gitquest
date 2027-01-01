// Easy: change one thing, save it, undo a mistake.

import { hd, stg, unst, hist } from '../git.js';
import { say, caught, win, begin, add, commit, commitAll, towards, has } from './story.js';
import { C, G, pearls } from '../art/parts.js';
import { jar, shop, cake, bakery, vault } from '../art/easy.js';

const cornerShop = {
  n: 'The corner shop',
  p: 'Turn off the lights and slip in.',
  place: 'shop',
  goal: 'Take the jar of sweets without being seen.',
  intro:
    'Everything in this shop is controlled by files: the sign, the door, the door chime. You have a copy of those files on your laptop. Change a file, save it with Git, and the shop does what it says.',
  teach: ['status', 'add', 'commit'],
  loot: G(0, 26, jar(1, 16), 0.8),
  scene: shop,
  label: { sign: 'Sign', door: 'Front door', chime: 'Door chime' },
  opts: { sign: ['on', 'off'], door: ['locked', 'unlocked'], chime: ['loud', 'quiet'] },
  start(S) {
    begin(S, { sign: 'on', door: 'locked', chime: 'loud' });
  },
  on(S, r) {
    const w = hd(S).w;
    if (r.v === 'status') {
      S.asked = 1;
      say(S, 'Git noticed.', 'The sign file is changed, but not saved.');
    }
    if (r.v === 'add') say(S, 'Ready to save.', 'The shop still has the old version.');
    if (r.v === 'commit') {
      if (r.ks.includes('chime') && w.chime === 'quiet')
        say(S, 'The chime goes quiet.', 'Sign off, door open, no chime. The way is clear.');
      else if (r.ks.includes('door') && w.door === 'unlocked')
        say(S, 'Click. The door is unlocked.', 'He is upstairs and heard nothing.');
      else if (r.ks.includes('sign') && w.sign === 'off')
        say(S, 'Lights out!', 'The owner goes upstairs to check the fuse box.');
    }
  },
  steps: [
    {
      t: 'Turn off the sign',
      m: 'The owner can see you in its light. The sign does whatever its file says, so change the file to off.',
      at: [206, 84, 'The sign'],
      now: () => [{ k: 'sign', v: 'off' }],
      done: (S) => S.w.sign === 'off',
    },
    {
      t: 'Ask Git what changed',
      m: "The sign is still on. That's normal: you only changed the file on your laptop. git status lists the changes you haven't saved yet.",
      at: [206, 84, 'Still on'],
      now: () => [{ c: 'git status', l: 'Show unsaved changes' }],
      done: (S) => S.asked || hd(S).w.sign === 'off',
    },
    {
      t: 'Choose what to save',
      m: 'git add picks a change for your next save. Here there is only one to pick.',
      now: (S) => [towards(S, { sign: 'off' })],
      done: (S) => S.idx.sign === 'off',
    },
    {
      t: 'Save it',
      m: 'git commit saves what you picked, with a short note about it. This is the moment the shop obeys.',
      at: [206, 84, 'Watch this'],
      now: (S) => [towards(S, { sign: 'off' })],
      done: (S) => hd(S).w.sign === 'off',
    },
    {
      t: 'Now unlock the door',
      m: 'The counter is empty. Same three moves as before: change it, add it, commit it.',
      at: [585, 290, 'The door'],
      now: () => [{ k: 'door', v: 'unlocked' }],
      done: (S) => S.w.door === 'unlocked',
    },
    {
      t: 'Choose it',
      m: 'You changed it. Now pick it for the next save.',
      now: (S) => [towards(S, { door: 'unlocked' })],
      done: (S) => S.idx.door === 'unlocked',
    },
    {
      t: 'Save it',
      m: 'One commit, and the lock opens.',
      at: [585, 290, 'Watch this'],
      now: (S) => [towards(S, { door: 'unlocked' })],
      done: (S) => hd(S).w.door === 'unlocked',
    },
    {
      free: 1,
      t: 'Your turn: silence the door chime',
      m: 'It rings when someone walks in. Use the same three moves. This time you fill in the Git words yourself.',
      at: [605, 186, 'The chime'],
      goals: (S) => [
        ['Change it to quiet', S.w.chime === 'quiet'],
        ['Add it', S.idx.chime === 'quiet'],
        ['Commit it', hd(S).w.chime === 'quiet'],
      ],
      now: (S) => [
        { k: 'chime', v: 'quiet' },
        ...(unst(S).length ? [add('chime')] : stg(S).length ? [commit(S)] : []),
      ],
      best: (S) => towards(S, { chime: 'quiet' }),
      done: (S) => hd(S).w.chime === 'quiet',
    },
    {
      t: 'Walk in',
      m: 'Nobody at the counter, and nothing to give you away.',
      at: [262, 265, 'The sweets'],
      now: () => [
        {
          a: 'Walk in and take the sweets',
          f: (S) =>
            win(
              S,
              'The sweets are yours!',
              'Change, add, commit. That is most of what anyone does with Git, every day.',
            ),
        },
      ],
    },
  ],
  real: [
    ['git status', "Shows what you changed but haven't saved yet."],
    ['git add', 'Picks which changes go into the next save.'],
    ['git commit', 'Saves them, with a note about what you did.'],
  ],
};

const GOOD = { mixer: 'on', backdoor: 'open' };
const CALM = { oven: '180', sprinklers: 'off' };
// in the order the player decides about them
const CHANGES = {
  mixer: 'Your change. The noise makes the baker turn around.',
  oven: 'The cat did this. It would set the bakery on fire.',
  sprinklers: 'The cat did this. Everything gets soaked, the cake too.',
  backdoor: 'The cat did this. And it is your way in.',
};
const theBakery = {
  n: 'The bakery',
  p: 'A cat walks over your keyboard.',
  place: 'bakery',
  goal: 'Take the cake while the baker looks the other way.',
  intro:
    'Same idea as the shop: the files on your laptop control the bakery, and nothing happens until you save. This time something goes wrong before you do. You will learn to check your changes first.',
  teach: ['diff', 'restore'],
  loot: G(0, 24, cake, 0.6),
  scene: bakery,
  label: { mixer: 'Mixer', oven: 'Oven', sprinklers: 'Sprinklers', backdoor: 'Back door' },
  opts: { mixer: ['off', 'on'], backdoor: ['locked', 'open'] },
  start(S) {
    begin(S, { mixer: 'off', oven: '180', sprinklers: 'off', backdoor: 'locked' });
  },
  edit(S, k, v) {
    if (k === 'mixer' && v === 'on' && !S.cat) {
      S.cat = 1;
      S.ph = 1;
      say(S, 'A cat walks over your keyboard!', 'Tap, tap, tap, tap.', 'bad');
    }
  },
  on(S, r) {
    if (r.v === 'diff') {
      S.dif = 1;
      say(S, 'Four files changed.', 'One of them was you.');
    }
    if (r.v === 'restore')
      say(S, r.staged ? 'Taken out of the next save.' : 'Put back, as if it never happened.');
    if (r.v === 'add') {
      const bad = r.ks.find((k) => k in CALM && S.idx[k] !== CALM[k]);
      if (bad) say(S, 'Are you sure?', `${CHANGES[bad]} If you save that, it happens.`, 'bad');
      else say(S, 'Ready to save.', '');
    }
    if (r.v === 'commit') {
      const w = hd(S).w;
      if (+w.oven > 300)
        return caught(
          S,
          '9,000 degrees!',
          'The oven roars, the room fills with smoke, and the baker finds you coughing at the back door. The oven was one of the changes to put back.',
        );
      if (w.sprinklers === 'on')
        return caught(
          S,
          'It is raining indoors!',
          'The cake melts, and a very wet baker looks straight at you. The sprinklers were one of the changes to put back.',
        );
      if (has(w, GOOD)) say(S, 'Whirrrr!', 'The baker turns to the mixer, and the back door swings open.');
    }
  },
  steps: [
    {
      t: 'Turn on the mixer',
      m: 'The baker never takes his eyes off the cake. A noisy mixer will make him turn around.',
      at: [262, 250, 'The mixer'],
      now: () => [{ k: 'mixer', v: 'on' }],
      done: (S) => S.w.mixer === 'on',
    },
    {
      t: 'Get the cat off your laptop',
      m: 'It typed something into your files, and you have no idea what.',
      now: () => [
        {
          a: 'Shoo!',
          f(S) {
            S.ph = 0;
            Object.assign(S.w, { oven: '9000', sprinklers: 'on', backdoor: 'open' });
            say(S, 'The cat leaves, very pleased with itself.');
          },
        },
      ],
      done: (S) => !S.ph,
    },
    {
      t: 'Look before you save',
      m: 'Nothing is saved yet, so the bakery is still fine. git diff shows every unsaved change: what it was, and what it is now.',
      now: () => [{ c: 'git diff', l: 'Show exactly what changed' }],
      done: (S) => S.dif,
    },
    {
      free: 1,
      checkpoint: 1,
      t: 'Keep the two good changes, undo the two bad ones',
      m: 'git add keeps a change for your next save. git restore puts the file back to how it was.',
      goals: (S) => [
        ['Oven and sprinklers put back', has(S.w, CALM) && has(S.idx, CALM)],
        ['Mixer and back door added', has(S.idx, GOOD)],
        ['Saved', has(hd(S).w, GOOD)],
      ],
      now: (S) => [
        ...Object.keys(CHANGES).map((k) => ({ row: k, m: CHANGES[k], bad: k in CALM })),
        ...(!unst(S).length && stg(S).length ? [commit(S)] : []),
      ],
      best(S) {
        for (const k in CHANGES) {
          const good = k in GOOD,
            want = good ? GOOD[k] : CALM[k];
          if (good && S.w[k] !== want) return { row: k, k, v: want };
          if (good && S.idx[k] !== want) return { row: k, c: `git add ${k}.txt` };
          if (!good && S.idx[k] !== want) return { row: k, c: `git restore --staged ${k}.txt` };
          if (!good && S.w[k] !== want) return { row: k, c: `git restore ${k}.txt` };
        }
        return commit(S);
      },
      done: (S) => has(hd(S).w, { ...GOOD, ...CALM }),
    },
    {
      t: 'Sneak in',
      m: 'His back is turned, and the door is open.',
      at: [466, 265, 'The cake'],
      now: () => [
        {
          a: 'Sneak in and take the cake',
          f: (S) =>
            win(
              S,
              'You have the cake!',
              'You looked at your changes before you saved them, and kept only the good ones. Good coders do that every time.',
            ),
        },
      ],
    },
  ],
  real: [
    ['git diff', 'Shows your unsaved changes, line by line.'],
    ['git restore', 'Throws away the unsaved changes in a file. They are gone for good, so look first.'],
  ],
};

const dial = (S, i) => 'dial' + i;
const openDial = (i) => (S) => hd(S).w['dial' + i] === (S.sol || [])[i - 1] && S.st !== 'alarm';
const theSafe = {
  n: 'The safe',
  p: 'The owner writes careless notes.',
  place: 'safe',
  goal: 'Find the three symbols that open the safe.',
  intro:
    'The safe checks its dials every time you save. A wrong symbol sets off the alarm, and that is fine, because you will learn how to go back in time.',
  teach: ['log', 'reset'],
  loot: C(0, 0, 44, '#1f7078') + G(0, -2, pearls, 0.72),
  scene: vault,
  dials: 1,
  quick: 1,
  label: { dial1: 'Dial 1', dial2: 'Dial 2', dial3: 'Dial 3' },
  opts: {
    dial1: ['star', 'moon', 'crown'],
    dial2: ['star', 'moon', 'crown'],
    dial3: ['star', 'moon', 'crown'],
  },
  start(S) {
    const w = { dial1: '?', dial2: '?', dial3: '?' },
      by = 'The owner';
    begin(S, w, [
      { id: 'a1f0', m: 'Dial 1 is now something from the night sky', by, w },
      { id: 'c37b', m: 'Dial 2: no more moons, too gloomy', by, w },
      { id: 'e5d2', m: 'Dial 3 same as dial 1, I keep forgetting it', by, w },
    ]);
    Object.assign(S, { bads: {}, sol: null, first: null, second: Math.random() < 0.5 ? 'star' : 'crown' });
  },
  edit(S) {
    say(S, 'You turned the dial.', 'The safe checks it when you save.');
  },
  on(S, r) {
    const w = hd(S).w;
    if (r.v === 'log') {
      S.logd = 1;
      if (S.st !== 'alarm')
        say(S, "The owner can't keep a secret.", 'Three notes, three clues. Newest first.');
    }
    if (r.v === 'commit') {
      // the first guess is always wrong, so everybody gets to use reset
      if (!S.first && w.dial1 !== '?') S.first = w.dial1 === 'star' ? 'moon' : 'star';
      if (!S.first) S.first = w.dial3 === 'star' ? 'moon' : 'star';
      S.sol = [S.first, S.second, S.first];
      const wrong = r.ks.filter((k) => w[k] !== S.sol[+k[4] - 1]);
      if (wrong.length) {
        wrong.forEach((k) => (S.bads[k + w[k]] = 1));
        S.st = S.fx = 'alarm';
        S.n++;
        return say(S, 'ALARM!', 'That was the wrong symbol.', 'bad');
      }
      const n = [1, 2, 3].filter((i) => w['dial' + i] === S.sol[i - 1]).length;
      say(S, 'Click.', ['', 'One dial open.', 'Two open. One to go.', 'The door swings open!'][n]);
    }
    if (r.v === 'reset') {
      const ok = [1, 2, 3].every((i) => w['dial' + i] === '?' || w['dial' + i] === (S.sol || [])[i - 1]);
      S.st = ok ? 'play' : 'alarm';
      say(
        S,
        ok ? 'Silence.' : 'Still ringing!',
        ok
          ? "The wrong save is gone. But you remember what didn't work."
          : 'That save has the mistake in it too. Go back further.',
        ok ? '' : 'bad',
      );
    }
  },
  steps: [
    {
      t: 'Read the save notes',
      m: 'Every save has a note, and the owner has been saving for weeks. git log lists them all.',
      at: [408, 200, 'Three dials'],
      now: () => [{ c: 'git log', l: 'List every save' }],
      done: (S) => S.logd,
    },
    {
      t: 'Guess dial 1',
      clue: 'a1f0',
      m: 'The note says "something from the night sky". That could be the star or the moon. Pick one.',
      at: [332, 200, 'Dial 1'],
      now: () => [{ k: 'dial1', vs: ['star', 'moon'] }],
      done: (S) => S.w.dial1 !== '?' || S.n > 0,
    },
    {
      t: 'Save your guess',
      m: 'Here is a shortcut. git commit -am adds every changed file and saves, all in one.',
      at: [332, 200, 'Dial 1'],
      now: (S) => [S.w.dial1 === '?' ? { k: 'dial1', vs: ['star', 'moon'] } : commitAll(S)],
      done: (S) => S.n > 0,
    },
    {
      alarm: 1,
      t: 'Undo it, quickly!',
      m: 'git reset --hard jumps back to an earlier save, as if the last one never happened. You need the save just before your guess.',
      now: (S) => [{ c: 'git reset --hard ' + (hist(S)[1] || hd(S)).id, l: 'Jump back to the save before' }],
      done: (S) => S.st !== 'alarm',
    },
    ...[
      [
        1,
        'a1f0',
        'Open dial 1',
        'You tried one thing from the night sky. Only one is left.',
        ['star', 'moon'],
      ],
      [
        2,
        'c37b',
        'Open dial 2',
        'The note says "no more moons". If the alarm goes off, just jump back.',
        ['star', 'crown'],
      ],
      [
        3,
        'e5d2',
        'Open dial 3',
        'The note says "same as dial 1". What did dial 1 turn out to be?',
        ['star', 'moon', 'crown'],
      ],
    ].map(([i, clue, t, m, vs]) => ({
      free: 1,
      clue,
      t,
      m,
      at: [256 + i * 76, 200, 'Dial ' + i],
      now: (S) => [{ k: dial(S, i), vs }, ...(unst(S).length ? [commitAll(S)] : [])],
      best(S) {
        const k = dial(S, i);
        const right = i === 2 ? vs.find((v) => !S.bads[k + v]) : S.first;
        return S.w[k] === '?' || (S.w[k] !== right && S.w[k] !== hd(S).w[k]) ? { k, v: right } : commitAll(S);
      },
      done: openDial(i),
    })),
    {
      t: 'Take the pearls',
      m: 'The door is open, and it is very quiet.',
      at: [408, 200, 'The pearls'],
      now: () => [
        {
          a: 'Take the pearls',
          f: (S) =>
            win(
              S,
              'The pearls are yours!',
              'You read the history, saved in small steps, and undid your mistakes. With Git, a mistake is one jump away from being gone.',
            ),
        },
      ],
    },
  ],
  real: [
    ['git log', 'Lists every save with its note. Everyone can read them, so never put a password in one.'],
    ['git commit -am', 'Adds and saves every changed file in one go.'],
    [
      'git reset --hard',
      "Goes back to an earlier save and drops what came after. Only use it on work you haven't shared.",
    ],
  ],
};

export default [cornerShop, theBakery, theSafe];
