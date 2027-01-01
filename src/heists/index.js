// The levels, in order. A heist is an object with:
//   n, p          its name, and how the trail leads here
//   host, place   the name of its computer, and what the building is called
//   clue          the note with the login, found in the heist before
//   goal, intro   shown before the first step
//   teach         what you learn, for the front page
//   files         { label, note, key, vals } for each file. See src/shell.js
//   locked(S,k)   optional: why this file can't be edited
//   start(S)      set up the files
//   edit(S,k,v)   optional: react to an edited file
//   on(S,r)       react to a Git command, where r is the engine's answer
//   again(S)      optional: put things back after being caught
//   scene, loot   draw it (see src/art)
//   win, found    shown at the end. `found` leads to the next heist
//   steps         what the player does, one at a time
//
// A step has:
//   t, m          what to do, and why. Never the exact command
//   teach         commands that are new here, from src/manual.js
//   at            [x, y, label]: a marker on the picture
//   best(S)       the next good move, for hints: { c: command } or { k: file, v: value }
//   done(S)       true when the game can move on. The last step has none
//   goals(S)      a checklist: [text, done]
//   on            'main' or 'copy': the branch it happens on
//   keep          has to stay done. If it is undone later, the card comes back to it
//   checkpoint    being caught later brings the player back here
//
// `med` shows branches, `map` draws them, `quick` hides the staging column.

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
