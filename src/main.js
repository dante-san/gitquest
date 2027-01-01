// The page: front page, the scene, the step card and input.
// Everything is redrawn from S after each action.

import './style.css';
import { esc, ln, sym, hero } from './art/parts.js';
import { model } from './art/medium.js';
import { DS } from './art/easy.js';
import { hd, keys, anc, hist } from './git.js';
import { LEVELS, HEISTS, SOON } from './heists/index.js';
import { fresh, begin, view, change, settle, choices, doIt, run, retry, practised } from './game.js';
import { play, toggle } from './sound.js';

const $ = (i) => document.getElementById(i);
const KEY = 'gitquest-levels';
let done = [];
try {
  done = JSON.parse(localStorage.getItem(KEY)) || [];
} catch {}
let S = null;
let V = null; // what the step card shows now

const verb = (c) => c.split(' ')[1];
// commands inside a sentence
const text = (s) => esc(s).replace(/\bgit [a-z]+( --?[a-z]+)*/g, '<code>$&</code>');
const same = (a, b) =>
  !!a && !!b && (a.c ? a.c === b.c : a.k ? a.k === b.k : a.pick ? a.pick === b.pick : a.a && a.a === b.a);

/* ---------- left side: the scene, the branches, the table ---------- */

function pin(at, copy) {
  if (!at) return '';
  let [x, y] = at;
  if (copy) [x, y] = [98 + x * 0.74, 52 + y * 0.726]; // inside the scale model
  return `<span class="pin${y < 110 ? ' low' : ''}" style="left:${x / 8}%;top:${y / 4.6}%"><b>${esc(at[2])}</b></span>`;
}

const shownBranches = (S) => (S.J.med && !S.J.hidden?.(S) ? Object.keys(S.br) : []);

function worlds(S) {
  const bs = shownBranches(S);
  if (bs.length < 2) return '';
  return `<div class="worlds still" style="--n:${bs.length}">${bs
    .map((b) => {
      const pic = S.J.scene(S, S.all[S.br[b]].w, { thumb: 1 });
      return `<div class="${b === S.on ? 'me' : ''}">${b === 'main' ? pic : model(pic)}<p><b>${b}</b> ${b === 'main' ? 'the real ' + S.J.place : 'a copy'}${b === S.on ? '<i>You are here</i>' : ''}</p></div>`;
    })
    .join('')}</div>`;
}

