// The levels, in order. A heist is an object with:
//   n, p          its name and one-line pitch
//   place         what the building is called, such as "shop"
//   goal, intro   shown before the first step
//   teach         the Git commands it introduces
//   label         a plain name for each file
//   opts          files the player can change, with their possible values
//   start(S)      set up the files
//   edit(S,k,v)   optional: react to a changed file
//   on(S,r)       react to a Git command, where r is the engine's answer
//   again(S)      optional: put things back after being caught
//   scene         draws it (see src/art)
//   real          what the commands are for in real work, shown after a win
//   steps         what the player does, one at a time
//
// A step has:
//   t, m          what to do, and why
//   at            [x, y, label]: a marker on the picture
//   now(S)        what can be pressed (see `view` in src/game.js)
//   done(S)       true when the game can move on. The last step has none
//   free          a "your turn" step: nothing is highlighted until the player
//                 asks for help, and known commands have a word missing
//   best(S)       the next move to show then. Without it, the first control
//   goals(S)      a checklist: [text, done]
//   on            'main' or 'copy': the branch it happens in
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
