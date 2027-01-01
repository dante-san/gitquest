// Runs a heist: which step the player is on, what the card says, and what
// happens after every line they type. No page here, so the tests can play.

import { hd, dirty, f } from './git.js';
import { shell, text, line, parse, prompt } from './shell.js';
import { MANUAL, entry } from './manual.js';
import { HEISTS } from './heists/index.js';
import { say, undo, win, mine } from './heists/story.js';

const val = (x, S) => (typeof x === 'function' ? x(S) : x);

// st: brief (the goal), play, alarm (must undo now), caught, won
// mem: playing again from memory, without new-command boxes or a notebook
const fresh = (j, mem) => {
  const S = {
    j,
    mem: mem ? 1 : 0,
    k: 0,
    st: 'brief',
    step: 0,
    n: 0,
    log: [],
    lines: [],
    show: 0,
    miss: 0,
    ed: null,
  };
  Object.defineProperty(S, 'J', { value: HEISTS[j] });
  say(S, '');
  S.J.start(S);
  return S;
};
const begin = (S) => {
  S.st = 'play';
};

const last = (S) => S.step === S.J.steps.length - 1;
function advance(S) {
  if (S.st !== 'play' && S.st !== 'alarm') return;
  // something that was done is undone again, so go back to that step
  const lost = S.conf ? -1 : S.J.steps.findIndex((s, i) => i < S.step && s.keep && !s.done(S));
  if (lost >= 0) S.step = lost;
  while (!last(S) && S.in && S.J.steps[S.step].done(S)) {
    S.step++;
    S.show = S.miss = 0;
  }
}

/* ---------- the card ---------- */

// What the player sees now: title, text, marker, checklist, new commands.
// `best` is the next good move, used for hints (and by the tests):
//   { c: a command }   or   { k: a file, v: what it should say }
function view(S) {
  const step = S.J.steps[S.step];
  if (S.st === 'alarm' && !step.alarm)
    return {
      t: 'Wrong one. Undo it, quickly!',
      m: 'You know how: jump back to the save before this one.',
      best: { c: S.conf ? 'git merge --abort' : 'git reset --hard ' + (hd(S).p[0] || 'HEAD') },
    };
  if (S.blocked && dirty(S).length)
    return {
      t: 'You have unsaved changes',
      m: "Git stopped, because going on would overwrite them. You don't need them here. Jump back to your last save, which is called HEAD.",
      best: { c: 'git reset --hard HEAD' },
    };
  if (S.conf && !step.conflict) return conflict(S);
  const away = S.in && (step.on === 'main' ? S.on !== 'main' : step.on === 'copy' && S.on !== mine(S));
  if (away) {
    const b = step.on === 'main' ? 'main' : mine(S);
    return {
      t: 'You are on the wrong branch',
      m: `This has to happen on ${b}, and you are on ${S.on}.`,
      best: { c: 'git switch ' + b },
    };
  }
  return {
    t: val(step.t, S),
    m: val(step.m, S),
    at: step.at,
    goals: val(step.goals, S),
    best: step.best(S),
    teach: S.mem ? [] : step.teach || [],
  };
}

// a conflict the heist did not plan
function conflict(S) {
  const files = Object.entries(S.conf.f);
  const open = files.find(([, x]) => x.pick == null);
  return {
    t: 'Two answers to one question',
    m: `${files.map(([k]) => f(k)).join(' and ')} changed on ${S.on} and on ${S.conf.b}, and Git won't guess which one you meant. Open it, keep the line you want, then add and commit. Or call it off.`,
    best: open
      ? { k: open[0], v: open[1].ours }
      : files.every(([, x]) => x.added)
        ? { c: `git commit -m "Merge ${S.conf.b}"` }
        : { c: 'git add .' },
  };
}

// The two hints for the next move: first how, then exactly what to type.
// A command that is new on this card is already explained, so skip the first.
function hint(S, V) {
  const b = V.best;
  if (S.ed) {
    const k = b.k;
    if (k !== S.ed.k) return [`You don't need ${f(S.ed.k)} for this step. Close it again.`];
    return [
      S.conf?.f[k]
        ? `Delete every line except this, then save:\n${line(S, k, b.v)}`
        : `Change the line to this, then save:\n${line(S, k, b.v)}`,
    ];
  }
  const c = b.c || `nano ${f(b.k)}`;
  if (!entry(c)) return [`Any word will do:\n${c}`];
  const [how, what] = MANUAL[entry(c)];
  const exact = `Type this:\n${c}${/commit/.test(c) ? '\nThe note can be anything you like.' : ''}${b.k ? `\nThen make it say: ${line(S, b.k, b.v).replaceAll('\n', ' ')}` : ''}`;
  return V.teach?.includes(entry(c)) ? [exact] : [`${what}\n${how}`, exact];
}