// what the laptop says next to what the building says
function table(S) {
  const live = hd(S).w,
    bs = shownBranches(S);
  const cols = S.J.med
    ? [
        ['Your laptop', S.w],
        ...(bs.length ? bs : ['main']).map((b) => [
          b === 'main' ? `Real ${S.J.place} (main)` : `Copy (${b})`,
          S.all[S.br[b]].w,
        ]),
      ]
    : [['Your laptop', S.w], ...(S.J.quick ? [] : [['Ready to save']]), ['The ' + S.J.place, live]];
  const cell = (k, w, i) => {
    if (!w) return S.idx[k] !== live[k] ? `<td class="new">${esc(S.idx[k])}</td>` : '<td class="none">-</td>';
    if (!i && S.conf?.f[k] && S.conf.f[k].pick == null) return '<td class="new">?</td>';
    return `<td class="${!i && w[k] !== live[k] ? 'new' : ''}">${esc(w[k])}</td>`;
  };
  const hot = V?.best && (V.best.row || V.best.k || V.best.pick);
  return `<table><thead><tr><th>File</th>${cols.map(([n]) => `<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>${keys(
    S,
  )
    .map(
      (k) =>
        `<tr class="${k === hot ? 'hot' : ''}"><th>${k}.txt</th>${cols.map(([, w], i) => cell(k, w, i)).join('')}</tr>`,
    )
    .join('')}</tbody></table>`;
}

function branchMap(S) {
  const ids = new Set();
  Object.values(S.br).forEach((b) => anc(S, b, ids));
  const L = [...ids].map((i) => S.all[i]),
    lanes = Object.keys(S.br),
    y = (b) => 34 + Math.max(0, lanes.indexOf(b)) * 50,
    last = Math.max(...L.map((c) => c.d)) + (S.conf ? 1 : 0),
    from = Math.max(0, last - 4),
    X = (d) => 46 + (d - from) * 110,
    color = (i) => ['#1b1930', '#2446d8', '#c2410c'][Math.max(0, i) % 3];
  let lines = '',
    dots = '';
  const edge = (a, b, ya, yb, c, dash) => {
    const [p, q] = [X(a), X(b)];
    lines += ln(
      ya === yb ? `M${p} ${ya}H${q}` : `M${p} ${ya}C${p + 50} ${ya} ${q - 60} ${yb} ${q} ${yb}`,
      c,
      3.5,
      dash ? 'stroke-dasharray="5 7"' : '',
    );
  };
  for (const c of L) {
    if (c.d < from) continue;
    c.p.forEach((p, i) => {
      const q = S.all[p],
        col = color(lanes.indexOf(i ? q.b : c.b));
      if (q.d >= from) edge(q.d, c.d, y(q.b), y(c.b), col);
      else lines += ln(`M12 ${y(c.b)}H${X(c.d)}`, col, 3.5);
    });
    dots += `<circle cx="${X(c.d)}" cy="${y(c.b)}" r="8" fill="${c === hd(S) ? '#2446d8' : '#fff'}" stroke="${color(lanes.indexOf(c.b))}" stroke-width="3.5"/>`;
  }
  if (S.conf) {
    for (const [c, i] of [
      [hd(S), 0],
      [S.all[S.conf.id], 1],
    ])
      edge(c.d, last, y(c.b), y(S.on), color(i), 1);
    dots += `<circle cx="${X(last)}" cy="${y(S.on)}" r="8" fill="#fff" stroke="#b3202f" stroke-width="3.5" stroke-dasharray="4 3"/>`;
  }
  const at = {};
  lanes.forEach((b) => (at[S.br[b]] = at[S.br[b]] || []).push(b));
  for (const [id, names] of Object.entries(at)) {
    const c = S.all[id];
    dots += `<text x="${X(c.d)}" y="${y(c.b) === 34 ? 17 : y(c.b) + 24}" text-anchor="middle">${esc(names.join(', '))}</text>`;
  }
  return `<svg class="map" viewBox="0 0 560 ${Math.max(...L.map((c) => y(c.b))) + 32}" role="img" aria-label="Map of your branches">${lines + dots}</svg>`;
}

/* ---------- right side: the step card ---------- */

const button = (act, label, { code = '', on = 0, extra = '', cls = '' } = {}) =>
  `<button class="${code ? 'git' : 'do'} ${on ? 'next' : ''} ${cls}" data-act="${act}" ${extra}>${code ? `<code>${esc(code)}</code><small>${esc(label)}</small>` : esc(label)}</button>`;

const named = (k) => `<span class="name"><b>${esc(S.J.label?.[k] || k)}</b> <code>${k}.txt</code></span>`;

function switcher(c, lead) {
  // a guided step has one thing to change, so it gets one plain button
  if (c.v && !V.free)
    return `<p class="now">${named(c.k)} says <code>${esc(S.w[c.k])}</code></p>${button('set', `Change it to ${c.v}`, { on: 1, extra: `data-k="${c.k}" data-v="${c.v}"` })}`;
  const best = lead && (same(c, V.best) || V.best.row === c.k) && V.best.v,
    choose = !V.free && c.vs; // any of these is fine
  const values = c.vs || S.J.opts[c.k];
  return `<div class="switch">${named(c.k)}<div role="group" aria-label="${c.k}">${values
    .map((v) => {
      const icon = DS.includes(v),
        bad = S.bads?.[c.k + v];
      return `<button class="${(best === v || choose) && S.w[c.k] !== v ? 'next' : ''} ${icon ? 'icon' : ''} ${bad ? 'no' : ''}" data-act="set" data-k="${c.k}" data-v="${v}" aria-pressed="${S.w[c.k] === v}" ${icon ? `aria-label="${v}${bad ? ', did not work' : ''}"` : ''}>${icon ? `<svg viewBox="-24 -24 48 48">${sym[DS.indexOf(v)]}</svg>` : v}</button>`;
    })
    .join('')}</div></div>`;
}

// One change to keep or undo. Only the first undecided one is open; the rest
// are a single line, so there is never more than one decision on screen.
function row(c, lead) {
  const k = c.row,
    live = hd(S).w[k],
    hint = lead && V.best.row === k ? V.best : {};
  const cmd = (line, label) =>
    S.type ? '' : button('run', label, { code: line, on: hint.c === line, extra: `data-c="${line}"` });
  const waiting = (x) => S.w[x] !== S.idx[x];
  const head = (state = '') => `<h4>${named(k)}${state}</h4>`;
  if (waiting(k) && V.controls.find((x) => x.row && waiting(x.row)).row !== k)
    return `<div class="row">${head()}<p><code>${esc(live)}</code> changed to <code>${esc(S.w[k])}</code></p></div>`;
  if (waiting(k))
    return `<div class="row">${head()}<pre><i class="del">- ${k}: ${esc(live)}</i><i class="add">+ ${k}: ${esc(S.w[k])}</i></pre><p>${esc(c.m)}</p><div>${cmd(`git add ${k}.txt`, 'Keep it')}${cmd(`git restore ${k}.txt`, 'Undo it')}</div></div>`;
  if (S.idx[k] !== live)
    return `<div class="row">${head(` <em class="${c.bad ? 'bad' : ''}">Will be saved</em>`)}${c.bad ? `<p>${esc(c.m)}</p><div>${cmd(`git restore --staged ${k}.txt`, 'Take it out again')}</div>` : ''}</div>`;
  return `<div class="row">${head(' <em>Put back</em>')}${S.J.opts[k] ? switcher({ k }, lead) : ''}</div>`;
}

function conflict(c, lead) {
  const k = c.pick,
    x = S.conf.f[k];
  const marks = `<pre><i class="dim">&lt;&lt;&lt;&lt;&lt;&lt;&lt; ${S.on}</i><i class="one">${k}: ${esc(x.ours)}</i><i class="dim">=======</i><i class="two">${k}: ${esc(x.theirs)}</i><i class="dim">&gt;&gt;&gt;&gt;&gt;&gt;&gt; ${esc(S.conf.b)}</i></pre>`;
  return `<div class="row"><h4>${named(k)}</h4>${marks}<div>${choices(S, k)
    .map(
      ([n, v]) =>
        `<button class="pick ${lead && V.best.pick === k && V.best.v === v ? 'next' : ''}" data-act="pick" data-k="${k}" data-v="${esc(v)}" aria-pressed="${x.pick === v}"><b>${esc(n)}</b>${esc(v)}</button>`,
    )
    .join('')}</div></div>`;
}

function blank(c) {
  const v = verb(c.c),
    tries = S.miss[v] || 0;
  return `<form class="blank" data-c="${esc(c.c)}"><label for="word">${esc(c.l)}. Fill in the missing word.</label><span>git <input id="word" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${S.show || tries > 1 ? v : '?'}"> ${esc(c.c.split(' ').slice(2).join(' '))}</span><button>Run</button>${tries ? `<em>${tries > 1 ? `The word is "${v}".` : `Not that one. It starts with "${v[0]}".`}</em>` : ''}</form>`;
}

