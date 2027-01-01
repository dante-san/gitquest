# GitQuest: The Heist

Learn Git by breaking into places.

Every building runs on code, and you are a coder with sticky fingers. Change a
file to turn off the lights, and nothing happens. Save it with Git, and the
building obeys. The game walks you through it one step at a time.

![The front page, with a thief holding a diamond on a rooftop above the list of heists](docs/front.png)

**Play it:** https://dante-san.github.io/gitquest/

You don't need to know any Git, or install anything. It runs in the browser and
never touches your files.

## The heists

| Level | Heist | What goes wrong | What you learn |
| --- | --- | --- | --- |
| Easy | The corner shop | Nothing. You are shown every step | `status`, `add`, `commit` |
| Easy | The bakery | A cat walks over your keyboard | `diff`, `restore` |
| Easy | The safe | A wrong guess sets off the alarm | `log`, `reset` |
| Medium | The townhouse | A very big dog hates the robot vacuum | `switch`, working on a branch |
| Medium | The museum | Two plans have to become one, in the right order | `branch`, `merge` |
| Medium | The jewellery shop | The guard changed the same files as you | merge conflicts |

Planned: Hard (`push`, `pull`, `stash`, `blame`), Extra hard (`revert`,
`cherry-pick`, `bisect`) and Super hard (`rebase`, `reflog`).

## How it teaches

- **One step at a time.** Each step says what to do, why, and where to look. First
  you are shown a move, then it is your turn. Stuck? The game points at the next
  move.

  ![The corner shop, with step 1 of 9 next to it: turn off the sign](docs/step.png)

- **A branch is a scale model.** Make a mess in the copy, and the real house
  sleeps on.

  ![A scale model of a house in which a dog barks at a vacuum, next to the real house where everybody is asleep](docs/branch.png)

- **A conflict is two people with two answers.** You read both and decide. Yours
  is not always the right one.

  ![A jewellery shop, with and a question about one file, with the guard's answer and yours](docs/conflict.png)

- **Help fades.** A new command is a button. Once you know it, you fill in the
  missing word. After a win you can play again and type everything.
- **Mistakes are explained.** You can only get caught when it is your turn. Then
  the game says what gave you away, and takes you back to just before it.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.19 or newer, or 22.12 or newer.

```bash
git clone https://github.com/dante-san/gitquest.git
cd gitquest
npm install
npm run dev
```

Then open the address it prints.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the game and reloads when you change something |
| `npm test` | Plays every heist to the end, and compares the game's Git with the real one |
| `npm run build` | Builds the site into `dist` |
| `npm run preview` | Serves that build on your computer |
| `npm run deploy` | Tests, builds and puts the site live on GitHub Pages |

## The code

Plain JavaScript, CSS and SVG, built with [Vite](https://vite.dev). No framework
and no image files in the game.

```text
src/
  git.js        a small Git that runs in memory
  heists/       the steps and story of each heist, one file per level
  art/          characters and scenes, one file per level
  game.js       which step you are on, and what you can do there
  main.js       the page: picture, step card, tables and input
  sound.js      sound effects
test/
  heists.test.js     plays every heist, wrong turns included
  real-git.test.js   runs random commands in the game and in real Git
```

### Add a heist

1. Draw a scene in `src/art/`. It gets the saved files and returns an SVG, so the
   picture only changes when something is committed.
2. Add the heist to its level in `src/heists/`. The comment at the top of
   `src/heists/index.js` explains every field.
3. Run `npm test`. It follows your steps to the end, and then tries to get lost
   on the way. Add a test for every way to get caught.

For a new level, add a file next to `easy.js` and list it in `LEVELS`. The front
page and the links follow by themselves.

### How real is the Git?

It behaves like real Git for the commands it knows, including when it says no.
The tests check that with random commands. Some things are simpler on purpose:

- every file holds a single line, and there are no new or deleted files
- during a conflict you choose a version with a button instead of editing the file
- messages are shorter and friendlier than the real ones
- there is no remote yet, so no `push` or `pull`

## Help out

Found a heist you can't finish, or a joke that hides the lesson? Please
[open an issue](https://github.com/dante-san/gitquest/issues). Notes from people
who have never used Git are the most useful of all.
