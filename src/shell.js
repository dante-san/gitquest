// The terminal: logging in, looking around, editing files, and handing Git
// commands to the engine. No page here, so the tests can type without a browser.

import { git, keys, f } from './git.js';
import { MANUAL } from './manual.js';
import { say } from './heists/story.js';

const LATER = [
  'push',
  'pull',
  'clone',
  'fetch',
  'stash',
  'blame',
  'show',
  'revert',
  'cherry-pick',
  'bisect',
  'rebase',
  'reflog',
];
const VERBS = [
  'status',
  'add',
  'commit',
  'diff',
  'restore',
  'log',
  'reset',
  'switch',
  'checkout',
  'branch',
  'merge',
];
const SHELL = ['ssh', 'ls', 'cat', 'nano', 'exit', 'help', 'clear', 'git'];
const EDITORS = ['nano', 'vim', 'vi', 'code', 'emacs', 'edit'];

/* ---------- files as text ---------- */

// J.files[k] = { label, note, key, vals }: a comment line, then "key = value".
// Without a key the file is plain text.
const spec = (S, k) => S.J.files[k];
const line = (S, k, v) => (spec(S, k).key ? `${spec(S, k).key} = ${v}` : v);
function text(S, k) {
  const c = S.conf?.f[k];
  const body =
    c && c.pick == null
      ? `<<<<<<< ${S.on}\n${line(S, k, c.ours)}\n=======\n${line(S, k, c.theirs)}\n>>>>>>> ${S.conf.b}`
      : line(S, k, S.w[k]);
  return `# ${spec(S, k).note}\n${body}`;
}
// what a file says: { v } or { err }
function parse(S, k, body) {
  const { key, vals, label } = spec(S, k);
  if (/^(<{4,}|={4,}|>{4,})/m.test(body))
    return {
      err: 'The <<<<<<<, ======= and >>>>>>> lines are still in there. Delete them, and keep only what the file should say.',
    };
  const lines = body
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
  if (!lines.length) return { err: 'The file is empty. It needs a line that says what to do.' };
  if (!key) return { v: lines.join('\n') };
  if (lines.length > 1)
    return { err: `There are ${lines.length} lines now, and only one can be true. Keep one.` };
  const m = lines[0].match(/^([a-z][\w-]*)\s*[=:]\s*(.*)$/i);
  if (m && m[1].toLowerCase() !== key) return { err: `It should start with "${key} = ".` };
  const v = (m && m[1].toLowerCase() === key ? m[2] : lines[0]).replace(/["';]/g, '').trim().toLowerCase();
  if (vals === 'number' ? !/^\d{1,5}$/.test(v) : !vals.includes(v))
    return {
      err: `${label} doesn't understand "${v}". It knows: ${vals === 'number' ? 'a number' : vals.join(', ')}.`,
    };
  return { v };
}

/* ---------- commands ---------- */

const near = (word, list) => {
  const far = (a, b) => {
    let row = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++)
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
      row = next;
    }
    return row[b.length];
  };
  const mixed = (x) => [...x].sort().join('') === [...word].sort().join(''); // gti
  return list.find((x) => mixed(x)) || list.find((x) => x !== word && far(word, x) <= (x.length > 3 ? 2 : 1));
};
const tidy = (s) =>
  s
    .trim()
    .replace(/[“”„]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–](?=\w)/g, '--') // phones turn -- into a dash
    .replace(/^\$\s*/, '')
    .replace(/^git\s+(\w+)/i, (_, v) => 'git ' + v.toLowerCase());

