# Continuing on Serajus's own computer

Written on 29 December 2026, when the work moved from a cloud session to Claude Code on Serajus's laptop. The earlier conversation does not come with the clone; this file holds what it would have told you. `PROGRESS.md` remains the live record: if the two disagree, `PROGRESS.md` wins.

## Read in this order

1. [`PROGRESS.md`](PROGRESS.md): where the work stands, decisions, obstacles
2. [`README.md`](README.md): how we work
3. The current stage in [`PROJECT-PLAN.md`](PROJECT-PLAN.md), and its section 6 for the measurements and picture levels
4. [`design/DESIGN-RULES.md`](design/DESIGN-RULES.md), before touching any screen
5. [`../src/README.md`](../src/README.md): the parts of the code

`design/ui-ux-design.html` and the files in `play/` are several megabytes on a few lines. Do not read them whole.

## Where things stand

- **Approved:** Stage 0, Tasks 1.1 and 1.2.
- **Built, awaiting approval:** Tasks 1.3 and 1.4. Serajus has not yet said whether they are approved.
- **Next, after approval:** Stage 2, Task 2.1, vast numbers.
- **Unknown:** whether the first screen and the training yard run smoothly on the laptop. They have never run on real graphics hardware. This is the first thing to find out.

## Rules Serajus has set

- One Task at a time. Stop at its end, show the result, and wait for approval.
- All commits go to `main`. Do not work on another branch.
- The view comes first; words appear only when called. One full screen, and nothing ever scrolls.
- Every page shares the look of the first screen: living sky, no cards or panels.
- Nothing invented is passed off as measured. Every physical constant carries its source.
- Keep chat replies short, and put long material in files.
- Record every change to the plan in `PROGRESS.md`.

## The computer

Debian 13, 8 GB of memory, Intel Iris Xe graphics, a 1920 × 1080 screen at 60 Hz, Chrome. Prefer light tools.

| Command | Purpose |
|---|---|
| `npm ci` | Fetch the pinned libraries (about 175 MB) |
| `npm run dev` | Show the program while working on it |
| `npm run build` | Check the types, and write `play/index.html` and `play/measure.html` |
| `npm test` | Run all 43 tests, about half a minute. Build first: the screen tests judge `play/index.html` |

These were rehearsed on a fresh clone with Node.js 20.19, the version in Debian 13. `npm ci` warns that Vitest wants 22.12 or later; all tests passed nevertheless. The screen tests look for Google Chrome. For another browser of its family, set `SPACECRAFT_CHROME` to its full path.

`play/` is committed on purpose, so that the program opens by double-click without Node.js. Rebuild it before each commit that changes the program.

## Lessons already paid for

- **One press, one meaning.** Two listeners once heard the same key: `P` paused and resumed at once. `main.ts` now ignores a key already obeyed (`event.defaultPrevented`).
- **Capturing the mouse makes it leap.** The browser reports the leap as a movement. `input.ts` ignores the mouse for a moment after each capture.
- **Digits are lost far from the Sun.** At Earth's distance, neighbouring 64-bit numbers lie 0.03 mm apart. Each body carries a `remainder`, so slow drifts are not rounded away. Anything new that moves needs the same care.
- **The sky counts z forwards, the simulation backwards.** `camera.ts` changes the sign, in one place only.
- **Time one by one is not the time between pictures.** The "one by one" figure in `measure.html` overstates the cost. Judge by pictures a second.
- **When a test fails, suspect the program first.** The `P` fault was at first wrongly blamed on the test.

## Notes for Task 2.1

- A simple floating origin already exists: `Yard.arrange` in `src/drawing/yard.ts` subtracts the place of the eye before anything reaches the graphics hardware. What is missing is the proof at Neptune's distance.
- The yard's camera sees from 0.1 m to 50 km. Task 2.1.2 needs a handrail at 1 m and a planet at a billion kilometres in one picture, so the treatment of depth must change.
- The worlds are at present painted by the sky program (`src/drawing/sky/`), not built as solid objects. How the two shall share one depth is the chief design question of the Task.
- `astronomy-engine` and Rapier are not installed yet. Add each, at a pinned version, in the Task that first uses it.