function controls(lead) {
  let out = '';
  V.controls.forEach((c, i) => {
    if (c.k) out += switcher(c, lead);
    else if (c.row) out += row(c, lead);
    else if (c.pick) out += conflict(c, lead);
    else if (c.a) out += button('do', c.a, { on: lead && same(c, V.best), extra: `data-i="${i}"` });
    else if (S.type) return;
    else if (
      V.free &&
      same(c, V.best) &&
      V.controls.filter((x) => x.c).length === 1 &&
      practised(S, verb(c.c))
    )
      out += blank(c);
    else out += button('run', c.l, { code: c.c, on: lead && same(c, V.best), extra: `data-c="${esc(c.c)}"` });
  });
  if (S.type && S.ph !== 1)
    out += `<form class="typed"><label for="cmd">Type a Git command</label><div><input id="cmd" placeholder="git ..." autocomplete="off" autocapitalize="none" spellcheck="false"><button>Run</button></div>${S.show && V.best?.c ? `<em>Type: <code>${esc(V.best.c)}</code></em>` : ''}</form>`;
  return out;
}

const clues = (S) =>
  S.J.dials && S.logd
    ? `<ol class="log" aria-label="Save notes">${hist(S)
        .map((c) => `<li class="${c.id === V.clue ? 'hot' : ''}"><code>${c.id}</code> ${esc(c.m)}</li>`)
        .join('')}</ol>`
    : '';

