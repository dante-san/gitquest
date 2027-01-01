// The page: front page, the scene, the step card, the terminal and the editor.
// Everything is redrawn from S after each line, except the input itself.

import './style.css';
import { esc, ln, hero } from './art/parts.js';
import { model } from './art/medium.js';
import { hd, keys, anc } from './git.js';
import { LEVELS, HEISTS, SOON } from './heists/index.js';
import { fresh, begin, view, hint, learned, type, save, close, retry } from './game.js';
import { complete, prompt, MANUAL } from './shell.js';
import { play, toggle } from './sound.js';

const $ = (i) => document.getElementById(i);
const store = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
  } catch {}
};
const KEY = 'gitquest-levels';
let done = [];
try {
  done = JSON.parse(store(KEY)) || [];
} catch {}
let S = null;
let V = null; // what the step card shows now

// commands inside a sentence
const text = (s) => esc(s).replace(/\bgit [a-z]+( --?[a-z]+)*|\b\w+\.txt\b/g, '<code>$&</code>');
// "git add <file>": the part to fill in looks different
const pattern = (s) => `<code class="pat">${esc(s).replace(/&lt;(.+?)&gt;/g, '<i>$1</i>')}</code>`;

/* ---------- the scene, the branches, the files ---------- */

function pin(at, copy) {
  if (!at) return '';
  let [x, y] = at;
  if (copy) [x, y] = [98 + x * 0.74, 52 + y * 0.726]; // inside the scale model
  return `<span class="pin${y < 110 ? ' low' : ''}" style="left:${x / 8}%;top:${y / 4.6}%"><b>${esc(at[2])}</b></span>`;
}

const shownBranches = (S) => (S.J.med && S.in && !S.J.hidden?.(S) ? Object.keys(S.br) : []);

function worlds(S) {
  const bs = shownBranches(S);
  if (bs.length < 2) return '';
  return `<div class="worlds still" style="--n:${bs.length}">${bs
    .map((b) => {
      const pic = S.J.scene(S, S.all[S.br[b]].w, { thumb: 1 });
      return `<div class="${b === S.on ? 'me' : ''}">${b === 'main' ? pic : model(pic)}<p><b>${esc(b)}</b> ${b === 'main' ? 'the real ' + S.J.place : 'a copy'}${b === S.on ? '<i>You are here</i>' : ''}</p></div>`;
    })
    .join('')}</div>`;
}

// what the files say, next to what the building does
function table(S) {
  const live = hd(S).w,
    bs = shownBranches(S);
  const cols = S.J.med
    ? [
        ['The file says'],
        ...(bs.length ? bs : ['main']).map((b) => [
          b === 'main' ? `Real ${S.J.place} (main)` : `Copy (${b})`,
          S.all[S.br[b]].w,
        ]),
      ]
    : [['The file says'], ...(S.J.quick ? [] : [['Added', 0]]), [`The ${S.J.place} does`, live]];
  const cell = (k, w) => {
    if (w === 0)
      return S.idx[k] !== live[k] ? `<td class="new">${esc(S.idx[k])}</td>` : '<td class="none">-</td>';
    if (w) return `<td>${esc(w[k])}</td>`;
    if (S.conf?.f[k] && S.conf.f[k].pick == null) return '<td class="new">conflict</td>';
    return `<td class="${S.w[k] !== live[k] ? 'new' : ''}">${esc(S.w[k])}</td>`;
  };
  return `<table><thead><tr><th>File</th>${cols.map(([n]) => `<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>${keys(
    S,
  )
    .map((k) => `<tr><th>${k}.txt</th>${cols.map(([, w]) => cell(k, w)).join('')}</tr>`)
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
    color = (i) => ['var(--ink)', 'var(--go)', 'var(--third)'][Math.max(0, i) % 3];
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
    dots += `<circle cx="${X(c.d)}" cy="${y(c.b)}" r="8" fill="${c === hd(S) ? 'var(--go)' : 'var(--card)'}" stroke="${color(lanes.indexOf(c.b))}" stroke-width="3.5"/>`;
  }
  if (S.conf) {
    for (const [c, i] of [
      [hd(S), 0],
      [S.all[S.conf.id], 1],
    ])
      edge(c.d, last, y(c.b), y(S.on), color(i), 1);
    dots += `<circle cx="${X(last)}" cy="${y(S.on)}" r="8" fill="var(--card)" stroke="var(--bad)" stroke-width="3.5" stroke-dasharray="4 3"/>`;
  }
  const at = {};
  lanes.forEach((b) => (at[S.br[b]] = at[S.br[b]] || []).push(b));
  for (const [id, names] of Object.entries(at)) {
    const c = S.all[id];
    dots += `<text x="${X(c.d)}" y="${y(c.b) === 34 ? 17 : y(c.b) + 24}" text-anchor="middle">${esc(names.join(', '))}</text>`;
  }
  return `<svg class="map" viewBox="0 0 560 ${Math.max(...L.map((c) => y(c.b))) + 32}" role="img" aria-label="Map of your branches">${lines + dots}</svg>`;
}

/* ---------- the step card ---------- */