// Runs one line. Returns { o: output, bad, r: the engine's answer to a Git
// command, open: a file for the editor, exit, clear }.
function shell(S, raw) {
  const l = tidy(raw);
  const [word, ...args] = l.split(/\s+/);
  const cmd = word.toLowerCase();
  const no = (o) => ({ o, bad: 1 });
  const { host } = S.J;
  const find = (x = '') => {
    const k = x.replace(/^\.\//, '').replace(/\.txt$/, '');
    return k in S.w && x.endsWith('.txt')
      ? { k }
      : no(
          `There is no file called "${x}".` +
            (k in S.w ? ` Did you mean ${f(k)}?` : ' Type ls to see what is here.'),
        );
  };

  // a file the player may change
  const own = (x) => {
    const y = find(x);
    const locked = y.k && !S.conf?.f[y.k] && S.J.locked?.(S, y.k);
    return locked ? no(locked) : y;
  };

  if (cmd === 'clear') return { clear: 1 };
  if (cmd === 'help' || cmd === 'man')
    return { o: 'The commands you know are in your notebook. Stuck on this step? Press Hint.' };
  if (cmd === 'ssh') {
    if (S.in) return no('You are already logged in.');
    const to = (args[0] || '').replace(/^.*@/, '').toLowerCase();
    if (!to) return no('Log in to which computer? Write its name after ssh.');
    if (to !== host) return no(`There is no computer called "${to}" around here. Read the note again.`);
    S.in = 1;
    say(S, 'You are in.', '');
    return {
      o: `Nightlatch control box: ${S.J.n.toLowerCase()}\n${keys(S).length} settings files. Whatever is saved on main runs right away.`,
      fx: 'join',
    };
  }
  if (!S.in) {
    if (cmd === 'git' || cmd === 'ls' || EDITORS.includes(cmd))
      return no('There is nothing useful on your own laptop. Log in first, with ssh.');
    return no(near(cmd, ['ssh']) ? 'Did you mean ssh?' : `${word}: command not found`);
  }
  if (['exit', 'logout'].includes(cmd)) return { exit: 1 };
  if (['ls', 'dir'].includes(cmd)) {
    S.looked = 1;
    return { o: keys(S).map(f).join('  ') };
  }
  if (cmd === 'pwd') return { o: `/boxes/${host}` };
  if (cmd === 'whoami') return { o: 'installer (or so the box thinks)' };
  if (cmd === 'cd') return { o: 'Everything you need is in this folder.' };
  if (cmd === 'sudo') return no('No need to shout.');
  if (cmd === 'cat') {
    if (!args[0]) return no('Show which file?');
    const x = find(args[0]);
    return x.k ? { o: text(S, x.k) } : x;
  }
  if (EDITORS.includes(cmd)) {
    if (!args[0]) return no('Open which file? Type ls to see them.');
    const x = own(args[0]);
    if (!x.k) return x;
    return {
      open: x.k,
      o:
        cmd === 'nano'
          ? ''
          : 'This box only has nano.' + (cmd.startsWith('vi') ? ' At least you will get out again.' : ''),
    };
  }
  if (cmd === 'echo') {
    const m = l.match(/^echo\s+(.*?)\s*>\s*(\S+)$/);
    if (!m) return { o: args.join(' ').replace(/["']/g, '') };
    const x = own(m[2]);
    return x.k ? { write: x.k, body: m[1].replace(/^["']|["']$/g, '') } : x;
  }
  if (cmd === 'git') {
    const v = args[0];
    if (!v) return no('Git is ready. Tell it what to do, such as: git status');
    if (LATER.includes(v)) return no(`git ${v} is real, but you won't need it until a later heist.`);
    if (!VERBS.includes(v)) {
      const guess = near(v, VERBS);
      return no(`Git doesn't know "${v}".` + (guess ? ` Did you mean git ${guess}?` : ''));
    }
    const r = git(S, l);
    let o = r.o;
    if (r.ok && r.diff)
      o =
        r.diff.map(([k, a, b]) => `${f(k)}\n- ${line(S, k, a)}\n+ ${line(S, k, b)}`).join('\n') ||
        'No unsaved changes.';
    if (!r.ok) o = o[0].toUpperCase() + o.slice(1) + (/[.?!"]$/.test(o) ? '' : '.');
    return { o, bad: !r.ok, r };
  }
  if (VERBS.includes(cmd)) return no(`${word}: command not found. Git commands start with git: git ${l}`);
  const guess = near(cmd, SHELL);
  return no(`${word}: command not found.` + (guess ? ` Did you mean ${guess}?` : ''));
}

// Tab: finish the last word if only one thing fits
function complete(S, typed) {
  const words = typed.split(' ');
  const last = words.pop();
  if (!last) return typed;
  const first = words[0];
  const list = !words.length
    ? SHELL
    : first === 'git' && words.length === 1
      ? VERBS
      : ['switch', 'checkout', 'merge'].includes(words[1])
        ? Object.keys(S.br)
        : first === 'ssh'
          ? []
          : S.in
            ? keys(S).map(f)
            : [];
  const fits = list.filter((x) => x.startsWith(last));
  if (!fits.length) return typed;
  let end = fits[0];
  for (const x of fits) while (!x.startsWith(end)) end = end.slice(0, -1);
  return [...words, end].join(' ') + (fits.length === 1 ? ' ' : '');
}

const prompt = (S) => (S.in ? `${S.J.host} (${S.on}) $` : 'laptop $');

export { shell, text, line, parse, complete, prompt, MANUAL };
