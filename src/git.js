// A small Git that runs in memory. No page, no story.
//
// The state S holds:
//   all   every commit by id: { id, m: note, by: author, w: files, p: parents, b: branch }
//   br    branches: name -> commit id        on    the current branch
//   w     working files: name -> value       idx   the staging area
//   conf  an unfinished merge: { id, b: branch, f: files with two versions, keep }
//
// git(S, line) runs one command and returns { ok, v: verb, o: output, ... }.
// test/real-git.test.js compares it with the real thing.

const IDS =
  'b6c4 d15e 7ae3 92bd 4f0a 8d71 3c6e 5b29 e0a7 16fc ab34 c9d8 2e91 f17b 60cd 9ab2 d4e8 1c75 73fa e62b'.split(
    ' ',
  );
const hd = (S) => S.all[S.br[S.on]],
  keys = (S) => Object.keys(S.w),
  f = (k) => k + '.txt';
// the list runs out after 20 saves, so later ones get a number as well
const newId = (S) => IDS[S.k++ % IDS.length] + (S.k > IDS.length ? S.k : '');
const unst = (S) => keys(S).filter((k) => S.w[k] !== S.idx[k]),
  stg = (S) => keys(S).filter((k) => S.idx[k] !== hd(S).w[k]),
  dirty = (S) => [...new Set([...unst(S), ...stg(S)])];
const put = (S, c) => {
  c.p = c.p || [];
  c.n = S.k2 = (S.k2 || 0) + 1;
  c.d = c.p.length ? 1 + Math.max(...c.p.map((x) => S.all[x].d)) : 0;
  S.all[c.id] = c;
  return c.id;
};
const anc = (S, id, o = new Set()) => {
    if (id && !o.has(id)) {
      o.add(id);
      S.all[id].p.forEach((p) => anc(S, p, o));
    }
    return o;
  },
  isAnc = (S, a, b) => anc(S, b).has(a);
