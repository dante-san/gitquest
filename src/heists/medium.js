// Medium: practise on a branch, join two plans, settle a conflict.

import { hd, unst, put, isAnc, goTo } from '../git.js';
import { say, caught, win, undo, begin, commitAll, towards, has } from './story.js';
import { G, gem } from '../art/parts.js';
import { J4, J5, trophy, house, museum, tiara, jewels } from '../art/medium.js';

const merged = (S, b) => !!S.br[b] && isAnc(S, S.br[b], S.br.main);
const mine = (S) => Object.keys(S.br).find((b) => b !== 'main' && !(S.J.others || []).includes(b));
const switches = (S, ks) => [...ks.map((k) => ({ k })), ...(unst(S).length ? [commitAll(S)] : [])];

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
  p: 'Practise on a copy before you wake the dog.',
  place: 'house',
  med: 1,
  goal: 'Take the trophy without waking the dog or the owner.',
  intro:
    "A very big dog sleeps right in front of it, and you don't know what sets him off. So you will make a copy of the house and try things there first. In Git, a copy like that is called a branch.",
  teach: ['switch'],
  loot: G(0, 34, trophy, 1),
  scene: house,
  label: { robot: 'Robot vacuum', feeder: 'Dog food machine', lights: 'Hall lights', window: 'Window' },
  opts: {
    robot: ['dock', 'clean'],
    feeder: ['full', 'drop'],
    lights: ['on', 'off'],
    window: ['locked', 'open'],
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
        r.made ? 'The real one, called main, and your copy. What you save here stays here.' : '',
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
      return caught(S, t, m + ' The owner is awake. In your copy, food came before the dark.');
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
  steps: [
    {
      t: 'Make a copy of the house',
      m: 'git switch -c makes a branch and takes you there. This one will be called test.',
      at: [346, 385, 'A very big dog'],
      now: () => [{ c: 'git switch -c test', l: 'Make a copy and go there' }],
      done: (S) => mine(S),
    },
    {
      on: 'copy',
      t: 'Start the robot vacuum',
      m: 'You are in the copy, so you can try anything. What does the dog think of the vacuum?',
      at: [242, 388, 'The vacuum'],
      now: () => [{ k: 'robot', v: 'clean' }],
      done: (S) => S.w.robot === 'clean' || S.tried,
    },
    {
      on: 'copy',
      t: 'Save it, in the copy',
      m: 'Only the copy will change. The real house is the small picture on the left.',
      now: (S) => [towards(S, { robot: 'clean' }, 1)],
      done: (S) => S.tried || (S.tried = hd(S).w.robot === 'clean'),
    },
    {
      on: 'copy',
      free: 1,
      t: 'Your turn: find a plan that works',
      m: 'Change something, then save it, as often as you like. Nothing you do here can wake anyone.',
      goals: planGoals,
      now: (S) => switches(S, Object.keys(PLAN)),
      best: (S) => towards(S, PLAN, 1),
      done: (S) => S.ready || (S.ready = S.on !== 'main' && has(hd(S).w, PLAN)),
    },
    {
      t: 'Go back to the real house',
      m: 'Your plan works. git switch takes you back to main, the real house. Look at the lights when you get there.',
      now: () => [{ c: 'git switch main', l: 'Go to the real house' }],
      done: (S) => S.on === 'main',
    },
    {
      on: 'main',
      free: 1,
      checkpoint: 1,
      t: 'Your turn: do it for real',
      m: 'Nothing has changed here. Your tests stayed in the copy. Use the same plan, but now a bark wakes the owner. Remember: he needs food before the lights go out.',
      goals: planGoals,
      now: (S) => switches(S, Object.keys(PLAN)),
      best: (S) => towards(S, PLAN, 1),
      done: (S) => S.on === 'main' && has(hd(S).w, PLAN),
    },
    {
      on: 'main',
      t: 'Climb in',
      m: 'The dog is eating, and the hall is dark.',
      at: [360, 250, 'The trophy'],
      now: () => [
        {
          a: 'Climb in and take the trophy',
          f: (S) =>
            win(
              S,
              'The trophy is yours!',
              'You made your mistakes in a copy, where they cost nothing. That is why coders start almost every job with a new branch.',
            ),
        },
      ],
    },
  ],
  real: [
    ['git switch -c', "Makes a branch: your own copy of the project, where you can't break the real one."],
    ['git switch', 'Moves you between branches. Your files change to match.'],
  ],
};

