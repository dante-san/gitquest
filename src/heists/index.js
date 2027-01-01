// The levels, in order. A heist is an object with:
//   n, p       its name and one-line pitch
//   dir        the folder name shown above the files
//   place      what the real building is called ("house"), for heists with branches
//   teach      commands it introduces. They start as buttons here, and in every
//              later heist the player fills them in
//   opts       files the player can change, with their possible values
//   desc       a few words about each file
//   start(S)   set up the files and the opening text
//   edit(S,k)  react to a changed file
//   git(S)     Git commands worth offering now: { c: command, l: what it does }
//   acts(S)    things to do in the building: { l: label, f: what happens }
//   on(S,r)    react to a Git command, where r is the engine's answer
//   again(S)   after being caught
//   scene      draw it (see src/art)
//   real       what the commands are for in real work, shown after a win
//   picks, tip optional: its own buttons and advice for a merge conflict.
//              Without them the game shows a plain choice between the two
// `med` turns on the branch view and map. `pre: 1` hides the branches until
// `git branch` has been run. `pre: 2` means the heist opens on a branch.

import easy from './easy.js';
import medium from './medium.js';

export const LEVELS = [
  {
    name: 'Easy',
    text: 'Small places and sleepy owners. You learn to change one thing, save it, and undo a mistake.',
    heists: easy,
  },
  {
    name: 'Medium',
    text: 'Bigger houses, dogs and guards. You learn to practise on a copy, join two plans, and settle it when two people change the same thing.',
    heists: medium,
  },
];
export const HEISTS = LEVELS.flatMap((l) => l.heists);
// Planned, and shown on the front page.
export const SOON = [
  ['Hard', ['Bank', 'clone, push, pull'], ['Gala', 'stash'], ['Office', 'show, blame']],
  ['Extra hard', ['Getaway', 'revert'], ['Airport', 'cherry-pick'], ['Night train', 'bisect']],
  ['Super hard', ['Embassy', 'rebase'], ['The mint', 'reflog'], ['The crown', 'everything']],
];
