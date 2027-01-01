// Easy: change one thing, save it, undo a mistake.

import { hd, hist } from '../git.js';
import { say, caught, begin, commitAll, towards, has, login, leave } from './story.js';
import { C, G, pearls } from '../art/parts.js';
import { jar, shop, cake, bakery, vault } from '../art/easy.js';

// edit, add, commit, as a checklist
const three = (k, v) => (S) => [
  ['The file says ' + v, S.w[k] === v],
  ['The change is added', S.idx[k] === v],
  ['The change is saved', hd(S).w[k] === v],
];

const cornerShop = {
  n: 'The corner shop',
  p: 'Mina has the login. You have the nerve.',
  host: 'corner-shop',
  place: 'shop',
  goal: 'Take the jar of sweets without being seen.',
  clue: "The box in the sweet shop is called corner-shop. They never changed the password. You type, I'll keep watch. Mina",
  intro:
    'Your friend Mina used to install smart locks for a company called Nightlatch. Every building on this street has one of its control boxes. The settings are plain text files, kept in Git, and the building does whatever was saved last. So nobody here breaks a window. You log in and type.',
  teach: 'status, add, commit',
  loot: G(0, 26, jar(1, 16), 0.8),
  scene: shop,
  files: {
    sign: {
      label: 'The sign',
      note: 'Neon sign and window lights: on or off',
      key: 'power',
      vals: ['on', 'off'],
    },
    door: {
      label: 'The door',
      note: 'Front door: locked or unlocked',
      key: 'lock',
      vals: ['locked', 'unlocked'],
    },
    chime: {
      label: 'The chime',
      note: 'Bell above the door: loud or quiet',
      key: 'volume',
      vals: ['loud', 'quiet'],
    },
  },
  start(S) {
    begin(S, { sign: 'on', door: 'locked', chime: 'loud' });
  },
  on(S, r) {
    const w = hd(S).w;
    if (r.v === 'status') {
      S.asked = 1;
      if (S.w.sign !== w.sign)
        say(S, 'Git noticed.', 'It sees that sign.txt is different from the last save.');
    }
    if (r.v === 'add') say(S, 'Ready to save.', 'The shop still runs the old version.');
    if (r.v === 'commit') {
      if (r.ks.includes('chime') && w.chime === 'quiet')
        say(S, 'The chime goes quiet.', 'No light, no lock, no bell.');
      else if (r.ks.includes('door') && w.door === 'unlocked')
        say(S, 'Click. The door is unlocked.', 'He is upstairs and heard nothing.');
      else if (r.ks.includes('sign') && w.sign === 'off')
        say(S, 'Lights out!', 'The owner thinks a fuse blew, and goes upstairs to check.');
    }
  },
  steps: [
    login(
      "You are on your own laptop, outside the shop. Mina's note has the name of the computer you need.",
      ['ssh'],
    ),
    {
      t: 'Look around',
      m: 'You are inside the control box now. See which files are here.',
      teach: ['ls'],
      best: () => ({ c: 'ls' }),
      done: (S) => S.looked || S.w.sign === 'off',
    },
    {
      t: 'Turn off the sign',
      m: 'The owner can see you in its light. Open the file of the sign, change on to off, and save the file.',
      at: [206, 84, 'The sign'],
      teach: ['nano'],
      best: () => ({ k: 'sign', v: 'off' }),
      done: (S) => S.w.sign === 'off' || hd(S).w.sign === 'off',
    },
    {
      t: 'The sign is still on. Ask Git why',
      m: 'You changed the file, but the shop only obeys what is saved in Git. First see what Git thinks is going on.',
      at: [206, 84, 'Still on'],
      teach: ['git status'],
      best: () => ({ c: 'git status' }),
      done: (S) => S.asked || hd(S).w.sign === 'off',
    },
    {
      t: 'Choose what to save',
      m: 'Git never saves by itself. You say which files go into the next save. Today that is only the sign.',
      teach: ['git add'],
      best: (S) => towards(S, { sign: 'off' }),
      done: (S) => S.idx.sign === 'off',
    },
    {
      t: 'Save it, and watch the sign',
      m: 'Every save gets a short note, so people can see later what happened. Write what you did.',
      at: [206, 84, 'Watch this'],
      teach: ['git commit -m'],
      best: (S) => towards(S, { sign: 'off' }),
      keep: 1,
      done: (S) => hd(S).w.sign === 'off',
    },
    {
      t: 'Your turn: unlock the door',
      m: 'The counter is empty. The door has a file too, and it works the same way. Change it, add it, commit it.',
      at: [585, 290, 'The door'],
      goals: three('door', 'unlocked'),
      best: (S) => towards(S, { door: 'unlocked' }),
      keep: 1,
      done: (S) => hd(S).w.door === 'unlocked',
    },
    {
      t: 'Once more, without looking: the chime',
      m: 'That bell will ring the moment you walk in. Make it quiet.',
      at: [605, 186, 'The chime'],
      goals: three('chime', 'quiet'),
      best: (S) => towards(S, { chime: 'quiet' }),
      keep: 1,
      done: (S) => hd(S).w.chime === 'quiet',
    },
    leave(
      'Log out and walk in',
      'The way is clear. Leave the box, then take the sweets.',
      [262, 265, 'The sweets'],
      ['exit'],
    ),
  ],
  win: [
    'The sweets are yours!',
    'Change, add, commit. That is most of what anyone does with Git, every day.',
  ],
  found:
    'Under the jar is an invoice from the bakery next door. Someone wrote on the back: "New control box. Name: bakery."',
};

