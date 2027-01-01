# GitQuest: The Heist

You are a thief who can control time. Six heists, and you will get caught.
Along the way you learn Git, because Git is your superpower.

**Play:** https://dante-san.github.io/gitquest/

## The jobs

| Job | What you pick up |
| --- | --- |
| The safe | `commit`, `reset --hard` |
| The museum | `switch`, `merge`, conflicts |
| The gala | `stash` |
| The getaway | `log`, `show`, `revert` |
| The bank | `push`, `pull` |
| The casino | typing the commands yourself |

A new command starts as a button. In later jobs you fill in the missing word,
and in the casino you type everything.

## Run it

```bash
npm install
npm run dev
```

`npm test` plays every job to the end without a browser.
`npm run deploy` tests, builds and publishes to GitHub Pages.

## The code

Plain JavaScript and SVG, built with Vite.

- `src/git.js`: a small Git that runs in memory
- `src/jobs.js`: the six jobs, their rules and their story
- `src/game.js`: joins a job to the Git engine
- `src/art.js`: every character and scene
- `src/main.js`: the page, the timeline drawing and input
- `src/sound.js`: sound effects

To add a job, add an entry to `JOBS` in `src/jobs.js`, a scene in `src/art.js`
and a playthrough in `test/jobs.test.js`. The job count is also fixed in a few
places in `src/main.js`.

The Git inside the game is simplified. It uses `commit -am`, so you never need
`git add`, and it is not connected to real files.