const hist = (S, id) => [...anc(S, id || S.br[S.on])].map((x) => S.all[x]).sort((a, b) => b.n - a.n);
const lca = (S, a, b) => {
  const B = anc(S, b);
  return [...anc(S, a)].filter((x) => B.has(x)).sort((x, y) => S.all[y].n - S.all[x].n)[0];
};
const goTo = (S, id) => {
  S.w = { ...S.all[id].w };
  S.idx = { ...S.w };
};
function git(S, l) {
  const q = l.match(/"([^"]*)"|'([^']*)'/),
    t = l.trim().split(/\s+/),
    v = t[1] == 'checkout' ? 'switch' : t[1],
    no = (o) => ({ ok: 0, v, o }),
    yes = (o, x = {}) => ({ ok: 1, v, o, ...x });
  if (t[0] !== 'git') return no(`${t[0]}: command not found. Start with "git".`);
  const file = (x) => {
      const k = /^(.+)\.txt$/.exec(x || '')?.[1];
      return k in S.w ? k : null;
    },
    // "git add sign" is refused, like in real Git, but with a nudge
    missing = (xs) => {
      const x = xs.find((x) => file(x) == null);
      return no(`there is no file called "${x}"` + (x in S.w ? `. Did you mean ${f(x)}?` : ''));
    },
    C = S.conf,
    find = (x) => S.br[x] || (S.all[x] && x);
  if (C && !['status', 'add', 'commit', 'diff', 'log', 'branch', 'merge'].includes(v))
    return no('You are in the middle of a merge. Settle it, or call it off with git merge --abort');
  if (v == 'status') {
    if (C)
      return yes(
        'You have unmerged paths:\n' +
          Object.keys(C.f)
            .map((k) => (C.f[k].added ? '  settled: ' : '  both modified: ') + f(k))
            .join('\n'),
      );
    const a = stg(S),
      b = unst(S);
    return yes(
      'On branch ' +
        S.on +
        '\n' +
        ((a.length
          ? 'Changes to be committed:\n' + a.map((k) => '  modified: ' + f(k)).join('\n') + '\n'
          : '') +
          (b.length
            ? 'Changes not staged for commit:\n' + b.map((k) => '  modified: ' + f(k)).join('\n')
            : '') || 'nothing to commit, working tree clean'),
    );
  }
  if (v == 'add') {
    if (!t[2]) return no('Nothing specified, nothing added.');
    const all = ['.', '-A', '--all'].includes(t[2]),
      ks = all ? [...new Set([...(C ? Object.keys(C.f) : []), ...unst(S)])] : t.slice(2).map(file);
    if (ks.includes(null)) return missing(t.slice(2));
    if (C) {
      const bad = ks.find((k) => C.f[k] && C.f[k].pick == null);
      if (bad) return no(`${f(bad)} still has both versions in it. Open it and choose`);
      ks.forEach((k) => C.f[k] && (C.f[k].added = 1));
    }
    ks.forEach((k) => (S.idx[k] = S.w[k]));
    return yes('', { ks, all });
  }
  if (v == 'restore') {
    const s = t.includes('--staged'),
      a = t.slice(2).filter((x) => x != '--staged');
    if (!a.length) return no('Restore which file?');
    const ks = a[0] == '.' ? keys(S) : a.map(file);
    if (ks.includes(null)) return missing(a);
    ks.forEach((k) => (s ? (S.idx[k] = hd(S).w[k]) : (S.w[k] = S.idx[k])));
    return yes('', { ks, staged: s });
  }
  if (v == 'diff') {
    const s = t.includes('--staged') || t.includes('--cached'),
      ks = s ? stg(S) : unst(S);
    return yes(ks.length ? `${ks.length} ${ks.length == 1 ? 'file' : 'files'} changed` : '', {
      diff: ks.map((k) => [k, s ? hd(S).w[k] : S.idx[k], s ? S.idx[k] : S.w[k]]),
    });
  }
  if (v == 'commit') {
    const am = /\s-(am|a\b)/.test(l);
    if (!/\s-\w*m\b/.test(l)) return no('Say what you did: git commit -m "a short note"');
    const m = q ? (q[1] ?? q[2]) : t.slice(t.findIndex((x) => /^-\w*m$/.test(x)) + 1).join(' ');
    if (!m) return no('The note is empty.');
    if (!q && /\s/.test(m)) return no('Put the note in "quotes", or Git takes every word for a file');
    if (C && Object.values(C.f).some((x) => !x.added))
      return no('Some files still hold both versions. Settle them, then mark them with git add');
    const was = S.idx;
    if (am) S.idx = { ...S.w };
    const ks = stg(S);
    if (!C && !ks.length) S.idx = was;
    if (!C && !ks.length)
      return no(
        unst(S).length
          ? 'no changes added to commit. Choose them with git add first'
          : 'nothing to commit, working tree clean',
      );
    const id = newId(S);
    put(S, { id, m, by: 'You', w: { ...S.idx }, p: C ? [S.br[S.on], C.id] : [S.br[S.on]], b: S.on });
    S.br[S.on] = id;
    if (C) {
      S.cback = { conf: C, w: { ...S.w }, idx: { ...S.idx } };
      S.conf = null;
    }
    return yes(
      `[${S.on} ${id}] ${m}` + (C ? '' : `\n ${ks.length} ${ks.length == 1 ? 'file' : 'files'} changed`),
      { ks, merged: !!C },
    );
  }
  if (v == 'log')
    return yes(
      hist(S, t[2] && !t[2].startsWith('-') && S.br[t[2]])
        .slice(0, 6)
        .map((c) => c.id + ' ' + c.m)
        .join('\n'),
    );
  if (v == 'reset') {
    if (!t.includes('--hard')) return no('Use git reset --hard and the code of a save.');
    const x = t.slice(2).find((a) => a != '--hard') || 'HEAD',
      h = x.match(/^HEAD(?:~(\d*)|(\^*))$/i);
    let c;
    if (h) {
      c = S.br[S.on];
      for (let i = h[1] !== undefined ? +(h[1] || 1) : (h[2] || '').length; i > 0 && c; i--)
        c = S.all[c].p[0];
    } else c = find(x);
    if (!c) return no(`unknown commit "${x}"`);
    S.br[S.on] = c;
    goTo(S, c);
    return yes(`HEAD is now at ${c} ${hd(S).m}`);
  }
  if (v == 'branch') {
    if (t[2] && !t[2].startsWith('-')) {
      if (S.br[t[2]]) return no(`a branch named "${t[2]}" already exists`);
      S.br[t[2]] = S.br[S.on];
      return yes('', { made: t[2] });
    }
    if (t[2] && !/^-(a|v|-list)/.test(t[2])) return no('Keep your branches tonight. You may need them.');
    return yes(
      Object.keys(S.br)
        .map((b) => (b == S.on ? '* ' : '  ') + b)
        .join('\n'),
    );
  }
  if (v == 'switch') {
    const mk = t[2] == '-c' || t[2] == '-b',
      n = mk ? t[3] : t[2];
    if (!n) return no('Switch to which branch?');
    if (mk && S.br[n]) return no(`a branch named "${n}" already exists`);
    if (!mk && !S.br[n]) return no(`there is no branch called "${n}"`);
    if (n == S.on) return yes(`Already on '${n}'`);
    const to = mk ? (t[4] ? find(t[4]) : S.br[S.on]) : S.br[n];
    if (!to) return no(`unknown commit "${t[4]}"`);
    const a = hd(S).w,
      b = S.all[to].w,
      ch = dirty(S),
      bad = ch.find((k) => a[k] !== b[k] && S.idx[k] !== b[k]);
    if (bad) return no(`your changes to ${f(bad)} would be overwritten. Commit them or restore them first`);
    const w = { ...b },
      ix = { ...b };
    ch.forEach((k) => {
      w[k] = S.w[k];
      ix[k] = S.idx[k];
    });
    S.w = w;
    S.idx = ix;
    S.br[n] = to;
    S.on = n;
    return yes(mk ? `Switched to a new branch '${n}'` : `Switched to branch '${n}'`, {
      made: mk ? n : 0,
      carried: ch.length,
    });
  }
  if (v == 'merge') {
    if (t[2] == '--abort') {
      if (!C) return no('There is no merge to call off.');
      S.conf = null;
      goTo(S, S.br[S.on]);
      Object.assign(S.w, C.keep);
      return yes('', { abort: 1 });
    }
    if (C) return no('You are already in the middle of a merge.');
    const b = t[2],
      id = S.br[b];
    if (!id) return no(b ? `there is no branch called "${b}"` : 'Merge which branch?');
    const me = S.br[S.on];
    if (isAnc(S, id, me)) return yes('Already up to date.', { same: 1 });
    const ch = dirty(S),
      clash = (k) =>
        no(`your changes to ${f(k)} would be overwritten by merge. Commit them or restore them first`);
    if (isAnc(S, me, id)) {
      const a = S.all[me].w,
        b2 = S.all[id].w,
        x = ch.find((k) => a[k] !== b2[k]);
      if (x) return clash(x);
      const kw = {},
        ki = {};
      ch.forEach((k) => {
        kw[k] = S.w[k];
        ki[k] = S.idx[k];
      });
      S.br[S.on] = id;
      goTo(S, id);
      Object.assign(S.w, kw);
      Object.assign(S.idx, ki);
      return yes('Fast-forward', { from: b });
    }
    const o = S.all[lca(S, me, id)].w,
      A = S.all[me].w,
      B = S.all[id].w,
      w = {},
      F = {};
    Object.keys(A).forEach((k) => {
      if (A[k] === B[k] || B[k] === o[k]) w[k] = A[k];
      else if (A[k] === o[k]) w[k] = B[k];
      else {
        w[k] = A[k];
        F[k] = { ours: A[k], theirs: B[k], pick: null };
      }
    });
    const st = stg(S)[0],
      hit = ch.find((k) => F[k] || w[k] !== A[k]);
    if (st || hit) return clash(hit || st);
    const keep = {};
    ch.forEach((k) => (keep[k] = S.w[k]));
    S.w = { ...w, ...keep };
    S.idx = { ...w };
    if (Object.keys(F).length) {
      S.conf = { id, b, f: F, keep };
      return yes(
        Object.keys(F)
          .map((k) => `CONFLICT: Merge conflict in ${f(k)}`)
          .join('\n') + '\nFix conflicts and then commit the result.',
        { conf: 1 },
      );
    }
    const nid = newId(S);
    put(S, { id: nid, m: `Merge ${b}`, by: 'You', w, p: [me, id], b: S.on });
    S.br[S.on] = nid;
    return yes('Merge made.', { from: b });
  }
  return no(`'${v || ''}' is not a command you need tonight`);
}

export { hd, keys, f, unst, stg, dirty, put, anc, isAnc, hist, goTo, git };
