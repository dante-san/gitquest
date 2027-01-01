// The page: front page, game panel, branch map and input.
// The whole panel is redrawn from S after every action.

import './style.css';
import { esc, ln, sym, hero } from './art/parts.js';
import { model } from './art/medium.js';
import { hd, keys, f, unst, stg, anc, hist } from './git.js';
import { LEVELS, HEISTS, SOON } from './heists/index.js';
import { fresh, actions, run } from './game.js';
import { play, toggle } from './sound.js';

const $ = (i) => document.getElementById(i);
const KEY = 'gitquest-levels';
let done = [];
try {
  done = JSON.parse(localStorage.getItem(KEY)) || [];
} catch {}
let S = null;

// what to offer after a win
const wonActs = (S) => {
  return [
    ...(S.j < HEISTS.length - 1
      ? [
          {
            l: 'Next heist: ' + HEISTS[S.j + 1].n,
            nav: 1,
            f() {
              location.hash = 'heist-' + (S.j + 2);
            },
          },
        ]
      : [
          {
            l: 'Back to all heists',
            nav: 1,
            f() {
              location.hash = 'hideout';
            },
          },
        ]),
    {
      l: S.type ? 'Play again with buttons' : 'Play again, typing the commands',
      nav: 1,
      f() {
        load(S.j, !S.type);
      },
    },
  ];
};
function graph(S) {
  const ids = new Set();
  Object.values(S.br).forEach((b) => anc(S, b, ids));
  const L = [...ids].map((i) => S.all[i]);
  if (L.length < 2 && Object.keys(S.br).length < 2) return '';
  const lanes = Object.keys(S.br),
    y = (b) => 40 + Math.max(0, lanes.indexOf(b)) * 56,
    mx = Math.max(...L.map((c) => c.d)) + (S.conf ? 1 : 0),
    lo = Math.max(0, mx - 3),
    X = (d) => 40 + (d - lo) * 94;
  let e = '',
    n = '';
  const col = (i) => ['#fff4de', '#7fe9f2', '#ffb08a'][i % 3],
    edge = (a, b, ya, yb, c, ds) => {
      const x1 = X(a),
        x2 = X(b);
      e += ln(
        ya == yb ? `M${x1} ${ya}H${x2}` : `M${x1} ${ya}C${x1 + 46} ${ya} ${x2 - 60} ${yb} ${x2} ${yb}`,
        c,
        4,
        ds ? 'stroke-dasharray="5 7"' : '',
      );
    };
  L.forEach((c) => {
    if (c.d < lo) return;
    c.p.forEach((p, i) => {
      const q = S.all[p],
        b = i ? q.b : c.b;
      if (q.d >= lo) edge(q.d, c.d, y(q.b), y(c.b), col(lanes.indexOf(b)));
      else e += ln(`M8 ${y(c.b)}H${X(c.d)}`, col(lanes.indexOf(c.b)), 4);
    });
    n += `<circle cx="${X(c.d)}" cy="${y(c.b)}" r="10" fill="${c == hd(S) ? '#7fe9f2' : '#fff4de'}" stroke="#fff4de" stroke-width="3"/>`;
  });
  if (S.conf) {
    const a = hd(S),
      o = S.all[S.conf.id];
    edge(a.d, mx, y(a.b), y(S.on), col(0), 1);
    edge(o.d, mx, y(o.b), y(S.on), col(1), 1);
    n += `<circle cx="${X(mx)}" cy="${y(S.on)}" r="10" fill="#5e0c19" stroke="#fff4de" stroke-width="3" stroke-dasharray="4 4"/>`;
  }
  // branch names sit by the commit they point at
  const at = {};
  lanes.forEach((b) => (at[S.br[b]] = at[S.br[b]] || []).push(b));
  Object.entries(at).forEach(([id, bs]) => {
    const c = S.all[id];
    n += `<text x="${X(c.d)}" y="${y(c.b) == 40 ? y(c.b) - 18 : y(c.b) + 27}" text-anchor="middle">${esc(bs.join(', '))}</text>`;
  });
  const h = Math.max(...L.map((c) => y(c.b)));
  return `<svg viewBox="-14 0 396 ${h == 40 ? 58 : h + 36}" role="img" aria-label="Your branches so far" fill="#fff4de" font-family="Karla,sans-serif" font-size="15" font-weight="700" style="width:100%;max-width:420px">${e + n}</svg>`;
}
const mask = (c) => c.replace(/^git (\w)(\w+)/, (m, a, b) => 'git ' + a + '_'.repeat(b.length));
function draw() {
  const J = S.J,
    A = (S.A = S.st == 'won' ? wonActs(S) : actions(S)),
    el = $('g'),
    ended = S.st == 'won',
    ix = (a) => A.indexOf(a),
    kv = HEISTS.slice(0, S.j).flatMap((x) => x.teach);
  const o = { caught: S.st == 'caught' || S.st == 'alarm', won: ended, inside: S.ins },
    live = hd(S).w,
    lim = J.med ? 2 : 1,
    copy = S.on != 'main',
    u = unst(S),
    sg = stg(S),
    busy = S.st != 'play' || S.ph == 1;
  let asked = {};
  const gb = (a) => {
    const v = a.c.split(' ')[1];
    if (a.alt || !kv.includes(v) || (S.used[v] || 0) >= lim || asked[v])
      return `<button class="git ${a.alt ? 'alt' : ''}" data-i="${ix(a)}"><code>${esc(a.c)}</code><small>${esc(a.l)}</small></button>`;
    asked[v] = 1;
    const m = S.miss[v] || 0;
    return `<form class="blank" data-i="${ix(a)}"><label for="b${ix(a)}">${esc(a.l)}</label><span>git <input id="b${ix(a)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${m > 1 ? v : m ? v[0] + '…' : '?'}"> ${esc(a.c.split(' ').slice(2).join(' '))}</span><button>Go</button>${m ? `<em>${m > 1 ? `It is "${v}".` : `Not that one. It starts with "${v[0]}".`}</em>` : ''}</form>`;
  };
  const row = (k) => {
    const ch = u.includes(k),
      pk = sg.includes(k),
      op = J.opts[k],
      lock = J.dials && S.sol && live[k] != '?' && live[k] == S.sol[+k[4] - 1];
    const sw = !op
      ? ''
      : J.dials
        ? `<div class="sw ic">${op
            .map((v, i) => {
              const no = S.bads[k + v];
              return `<button data-k="${k}" data-v="${v}" aria-label="Set ${k} to ${v}${no ? ', which was wrong before' : ''}" aria-pressed="${S.w[k] == v}" class="${no ? 'no' : ''}" ${busy || lock || no ? 'disabled' : ''}><svg viewBox="-24 -24 48 48" aria-hidden="true">${sym[i]}</svg></button>`;
            })
            .join('')}</div>`
        : `<div class="sw">${op.map((v) => `<button data-k="${k}" data-v="${v}" aria-label="Set ${k} to ${v}" aria-pressed="${S.w[k] == v}" ${busy ? 'disabled style="text-decoration:none"' : ''}>${v}</button>`).join('')}</div>`;
    const tag = J.dials
      ? lock
        ? 'open'
        : ch || pk
          ? 'not saved'
          : ''
      : ch && pk
        ? 'changed again'
        : pk
          ? 'packed'
          : ch
            ? 'not packed'
            : '';
    const d = A.filter((a) => a.c && a.k == k);
    return `<li class="${pk && !ch ? 'pk' : ch ? 'ch' : ''}"><div class="v">${J.dials ? k : S.dif && ch ? `<i class="del">- ${k}: ${esc(S.idx[k])}</i><i class="add">+ ${k}: ${esc(S.w[k])}</i>` : `${k}: ${esc(S.w[k])}`}<small>${esc(tag ? tag : J.desc[k] || '')}</small></div>${sw || (tag ? `<em>${ch ? 'changed' : ''}</em>` : '')}<div class="do">${S.type || busy ? '' : d.map(gb).join('') + (pk && !J.dials ? `<button data-c="git restore --staged ${f(k)}">Unpack</button>` : '')}</div></li>`;
  };
  const crow = (k) => {
    const c = S.conf.f[k];
    return `<li class="${c.added ? 'pk' : 'ch'}"><div class="v mk"><small>${f(k)}${c.added ? ', settled' : ''}</small>${c.pick == null ? `<i>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</i><i class="his">${k}: ${esc(c.ours)}</i><i>=======</i><i class="mine">${k}: ${esc(c.theirs)}</i><i>&gt;&gt;&gt;&gt;&gt;&gt;&gt; ${S.conf.b}</i>` : `<i class="add">${k}: ${esc(c.pick)}</i>`}<small>${esc(J.tip[k])}</small></div><div class="do three">${J.picks(
      k,
      c,
      S,
    )
      .map(([n, v]) => `<button data-p="${k}" data-v="${esc(v)}" aria-pressed="${c.pick == v}">${n}</button>`)
      .join('')}</div></li>`;
  };
  const g = A.filter((a) => a.c && !a.k),
    room = A.filter((a) => !a.c);
  const logv =
    J.dials && S.logd && !ended
      ? `<ol class="log" aria-label="History">${hist(S)
          .map(
            (c, i) =>
              `<li><code>${c.id}</code> ${esc(c.m)} <span>(${c.by == 'You' ? 'you' : 'owner'})</span>${S.st == 'alarm' && i && !S.type && i <= hist(S).filter((x) => x.by == 'You').length ? `<button data-c="git reset --hard ${c.id}"><code>git reset --hard ${c.id}</code></button>` : ''}</li>`,
          )
          .join('')}</ol>`
      : '';
  const bs = Object.keys(S.br),
    worlds =
      J.med && bs.length > 1 && (J.pre != 1 || S.listed) && !ended
        ? `<div class="worlds still" style="grid-template-columns:repeat(${bs.length},minmax(0,1fr))">${bs
            .map((b) => {
              const me = b == S.on,
                sc = J.scene(S, S.all[S.br[b]].w, { thumb: 1 });
              return `<div class="${me ? 'me' : ''}">${b == 'main' ? sc : model(sc)}<span><b>${b}</b> ${b == 'main' ? 'the real ' + J.place : 'a copy'}${me ? ', you are here' : ''}</span></div>`;
            })
            .join('')}</div>`
        : '';
  const tl = J.med && !ended && S.st == 'play' && (J.pre != 1 || S.listed) ? graph(S) : '';
  const all = A.filter((a) => a.c);
  el.innerHTML = `<div><div class="stage">${copy ? model(J.scene(S, live, o)) : J.scene(S, live, o)}<div class="fx ${S.fx || ''}"></div></div>${worlds}</div>
 <div class="side"><p class="msg" aria-live="polite"><b>${esc(S.t)}</b>${esc(S.m)}</p>
 ${
   ended
     ? `<div class="acts">${room.map((a) => `<button data-i="${ix(a)}">${esc(a.l)}</button>`).join('')}</div><p>${S.n ? `Times caught: ${S.n}.` : 'Never caught. Impressive.'}</p><dl>${J.real.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`
     : `${logv}${tl}${S.st == 'caught' || S.st == 'alarm' || S.ph == 1 ? '' : `<div class="files"><h3><span>${J.dir}/</span><span>${J.med ? 'branch: ' + S.on : 'on your laptop'}</span></h3><ul>${S.conf ? Object.keys(S.conf.f).map(crow).join('') : keys(S).map(row).join('')}</ul></div>`}
 <div class="acts">${S.type ? '' : g.map(gb).join('')}${room.map((a) => `<button data-i="${ix(a)}">${esc(a.l)}</button>`).join('')}</div>
 ${S.type && S.st != 'caught' && S.ph != 1 ? `<form class="free"><input id="cmd" aria-label="Type a Git command" placeholder="git ..." autocomplete="off" autocapitalize="none" spellcheck="false"><button>Run</button></form>${S.hint ? `<pre>${all.map((a) => esc(S.hint > 1 ? a.c : mask(a.c)) + '  ' + esc(a.l)).join('\n') || (S.st == 'alarm' ? 'git r____ --hard and a code from the list' : 'Change something in the files first.')}</pre>` : ''}${S.hint < 2 ? `<button data-hint="1">${S.hint ? 'Show me the whole command' : 'Give me a hint'}</button>` : ''}` : ''}`
 }</div>
 <div class="term" ${S.log.length ? '' : 'hidden'}>${S.log
   .slice(-4)
   .map((l) => `<p>${esc(l.c)}</p>${l.o ? `<div>${esc(l.o)}</div>` : ''}`)
   .join('')}</div>`;
  play(S.fx);
  S.fx = '';
  if (ended && !done.includes(S.j)) {
    done.push(S.j);
    try {
      localStorage.setItem(KEY, JSON.stringify(done));
    } catch {}
  }
}
function load(j, type) {
  S = fresh(j, type);
  $('jt').textContent = HEISTS[j].n;
  draw();
}
function hub() {
  const nx = HEISTS.map((_, i) => i).find((i) => !done.includes(i)) ?? -1;
  $('hero').innerHTML =
    hero() +
    `<div><div class="in"><h1>The Heist</h1><p>You are a coder with sticky fingers. Every building runs on code, so Git is how you break in.</p><a class="big" href="#heist-${nx < 0 ? 1 : nx + 1}">${nx < 0 ? 'Play again from the start' : done.length ? 'Next: ' + HEISTS[nx].n : 'Start the first heist'}</a></div></div>`;
  const card = (i) => {
    const J = HEISTS[i],
      s = fresh(i);
    return `<a href="#heist-${i + 1}" class="still ${i == nx ? 'next' : ''}">${J.scene(s, J.pre == 2 ? s.all[s.br.main].w : s.w, { thumb: 1 })}${done.includes(i) ? `<svg class="loot" viewBox="-44 -44 88 88" role="img" aria-label="Done">${J.loot}</svg>` : ''}<h2>${J.n}</h2><p>${J.p}</p></a>`;
  };
  $('levels').innerHTML = LEVELS.map(
    (l) =>
      `<section class="lv"><h2>${l.name}</h2><p>${l.text}</p><div class="jobs">${l.heists.map((J) => card(HEISTS.indexOf(J))).join('')}</div></section>`,
  ).join('');
  $('soon').innerHTML = SOON.map(
    ([l, ...h]) => `<div><h3>${l}</h3>${h.map(([n, c]) => `<p>${n}<code>${c}</code></p>`).join('')}</div>`,
  ).join('');
}
function route() {
  const m = location.hash.match(/^#heist-(\d+)$/);
  const j = m ? m[1] - 1 : -1,
    on = !!HEISTS[j];
  $('hub').hidden = on;
  $('play').hidden = !on;
  if (on) {
    if (!S || S.j != j || S.st == 'won') load(j);
    else draw();
  } else hub();
  scrollTo(0, 0);
}
const after = (inp) => {
  draw();
  if (inp) {
    const n =
      $('g').querySelector('#cmd') ||
      $('g').querySelector('form.blank input') ||
      (S.conf && $('g').querySelector('[data-p][aria-pressed=false]')) ||
      $('g').querySelector('.acts button:not(:disabled)');
    n && n.focus({ preventScroll: true });
  }
};
$('g').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-i],[data-c],[data-hint],[data-k],[data-p]');
  if (!b || b.disabled) return;
  if (b.dataset.hint) {
    S.hint++;
    return after(1);
  }
  if (b.dataset.p) {
    const { p: k, v } = b.dataset,
      c = S.conf.f[k];
    c.pick = v;
    c.added = 0;
    S.w[k] = v;
    S.fx = 'click';
    S.J.edit(S, k);
    draw();
    $('g').querySelector(`[data-p="${k}"][aria-pressed=true]`)?.focus({ preventScroll: true });
    return;
  }
  if (b.dataset.k) {
    const { k, v } = b.dataset;
    if (S.w[k] == v) return;
    S.w[k] = v;
    if (S.dif) S.dif = unst(S).map((k) => [k, S.idx[k], S.w[k]]);
    S.fx = 'click';
    S.J.edit(S, k);
    draw();
    $('g').querySelector(`[data-k="${k}"][data-v="${v}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (b.dataset.c) {
    run(S, b.dataset.c);
    return after(1);
  }
  const a = S.A[+b.dataset.i];
  S.fx = 'tap';
  if (a.nav) return a.f();
  a.c ? run(S, a.c) : a.f();
  after(1);
});
$('g').addEventListener('submit', (e) => {
  e.preventDefault();
  const F = e.target,
    v = F.querySelector('input').value.trim();
  if (!v) return;
  if (F.className == 'free') {
    run(
      S,
      v
        .replace(/[“”]/g, '"')
        .replace(/[‘’]/g, "'")
        .replace(/^git (\w+)/i, (m, a) => 'git ' + a.toLowerCase()),
    );
    return after(1);
  }
  const a = S.A[+F.dataset.i],
    w = a.c.split(' ')[1],
    x = v
      .toLowerCase()
      .replace(/^git\s+/, '')
      .split(' ')[0];
  if (x == w || (w == 'switch' && x == 'checkout')) {
    run(S, a.c);
    after(1);
  } else {
    S.miss[w] = (S.miss[w] || 0) + 1;
    S.fx = 'click';
    draw();
    $('b' + F.dataset.i).focus({ preventScroll: true });
  }
});
$('again').addEventListener('click', () => load(S.j, S.type));
$('snd').addEventListener('click', (e) => {
  e.target.textContent = toggle() ? 'Sound off' : 'Sound on';
});
addEventListener('hashchange', route);

route();
