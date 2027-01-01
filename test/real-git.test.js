// Runs the same random commands through the game's Git and the real one, in a
// temporary folder, and checks that files, staging area, branch and refusals
// agree. Needs `git` on the PATH, and never reads your own Git settings.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { devNull, tmpdir } from 'node:os';
import { join } from 'node:path';
import { git } from '../src/git.js';
import { begin } from '../src/heists/story.js';

const FILES = ['a', 'b', 'c'];
const BRANCHES = ['main', 'x', 'y'];

// small seeded random, so a failure can be repeated
const random = (seed) => (n) => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) % n;
};

function session(seed) {
  const pick = random(seed);
  const dir = mkdtempSync(join(tmpdir(), 'gitquest-'));
  const env = {
    PATH: process.env.PATH,
    HOME: dir,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: devNull,
    LC_ALL: 'C',
  };
  for (const who of ['AUTHOR', 'COMMITTER'])
    Object.assign(env, { [`GIT_${who}_NAME`]: 'test', [`GIT_${who}_EMAIL`]: 'test@example.com' });
  const real = (...args) => spawnSync('git', args, { cwd: dir, env, encoding: 'utf8' });
  const path = (k) => join(dir, k + '.txt');
  const S = { k: 0, log: [] };
  const edit = (k, v) => {
    S.w[k] = v;
    writeFileSync(path(k), v + '\n');
  };
  let conflicts = 0;
  const history = [];
  const both = (cmd) => {
    history.push(cmd);
    const game = git(S, cmd);
    const r = real(
      ...cmd
        .match(/"[^"]*"|\S+/g)
        .slice(1)
        .map((a) => a.replaceAll('"', '')),
    );
    const at = `seed ${seed}: ${history.slice(-6).join(' ; ')}\n${r.stdout}${r.stderr}`;
    if (game.conf) conflicts++;
    assert.equal(!!game.ok, r.status === 0 || /CONFLICT/.test(r.stdout), 'accepted or refused, ' + at);
    assert.equal(S.on, real('branch', '--show-current').stdout.trim(), 'branch, ' + at);
    assert.equal(!!S.conf, existsSync(join(dir, '.git', 'MERGE_HEAD')), 'merging, ' + at);
    if (S.conf) return;
    for (const k of FILES) {
      assert.equal(S.w[k], readFileSync(path(k), 'utf8').trim(), `${k}.txt, ` + at);
      assert.equal(S.idx[k], real('show', `:${k}.txt`).stdout.trim(), `staged ${k}.txt, ` + at);
    }
  };
  try {
    begin(S, { a: '0', b: '0', c: '0' });
    real('init', '-q', '-b', 'main');
    real('config', 'core.autocrlf', 'false');
    for (const k of FILES) edit(k, '0');
    real('add', '.');
    real('commit', '-qm', 'start');
    both('git branch x');
    both('git branch y');
    // half of the sessions open with two branches changing the same file
    if (seed % 2) {
      const k = FILES[pick(3)];
      both('git switch x');
      edit(k, '7');
      both('git commit -am "x"');
      both('git switch main');
      edit(k, '8');
      both('git commit -am "main"');
      both('git merge x');
    }
    for (let n = 0; n < 12; n++) {
      const k = FILES[pick(3)] + '.txt';
      const b = BRANCHES[pick(3)];
      if (S.conf) {
        if (!pick(4)) {
          both('git merge --abort');
          continue;
        }
        for (const c of Object.keys(S.conf.f)) {
          const v = String(pick(3));
          S.conf.f[c].pick = v;
          edit(c, v);
        }
        both('git add .');
        both('git commit -m "merge"');
        continue;
      }
      if (pick(4)) edit(FILES[pick(3)], String(pick(4)));
      const commands = ['git add ' + k, 'git commit -m "m"', 'git commit -am "m"', 'git commit -am "m"'];
      commands.push(
        'git switch ' + b,
        'git switch -c ' + b,
        'git branch ' + b,
        'git merge ' + b,
        'git merge ' + b,
      );
      commands.push('git restore ' + k, 'git restore --staged ' + k, 'git reset --hard HEAD~1');
      both(commands[pick(commands.length)]);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return conflicts;
}

test('the game agrees with real Git', () => {
  let conflicts = 0;
  for (let seed = 1; seed <= 24; seed++) conflicts += session(seed);
  assert.ok(conflicts >= 10, `only ${conflicts} conflicts were reached`);
});

test('the game says no to what is not a command', () => {
  const S = { k: 0, log: [] };
  begin(S, { a: '0' });
  for (const [cmd, why] of [
    ['commit -m x', /Start with "git"/],
    ['git comit', /not a command/],
    ['git commit -am "x"', /nothing to commit/],
    ['git switch nope', /no branch/],
    ['git merge nope', /no branch/],
  ]) {
    const r = git(S, cmd);
    assert.ok(!r.ok);
    assert.match(r.o, why);
  }
});
