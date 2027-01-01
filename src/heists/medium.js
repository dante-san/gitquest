// Medium: practise on a branch, join two plans, settle a conflict.

import { hd, put, isAnc, goTo } from '../git.js';
import { say, caught, undo, begin, towards, has, mine, login, leave } from './story.js';
import { G, gem } from '../art/parts.js';
import { J4, J5, trophy, house, museum, tiara, jewels } from '../art/medium.js';

// does the plan work, on the player's branch or already for real?
const ready = (S, plan) => [mine(S), 'main'].some((b) => has(S.all[S.br[b]]?.w || {}, plan));
const merged = (S, b) => !!S.br[b] && isAnc(S, S.br[b], S.br.main);

// merge the player's branch, or repair main by hand if that is already in
const bring = (S, plan) => (merged(S, mine(S)) ? towards(S, plan, 1) : { c: 'git merge ' + mine(S) });

const PLAN = { robot: 'dock', feeder: 'drop', lights: 'off', window: 'open' };
const planGoals = (S) => {
  const w = hd(S).w;
  return [
    ['Vacuum parked', w.robot === 'dock'],
    ['Dog busy somewhere else', w.feeder === 'drop'],
    ['Hall dark', w.lights === 'off'],
    ['Window open', w.window === 'open'],
  ];
};
const townhouse = {
  n: 'The townhouse',
  p: 'The safe belongs to this house. So does the dog.',
  host: 'townhouse',
  place: 'house',
  med: 1,
  goal: 'Take the golden trophy without waking the dog or Mr Vane.',
  clue: 'The back of the photo: "Home. Townhouse, Hill Street 12." A box named after the house, as always.',
  intro:
    "An enormous dog sleeps right in front of the trophy, and you don't know what sets him off. So you won't try anything in the real house. You make a copy and practise there. In Git, a copy like that is called a branch. Only the branch called main runs in the real house.",
  teach: 'switch, merge',
  loot: G(0, 34, trophy, 1),
  scene: house,
  files: {
    robot: {
      label: 'The robot vacuum',
      note: 'Robot vacuum: dock or clean',
      key: 'mode',
      vals: ['dock', 'clean'],
    },
    feeder: {
      label: 'The dog feeder',
      note: 'Dog food machine in the kitchen: full or drop',
      key: 'food',
      vals: ['full', 'drop'],
    },
    lights: { label: 'The hall lights', note: 'Hall lights: on or off', key: 'power', vals: ['on', 'off'] },
    window: {
      label: 'The window',
      note: 'Hall window: locked or open',
      key: 'lock',
      vals: ['locked', 'open'],
    },
  },
  start(S) {
    begin(S, { robot: 'dock', feeder: 'full', lights: 'on', window: 'locked' });
  },
  on(S, r) {
    const copy = S.on !== 'main',
      w = hd(S).w;
    if (r.v === 'switch')
      say(
        S,
        r.made
          ? 'Now there are two houses.'
          : copy
            ? 'You are in the copy.'
            : 'You are back at the real house.',
        r.made ? `The real one is main, and ${S.on} is your copy. What you save here stays here.` : '',
      );
    if (r.v !== 'commit' && (r.v !== 'merge' || r.same || r.conf)) return;
    const dog = J4(w);
    if (dog === 'fight' || dog === 'howl') {
      const t = dog === 'fight' ? 'The dog goes to war with the vacuum!' : 'The dog is afraid of the dark!';
      const m =
        dog === 'fight'
          ? 'Barking everywhere.'
          : 'He howls like a wolf. Give him something else to think about first, like food.';
      if (copy)
        return say(S, t, m + ' But only in the copy. In the real house, everyone is still asleep.', 'note');
      return caught(S, t, m + ' Mr Vane is awake. Try things on your own branch, where nobody can hear it.');
    }
    if (w.robot === 'clean') return;
    if (has(w, PLAN))
      say(
        S,
        copy ? 'It works, in the copy!' : 'It works!',
        'The dog is eating, the hall is dark, and the window is open.',
      );
    else if (r.ks?.includes('feeder') && w.feeder === 'drop')
      say(S, 'Dinner time!', 'The dog trots off to the kitchen.');
    else say(S, 'Saved.', 'Nobody stirs.');
  },
  again(S) {
    undo(S, 1);
  },
  steps: [
    login("You are in Mr Vane's garden. Everybody is asleep."),
    {
      checkpoint: 1,
      t: 'Make a copy of the house',
      m: 'Make a branch to practise on. Give it any name you like, in one word, such as test.',
      at: [346, 385, 'An enormous dog'],
      teach: ['git switch -c'],
      best: () => ({ c: 'git switch -c test' }),
      done: (S) => mine(S),
    },
    {
      on: 'copy',
      t: 'Find out what the dog hates',
      m: 'You are in the copy, so nothing can go wrong. Send the robot vacuum out to clean, save it, and see what he thinks.',
      at: [242, 388, 'The vacuum'],
      goals: (S) => [
        ['The vacuum is set to clean', S.w.robot === 'clean'],
        ['Saved on your branch', hd(S).w.robot === 'clean'],
      ],
      best: (S) => towards(S, { robot: 'clean' }, 1),
      done: (S) => S.tried || (S.tried = S.on !== 'main' && hd(S).w.robot === 'clean'),
    },
    {
      on: 'copy',
      t: 'Your turn: find a plan that works',
      m: 'Change the files until the whole list is done. Save as often as you like. In the copy, barking is free.',
      goals: planGoals,
      best: (S) => towards(S, PLAN, 1),
      keep: 1,
      done: (S) => ready(S, PLAN),
    },
    {
      t: 'Go back to the real house',
      m: 'Your plan works, but only in the copy. Go back to main, and look at the lights when you get there.',
      teach: ['git switch'],
      best: () => ({ c: 'git switch main' }),
      done: (S) => S.on === 'main',
    },
    {
      on: 'main',
      t: 'Bring your plan into the real house',
      m: "You don't have to do it all again. Git can bring everything from your branch into main. All the barking stays behind: the house only gets the finished plan.",
      teach: ['git merge'],
      best: (S) => bring(S, PLAN),
      keep: 1,
      done: (S) => has(S.all[S.br.main].w, PLAN),
    },
    leave('Log out and climb in', 'The dog is eating, the hall is dark, and the window is open.', [
      360,
      250,
      'The trophy',
    ]),
  ],
  win: [
    'The trophy is yours!',
    'You made your mistakes in a copy, where they cost nothing, and brought back only what worked. Coders start almost every job like this.',
  ],
  found:
    'The trophy says: "To Mr Vane, director of the city museum." His staff badge is still inside the cup.',
};