const SLEEPY = { coffee: 'off', radio: 'lullaby', heating: 'warm' };
const theMuseum = {
  n: 'The museum',
  p: 'Two plans. Make them one.',
  place: 'museum',
  med: 1,
  map: 1,
  others: ['lasers'],
  hidden: (S) => !S.listed,
  goal: 'Take the diamond, together with your partner Mina.',
  intro:
    'Mina takes care of the lasers and you take care of the guard. You each work in your own branch, so nobody gets in the way. Then you will join the two halves in the real museum.',
  teach: ['branch', 'merge'],
  loot: G(0, 0, gem, 0.72),
  scene: museum,
  label: { coffee: 'Coffee machine', radio: 'Radio', heating: 'Heating' },
  opts: { coffee: ['on', 'off'], radio: ['news', 'rock', 'lullaby'], heating: ['cool', 'warm'] },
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
    {
      t: "Find Mina's branch",
      m: 'Her half is ready. git branch lists every branch there is.',
      at: [440, 300, 'Lasers'],
      now: () => [{ c: 'git branch', l: 'List all branches' }],
      done: (S) => S.listed,
    },
    {
      t: 'Make a branch for your half',
      m: 'The same command as in the townhouse. This one will be called guard.',
      at: [240, 330, 'Your half'],
      now: () => [{ c: 'git switch -c guard', l: 'Make a copy and go there' }],
      done: (S) => mine(S),
    },
    {
      on: 'copy',
      free: 1,
      t: 'Your turn: put the guard to sleep',
      m: 'What makes people sleepy? Change something, then save it, until all three are done.',
      goals: (S) => [
        ['No more coffee', hd(S).w.coffee === 'off'],
        ['Soft music', hd(S).w.radio === 'lullaby'],
        ['A warm room', hd(S).w.heating === 'warm'],
      ],
      now: (S) => switches(S, Object.keys(SLEEPY)),
      best: (S) => towards(S, SLEEPY, 1),
      done: (S) => S.ready || (S.ready = S.on !== 'main' && has(hd(S).w, SLEEPY)),
    },
    {
      t: 'Go back to the real museum',
      m: 'Both halves work, each in its own copy. The real museum still knows nothing about them.',
      now: () => [{ c: 'git switch main', l: 'Go to the real museum' }],
      done: (S) => S.on === 'main',
    },
    {
      on: 'main',
      free: 1,
      checkpoint: 1,
      t: 'Which half goes first?',
      m: 'git merge brings a branch into the one you are in. Choose the order with care: the guard is awake, and he can see the lasers from where he stands.',
      at: [240, 330, 'Wide awake'],
      now: (S) => [
        { c: 'git merge ' + mine(S), l: 'Put the guard to sleep' },
        { c: 'git merge lasers', l: 'Switch off the lasers' },
      ],
      done: (S) => merged(S, mine(S)) || J5(S.all[S.br.main].w) === 'sleep',
    },
    {
      on: 'main',
      free: 1,
      t: "Your turn: join Mina's half",
      m: 'He is asleep, so now the lasers can go. Her branch is called lasers.',
      at: [440, 300, 'Lasers'],
      now: () => [{ c: 'git merge lasers', l: 'Switch off the lasers' }],
      done: (S) => S.all[S.br.main].w.lasers === 'off',
    },
    {
      on: 'main',
      t: 'Take the diamond',
      m: 'The guard is asleep, the lasers are off, and the case is open.',
      at: [440, 190, 'The diamond'],
      now: () => [
        {
          a: 'Take the diamond',
          f: (S) =>
            win(
              S,
              'The diamond is yours!',
              'Two people worked at the same time without getting in each other\'s way. Then "merge" made their work one.',
            ),
        },
      ],
    },
  ],
  real: [
    ['git branch', 'Lists all the branches in a project.'],
    [
      'git merge',
      'Brings another branch into the one you are on. Git joins the changes by itself when they are in different places.',
    ],
  ],
};

