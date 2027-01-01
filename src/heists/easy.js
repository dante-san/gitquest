// Easy: change one thing, save it, undo a mistake.

import { hd, f, unst, stg } from '../git.js';
import { say, caught, win, undo, begin } from './story.js';
import { C, G, pearls } from '../art/parts.js';
import { jar, shop, cake, bakery, DS, vault } from '../art/easy.js';

export default [
  {
    n: 'The corner shop',
    p: 'Turn off the lights and slip in.',
    dir: 'corner-shop',
    teach: ['status', 'add', 'commit'],
    loot: G(0, 26, jar(1, 16), 0.8),
    scene: shop,
    opts: { sign: ['on', 'off'], door: ['locked', 'unlocked'], chime: ['loud', 'quiet'] },
    desc: { sign: 'the big pink sign', door: 'the front door', chime: 'rings when someone walks in' },
    start(S) {
      begin(S, { sign: 'on', door: 'locked', chime: 'loud' });
      say(
        S,
        'You want that jar of sweets.',
        'He sits right behind it, under a very bright sign. But this shop runs on code, and his wifi has no password. His files are on your laptop. Change something.',
      );
    },
    edit(S) {
      if (!S.ed) {
        S.ed = 1;
        return say(
          S,
          'Nothing happens.',
          "You changed it on your laptop, but the shop doesn't know yet. Ask Git what is going on.",
        );
      }
      const ch = unst(S).length;
      say(
        S,
        ch ? 'Changed, on your laptop only.' : 'Back to how it was.',
        ch ? 'The shop only listens to saved changes.' : '',
      );
    },
    git(S) {
      const A = [],
        u = unst(S),
        s = stg(S);
      if (!S.stat) return u.length ? [{ c: 'git status', l: 'Ask what has changed' }] : [];
      u.forEach((k) => A.push({ c: 'git add ' + f(k), l: 'Pack this change', k }));
      if (s.length)
        A.push({
          c: `git commit -m "${s.map((k) => k + ' ' + S.idx[k]).join(', ')}"`,
          l: 'Save it, and the shop obeys',
        });
      return A;
    },
    acts(S) {
      if (!S.stat && !S.n) return [];
      return [
        {
          l: 'Walk in',
          f() {
            const w = hd(S).w;
            if (w.sign == 'on')
              return caught(
                S,
                'Caught!',
                'You walk up under a giant pink light and wave. He waves back, then picks up the phone. Get rid of the light first.',
              );
            if (w.door == 'locked')
              return say(S, 'It is locked.', 'He is busy at the fuse box, so now is the time to unlock it.');
            if (w.chime == 'loud')
              return caught(
                S,
                'Ding-dong!',
                'The door chime is very proud of itself. He comes straight back down.',
                1,
              );
            win(
              S,
              'The sweets are yours!',
              'You changed three small things, and saved them in the right order. That is the heart of Git.',
            );
          },
        },
      ];
    },
    on(S, r) {
      const w = hd(S).w;
      S.stat = 1;
      if (r.v == 'status') {
        say(
          S,
          'Git noticed your change.',
          'It sees the file is different, but not packed yet. Pack it, then save it. Only then does the shop obey.',
        );
      }
      if (r.v == 'add')
        say(
          S,
          'Packed.',
          r.all && r.ks.length > 1
            ? 'Everything goes in the next save together. Is that what you want?'
            : stg(S).length > 1
              ? 'Everything you packed will happen at the same moment.'
              : 'It is ready to go. Now save it with a short note.',
        );
      if (r.v == 'restore')
        say(
          S,
          r.staged ? 'Unpacked.' : 'Put back.',
          r.staged
            ? 'Still changed on your laptop, but not part of the next save.'
            : 'That file is how it was.',
        );
      if (r.v == 'commit') {
        const d = r.ks.includes('door') && w.door == 'unlocked';
        if (d && r.ks.includes('sign') && w.sign == 'off')
          return (
            (S.bad = 1),
            caught(
              S,
              'Clunk!',
              'The sign dies and the lock clunks at the same moment. He looks right at the door, and at you. Do one thing at a time.',
            )
          );
        if (d && w.sign == 'on')
          return (
            (S.bad = 1),
            caught(S, 'Clunk!', 'He hears the lock from his chair. Get him away from the counter first.')
          );
        if (r.ks.includes('sign'))
          return say(
            S,
            w.sign == 'off' ? 'Darkness.' : 'The sign comes back on.',
            w.sign == 'off'
              ? 'He sighs and goes upstairs to check the fuse box. The counter is empty.' +
                  (w.chime == 'quiet' ? ' Now the door.' : '')
              : 'He comes back down and sits at the counter.',
          );
        if (d)
          return say(
            S,
            'The lock clicks open.',
            w.chime == 'loud'
              ? 'He is upstairs and hears nothing. Look at the door again, though. Is anything else going to make a noise?'
              : 'He is upstairs, and the chime is quiet. Go.',
          );
        if (r.ks.includes('chime'))
          return say(
            S,
            w.chime == 'quiet' ? 'The chime goes quiet.' : 'The chime is loud again.',
            w.chime == 'quiet' && w.door == 'unlocked' && w.sign == 'off'
              ? 'Nothing left to give you away. Go.'
              : '',
          );
      }
    },
    again(S) {
      if (S.bad) {
        undo(S);
        S.bad = 0;
        say(
          S,
          'You hide behind the bin.',
          'He puts everything back and sits down. Your changes are still on your laptop, so choose again what to pack.',
        );
      } else say(S, 'You hide behind the bin.', 'He goes back to what he was doing.');
    },
    real: [
      ['git status', 'Shows which files you changed, and which are packed for the next save.'],
      [
        'git add',
        'Picks what goes into the next save. Handy when you changed five files but only two belong together.',
      ],
      ['git commit', 'Saves the packed changes with a short note.'],
    ],
  },

  {
    n: 'The bakery',
    p: 'A cat walks over your keyboard.',
    dir: 'bakery',
    teach: ['diff', 'restore'],
    loot: G(0, 26, cake, 0.58),
    scene: bakery,
    opts: { mixer: ['off', 'on'], backdoor: ['locked', 'open'] },
    desc: { oven: 'temperature', sprinklers: 'in case of fire', mixer: 'very loud', backdoor: 'your way in' },
    start(S) {
      begin(S, { mixer: 'off', oven: '180', sprinklers: 'off', backdoor: 'locked' });
      S.ph = 0;
      say(
        S,
        'The cake is perfect. The baker guards it.',
        'You are outside the back door with your laptop. Something loud on the other side of the room would get the baker away from that cake.',
      );
    },
    edit(S, k) {
      if (!S.ph && k == 'mixer') {
        S.ph = 1;
        S.fx = 'alarm';
        Object.assign(S.w, { oven: '9000', sprinklers: 'on', backdoor: 'open' });
        return say(S, 'No. No, no, no.', 'Before you can save, the bakery cat walks across your keyboard.');
      }
      say(S, unst(S).length ? 'Changed, on your laptop only.' : 'Back to how it was.', '');
    },
    git(S) {
      const A = [],
        u = unst(S),
        s = stg(S);
      if (S.ph == 1) return A;
      if (S.ph == 2 && !S.dif && u.length) A.push({ c: 'git diff', l: 'See exactly what changed' });
      if (S.dif || S.type)
        u.forEach((k) =>
          A.push(
            { c: 'git add ' + f(k), l: 'Pack it', k },
            { c: 'git restore ' + f(k), l: 'Put it back', k, alt: 1 },
          ),
        );
      if (s.length)
        A.push({
          c: `git commit -m "${s.map((k) => k + ' ' + S.idx[k]).join(', ')}"`,
          l: 'Save it, and the bakery obeys',
        });
      return A;
    },
    acts(S) {
      if (S.ph == 1)
        return [
          {
            l: 'Shoo the cat',
            f() {
              S.ph = 2;
              say(
                S,
                'What did it touch?',
                "Four files changed, and only one of them was you. Nothing is saved yet, so the bakery hasn't noticed. Find out what the cat did.",
              );
            },
          },
        ];
      return [
        {
          l: 'Sneak in and take the cake',
          f() {
            const w = hd(S).w;
            if (w.backdoor != 'open')
              return say(S, 'The back door is locked.', 'It needs to be open before you can go in.');
            if (w.mixer != 'on')
              return caught(
                S,
                'Caught!',
                'The baker is standing right next to the cake. Make some noise somewhere else first.',
                1,
              );
            win(
              S,
              'You have the cake!',
              'The cat changed three things. You kept the good one, put back the other two, and nobody will ever know.',
            );
          },
        },
      ];
    },
    on(S, r) {
      const w = hd(S).w;
      if (r.v == 'diff') {
        S.dif = r.diff.length ? r.diff : 0;
        return say(
          S,
          r.diff.length ? 'There it is.' : 'Nothing has changed.',
          r.diff.length
            ? 'Red is how it was. Green is how it is now. Some of this is terrible. Is any of it useful?'
            : '',
        );
      }
      S.dif = S.dif ? unst(S).map((k) => [k, S.idx[k], S.w[k]]) : S.dif;
      if (S.dif && !S.dif.length) S.dif = [];
      if (r.v == 'restore') {
        const k = r.ks[0];
        return say(
          S,
          r.staged ? 'Unpacked.' : 'Put back.',
          r.staged
            ? 'Still changed on your laptop.'
            : r.ks.length > 1
              ? 'Everything is how it was. Your mixer change too.'
              : {
                  oven: '180 degrees, like before. Nobody gets burned.',
                  sprinklers: 'Off, like before. The cake stays dry.',
                  mixer: 'The mixer is off again. That one was yours, and you need the noise.',
                  backdoor: 'Locked again. The cat may have been onto something there.',
                }[k],
        );
      }
      if (r.v == 'add')
        return say(
          S,
          'Packed.',
          stg(S).some((k) => S.idx.oven == '9000' || S.idx.sprinklers == 'on')
            ? 'Are you sure about all of it?'
            : 'Ready for the next save.',
        );
      if (r.v == 'status')
        return say(
          S,
          unst(S).length ? 'Git lists the changed files.' : 'All clear.',
          unst(S).length
            ? 'It tells you which files, but not what changed in them. For that you need a closer look.'
            : '',
        );
      if (r.v == 'commit') {
        if (w.oven == '9000')
          return (
            (S.bad = 1),
            caught(
              S,
              '9,000 degrees!',
              'The oven roars, the room fills with smoke, and the baker finds you coughing at the back door. Look at what you pack.',
            )
          );
        if (w.sprinklers == 'on')
          return (
            (S.bad = 1),
            caught(
              S,
              'It is raining indoors!',
              'The sprinklers soak everything. The baker, soaked too, sees you at the door. Look at what you pack.',
            )
          );
        return say(
          S,
          w.mixer == 'on'
            ? 'The mixer roars to life.'
            : w.backdoor == 'open'
              ? 'The back door swings open.'
              : 'Saved.',
          w.mixer == 'on'
            ? w.backdoor == 'open'
              ? 'Flour everywhere. The baker runs to turn it off, and the back door is open.'
              : 'The baker runs to turn it off. Now you only need a way in.'
            : 'But the baker has not moved from the cake.',
        );
      }
    },
    again(S) {
      if (S.bad) {
        undo(S);
        S.bad = 0;
        say(
          S,
          'You run around the block.',
          'The baker cleans up and puts it all back. Your changes are still on your laptop, so check them before you save.',
        );
      } else say(S, 'You step back outside.', 'Get the baker away from the cake first.');
    },
    real: [
      [
        'git diff',
        'Shows exactly what changed, line by line. Developers look at it before almost every save.',
      ],
      ['git restore', 'Throws away the changes in one file and puts it back how it was.'],
    ],
  },

  {
    n: 'The safe',
    p: 'The owner writes careless notes.',
    dir: 'jeweller',
    teach: ['log', 'reset'],
    loot: C(0, 0, 44, '#1f7078') + G(0, -2, pearls, 0.72),
    scene: vault,
    dials: 1,
    opts: { dial1: DS, dial2: DS, dial3: DS },
    desc: {},
    start(S) {
      const w = { dial1: '?', dial2: '?', dial3: '?' },
        o = 'The owner';
      begin(S, w, [
        { id: 'a1f0', m: 'Dial 1 is now something from the night sky', by: o, w },
        { id: 'c37b', m: 'Dial 2: no more moons, too gloomy', by: o, w },
        { id: 'e5d2', m: 'Dial 3 same as dial 1, I keep forgetting it', by: o, w },
      ]);
      S.bads = {};
      S.sol = null;
      S.s1 = null;
      S.s2 = Math.random() < 0.5 ? 'star' : 'crown';
      say(
        S,
        'Three dials. Three symbols each.',
        'The safe runs on code too. One wrong save and the alarm goes off. But people write all sorts of things in their save notes, so read the history first.',
      );
    },
    sync(S) {
      S.sol = [S.s1, S.s2, S.s1];
    },
    edit(S, k) {
      const n = unst(S).length;
      say(
        S,
        n > 1 ? `${n} dials turned.` : 'Dial turned.',
        n > 1
          ? "If you save them together and the alarm goes, you won't know which one was wrong."
          : 'The safe checks it when you save.',
      );
    },
    git(S) {
      if (S.st == 'alarm') return S.logd ? [] : [{ c: 'git log', l: 'List every save' }];
      const A = [],
        u = [...new Set([...unst(S), ...stg(S)])];
      if (!S.logd) A.push({ c: 'git log', l: 'Read the history' });
      if (u.length)
        A.push({
          c: `git commit -am "${u
            .sort()
            .map((k) => k.replace('dial', 'dial ') + ' ' + S.w[k])
            .join(', ')}"`,
          l: 'Pack and save in one go',
        });
      return A;
    },
    acts(S) {
      const w = hd(S).w;
      return S.sol && S.sol[0] && [1, 2, 3].every((i) => w['dial' + i] == S.sol[i - 1])
        ? [
            {
              l: 'Take the pearls',
              f() {
                win(
                  S,
                  'The pearls are yours!',
                  S.n > 1
                    ? 'You read the history, saved in small steps, and every mistake was one jump away from being undone.'
                    : 'You read the history, saved in small steps, and undid your one mistake.',
                );
              },
            },
          ]
        : [];
    },
    on(S, r) {
      if (r.v == 'log') {
        S.logd = 1;
        return say(
          S,
          S.st == 'alarm' ? 'Every save, newest first.' : "The owner can't keep a secret.",
          S.st == 'alarm'
            ? 'Pick the last moment when things were still fine.'
            : 'These notes are public to anyone with the files. Read them closely, then set a dial and save.',
        );
      }
      if (r.v == 'commit') {
        const w = hd(S).w,
          ks = r.ks;
        if (!S.s1 && ks.includes('dial1')) {
          const v = w.dial1;
          S.s1 = v == 'star' ? 'moon' : v == 'moon' ? (S.bads['dial1star'] ? 'moon' : 'star') : null;
        }
        if (!S.s1 && ks.includes('dial3') && w.dial3 != 'crown') S.s1 = w.dial3 == 'star' ? 'moon' : 'star';
        this.sync(S);
        const wrong = ks.filter((k) => w[k] != S.sol[+k[4] - 1]);
        if (wrong.length) {
          if (ks.length == 1) S.bads[ks[0] + w[ks[0]]] = 1;
          S.st = 'alarm';
          S.n++;
          S.fx = 'alarm';
          return say(
            S,
            'ALARM!',
            ks.length > 1
              ? `One of those ${ks.length} dials is wrong, and you can't tell which. Small saves are easier to fix. Now go back, quickly.`
              : S.logd
                ? 'Wrong symbol. Go back to a save from before this one, quickly.'
                : 'Wrong symbol. You need to go back to before this happened. List your saves.',
          );
        }
        const n = [1, 2, 3].filter((i) => w['dial' + i] == S.sol[i - 1]).length;
        S.fx = 'click';
        return say(
          S,
          'Click.',
          n == 3
            ? 'The door swings open.'
            : n == 2
              ? 'Two open. One to go.'
              : 'One dial open, and it is saved.' +
                (ks.includes('dial1') ? ' Read the notes again. What else does this tell you?' : ''),
        );
      }
      if (r.v == 'reset') {
        this.sync(S);
        const w = hd(S).w,
          ok = [1, 2, 3].every((i) => w['dial' + i] == '?' || w['dial' + i] == S.sol[i - 1]),
          n = [1, 2, 3].filter((i) => w['dial' + i] != '?').length;
        S.st = ok ? 'play' : 'alarm';
        return say(
          S,
          ok ? 'Silence.' : 'Still ringing!',
          ok
            ? (n
                ? 'The dials you already opened are still open.'
                : 'The alarm stops, as if nothing happened.') + " You remember what didn't work."
            : 'That save has the mistake in it too. Go back further.',
        );
      }
      if (r.v == 'restore' || r.v == 'add') say(S, r.v == 'add' ? 'Packed.' : 'Put back.', '');
    },
    real: [
      ['git log', 'Lists every save with its note. Notes stay readable, so never write a password in one.'],
      ['git commit -am', 'Packs and saves every changed file in one go.'],
      [
        'git reset --hard',
        "Goes back to an earlier save and drops what came after. Use it only on work you haven't shared.",
      ],
    ],
  },
];