const SLEEPY = { coffee: 'off', radio: 'lullaby', heating: 'warm' };
const theMuseum = {
  n: 'The museum',
  p: 'Mr Vane runs it. You have his badge.',
  host: 'museum',
  place: 'museum',
  med: 1,
  map: 1,
  others: ['lasers'],
  hidden: (S) => !S.listed,
  goal: 'Take the diamond, together with Mina.',
  clue: 'Mr Vane\'s badge: "City museum. Director." The box will be called museum.',
  intro:
    "Two problems: the lasers and the guard. Mina is already inside the box and takes the lasers. You take the guard. You each work on your own branch, so you never get in each other's way. Then you put the two halves together.",
  teach: 'branch, joining two plans',
  loot: G(0, 0, gem, 0.72),
  scene: museum,
  files: {
    coffee: {
      label: 'The coffee machine',
      note: 'Coffee machine: on or off',
      key: 'power',
      vals: ['on', 'off'],
    },
    radio: {
      label: 'The radio',
      note: "Guard's radio: news, rock or lullaby",
      key: 'station',
      vals: ['news', 'rock', 'lullaby'],
    },
    heating: { label: 'The heating', note: 'Heating: cool or warm', key: 'room', vals: ['cool', 'warm'] },
    lasers: {
      label: 'The lasers',
      note: 'Lasers around the diamond: on or off',
      key: 'power',
      vals: ['on', 'off'],
    },
    case: {
      label: 'The glass case',
      note: 'Glass case: locked or open',
      key: 'lock',
      vals: ['locked', 'open'],
    },
  },
  locked: (S, k) =>
    ['lasers', 'case'].includes(k) && "That is Mina's half. She has it ready on her own branch.",
  start(S) {
    let w = { coffee: 'on', radio: 'news', heating: 'cool', lasers: 'on', case: 'locked' },
      p = 'a1f0';
    begin(S, w);
    for (const [id, m, c] of [
      ['c37b', 'Lasers off', { lasers: 'off' }],
      ['e5d2', 'Case open', { case: 'open' }],
    ]) {
      w = { ...w, ...c };
      p = put(S, { id, m, by: 'Mina', w, p: [p], b: 'lasers' });
    }
    S.br.lasers = p;
  },
  on(S, r) {
    const w = hd(S).w,
      main = S.on === 'main',
      g = J5(w);
    if (r.v === 'branch' && !r.made) {
      S.listed = 1;
      return say(
        S,
        'Two branches.',
        "main is the real museum. lasers is Mina's copy, with the lasers already off.",
      );
    }
    if (r.v === 'switch') {
      S.listed = 1;
      return say(
        S,
        main ? 'You are in the real museum.' : r.made ? 'This is your own copy.' : `You are in ${S.on}.`,
        r.made ? 'The lasers are still on in here, and that is fine. They are not your half.' : '',
      );
    }
    if (r.conf || r.same || !['commit', 'merge'].includes(r.v)) return;
    if (main && w.lasers === 'off' && g !== 'sleep')
      return caught(
        S,
        'The guard sees the lasers go out!',
        'He is wide awake, and looking right at them. Put him to sleep first, then switch off the lasers.',
      );
    if (r.v === 'merge' || r.merged)
      return w.lasers === 'off'
        ? say(
            S,
            'The lasers go out, and he keeps snoring.',
            'Git joined both halves by itself, because you each changed different files.',
          )
        : say(
            S,
            main ? 'The guard falls asleep, for real.' : 'Joined.',
            main ? 'Your half is now part of the real museum.' : '',
          );
    say(
      S,
      ...{
        coffee: ['He pours another cup.', 'As long as there is coffee, he stays awake.'],
        dance: ['He loves this song!', 'Now he is dancing. Something softer, maybe.'],
        yawn: ['He yawns.', 'Almost there. One more thing.'],
        watch: ['No more coffee.', 'He is bored, but still awake.'],
        sleep: ['He is fast asleep.', main ? '' : 'Your half works, in your copy.'],
      }[g],
    );
  },
  again(S) {
    undo(S, 1);
  },
  steps: [
    login('Mina is already in there. Join her.'),
    {
      t: "Find Mina's branch",
      m: 'Her half is ready. See which branches there are.',
      at: [440, 300, 'Lasers'],
      teach: ['git branch'],
      best: () => ({ c: 'git branch' }),
      done: (S) => S.listed,
    },
    {
      t: 'Make your own branch',
      m: 'You did this at the townhouse. This one is for the guard, so that would be a good name.',
      at: [240, 330, 'Your half'],
      best: () => ({ c: 'git switch -c guard' }),
      done: (S) => mine(S),
    },
    {
      on: 'copy',
      t: 'Your turn: put the guard to sleep',
      m: 'What makes people sleepy? Look at the files you have, change them, and save until he snores.',
      goals: (S) => [
        ['No more coffee', hd(S).w.coffee === 'off'],
        ['Soft music', hd(S).w.radio === 'lullaby'],
        ['A warm room', hd(S).w.heating === 'warm'],
      ],
      best: (S) => towards(S, SLEEPY, 1),
      keep: 1,
      done: (S) => ready(S, SLEEPY),
    },
    {
      t: 'Go to the real museum',
      m: 'Both halves work, each on its own branch. The real museum knows nothing about them yet.',
      best: () => ({ c: 'git switch main' }),
      done: (S) => S.on === 'main',
    },
    {
      on: 'main',
      checkpoint: 1,
      t: 'Which half goes first?',
      m: 'You have two branches to bring in. Choose the order with care: the guard is awake, and he can see the lasers from where he stands.',
      at: [240, 330, 'Wide awake'],
      best: (S) => bring(S, SLEEPY),
      keep: 1,
      done: (S) => J5(S.all[S.br.main].w) === 'sleep',
    },
    {
      on: 'main',
      t: "Now bring in Mina's half",
      m: 'He is asleep, so the lasers can go.',
      at: [440, 300, 'Lasers'],
      best: (S) => ({ c: merged(S, 'lasers') ? 'git reset --hard e5d2' : 'git merge lasers' }),
      keep: 1,
      done: (S) => has(S.all[S.br.main].w, { lasers: 'off', case: 'open' }),
    },
    leave('Log out and take the diamond', 'The guard is asleep, the lasers are off, and the case is open.', [
      440,
      190,
      'The diamond',
    ]),
  ],
  win: [
    'You have the diamond!',
    "Two people worked at the same time without getting in each other's way, and Git made it one plan. That is how teams build software.",
  ],
  found:
    'Wait. This diamond is glass! A tiny label says: "Copy for display. The real stone is in the tiara, at the jeweller."',
};

