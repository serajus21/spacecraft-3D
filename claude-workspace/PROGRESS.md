# Progress

**Now:** Stage 1 is built. Tasks 1.3 and 1.4 await Serajus's approval. Open `play/index.html`.
**Next:** after approval, Stage 2, Task 2.1: vast numbers.

## Stages

| Stage | State |
|---|---|
| 0. Plan and interface design | Complete, approved 29 December 2026 |
| 1. Foundations | In hand: 1.1 approved 29 December 2026; 1.2 approved 29 December 2026; 1.3 and 1.4 built, awaiting approval |
| 2. The true sky | Not started |
| 3. Aboard the ship | Not started |
| 4. Flight | Not started |
| 5. First footsteps: the Moon | Not started |
| 6. Spacewalk | Not started |
| 7. Sound and music | Not started |
| 8. Mars and vehicles | Not started |
| 9. Every world | Not started |
| 10. Danger and repair | Not started |
| 11. Learning and companions | Not started |
| 12. Finish | Not started |
| 13. Installable packages | Not started |

## Decisions

All by Serajus, 29 December 2026:

- A detailed, realistic, game-like 3D simulator of a spacecraft and the solar system, made for learning.
- Browser first; `.apk`, `.rpm` and `.deb` afterwards.
- Work proceeds step by step, with approval at every stage.
- All ten agreements in section 2 of the plan.
- D1 to D5 as fixed in section 3 of the plan. The ship is the *Insaloft Spravel*.
- D6: one full screen that never scrolls; everything reached from the first screen, as in *GTA: San Andreas* or *DLS 26*.
- All of Claude's commits go to the `main` branch, in every session.
- D9: Serajus flies the ship; the co-pilot takes over when the seat is left; the voyage may be halted anywhere for a spacewalk. This holds on every route, not only Earth to Mars.
- D8: an open world in the spirit of *GTA: San Andreas*, set in space. Its rules are in section 5 of the plan.
- D7: views and travelling matter most. Words are plentiful, but appear only when called for.

## Changes to the plan

| Date | Change | Why |
|---|---|---|
| 29 December 2026 | Free flight (2.6) and the milestone "First Sight" added to Stage 2 | Serajus's chief concern is the sight of travelling; this brings it forward from Stage 4 |
| 29 December 2026 | Task 1.4 enlarged: full screen, words on call, a test against scrolling | D6 and D7 |
| 29 December 2026 | First screen redesigned as a live, moving view with a threshold | Serajus wanted it cleaner, vast, always moving, and felt as an entrance into space |
| 29 December 2026 | Ship reshaped; all inner pages rebuilt on the living sky, without cards | The round tanks looked odd, and the inner pages did not match the first |
| 29 December 2026 | The open world added: rules, 1.3.4 and 9.8 | D8 |
| 29 December 2026 | Dark first page and freezing repaired; the rules "Never dark, never stuck" added | Serajus reported the fault; Claude had seen a sign of it in testing and wrongly dismissed it |
| 29 December 2026 | "Your time during a voyage" added, with 4.6.5 to 4.6.7 and 6.6 | D9. The plan had not promised a halt or a spacewalk in mid-voyage |
| 29 December 2026 | The imaginary engine and other rejected choices removed | D1 to D5 are settled |
| 29 December 2026 | Task 1.1: delivery settled as one file, `play/index.html`, opened by double-click | Nothing to install. Browsers refuse to load separate files from a page opened from the disk, so when the planet maps arrive in Stage 2 this must be revisited, probably with a small local server |
| 29 December 2026 | Rapier and `astronomy-engine` not yet installed | Each will be added, at a pinned version, in the Task that first uses it |
| 29 December 2026 | Task 1.2: smoothness target raised to about 60 pictures a second on this laptop; three picture levels set | The laptop proved stronger than the plan had assumed |
| 29 December 2026 | Task 1.3: the cube flies in a training yard above Earth, with a second craft and a floating figure | 1.3.4 asks that one may leave a vehicle and enter another; that needs two |
| 29 December 2026 | Task 1.3: a simple floating origin is already in place, and lost digits are carried from step to step | Without them the yard would tremble, and slow drifts would be rounded away. Task 2.1 still has to prove it at Neptune's distance |
| 29 December 2026 | Task 1.4: Worlds, Ship and Vehicles open as in the design, but nothing can be boarded or sailed to from them. Voyage and Logbook say in which stage they open | Their contents belong to later stages |
| 29 December 2026 | Task 1.4: the helm choice "Passenger" is left out until Stage 4 | The ship cannot yet fly herself |

## Known obstacles

- The NASA, JPL and USGS data sites were at first closed to the cloud environment; Serajus opened them on 29 December 2026, and downloads from them now work.
- Serajus confirmed on 29 December 2026 that the living sky opens and works on the laptop. The smoothness of that design has not itself been measured; Task 1.2 measured other scenes.
- Tasks 1.3 and 1.4 have run only on a machine without graphics hardware. Their smoothness on the laptop is not yet known.
- The yard has no gravity and no collisions yet. The planets' maps and the stars are imagined until Stage 2.
- The laptop has Intel Iris Xe graphics. It holds 60 pictures a second at 1920 × 1080 with 500,000 triangles. Slowing from heat in long sessions is not yet tested.