function card() {
  const J = S.J,
    total = J.steps.length;
  if (S.st === 'brief')
    return `<p class="eyebrow">Heist ${S.j + 1} of ${HEISTS.length}</p><h3>${esc(J.goal)}</h3><p>${esc(J.intro)}</p>
    <div class="controls">${button('begin', 'Start', { on: 1 })}</div>`;
  if (S.st === 'won') {
    const next = HEISTS[S.j + 1];
    return `<h3>${esc(S.t)}</h3><p>${text(S.m)}</p>
    <dl>${J.real.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    <div class="controls">${next ? `<a class="do next" href="#heist-${S.j + 2}">Next heist: ${esc(next.n)}</a>` : '<a class="do next" href="#hideout">Back to all heists</a>'}${button('again', S.type ? 'Play again with buttons' : 'Play again, typing every command')}</div>`;
  }
  if (S.st === 'caught')
    return `${progress(total)}<p class="eyebrow bad">Caught</p><h3>${esc(S.t)}</h3><p>${text(S.m)}</p><div class="controls">${button('retry', 'Hide and try again', { on: 1 })}</div>`;
  const lead = !V.free || S.show; // point at the next move
  return `${progress(total)}
  <div aria-live="polite">${S.t ? `<div class="result ${S.tone}"><b>${esc(S.t)}</b> ${text(S.m)}</div>` : ''}
  <h3 tabindex="-1">${esc(V.t)}</h3><p>${text(V.m)}</p></div>
  ${V.goals ? `<ul class="goals">${V.goals.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${esc(t)}${ok ? '<span class="sr"> done</span>' : ''}</li>`).join('')}</ul>` : ''}
  ${clues(S)}<div class="controls">${controls(lead)}</div>
  ${(V.free || S.type) && !S.show ? `<button class="help" data-act="show">I'm stuck, show me</button>` : ''}`;
}
const progress = (total) =>
  `<div class="progress"><span>Step ${S.step + 1} of ${total}</span><progress max="${total}" value="${S.step}"></progress></div>`;

function draw() {
  const J = S.J,
    step = J.steps[S.step],
    copy = S.on !== 'main' && J.med,
    playing = S.st === 'play' || S.st === 'alarm';
  V = playing ? { ...view(S), clue: step.clue } : null;
  const scene = J.scene(S, hd(S).w, { caught: S.st === 'caught' || S.st === 'alarm', won: S.st === 'won' });
  const log = S.log.slice(-3);
  $('g').innerHTML =
    `<div class="stage">${copy ? model(scene) : scene}${V ? pin(V.at, copy) : ''}<div class="fx ${S.fx || ''}"></div></div>
  <section class="card" aria-label="What to do">${card()}</section>
  <div class="more">${
    playing
      ? `${worlds(S)}<section><h4>Your files</h4>${table(S)}</section>${J.map && shownBranches(S).length > 1 ? `<section><h4>Map of your branches</h4>${branchMap(S)}</section>` : ''}`
      : ''
  }${log.length && S.st !== 'won' ? `<section class="term"><h4>Terminal</h4>${log.map((l) => `<p>${esc(l.c)}</p>${l.o ? `<div>${esc(l.o)}</div>` : ''}`).join('')}</section>` : ''}</div>`;
  play(S.fx);
  S.fx = '';
  if (S.st === 'won' && !done.includes(S.j)) {
    done.push(S.j);
    try {
      localStorage.setItem(KEY, JSON.stringify(done));
    } catch {}
  }
}

/* ---------- front page and navigation ---------- */

function load(j, type) {
  S = fresh(j, type);
  $('jt').textContent = HEISTS[j].n;
  document.title = `${HEISTS[j].n} - The Heist`;
  draw();
}

function hub() {
  document.title = 'The Heist - a GitQuest game';
  const nx = HEISTS.findIndex((_, i) => !done.includes(i));
  $('hero').innerHTML =
    `${hero()}<div><div class="in"><h1>The Heist</h1><p>Learn Git by pulling off ${HEISTS.length} small heists. You don't need to know anything yet. Every step is explained.</p><a class="big" href="#heist-${nx < 0 ? 1 : nx + 1}">${nx < 0 ? 'Play again from the start' : done.length ? `Continue: ${HEISTS[nx].n}` : 'Start the first heist'}</a></div></div>`;
  const tile = (J) => {
    const i = HEISTS.indexOf(J),
      s = fresh(i),
      w = s.all[s.br.main].w;
    const state = done.includes(i) ? '<em class="ok">Done</em>' : i === nx ? '<em>Next</em>' : '';
    return `<a href="#heist-${i + 1}" class="still ${i === nx ? 'next' : ''}">${J.scene(s, w, { thumb: 1 })}<div><h3>${i + 1}. ${J.n} ${state}</h3><p>${J.p}</p><code>${J.teach.length ? J.teach.join(', ') : 'merge conflicts'}</code></div></a>`;
  };
  $('levels').innerHTML = LEVELS.map(
    (l) =>
      `<section class="lv"><h2>${l.name}</h2><p>${l.text}</p><div class="jobs">${l.heists.map(tile).join('')}</div></section>`,
  ).join('');
  $('soon').innerHTML = SOON.map(
    ([l, ...h]) => `<div><h3>${l}</h3>${h.map(([n, c]) => `<p>${n}<code>${c}</code></p>`).join('')}</div>`,
  ).join('');
}

