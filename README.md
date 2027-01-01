# GitQuest: The Heist

Learn Git by breaking into places, one typed command at a time.

Every building on the street has a little computer that runs on Git. You log in,
open a file, switch off the lights, and nothing happens. Save it with Git, and the
building obeys. There are no answer buttons: you type everything yourself.

![The front page, with a thief holding a diamond on a rooftop above the list of heists](docs/front.png)

**Play it:** https://dante-san.github.io/gitquest/

You don't need to know any Git, or install anything. It runs in the browser and
never touches your files.

## The heists

It is one story. What you find in one building gets you into the next.

| Level | Heist | How you get in | What you learn |
| --- | --- | --- | --- |
| Easy | The corner shop | Your friend Mina knows the login | `status`, `add`, `commit` |
| Easy | The bakery | Its login is under the sweet jar | `diff`, `restore` |
| Easy | The safe | The cake was for its owner | `log`, `reset` |
| Medium | The townhouse | The safe had a photo of his home | `switch`, `merge`, working on a branch |
| Medium | The museum | His staff badge is in the trophy | `branch`, joining two people's work |
| Medium | The jewellery shop | The museum's diamond is a copy | merge conflicts |

Planned: Hard (`push`, `pull`, `stash`, `blame`), Extra hard (`revert`,
`cherry-pick`, `bisect`) and Super hard (`rebase`, `reflog`).

## How it teaches

- **You type.** There is a terminal with `ssh`, `ls`, `cat`, `nano` and Git. The arrow
  keys bring back old commands, and Tab finishes names.
- **The card says what to reach, not what to type.** A new command is explained
  with blanks to fill in, such as `git add <file>`. After that you are expected to
  know it, and it stays in your notebook.

  ![The corner shop with a terminal. The card explains git add, with a blank for the file](docs/step.png)

- **Hints come in two sizes.** First how the command works, then exactly what to
  type. You still type it.
- **A branch is a scale model.** Make a mess in the copy, and the real house
  sleeps on.

  ![A scale model of a house in which a dog barks at a vacuum, next to the real house where everybody is asleep](docs/branch.png)

- **A conflict is two people with two answers.** You open the file, with the same
  markers real Git leaves, and decide what stays.

  ![A jewellery shop, and a text editor with a merge conflict about the guard's patrol time](docs/conflict.png)

- **Mistakes are explained.** If you get caught, the game says what gave you away
  and takes you back to just before it.

Dark by default, with a light mode.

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
  shell.js      the other commands, and files as text
  manual.js     every command the game teaches, in plain words
  heists/       the steps and story of each heist, one file per level
  art/          characters and scenes, one file per level
  game.js       which step you are on, hints, and what happens after each line
  main.js       the page: picture, step card, terminal, editor and tables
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
3. Run `npm test`. It plays your steps to the end, and then types nonsense to get
   lost on the way. Add a test for every way to get caught.

For a new level, add a file next to `easy.js` and list it in `LEVELS`. The front
page and the links follow by themselves.

### How real is the Git?

It behaves like real Git for the commands it knows, including when it says no.
The tests check that with random commands. Some things are simpler on purpose:

- every file holds a single line, and there are no new or deleted files
- during a conflict, the editor won't save a file that still has the markers in it
- messages are shorter and friendlier than the real ones
- there is no remote yet, so no `push` or `pull`

## Help out

Found a heist you can't finish, or a joke that hides the lesson? Please
[open an issue](https://github.com/dante-san/gitquest/issues). Notes from people
who have never used Git are the most useful of all.