const BOTH = 'Fixed the door.\nNothing to report.';
const question = (k, v, t, m, at, more) => ({
  conflict: 1,
  t,
  m,
  at,
  best: () => ({ k, v }),
  done: (S) => (S.conf ? S.conf.f[k]?.pick != null : merged(S, 'plan')),
  ...more,
});
const jewelleryShop = {
  n: 'The jewellery shop',
  p: 'The diamond was glass. The real one is here.',
  host: 'jeweller',
  place: 'shop',
  med: 1,
  map: 1,
  goal: 'Take the tiara with the real diamond, and leave no trace.',
  clue: 'The label under the fake diamond: "The real stone is in the tiara, at the jeweller."',
  intro:
    'You came by this afternoon and prepared everything on a branch called plan. But the guard works on the same box. While you were away, he changed some of the same files. Git calls that a conflict. It sounds scary, but it only means: two answers, and you choose.',
  teach: 'merge conflicts',
  loot: G(0, 16, tiara, 0.72),
  scene: jewels,
  files: {
    patrol: {
      label: 'The patrol',
      note: 'When the guard walks his round',
      key: 'time',
      vals: ['21:00', '23:00', 'never'],
    },
    door: {
      label: 'The door',
      note: 'Front door: unlocked, locked or double-locked',
      key: 'lock',
      vals: ['unlocked', 'locked', 'double-locked'],
    },
    logbook: { label: 'The log book', note: 'Log book. The boss reads this at midnight' },
    case: {
      label: 'The glass case',
      note: 'Glass case: locked or open',
      key: 'lock',
      vals: ['locked', 'open'],
    },
    lights: {
      label: 'The lights',
      note: 'Shop lights: bright or dim',
      key: 'level',
      vals: ['bright', 'dim'],
    },
  },
  locked: (S) => !S.conf && 'You prepared everything this afternoon. Nothing to change here.',
  start(S) {
    const w = { patrol: '21:00', door: 'locked', logbook: 'empty', case: 'locked', lights: 'bright' };
    begin(S, w);
    S.br.plan = put(S, {
      id: 'c37b',
      m: 'My plan',
      by: 'You',
      p: ['a1f0'],
      b: 'plan',
      w: { ...w, patrol: 'never', door: 'unlocked', logbook: 'Nothing to report.', case: 'open' },
    });
    S.br.main = put(S, {
      id: 'e5d2',
      m: 'Patrol after dinner',
      by: 'The guard',
      p: ['a1f0'],
      b: 'main',
      w: { ...w, patrol: '23:00', door: 'double-locked', logbook: 'Fixed the door.', lights: 'dim' },
    });
    S.on = 'plan';
    goTo(S, 'c37b');
  },
  on(S, r) {
    const w = hd(S).w;
    if (r.v === 'switch')
      return say(
        S,
        S.on === 'main' ? 'This is the real shop.' : 'You are on your own branch.',
        S.on === 'main'
          ? 'The guard moved his patrol, double locked the door and wrote in the log book.'
          : '',
      );
    if (r.abort) return void (S.step = 0);
    if (r.conf)
      return say(
        S,
        'Conflict!',
        'Git joined everything it could. Three files have two different answers.',
        'note',
      );
    if (r.v === 'add') return say(S, 'All settled.', 'One thing left: save it.');
    if (r.same || !(r.merged || r.v === 'merge')) return;
    if (S.on !== 'main') return say(S, 'Settled, in your copy.', 'The real shop knows nothing about it yet.');
    S.direct = !!r.merged;
    const bad = (k, t, m) => {
      S.wrong = k;
      caught(S, t, m);
    };
    if (w.patrol !== '23:00')
      return bad(
        'patrol',
        '"I never wrote never."',
        'The guard checks his phone, sees that his patrol is gone, and gets up to look around. His own time would have been fine: it leaves you an hour.',
      );
    if (!w.logbook.includes('Fixed'))
      return bad(
        'logbook',
        '"Where is my line?"',
        'The guard opens the log book, and what he wrote is gone. Keep his line as well.',
      );
    if (!w.logbook.includes('Nothing'))
      return bad(
        'logbook',
        'The phone rings.',
        'The boss reads "Fixed the door." and nothing else, and calls to ask what broke. Keep your line as well.',
      );
    if (w.door !== 'unlocked')
      return bad(
        'door',
        'You rattle the door.',
        'Double locked, and he hears it. Here you needed your own version.',
      );
    say(S, 'The lock clicks open.', 'And the guard has no idea that anything changed.');
  },
  again(S) {
    if (!S.direct) {
      // main moved straight to the branch: put back the branch, and the guard's save
      if (S.all[S.br.plan].p.length > 1) S.br.plan = S.all[S.br.plan].p[0];
      S.back = { b: 'main', id: 'e5d2' };
      undo(S, 1);
      S.step = 0;
      return;
    }
    S.br.main = S.back.id;
    S.conf = S.cback.conf;
    S.w = { ...S.cback.w };
    S.idx = { ...S.cback.idx };
    for (const x of Object.values(S.conf.f)) x.added = 0;
    S.conf.f[S.wrong].pick = null;
  },
  steps: [
    login('You are in the dark, right behind the glass door.'),
    {
      checkpoint: 1,
      t: 'Go to the real shop',
      m: 'You are on your branch, plan. There, everything is ready: no patrol, the door unlocked, the case open. Now go to main.',
      best: () => ({ c: 'git switch main' }),
      done: (S) => S.on === 'main',
    },
    {
      on: 'main',
      t: 'Bring your plan in',
      m: 'Compare the two columns in the table. The guard has been busy. Bring your branch into main anyway, and see what Git says.',
      best: () => ({ c: 'git merge plan' }),
      keep: 1,
      done: (S) => S.conf || merged(S, 'plan'),
    },
    question(
      'patrol',
      '23:00',
      'Conflict 1 of 3: the patrol',
      "Open patrol.txt. Git put both answers in it: the guard's on top, yours below. Keep one line and delete the rest. It is 22:00 now, and he checks his own patrol time on his phone.",
      [256, 92, '22:00'],
      { checkpoint: 1 },
    ),
    question(
      'door',
      'unlocked',
      'Conflict 2 of 3: the door',
      "He won't look at the lock again until his round. And you still need to get in.",
      [95, 250, 'The door'],
    ),
    question(
      'logbook',
      BOTH,
      'Conflict 3 of 3: the log book',
      'Sometimes both are right. The guard will miss his line if it disappears, and the boss wants to read "Nothing to report."',
      [616, 312, 'The log book'],
    ),
    {
      conflict: 1,
      t: 'Tell Git they are settled',
      m: 'All three files have one answer again. Adding them marks them as done. You can do them all at once.',
      teach: ['git add .'],
      best: () => ({ c: 'git add .' }),
      done: (S) => (S.conf ? Object.values(S.conf.f).every((x) => x.added) : merged(S, 'plan')),
    },
    {
      conflict: 1,
      t: 'Finish the merge',
      m: 'One save, and the real shop changes.',
      at: [95, 250, 'Watch this'],
      best: (S) =>
        Object.values(S.conf?.f || {}).every((x) => x.added)
          ? { c: 'git commit -m "Merge plan"' }
          : { c: 'git add .' },
      done: (S) => merged(S, 'plan') && S.st === 'play',
    },
    leave(
      'Log out and take the tiara',
      'The door is open, the case is open, and he is watching his burger.',
      [420, 140, 'The tiara'],
    ),
  ],
  win: [
    'The tiara is yours!',
    'Two people changed the same lines. You read both sides and kept what made sense. Plenty of coders are afraid of this, and you just did it in the dark.',
  ],
  found:
    'The diamond in the tiara is real. And in its box lies a receipt from the bank, for something much bigger. That heist is still being planned.',
};

export default [townhouse, theMuseum, jewelleryShop];
