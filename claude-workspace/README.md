# Claude's workspace for Spacecraft-3D

This folder holds the planning and working records. The simulator's own code lives outside it, in `src/`.

| File | What it is |
|---|---|
| [`PROJECT-PLAN.md`](PROJECT-PLAN.md) | The whole plan: what will be built, in what order, and why |
| [`design/ui-ux-design.html`](design/ui-ux-design.html) | The interface design, as a full-screen clickable picture; open it in Chrome, no internet needed |
| [`design/DESIGN-RULES.md`](design/DESIGN-RULES.md) | The rules behind the design: full screen, words on call, travelling, controls, sound, colours |
| [`PROGRESS.md`](PROGRESS.md) | Where the work stands, decisions taken, and what awaits approval |
| [`CONTINUATION.md`](CONTINUATION.md) | What a new session on Serajus's own computer needs to know |

## How we work

1. The order is Stage, Task, sub-task, sub-sub-task. One Task is in hand at a time.
2. Claude stops at the end of every Task and shows the result. The next Task begins only after Serajus approves.
3. Before a Task begins, its sub-tasks are confirmed in the plan. If the plan proves wrong, the plan is changed first, and the change is recorded in `PROGRESS.md`.
4. The browser version comes first. Installable packages (`.deb`, `.rpm`, `.apk`) belong to the last stage.
5. Nothing measured, imagined or invented is passed off as something else. Every physical constant in the code carries its source.

## Beginning a new session

Read `PROGRESS.md` first, then the current stage in `PROJECT-PLAN.md`. Consult the design and its rules before building any screen.
