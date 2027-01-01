// Every command the game teaches: how it is written, and what it does.
// <angle brackets> mark the part the player has to fill in.

const MANUAL = {
  ssh: ['ssh <computer>', 'Logs you in to another computer.'],
  ls: ['ls', 'Lists the files in this folder.'],
  cat: ['cat <file>', 'Shows what is in a file.'],
  nano: ['nano <file>', 'Opens a file so you can change it.'],
  exit: ['exit', 'Logs you out.'],
  'git status': ['git status', "Shows what you changed but haven't saved yet."],
  'git add': ['git add <file>', 'Chooses a changed file for your next save.'],
  'git add .': ['git add .', 'Chooses every changed file. The dot means: everything here.'],
  'git commit -m': [
    'git commit -m "<what you did>"',
    'Saves what you chose, with a short note in your own words.',
  ],
  'git diff': [
    'git diff',
    'Shows your unsaved changes line by line. Minus is the old line, plus is the new one.',
  ],
  'git restore': ['git restore <file>', 'Throws away the unsaved change in a file.'],
  'git restore --staged': [
    'git restore --staged <file>',
    'Takes a file out of your next save again. The change stays in the file.',
  ],
  'git log': ['git log', 'Lists the saves, newest first. Each has a short code and a note.'],
  'git commit -am': ['git commit -am "<what you did>"', 'Chooses every changed file and saves, in one go.'],
  'git reset --hard': [
    'git reset --hard <code>',
    'Jumps back to an earlier save. Everything after it is gone.',
  ],
  'git switch -c': [
    'git switch -c <new name>',
    'Makes a branch, which is your own copy, and moves you to it.',
  ],
  'git switch': ['git switch <branch>', 'Moves you to another branch.'],
  'git branch': ['git branch', 'Lists the branches. The star is where you are.'],
  'git merge': ['git merge <branch>', 'Brings the work from that branch into the one you are on.'],
  'git merge --abort': ['git merge --abort', 'Calls a merge off and puts everything back.'],
};

// the entry for a full command line: the longest one that fits
const entry = (line) =>
  Object.keys(MANUAL)
    .filter((k) => line === k || line.startsWith(k + ' '))
    .sort((a, b) => b.length - a.length)[0];

export { MANUAL, entry };