const button = (act, label, cls = 'next') =>
  `<button class="${cls}" data-act="${act}">${esc(label)}</button>`;
const paper = (s) => `<blockquote>${esc(s)}</blockquote>`;
const manual = (k) =>
  `<div class="man"><b>New command</b>${pattern(MANUAL[k][0])}<p>${esc(MANUAL[k][1])}</p></div>`;

function card() {
  const J = S.J,
    total = J.steps.length;
  if (S.st === 'brief')
    return `<p class="eyebrow">Heist ${S.j + 1} of ${HEISTS.length}${S.mem ? ', from memory' : ''}</p><h2>${esc(J.goal)}</h2>
    ${paper(J.clue)}<p>${esc(J.intro)}</p><div class="acts">${button('begin', 'Open the terminal')}</div>`;
  if (S.st === 'won') {
    const next = HEISTS[S.j + 1];
    return `<h2>${esc(S.t)}</h2><p>${esc(S.m)}</p>${paper(J.found)}
    <div class="acts">${next ? `<a class="next" href="#heist-${S.j + 2}">Follow the trail: ${esc(next.n)}</a>` : '<a class="next" href="#hideout">Back to all heists</a>'}${button('again', 'Do it again from memory', '')}</div>`;
  }
  const progress = `<div class="progress"><span>Step ${S.step + 1} of ${total}</span><progress max="${total}" value="${S.step}"></progress></div>`;
  if (S.st === 'caught')
    return `${progress}<p class="eyebrow bad">Caught</p><h2>${esc(S.t)}</h2><p>${esc(S.m)}</p><div class="acts">${button('retry', 'Hide, and try again')}</div>`;
  const hints = S.show ? hint(S, V).slice(0, S.show).slice(-1) : []; // only the latest
  const more = hint(S, V).length > S.show;
  return `${progress}<h2>${esc(V.t)}</h2><p>${text(V.m)}</p>
  ${(V.teach || []).map(manual).join('')}
  ${V.goals ? `<ul class="goals">${V.goals.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${esc(t)}${ok ? '<span class="sr"> (done)</span>' : ''}</li>`).join('')}</ul>` : ''}
  ${hints
    .map((h) => {
      const [first, code, ...rest] = h.split('\n');
      return `<div class="hint"><p>${text(first)}</p>${code ? pattern(code) : ''}${rest.map((r) => `<p>${esc(r)}</p>`).join('')}</div>`;
    })
    .join('')}
  ${more ? `<button class="help" data-act="show">${S.show ? 'Still stuck? Show me exactly' : 'Give me a hint'}</button>` : ''}`;
}

/* ---------- the terminal ---------- */

const output = (o) =>
  esc(o)
    .split('\n')
    .map((l) => `<span class="${/^\+ /.test(l) ? 'add' : /^- /.test(l) ? 'del' : ''}">${l || ' '}</span>`)
    .join('');
const entry = (l) =>
  `${l.c ? `<p class="cmd"><span>${esc(l.p)}</span> ${esc(l.c)}</p>` : ''}${l.o ? `<pre class="${l.bad ? 'bad' : ''}">${output(l.o)}</pre>` : ''}${l.t ? `<p class="story ${l.tone || ''}"><b>${esc(l.t)}</b> ${text(l.m || '')}</p>` : ''}`;

function notebook() {
  const ks = learned(S);
  if (!ks.length || S.mem) return '';
  return `<details class="book" ${open.book ? 'open' : ''}><summary>Your notebook: ${ks.length} ${ks.length === 1 ? 'command' : 'commands'}</summary><dl>${ks
    .map((k) => `<div><dt>${pattern(MANUAL[k][0])}</dt><dd>${esc(MANUAL[k][1])}</dd></div>`)
    .join('')}</dl></details>`;
}
const open = { book: false };

function draw() {
  const J = S.J,
    copy = S.on !== 'main' && J.med && S.in,
    playing = S.st === 'play' || S.st === 'alarm';
  V = playing ? view(S) : null;
  const scene = J.scene(S, (copy || !J.med || S.in ? hd(S) : S.all[S.br.main]).w, {
    caught: S.st === 'caught' || S.st === 'alarm',
    won: S.st === 'won',
  });
  $('stage').innerHTML =
    (copy ? model(scene) : scene) + (V ? pin(V.at, copy) : '') + `<div class="fx ${S.fx || ''}"></div>`;
  $('card').innerHTML = card();
  $('term').hidden = !playing || !!S.ed;
  $('ed').hidden = !playing || !S.ed;
  $('log').innerHTML = S.log.map(entry).join('');
  $('prompt').textContent = prompt(S);
  $('cmd').placeholder = S.log.length ? '' : 'type, then Enter';
  $('term').scrollTop = $('term').scrollHeight;
  if (S.ed) {
    $('edname').textContent = `nano ${S.ed.k}.txt`;
    $('ederr').textContent = S.ed.err;
  }
  $('more').innerHTML =
    playing && S.in
      ? `${notebook()}${worlds(S)}<section><h3>The files in this box</h3>${table(S)}</section>${J.map && shownBranches(S).length > 1 ? `<section><h3>Map of the branches</h3>${branchMap(S)}</section>` : ''}`
      : '';
  play(S.fx);
  S.fx = '';
  if (S.st === 'won' && !done.includes(S.j)) {
    done.push(S.j);
    store(KEY, JSON.stringify(done));
  }
}

// open the editor with the cursor on the part that probably changes
function edit() {
  const box = $('edtext');
  box.value = S.ed.text;
  box.rows = S.ed.text.split('\n').length + 2;
  box.focus({ preventScroll: true });
  show();
  const at = S.ed.text.lastIndexOf(' = ');
  if (at > 0 && !S.ed.text.includes('<<<')) box.setSelectionRange(at + 3, S.ed.text.length);
  else box.setSelectionRange(0, 0);
}
function focus() {
  if (S.ed) return;
  const el = $('term').hidden ? $('card').querySelector('.next') : $('cmd');
  el?.focus({ preventScroll: true });
  show();
}
// keep the card and the terminal on screen, or at least the terminal
function show() {
  const desk = $('desk');
  const room = innerHeight - parseFloat(getComputedStyle(desk).scrollMarginTop);
  const el = desk.offsetHeight <= room ? desk : $(S.ed ? 'ed' : $('term').hidden ? 'card' : 'term');
  el.scrollIntoView({ block: 'nearest' });
}

/* ---------- front page and navigation ---------- */

function load(j, mem) {
  S = fresh(j, mem);
  $('jt').textContent = HEISTS[j].n;
  $('cmd').value = '';
  document.title = `${HEISTS[j].n} - The Heist`;
  draw();
}

function hub() {
  document.title = 'The Heist - a GitQuest game';
  const nx = HEISTS.findIndex((_, i) => !done.includes(i));
  $('hero').innerHTML =
    `${hero()}<div><div class="in"><h1>The Heist</h1><p>Six buildings, one night, and everything runs on Git. Log in, type real commands, and follow the trail. You don't need to know anything yet.</p><a class="big" href="#heist-${nx < 0 ? 1 : nx + 1}">${nx < 0 ? 'Play again from the start' : done.length ? `Continue: ${HEISTS[nx].n}` : 'Start the first heist'}</a></div></div>`;
  const tile = (J) => {
    const i = HEISTS.indexOf(J),
      s = fresh(i),
      w = s.all[s.br.main].w;
    const state = done.includes(i) ? '<em class="ok">Done</em>' : i === nx ? '<em>Next</em>' : '';
    return `<a href="#heist-${i + 1}" class="still ${i === nx ? 'on' : ''}">${J.scene(s, w, { thumb: 1 })}<div><h3>${i + 1}. ${J.n} ${state}</h3><p>${J.p}</p><code>${J.teach}</code></div></a>`;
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

function theme(next) {
  const root = document.documentElement;
  if (next) {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store('gitquest-theme', root.dataset.theme);
  }
  for (const b of document.querySelectorAll('.theme'))
    b.textContent = root.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode';
}

/* ---------- input ---------- */

const act = {
  begin: () => begin(S),
  retry: () => retry(S),
  again: () => load(S.j, 1),
  show: () => S.show++,
};
$('card').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const name = b.dataset.act;
  act[name]();
  draw();
  if (S.ed) $('edtext').focus();
  else focus();
});