// every command taught so far, for the notebook
const learned = (S) => {
  const all = [...HEISTS.slice(0, S.j).flatMap((h) => h.steps), ...S.J.steps.slice(0, S.step)];
  return [...new Set(all.flatMap((s) => s.teach || []))];
};

/* ---------- typing ---------- */

const RESULT = {
  add: ['Ready to save.'],
  restore: ['Put back.'],
  reset: ['You jumped back.'],
};
function afterGit(S, r, b, id) {
  if (S.br[b] !== id) S.back = { b, id }; // so the owner can put it back
  S.blocked = !r.ok && /overwritten/.test(r.o);
  if (!r.ok) return;
  if (S.on !== 'main' && !S.J.others?.includes(S.on)) S.own = S.on;
  S.fx = { commit: 'save', reset: 'rewind', merge: r.conf ? 'alarm' : 'join' }[r.v] || 'tap';
  say(S, ...(RESULT[r.v] || ['']));
  if (r.v === 'switch') say(S, `You are on ${S.on} now.`);
  if (r.abort) say(S, 'As if nothing happened.', 'Calling a merge off is always allowed.');
  S.J.on?.(S, r);
}

const answer = (S) => ({ t: S.t, m: S.m, tone: S.tone });
function type(S, raw) {
  if (!raw.trim()) return;
  const entry = { p: prompt(S), c: raw.trim() };
  S.lines.push(entry.c);
  say(S, '');
  if (S.ph) {
    // the cat is on the keyboard, so nothing else gets through
    S.J.shoo(S);
    S.log.push({ ...entry, ...answer(S) });
    return advance(S);
  }
  const b = S.on,
    id = S.br[b],
    x = shell(S, raw);
  S.fx = x.fx || 'tap';
  if (x.clear) return void (S.log = []);
  if (x.r) afterGit(S, x.r, b, id);
  if (x.exit) {
    if (last(S) && !S.conf && S.on === 'main') win(S, ...S.J.win);
    else say(S, 'Not yet.', `You can't take anything yet. Finish the step on the card first.`, 'note');
  }
  if (x.bad && ++S.miss > 1) S.show = Math.max(S.show, 1);
  S.log.push({ ...entry, o: x.o, bad: x.bad, ...answer(S) });
  if (x.open) S.ed = { k: x.open, text: text(S, x.open), err: '' };
  if (x.write) {
    S.ed = { k: x.write, text: '', err: '' };
    if (!save(S, x.body)) {
      S.log.push({ o: S.ed.err, bad: 1 });
      S.ed = null;
    }
  }
  advance(S);
}

// save the open file. Returns false, with S.ed.err set, if the box can't read it
function save(S, body) {
  const { k } = S.ed;
  const x = parse(S, k, body);
  if (x.err) {
    Object.assign(S.ed, { text: body, err: x.err });
    return false;
  }
  S.ed = null;
  S.fx = 'click';
  const c = S.conf?.f[k];
  if (c) {
    Object.assign(c, { pick: x.v, added: 0 });
    S.w[k] = x.v;
    say(S, 'Settled.', `${f(k)} has one answer again.`);
  } else if (S.w[k] === x.v) say(S, 'Nothing changed.', `${f(k)} says the same as before.`, 'note');
  else {
    S.w[k] = x.v;
    say(
      S,
      'The file is changed.',
      S.told
        ? 'Not saved in Git yet.'
        : `The ${S.J.place} hasn't noticed: it only obeys what is saved in Git.`,
    );
    S.told = 1;
    S.J.edit?.(S, k, x.v);
  }
  S.log.push(answer(S));
  advance(S);
  return true;
}
const close = (S) => {
  S.ed = null;
};

// after being caught: back to the last checkpoint
function retry(S) {
  S.st = 'play';
  say(S, '');
  if (S.J.again) S.J.again(S);
  else undo(S);
  while (S.step > 0 && !S.J.steps[S.step].checkpoint) S.step--;
  S.log.push({
    t: 'Nobody saw you slip away.',
    m: `The owner put everything back. Try again.`,
    tone: 'note',
  });
  advance(S);
  S.show = S.miss = 0;
}

export { fresh, begin, view, hint, learned, type, save, close, retry, hd };
