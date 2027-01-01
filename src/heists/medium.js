// Medium: practise on a branch, join two plans, settle a conflict.

import { hd, dirty, put, isAnc, goTo } from '../git.js';
import { say, caught, win, undo, begin } from './story.js';
import { G, gem } from '../art/parts.js';
import { trophy, J4, house, J5, museum, tiara, jewels } from '../art/medium.js';

export default [
  {
    n: 'The townhouse',
    p: 'Practise on a copy before you wake the dog.',
    dir: 'townhouse',
    place: 'house',
    med: 1,
    teach: ['switch'],
    loot: G(0, 34, trophy, 1),
    scene: house,
    opts: {
      lights: ['on', 'off'],
      robot: ['dock', 'clean'],
      feeder: ['full', 'drop'],
      window: ['locked', 'open'],
    },
    desc: { lights: 'in the hall', robot: 'a robot vacuum', feeder: 'feeds the dog', window: 'your way in' },
    start(S) {
      begin(S, { lights: 'on', robot: 'dock', feeder: 'full', window: 'locked' });
      say(
        S,
        'A smart home with a very big dog.',
        'The trophy is right behind him. You can control the lights, the robot vacuum and the food machine, but you have no idea how he will react. One bark and the owner wakes up. So make a copy of the house, and practise on that.',
      );
    },
    edit(S) {
      const c = S.on != 'main';
      say(
        S,
        dirty(S).length ? 'Changed, not saved.' : 'Back to how it was.',
        dirty(S).length
          ? c
            ? 'Save it to see what happens in the copy.'
            : 'Careful. You are changing the real house.'
          : '',
      );
    },
    judge(w) {
      const d = J4(w);
      return d == 'fight'
        ? ['The dog declares war on the vacuum!', 'Barking, crashing, a lamp goes over.']
        : d == 'howl'
          ? [
              'He is afraid of the dark!',
              'The lights go out and he howls like a wolf. He needs something to take his mind off it first.',
            ]
          : null;
    },
    enter(w) {
      if (w.window != 'open') return ['soft', 'The window is locked.', 'You need a way in.'];
      if (w.feeder != 'drop')
        return [
          'bad',
          'You step on his tail.',
          'He is asleep right in front of the trophy. Give him a reason to be somewhere else.',
        ];
      if (w.lights == 'on')
        return [
          'bad',
          'The owner comes down for water.',
          'The dog is busy, but the hall is bright and there you are. It should be dark.',
        ];
      return ['good'];
    },
    git(S) {
      const A = [],
        d = dirty(S),
        c = S.on != 'main',
        t = Object.keys(S.br).find((b) => b != 'main');
      if (!t)
        A.push({
          c: 'git switch -c test',
          l: d.length
            ? 'Make a copy, and take these changes with you'
            : 'Make a copy of the house to practise on',
        });
      if (d.length)
        A.push({
          c: `git commit -am "${d.map((k) => k + ' ' + S.w[k]).join(', ')}"`,
          l: c ? 'Save it in the copy' : 'Save it, and the real house obeys',
          alt: !t,
        });
      else if (t)
        A.push({
          c: 'git switch ' + (c ? 'main' : t),
          l: c ? 'Go back to the real house' : 'Go to the copy',
          alt: !(c && S.good),
        });
      return A;
    },
    acts(S) {
      const c = S.on != 'main';
      const t = Object.keys(S.br).length > 1;
      if (!c && !t && !S.n) return [];
      return [
        {
          l: c ? 'Test run: climb into the copy' : 'Climb in and take the trophy',
          f() {
            const w = hd(S).w,
              r = S.J.enter(w);
            if (r[0] == 'soft') return say(S, r[1], r[2]);
            if (c) {
              if (r[0] == 'bad')
                return say(
                  S,
                  'In the copy: ' + r[1].charAt(0).toLowerCase() + r[1].slice(1),
                  r[2] + ' Good thing this is made of cardboard.',
                );
              S.good = 1;
              return say(
                S,
                'It works, in the copy!',
                'Food first, lights out, window open, and leave that vacuum alone. The real house has not changed at all. Go back to main and do the same there.',
              );
            }
            if (r[0] == 'bad') return caught(S, r[1], r[2], 1);
            win(
              S,
              'The trophy is yours!',
              t
                ? S.n
                  ? 'Mistakes in the copy cost you nothing. The ones in the real house woke somebody up. That is the whole point of a copy.'
                  : 'You tried it all on a copy first, and the real house never heard a thing. Best Dog in Show 1987 slept right through.'
                : 'You did it without practising. Brave. Coders who skip the copy are not always so lucky.',
            );
          },
        },
      ];
    },
    on(S, r) {
      const c = S.on != 'main',
        w = hd(S).w;
      if (r.v == 'switch')
        return say(
          S,
          r.made
            ? 'Now there are two houses.'
            : c
              ? 'You are in the copy.'
              : 'You are back at the real house.',
          r.made
            ? `The copy is called ${r.made}. Whatever you save here, the real house never knows. So try things. Make a mess.`
            : c
              ? 'Nothing here can wake anybody.'
              : 'Look at the files: everything is how the owner left it. Your experiments stayed in the copy.' +
                (S.good ? ' Now do it for real.' : ''),
        );
      if (r.v == 'commit' || (r.v == 'merge' && !r.same)) {
        const j = S.J.judge(w);
        if (j) {
          if (c) return say(S, j[0], j[1] + ' But only in the copy. The real dog is still asleep.');
          S.bad = 1;
          return caught(S, j[0], j[1] + ' The owner is awake. This is what copies are for.');
        }
        const e = (r.ks || ['feeder']).includes('feeder') && w.feeder == 'drop';
        return say(
          S,
          e ? 'Dinner time.' : 'Saved, and quiet.',
          e
            ? 'He trots off to the kitchen' +
                (c ? ', in the copy.' : '.') +
                (w.lights == 'on' ? ' The hall is still very bright, though.' : '')
            : c
              ? 'Nobody stirs. Do a test run when you think it is ready.'
              : 'Nobody stirs.',
        );
      }
      if (r.v == 'add' || r.v == 'restore') say(S, r.v == 'add' ? 'Packed.' : 'Put back.', '');
      if (r.v == 'branch')
        say(
          S,
          r.made ? 'You made a copy.' : 'These are your branches.',
          r.made ? `It is called ${r.made}. Go there with git switch.` : '',
        );
    },
    again(S) {
      if (S.bad) {
        undo(S);
        S.bad = 0;
      }
      say(
        S,
        'You hide in the hedge.',
        'The owner puts everything back and goes to bed. ' +
          (Object.keys(S.br).length > 1 ? 'Practise a little more.' : 'Make a copy first this time.'),
      );
    },
    real: [
      [
        'git switch -c',
        'Makes a branch: your own copy of the project, where nothing you do can break the real one.',
      ],
      ['git switch', 'Moves between branches. Your files change to match the one you are on.'],
    ],
  },

  {
    n: 'The museum',
    p: 'Two plans. Make them one.',
    dir: 'museum',
    place: 'museum',
    med: 1,
    pre: 1,
    teach: ['branch', 'merge'],
    loot: G(0, 0, gem, 0.72),
    scene: museum,
    opts: { radio: ['news', 'rock', 'lullaby'], heating: ['cool', 'warm'], coffee: ['on', 'off'] },
    desc: {
      radio: 'by the guard',
      heating: 'by the guard',
      coffee: 'his coffee machine',
      lasers: 'Mina handles this',
      camera: 'Mina handles this',
      case: 'Mina handles this',
    },
    start(S) {
      const w = { radio: 'news', heating: 'cool', coffee: 'on', lasers: 'on', camera: 'on', case: 'locked' };
      begin(S, w);
      let p = 'a1f0',
        x = { ...w };
      [
        ['c37b', 'Camera plays a loop', { camera: 'loop' }],
        ['e5d2', 'Lasers off', { lasers: 'off' }],
        ['f908', 'Case open', { case: 'open' }],
      ].forEach(([id, m, c]) => {
        x = { ...x, ...c };
        p = put(S, { id, m, by: 'Mina', w: { ...x }, p: [p], b: 'lasers' });
      });
      S.br.lasers = p;
      say(
        S,
        'You have a partner now.',
        "Mina is good with lasers. You are good with people, especially sleepy ones. She says her half is done and waiting for you on a branch, but she didn't say which. List them.",
      );
    },
    edit(S) {
      say(
        S,
        dirty(S).length ? 'Changed, not saved.' : 'Back to how it was.',
        dirty(S).length
          ? S.on == 'main'
            ? 'This would happen in the real museum.'
            : 'Save it to see how the guard likes it.'
          : '',
      );
    },
    git(S) {
      if (!S.listed) return [{ c: 'git branch', l: 'List every branch' }];
      const A = [],
        d = dirty(S),
        on = S.on,
        m = on == 'main',
        me = Object.keys(S.br).find((b) => b != 'main' && b != 'lasers');
      if (d.length)
        A.push({
          c: `git commit -am "${d.map((k) => k + ' ' + S.w[k]).join(', ')}"`,
          l: m ? 'Save it, and the real museum obeys' : 'Save it in the copy',
        });
      if (!me && m) A.push({ c: 'git switch -c guard', l: 'Make a copy for your half', alt: !!d.length });
      if (!d.length) {
        if (m)
          [me, 'lasers'].forEach(
            (b) =>
              b &&
              !isAnc(S, S.br[b], S.br.main) &&
              A.push({
                c: 'git merge ' + b,
                l:
                  b == me ? 'Bring your half into the real museum' : "Bring Mina's half into the real museum",
              }),
          );
        Object.keys(S.br)
          .filter((b) => b != on)
          .forEach((b) =>
            A.push({
              c: 'git switch ' + b,
              l:
                b == 'main'
                  ? 'Go to the real museum'
                  : b == 'lasers'
                    ? "Look at Mina's copy"
                    : 'Go to your copy',
              alt: !(b == 'main' && on == me && J5(hd(S).w) == 'sleep'),
            }),
          );
      }
      return A;
    },
    acts(S) {
      if (S.on != 'main' || !S.listed) return [];
      return [
        {
          l: 'Take the diamond',
          f() {
            const w = hd(S).w;
            if (w.lasers == 'on')
              return caught(
                S,
                'Zap!',
                "You get one toe into the lasers. Mina's half is not in the real museum yet.",
              );
            if (J5(w) != 'sleep') return caught(S, 'Caught!', 'The guard is very much awake.');
            win(
              S,
              'The diamond is yours!',
              "Two people worked at the same time without getting in each other's way. Then two commands made both plans real.",
            );
          },
        },
      ];
    },
    on(S, r) {
      const w = hd(S).w,
        g = J5(w),
        m = S.on == 'main';
      if (r.v == 'branch') {
        const f = !S.listed;
        S.listed = 1;
        return say(
          S,
          r.made ? 'You made a copy.' : f ? 'There it is: lasers.' : 'Your branches.',
          r.made
            ? `Go there with git switch ${r.made}.`
            : f
              ? "main is the real museum. lasers is Mina's copy, where her half already works. Now make a copy for your half: put that guard to sleep."
              : '',
        );
      }
      if (r.v == 'switch') {
        S.listed = 1;
        if (r.made)
          return say(
            S,
            'Your own copy.',
            "Mina's lasers are not in here, and that is fine. You only worry about the guard. What makes people sleepy?",
          );
        return say(
          S,
          m
            ? 'You are in the real museum.'
            : S.on == 'lasers'
              ? "This is Mina's copy."
              : 'You are in your copy.',
          m
            ? Object.keys(S.br).some(
                (b) => b != 'main' && b != 'lasers' && J5(S.all[S.br[b]].w) == 'sleep',
              ) && J5(w) != 'sleep'
              ? 'Both halves work, each in its own copy. Nothing has happened here yet. Bring them in, but think about which goes first. The guard can see the laser panel.'
              : 'Nothing has happened here yet.'
            : S.on == 'lasers'
              ? 'Lasers off, camera on a loop, case open. Lovely work. But in here the guard is wide awake.'
              : g == 'sleep'
                ? 'He is still asleep in here.'
                : 'The guard is your problem.',
        );
      }
      const gm = {
        coffee: ['He pours another cup.', 'As long as there is coffee, he will never sleep.'],
        dance: ['He loves this song!', 'He has not danced like this in years. Wrong direction.'],
        yawn: ['He yawns.', 'Getting there. One more thing should do it.'],
        watch: ['He stares at the diamond.', 'Nothing on the radio but news. He is bored, but awake.'],
        sleep: [
          'He is fast asleep.',
          m ? 'For real.' : 'Your half works, in your copy. Time to bring it to the real museum.',
        ],
      }[g];
      if (r.v == 'commit') return say(S, gm[0], gm[1]);
      if (r.v == 'merge') {
        if (r.same) return say(S, 'Nothing new.', 'That half is already in here.');
        if (m && w.lasers == 'off' && g != 'sleep') {
          S.bad = 1;
          return caught(
            S,
            'The laser panel goes dark!',
            "And the guard, wide awake, is looking right at it. Put him to sleep first, then bring in Mina's half.",
          );
        }
        if (!m) return say(S, 'Both halves work together in this copy.', 'Now the real museum needs them.');
        return say(
          S,
          w.lasers == 'off' ? 'The lasers go out.' : gm[0],
          w.lasers == 'off'
            ? 'The camera loops, the case is open, and he is still snoring. Git joined both halves for you, because you each changed different files.'
            : "Your half is in the real museum now. Next, Mina's.",
        );
      }
      if (r.v == 'add' || r.v == 'restore') say(S, r.v == 'add' ? 'Packed.' : 'Put back.', '');
    },
    again(S) {
      if (S.bad) {
        undo(S, 1);
        S.bad = 0;
        say(
          S,
          'You slip out through the gift shop.',
          'He switches everything back on. Both copies are safe on your laptop, so try another order.',
        );
      } else say(S, 'You slip out through the gift shop.', 'He goes back to his post.');
    },
    real: [
      ['git branch', 'Lists all the branches in a project.'],
      [
        'git merge',
        'Brings another branch into the one you are on. Git joins the changes by itself when they touch different things.',
      ],
    ],
  },

  {
    n: 'The jewellery shop',
    p: 'You and the guard changed the same files.',
    dir: 'jewellery-shop',
    place: 'shop',
    med: 1,
    pre: 2,
    teach: ['merge --abort'],
    loot: G(0, 16, tiara, 0.72),
    scene: jewels,
    opts: {},
    desc: {
      patrol: 'when the guard walks his round',
      door: 'the front door',
      logbook: 'the boss reads it at midnight',
      case: 'the glass case',
      lights: 'in the shop',
    },
    tip: {
      patrol: 'He set this himself, and keeps checking it on his phone. It is 22:00 now.',
      door: "He won't look at the door again until his patrol.",
      logbook: 'He will notice if his line is gone. The boss will worry if yours is.',
    },
    picks: (k, c, S) => {
      const [h, y] = S.on == 'main' ? [c.ours, c.theirs] : [c.theirs, c.ours];
      return [['Keep his', h], ['Keep yours', y], ...(k == 'logbook' ? [['Keep both', h + ' ' + y]] : [])];
    },
    start(S) {
      const w = { patrol: '21:00', door: 'locked', logbook: 'empty', case: 'locked', lights: 'bright' };
      begin(S, w);
      S.br.plan = put(S, {
        id: 'c37b',
        m: 'My plan',
        by: 'You',
        w: { ...w, patrol: 'never', door: 'unlocked', logbook: 'Nothing to report.', case: 'open' },
        p: ['a1f0'],
        b: 'plan',
      });
      S.br.main = put(S, {
        id: 'e5d2',
        m: 'Patrol after dinner, door double locked',
        by: 'The guard',
        w: { ...w, patrol: '23:00', door: 'double-locked', logbook: 'Fixed the door.', lights: 'dim' },
        p: ['a1f0'],
        b: 'main',
      });
      S.on = 'plan';
      goTo(S, 'c37b');
      say(
        S,
        'Your plan is ready.',
        'It works in your copy: no patrol, door unlocked, case open. All you have to do is bring it into the real shop. Easy.',
      );
    },
    edit(S) {
      const F = Object.values(S.conf.f),
        n = F.filter((x) => x.pick == null).length;
      say(
        S,
        n ? `${n} left to settle.` : 'All settled.',
        n
          ? 'Read both versions. Yours is not always the right one.'
          : 'Tell Git you are happy with these, then save.',
      );
    },
    git(S) {
      const C = S.conf;
      if (C) {
        const F = Object.values(C.f),
          A = [];
        if (F.every((x) => x.added))
          A.push({
            c: 'git commit -m "Merge plan"',
            l: S.on == 'main' ? 'Save the merge, and the real shop obeys' : 'Save the merge in your copy',
          });
        else if (F.every((x) => x.pick != null)) A.push({ c: 'git add .', l: 'Mark them all as settled' });
        A.push({ c: 'git merge --abort', l: 'Call it off for now', alt: 1 });
        return A;
      }
      if (S.on != 'main') return [{ c: 'git switch main', l: 'Go to the real shop' }];
      const A = [];
      if (!isAnc(S, S.br.plan, S.br.main))
        A.push({ c: 'git merge plan', l: 'Bring your plan into the real shop' });
      A.push({ c: 'git switch plan', l: 'Look at your copy again', alt: 1 });
      return A;
    },
    acts(S) {
      const w = hd(S).w;
      return S.on == 'main' && !S.conf && w.case == 'open' && w.door == 'unlocked'
        ? [
            {
              l: 'Take the tiara',
              f() {
                win(
                  S,
                  'The tiara is yours!',
                  'Two people changed the same lines. You read both sides, kept what made sense, and even used both once. Plenty of coders are scared of this. You just did it in the dark.',
                );
              },
            },
          ]
        : [];
    },
    on(S, r) {
      const w = hd(S).w;
      if (r.v == 'switch')
        return say(
          S,
          S.on == 'main' ? 'Something is different.' : 'You are in your copy.',
          S.on == 'main'
            ? 'While you were planning, the guard was working too. He moved his patrol, double locked the door and wrote in the log book. You changed those same three files.'
            : 'Here, your plan still works perfectly.',
        );
      if (r.abort)
        return say(
          S,
          'As if nothing happened.',
          'Calling it off is always allowed. Merge again when you are ready.',
        );
      if (r.conf)
        return say(
          S,
          'You both changed the same things.',
          "Git joined what it could: the case is yours, the lights are his. But three files have two answers each, and it won't guess. The top one is " +
            (S.on == 'main' ? 'his, the bottom one is yours' : 'yours, the bottom one is his') +
            '. You decide.',
        );
      if (r.v == 'add')
        return say(
          S,
          'Settled.',
          S.conf && Object.values(S.conf.f).every((x) => x.added)
            ? 'Git is happy. Save it, and it becomes real.'
            : '',
        );
      if (S.on != 'main' && (r.merged || r.v == 'merge'))
        return say(
          S,
          'Settled, in your copy.',
          'Nothing has happened in the real shop yet. Go there and bring this in.',
        );
      if (S.on == 'main' && !r.same && (r.merged || r.v == 'merge')) {
        S.cm = !!r.merged;
        const bad = (t, m) => {
          S.bad = 1;
          caught(S, t, m);
        };
        if (w.patrol != '23:00')
          return bad(
            '"I never wrote never."',
            'The guard checks his phone, sees his patrol is gone, and gets up to look around. He would not have noticed his own time.',
          );
        if (w.logbook.startsWith('Nothing'))
          return bad(
            '"Where is my line?"',
            'He opens the log book and his entry has disappeared. Now he is suspicious.',
          );
        if (!w.logbook.includes('Nothing'))
          return bad(
            'The phone rings.',
            'The boss reads "Fixed the door." and nothing else, and calls to ask what broke. The guard goes to check the door. You are at the door.',
          );
        if (w.door != 'unlocked')
          return bad(
            'You rattle the door.',
            'Double locked. He hears it from his desk. You did need your version of that one.',
          );
        return say(
          S,
          'The lock clicks.',
          'His patrol is at 23:00, as he wanted. The log book says "Fixed the door. Nothing to report." You have an hour.',
        );
      }
      if (r.v == 'merge') say(S, 'Nothing new.', 'That is already in here.');
    },
    again(S) {
      if (S.bad && !S.cm) {
        S.br.plan = S.all[S.br.plan].p[0];
        undo(S, 1);
        S.bad = 0;
        say(
          S,
          'You duck behind a parked car.',
          'He puts it all back. Your copy is how it was before you settled things, so think about that last choice.',
        );
      } else if (S.bad) {
        S.br.main = S.back;
        const b = S.cback;
        S.on = 'main';
        S.conf = b.conf;
        Object.values(S.conf.f).forEach((x) => (x.added = 0));
        S.w = { ...b.w };
        S.idx = { ...b.idx };
        S.bad = 0;
        say(
          S,
          'You duck behind a parked car.',
          'He puts it all back. You are in the middle of the merge again, so think about that last choice.',
        );
      } else say(S, 'You duck behind a parked car.', '');
    },
    real: [
      [
        'A merge conflict',
        'Happens when two people change the same lines. Git shows both versions. You edit the file to what it should be, then git add and git commit.',
      ],
      ['git merge --abort', 'Calls the merge off and puts everything back. Nobody minds.'],
    ],
  },
];