let back = 0; // how far up in the history
$('line').addEventListener('submit', (e) => {
  e.preventDefault();
  const said = $('cmd').value;
  if (!said.trim()) return;
  $('cmd').value = '';
  back = 0;
  type(S, said);
  draw();
  if (S.ed) edit();
  else focus();
});
$('cmd').addEventListener('keydown', (e) => {
  const box = e.target;
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    back = Math.min(S.lines.length, Math.max(0, back + (e.key === 'ArrowUp' ? 1 : -1)));
    box.value = back ? S.lines[S.lines.length - back] : '';
  }
  if (e.key === 'Tab' && !e.shiftKey) {
    const full = complete(S, box.value);
    if (full === box.value) return; // nothing to finish, so let Tab move on
    e.preventDefault();
    box.value = full;
  }
});
// clicking anywhere in the terminal starts typing, unless text is being selected
$('term').addEventListener('click', () => {
  if (!String(getSelection())) $('cmd').focus({ preventScroll: true });
});

const keep = () => {
  const ok = save(S, $('edtext').value);
  draw();
  if (ok) focus();
  else $('edtext').focus();
};
$('ed').addEventListener('submit', (e) => {
  e.preventDefault();
  keep();
});
const leave = () => {
  close(S);
  draw();
  focus();
};
$('edclose').addEventListener('click', leave);
$('ed').addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    keep();
  }
  if (e.key === 'Escape') leave();
});

$('more').addEventListener('toggle', (e) => (open.book = e.target.open), true);
$('again').addEventListener('click', () => load(S.j, S.mem));
$('snd').addEventListener('click', (e) => {
  e.target.textContent = toggle() ? 'Sound on' : 'Sound off';
});
for (const b of document.querySelectorAll('.theme')) b.addEventListener('click', () => theme(1));
addEventListener('hashchange', route);
theme();
route();