const BOTH = 'Fixed the door. Nothing to report.';
const RIGHT = { patrol: '23:00', door: 'unlocked', logbook: BOTH };
const settled = (k) => (S) => (S.conf ? S.conf.f[k]?.pick != null : merged(S, 'plan'));
const question = (k, t, m, at, first) => ({
  conflict: 1,
  free: 1,
  checkpoint: first,
  t,
  m,
  at,
  now: () => [{ pick: k }],
  best: () => ({ pick: k, v: RIGHT[k] }),
  done: settled(k),
});
const jewelleryShop = {
  n: 'The jewellery shop',
  p: 'You and the guard changed the same files.',
  place: 'shop',
  med: 1,
  map: 1,
  goal: 'Take the tiara, without the guard noticing that his files changed.',
  intro:
    'Your plan is ready in your own branch. But while you were planning, the guard was working too, and he changed the same files. Git calls that a conflict. It sounds scary, but it only means: two answers, you choose.',
  teach: [],
  loot: G(0, 16, tiara, 0.72),
  scene: jewels,
  label: { patrol: 'Patrol', door: 'Front door', logbook: 'Log book' },
  opts: {},
  picks: (k, c, S) => {
    const [h, y] = S.on === 'main' ? [c.ours, c.theirs] : [c.theirs, c.ours];
    return [
      ["Keep the guard's", h],
      ['Keep yours', y],
      ...(k === 'logbook' ? [['Keep both', h + ' ' + y]] : []),
    ];
  },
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
        S.on === 'main' ? 'This is the real shop.' : 'You are in your copy.',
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
    if (w.logbook.startsWith('Nothing'))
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
      S.br.plan = S.all[S.br.plan].p[0];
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
    {
      checkpoint: 1,
      t: 'Go to the real shop',
      m: 'In your copy, everything is ready: no patrol, door unlocked, case open.',
      now: () => [{ c: 'git switch main', l: 'Go to the real shop' }],
      done: (S) => S.on === 'main',
    },
    {
      on: 'main',
      free: 1,
      t: 'Your turn: bring your plan in',
      m: 'Compare the two columns in the table. Both of you changed the patrol, the door and the log book. Merge your branch, called plan, and see what Git does.',
      now: () => [{ c: 'git merge plan', l: 'Bring your plan into the real shop' }],
      done: (S) => S.conf || merged(S, 'plan'),
    },
    question(
      'patrol',
      'When does the guard walk his round?',
      'It is 22:00 now. He picked this time himself, and he keeps checking it on his phone.',
      [256, 92, '22:00'],
      1,
    ),
    question(
      'door',
      'What about the door?',
      "He won't look at it again until his round. And you still need to get in.",
      [95, 250, 'The door'],
    ),
    question(
      'logbook',
      'What should the log book say?',
      'The guard will miss his own line if it disappears. And the boss, who reads it at midnight, wants to see "Nothing to report."',
      [616, 312, 'The log book'],
    ),
    {
      conflict: 1,
      t: 'Tell Git they are settled',
      m: 'You chose an answer for all three. git add marks them as done. The dot means: every file.',
      now: () => [{ c: 'git add .', l: 'Mark all files as settled' }],
      done: (S) => (S.conf ? Object.values(S.conf.f).every((x) => x.added) : merged(S, 'plan')),
    },
    {
      conflict: 1,
      free: 1,
      t: 'Your turn: save the merge',
      m: 'The real shop changes the moment you commit.',
      at: [95, 250, 'Watch this'],
      now: () => [{ c: 'git commit -m "Merge plan"', l: 'Save it' }],
      done: (S) => merged(S, 'plan') && S.st === 'play',
    },
    {
      t: 'Take the tiara',
      m: 'The door is open, the case is open, and he is watching his burger.',
      at: [420, 140, 'The tiara'],
      now: () => [
        {
          a: 'Take the tiara',
          f: (S) =>
            win(
              S,
              'The tiara is yours!',
              'Two people changed the same lines. You read both sides and kept what made sense. Plenty of coders are afraid of this, and you just did it in the dark.',
            ),
        },
      ],
    },
  ],
  real: [
    [
      'A merge conflict',
      'Happens when two people change the same lines. Git shows both, and you edit the file to what it should be.',
    ],
    ['git add, then git commit', 'Tells Git a conflict is settled, and finishes the merge.'],
    ['git merge --abort', 'Calls the merge off and puts everything back. Nobody minds.'],
  ],
};

export default [townhouse, theMuseum, jewelleryShop];