const GOOD = { mixer: 'on', backdoor: 'open' };
const CALM = { oven: '180', sprinklers: 'off' };
const WARN = {
  oven: 'That sets the bakery on fire.',
  sprinklers: 'That soaks everything, and the cake too.',
};
const theBakery = {
  n: 'The bakery',
  p: 'Its login was under the sweet jar.',
  host: 'bakery',
  place: 'bakery',
  goal: 'Take the birthday cake while the baker looks the other way.',
  clue: 'The back of the invoice: "New control box. Name: bakery."',
  intro:
    'Same company, same kind of box. This time something goes wrong before you save, so you will learn to check your work first.',
  teach: 'diff, restore',
  loot: G(0, 24, cake, 0.6),
  scene: bakery,
  files: {
    mixer: { label: 'The mixer', note: 'Dough mixer: on or off', key: 'power', vals: ['on', 'off'] },
    oven: { label: 'The oven', note: 'Oven, in degrees', key: 'heat', vals: 'number' },
    sprinklers: {
      label: 'The sprinklers',
      note: 'Fire sprinklers: on or off',
      key: 'water',
      vals: ['on', 'off'],
    },
    backdoor: {
      label: 'The back door',
      note: 'Back door: locked or open',
      key: 'lock',
      vals: ['locked', 'open'],
    },
  },
  start(S) {
    begin(S, { mixer: 'off', oven: '180', sprinklers: 'off', backdoor: 'locked' });
  },
  edit(S, k, v) {
    if (k === 'mixer' && v === 'on' && !S.cat) {
      S.cat = S.ph = 1;
      say(S, 'A cat walks over your keyboard!', 'asdfgh;;;;;kkkkkkkkk', 'bad');
    }
  },
  shoo(S) {
    S.ph = 0;
    Object.assign(S.w, { oven: '9000', sprinklers: 'on', backdoor: 'open' });
    say(S, 'The cat jumps off, very pleased with itself.', 'It did save a few files on the way.', 'note');
  },
  on(S, r) {
    if (r.v === 'diff' && S.cat) S.dif = 1;
    if (r.v === 'restore')
      say(S, r.staged ? 'Taken out of the next save.' : 'Put back, as if it never happened.');
    if (r.v === 'add') {
      const bad = r.ks.filter((k) => k in CALM && S.idx[k] !== CALM[k]);
      if (bad.length)
        say(
          S,
          'Are you sure?',
          bad.map((k) => WARN[k]).join(' ') +
            ` Take it out again with git restore --staged, and then put it back with git restore.`,
          'bad',
        );
    }
    if (r.v === 'commit') {
      const w = hd(S).w;
      if (+w.oven > 300)
        return caught(
          S,
          '9,000 degrees!',
          'The oven roars, the room fills with smoke, and the baker finds you coughing at the back door. The oven should have gone back to 180.',
        );
      if (w.sprinklers === 'on')
        return caught(
          S,
          'It is raining indoors!',
          'The cake melts, and a very wet baker looks straight at you. The sprinklers should have stayed off.',
        );
      if (has(w, GOOD)) say(S, 'Whirrrr!', 'The baker turns to the mixer, and never hears the back door.');
      else if (w.backdoor === 'open') say(S, 'The back door is open.', 'Now he only has to look away.');
      else if (w.mixer === 'on') say(S, 'Whirrrr!', 'The baker turns to the mixer. Now you need a way in.');
    }
  },
  steps: [
    login('You are behind the bakery. You know how to get into a box, and the invoice has the name.'),
    {
      t: 'Turn on the mixer',
      m: 'The baker never takes his eyes off the cake. A noisy mixer will make him turn around. Only change the file for now.',
      at: [262, 250, 'The mixer'],
      best: () => ({ k: 'mixer', v: 'on' }),
      done: (S) => S.cat,
    },
    {
      t: 'Get the cat off your keyboard',
      m: 'Type anything and press Enter. That usually scares it.',
      best: () => ({ c: 'shoo' }),
      done: (S) => !S.ph,
    },
    {
      t: 'Look before you save',
      m: 'The cat changed something, and you have no idea what. Nothing is saved in Git yet, so the bakery is still fine. See exactly what is different.',
      teach: ['git diff'],
      best: () => ({ c: 'git diff' }),
      done: (S) => S.dif,
    },
    {
      checkpoint: 1,
      t: 'Your turn: keep two changes, undo two',
      m: 'Read the four changes. Two of them help you get in. The other two bring the baker running. Add the good ones, put the bad ones back, then commit.',
      teach: ['git restore'],
      goals: (S) => [
        ['Both bad changes are put back', has(S.w, CALM) && has(S.idx, CALM)],
        ['Both good changes are added', has(S.idx, GOOD)],
        ['Only the good ones are saved', has(hd(S).w, GOOD)],
      ],
      best(S) {
        for (const k in CALM) {
          if (S.idx[k] !== CALM[k]) return { c: `git restore --staged ${k}.txt` };
          if (S.w[k] !== CALM[k]) return { c: `git restore ${k}.txt` };
        }
        return towards(S, GOOD);
      },
      keep: 1,
      done: (S) => has(hd(S).w, { ...GOOD, ...CALM }),
    },
    leave('Get out of the box and into the bakery', 'His back is turned, and the door is open.', [
      466,
      265,
      'The cake',
    ]),
  ],
  win: [
    'You have the cake!',
    'You looked at your changes before you saved them, and kept only the good ones. Good coders do that every time.',
  ],
  found:
    'There is a delivery slip in the cake box: "Happy birthday, Mr Vane! Put it in the study, next to the safe."',
};