function route() {
  const m = location.hash.match(/^#heist-(\d+)$/),
    j = m ? m[1] - 1 : -1,
    on = !!HEISTS[j];
  $('hub').hidden = on;
  $('play').hidden = !on;
  if (on) load(j);
  else hub();
  scrollTo(0, 0);
}

// keep the keyboard where the next move is
function focusNext() {
  const q = (s) => $('g').querySelector(s);
  const el = q('#cmd') || q('#word') || q('.card .next') || q('.card h3'); // on a free step, don't hint
  el?.focus({ preventScroll: true });
  (q('.card .next') || q('#cmd') || q('#word'))?.scrollIntoView({ block: 'nearest' });
}
// a new step starts at the picture, so nobody has to scroll up to find it
const where = () => S.step + S.st;
function newStep(before) {
  if (before !== where() && scrollY > $('g').offsetTop) $('g').scrollIntoView({ block: 'start' });
}
const act = {
  begin: () => begin(S),
  retry: () => retry(S),
  again: () => load(S.j, !S.type),
  show: () => (S.show = 1),
  set: ({ k, v }) => {
    change(S, k, v);
    S.fx = 'click';
  },
  pick: ({ k, v }) => {
    settle(S, k, v);
    S.fx = 'click';
  },
  run: ({ c }) => run(S, c),
  do: ({ i }) => doIt(S, V.controls[i]),
};
$('g').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const { act: name, k, v } = b.dataset;
  const before = where();
  act[name](b.dataset);
  draw();
  newStep(before);
  const still =
    (name === 'set' || name === 'pick') &&
    V &&
    $('g').querySelector(`[data-k="${k}"][data-v="${CSS.escape(v)}"]`);
  if (still && !$('g').querySelector('.card .next')) still.focus({ preventScroll: true });
  else focusNext();
});
$('g').addEventListener('submit', (e) => {
  e.preventDefault();
  const F = e.target,
    said = F.querySelector('input').value.trim();
  if (!said) return;
  const before = where();
  if (F.className === 'typed')
    run(
      S,
      said
        .replace(/[“”]/g, '"')
        .replace(/[‘’]/g, "'")
        .replace(/^git (\w+)/i, (_, a) => 'git ' + a.toLowerCase()),
    );
  else {
    const v = verb(F.dataset.c),
      word = said
        .toLowerCase()
        .replace(/^git\s+/, '')
        .split(' ')[0];
    if (word === v || (v === 'switch' && word === 'checkout')) {
      S.filled[v] = 1;
      run(S, F.dataset.c);
    } else {
      S.miss[v] = (S.miss[v] || 0) + 1;
      S.fx = 'click';
    }
  }
  draw();
  newStep(before);
  focusNext();
});
$('again').addEventListener('click', () => load(S.j, S.type));
$('snd').addEventListener('click', (e) => {
  e.target.textContent = toggle() ? 'Sound off' : 'Sound on';
});
addEventListener('hashchange', route);
route();