const DIAL = (i) => ({
  label: 'Dial ' + i,
  note: `Dial ${i}: star, moon or crown`,
  key: 'symbol',
  vals: ['?', 'star', 'moon', 'crown'],
});
const openDial = (i) => (S) => hd(S).w['dial' + i] === (S.sol || [])[i - 1] && S.st !== 'alarm';
const theSafe = {
  n: 'The safe',
  p: 'The cake was for Mr Vane. He has a safe.',
  host: 'safe',
  place: 'safe',
  goal: 'Find the three symbols that open the safe.',
  clue: 'The delivery slip: "Happy birthday, Mr Vane! Put it in the study, next to the safe." The box in there is simply called safe.',
  intro:
    'You brought the cake, so they let you in. Mr Vane changes his symbols all the time, and writes himself a note each time he saves. A wrong symbol sets off the alarm. That is fine, because you will learn to go back in time.',
  teach: 'log, reset',
  loot: C(0, 0, 44, '#1f7078') + G(0, -2, pearls, 0.72),
  scene: vault,
  quick: 1,
  files: { dial1: DIAL(1), dial2: DIAL(2), dial3: DIAL(3) },
  start(S) {
    const w = { dial1: '?', dial2: '?', dial3: '?' },
      by = 'Mr Vane';
    begin(S, w, [
      { id: 'a1f0', m: 'Dial 1 is now something from the night sky', by, w },
      { id: 'c37b', m: 'Dial 2: no more moons, too gloomy', by, w },
      { id: 'e5d2', m: 'Dial 3 same as dial 1, I keep forgetting it', by, w },
    ]);
    Object.assign(S, { bads: {}, sol: null, first: null, second: Math.random() < 0.5 ? 'star' : 'crown' });
  },
  edit(S) {
    say(S, 'You turned the dial.', 'The safe checks it when you save in Git.');
  },
  on(S, r) {
    const w = hd(S).w;
    if (r.v === 'log') {
      S.logd = 1;
      if (S.step < 2)
        say(S, "Mr Vane can't keep a secret.", 'Three notes, three clues. The newest is on top.');
    }
    if (r.v === 'commit') {
      // the first guess is always wrong, so everybody gets to use reset
      if (!S.first && (w.dial1 !== '?' || w.dial3 !== '?'))
        S.first = (w.dial1 !== '?' ? w.dial1 : w.dial3) === 'star' ? 'moon' : 'star';
      S.sol = [S.first, S.second, S.first];
      const wrong = r.ks.filter((k) => w[k] !== '?' && w[k] !== S.sol[+k[4] - 1]);
      if (wrong.length) {
        wrong.forEach((k) => (S.bads[k + w[k]] = 1));
        S.st = S.fx = 'alarm';
        S.n++;
        return say(
          S,
          'ALARM!',
          `${wrong
            .map((k) => `${k[4]} is not the ${w[k]}`)
            .join(', ')
            .replace(/^/, 'Dial ')}.`,
          'bad',
        );
      }
      const n = [1, 2, 3].filter((i) => w['dial' + i] === S.sol[i - 1]).length;
      say(S, 'Click.', ['', 'One dial open.', 'Two open. One to go.', 'The door swings open!'][n]);
    }
    if (r.v === 'reset') {
      const ok = [1, 2, 3].every((i) => w['dial' + i] === '?' || w['dial' + i] === (S.sol || [])[i - 1]);
      S.st = ok ? 'play' : 'alarm';
      if (ok) say(S, 'Silence.', "The wrong save is gone. But you remember what didn't work.");
      else say(S, 'Still ringing!', 'That save has the mistake in it too. Go back further.', 'bad');
    }
  },
  steps: [
    login('The safe has its own little computer. Get in.'),
    {
      t: 'Read his notes',
      m: 'Every save in Git keeps its note, for anyone to read. Look through them.',
      at: [408, 200, 'Three dials'],
      teach: ['git log'],
      best: () => ({ c: 'git log' }),
      done: (S) => S.logd,
    },
    {
      t: 'Set dial 1',
      m: 'Find the note about dial 1. It fits two of the three symbols: star, moon or crown. Pick one of the two and put it in dial1.txt.',
      at: [332, 200, 'Dial 1'],
      best: () => ({ k: 'dial1', v: 'star' }),
      done: (S) => S.w.dial1 !== '?' || S.n > 0,
    },
    {
      t: 'Save it, the quick way',
      m: 'You could add and then commit. When you want to save everything you changed, there is a shortcut.',
      at: [332, 200, 'Dial 1'],
      teach: ['git commit -am'],
      best: (S) => (S.w.dial1 === '?' ? { k: 'dial1', v: 'star' } : commitAll(S)),
      done: (S) => S.n > 0 || openDial(1)(S),
    },
    {
      alarm: 1,
      t: 'Wrong symbol. Undo it, quickly!',
      m: 'Jump back to the save just before yours. Its code is in the log, right under your own save.',
      teach: ['git reset --hard'],
      best: (S) => ({ c: 'git reset --hard ' + (hist(S)[1] || hd(S)).id }),
      done: (S) => S.st !== 'alarm',
    },
    ...[
      [1, 'Open dial 1', 'Two symbols fit the note, and you know which one it is not.'],
      [2, 'Open dial 2', 'What did his note say about dial 2? If the alarm goes off, you know what to do.'],
      [3, 'Open dial 3', 'His note about dial 3 only helps if you remember dial 1.'],
    ].map(([i, t, m]) => ({
      t,
      m,
      at: [256 + i * 76, 200, 'Dial ' + i],
      best(S) {
        const k = 'dial' + i;
        const right = i === 2 ? ['star', 'crown'].find((v) => !S.bads[k + v]) : S.first || 'star';
        return S.w[k] === right ? commitAll(S) : { k, v: right };
      },
      keep: 1,
      done: openDial(i),
    })),
    leave('Log out and open the door', 'All three dials are right.', [408, 200, 'The pearls']),
  ],
  win: [
    'The pearls are yours!',
    'You read the history and undid your mistakes. In Git, a mistake is one jump away from being gone.',
  ],
  found:
    'Behind the pearls is a photo of Mr Vane with a golden trophy and an enormous dog. On the back: "Home. Townhouse, Hill Street 12."',
};

export default [cornerShop, theBakery, theSafe];
