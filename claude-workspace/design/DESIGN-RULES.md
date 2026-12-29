# Design rules

The look is in [`ui-ux-design.html`](ui-ux-design.html): open it in Chrome and press the full-screen button. This file holds the rules behind it. Where the two disagree, this file wins and the picture is corrected.

## The two rules that govern all others (set by Serajus, 29 December 2026)

1. **One screen, never a page.** The simulator fills the display from edge to edge. Nothing scrolls, in any direction, on any screen. Everything is reached from the first screen, and one goes deeper from there, as in *GTA: San Andreas* or *Dream League Soccer*.
2. **The view comes first; words come when called.** Every scene opens with no text upon it. The knowledge is all there, as deep as one wishes, but it appears only on request and leaves on request.

The rest follow:

3. **Honest about reality.** What is measured, imagined or invented is marked as such, in the words behind `H`.
4. **One key, one meaning,** whether you walk, float, fly or drive.
5. **Peace first.** Nothing flashes, ever. Nothing shouts unless life is in danger.

## The first screen

It must feel like entering space, not like opening a menu. Serajus rejected the first version, a still picture with a row of cards, as plain and simple (29 December 2026).

- **You arrive already in flight.** The view is drawn live and never stops. The ship leads; worlds grow from a spark, spread their horizon across the screen, and pass beneath: Earth at sunrise, Mars, Jupiter, Saturn, Neptune, and round again. Each takes about forty seconds.
- **A threshold.** At first there is only the name and "Press any key". That key enters full screen, and the name withdraws to the top.
- **No boxes, cards or pictures over the view.** The seven doors are one line of plain words at the foot.
- **At rest, everything dissolves.** After twelve still seconds only space remains; any movement recalls the words.
- **It adapts.** The picture lowers its own resolution until it runs smoothly, stops when out of sight, and stands still for those who ask their system for less motion. Without WebGL 2 it falls back to a picture.
- **One liberty:** the worlds follow one another within seconds, and closer to the ship than any real route would bring them. This is an overture, not the simulation.

## Never dark, never stuck

A dark, stuttering opening reached Serajus on 29 December 2026. These rules come from it, and bind the simulator as well as the design.

- A finished picture is on the screen from the first instant. The living view replaces it only after it has truly drawn.
- Nothing heavy happens in one instant. Planet maps are painted beforehand and stored; programs are prepared behind the first picture.
- Time never runs backwards. A step of time is never below zero, whatever the browser's clock says. (One such step had turned the camera's position into "not a number", and the screen stayed black.)
- If a position is ever not a number, it is set anew at once. If the graphics connection is lost, the picture returns, and then the view.
- Every release is tested against these faults on purpose: a backwards clock, a lost connection, hurried page-changing, and darkness at any point.

## Every page belongs to the same sky

Serajus asked that the inner pages feel like the first (29 December 2026). Therefore:

- The living sky never leaves. Choosing "Worlds" or "Voyage" moves the camera; it does not open a page. Behind Settings, the flight continues, dimmed.
- Every page has the same three parts and no others: a name at the top, one line of words at the foot, and at most one outlined button above it. No cards, tiles, panels or boxes.
- **Voyage** is the solar system itself, tilted and turning, with the planets on their true dates and the ship travelling the route.
- **Worlds** shows one world at a time, large and turning. Choosing another slides it in.
- **Ship** circles the *Insaloft Spravel*; the place you point to lights up on her hull.
- **Vehicles** stand on a deck above the world for which each is made.
- **Logbook** shows one photograph, filling the screen.
- **Continue** leads to the bridge, in flight.
- Still pictures remain, for now, in four places: the ring, the spacewalk, the Moon walk, and the logbook. The simulator will replace the first three.

## Filling the screen

- All sizes derive from one unit: a hundredth of the largest 16:9 picture that fits the window. Scenes fill the remainder at the sides or above and below, so there are no black bars.
- Tested shapes: 1366 × 768, 1024 × 768, 2560 × 1080, a phone held sideways (844 × 390), and a narrow side panel (720 × 900). A new screen must pass all five without scrolling or spilling over.
- If a list will not fit, it is divided into tabs or steps. It is never made to scroll.
- **A browser's restriction:** a page may enter full screen only after a click or key press. The simulator therefore does so at "Press any key".
- **Another:** in full screen, the browser itself takes `Esc` and leaves full screen. Chrome allows a program to ask for that key; where it is refused, `P` pauses instead.

## The map of screens

```
THRESHOLD (press any key)
FIRST SCREEN, always in flight
 ├─ Continue ──> where you left off (in this picture, the bridge)
 ├─ Voyage ────> the map, one slider, "Set sail" ──> TRAVELLING ──> arrival
 ├─ Worlds ────> twelve worlds, one at a time ──> "Sail to ..." ──> TRAVELLING ──> arrival
 ├─ Ship ──────> Bridge, Ring, Airlock (spacewalk), Vehicle bay
 ├─ Vehicles ──> five families
 ├─ Logbook ───> photographs; each returns you to its moment
 └─ Settings ──> Realism, Sound, Picture, Controls, Comfort
```

"New voyage" and the list of saved voyages open from "Continue" by a long press, or by the down arrow.

## The ship

Four long tanks along a slim spine, swept radiators, one engine far behind the crew, a tapering bow with a dark window. White hull, graphite joints, thin orange bands. No spheres.

## Words

| State | What is on the screen | How it comes |
|---|---|---|
| Quiet (always the start) | Only the scene. Three small icons, which fade after four seconds of rest | By itself |
| Readings | A few figures, each with its unit | `Tab`, or the dial icon |
| Explanation | A few lines at the left, upon the sky itself: "Why ...?". It leads on to formula, then to code | `H`, or the question mark |
| Alarm | One band: what is wrong, how long you have, what to do. Steady, with a low chime | Only when life is in danger; never in Peaceful mode |

An action such as "sit" or "open" is shown by a small ring upon the object itself, not by a sentence.

## Travelling

This is the heart of the experience, and has its own rules.

- Three cameras, changed with `V`: your own eyes at the window, yourself within the ship, and the ship from outside.
- Along the foot of the screen, one thin line runs from the world you left to the world you seek. There is no text.
- What moves is what truly moves: the world behind shrinks to a point, the Sun dwindles or swells, planets drift, the ring turns, sunlight creeps across the hull, and the new world grows from a spark to a globe.
- The stars do not streak past. They are too distant for that, and the rule of honesty forbids it.
- `O` takes a photograph and places it in the logbook.

## Controls

| Key | On foot | Floating, spacewalk | Flying | Driving |
|---|---|---|---|---|
| `W A S D` | Walk | Push off or thrust | Nose down, left, up, right | Drive and steer |
| `Q E` | Lean | Roll | Roll | |
| `Shift` more | Run | Stronger push | More engine | Faster |
| `C` less, lower | Crouch | Move down | Less engine | Slower |
| `Space` | Jump | Hold steady | Hold steady | Brake |
| `T R` | Clip tether, reel in | Clip tether, reel in | | Winch |

Everywhere: `F` use, `V` view, `M` map, `L` logbook, `O` photograph, `B` experiments, `Tab` readings, `H` explain, `,` and `.` slow or quicken time, `Esc` or `P` pause. Every key may be changed. `Ctrl` is avoided, because the browser closes the tab on `Ctrl` + `W`.

## Sound

The simulator asks what lies between you and the source, then filters the sound accordingly.

| Where you are | What reaches you | Reason |
|---|---|---|
| Inside the ship | Ventilation, distant pumps, leaves, your steps, slow music | Air at ordinary pressure |
| Spacewalk | Breath, suit fan, radio; a dull knock when a glove meets the hull | No air outside; sound travels through what you touch |
| Debris strikes, you inside | A sharp crack through the walls, a hiss if air escapes | Metal carries sound well |
| Debris strikes, you outside | Silence | Nothing joins your ear to the hull |
| Mars | A faint, low wind; high notes vanish within metres | Thin carbon dioxide absorbs them, as NASA's Perseverance recorded |
| Venus, Titan | Deep, heavy, close sounds | Dense air; the exact character is our estimate |

Music is slow and sparse, with silences of a minute or more. It withdraws when something needs attention.

## Colour and type

| Name | Value | Use |
|---|---|---|
| Suit orange | `#f0532d` | The one thing to act on; danger |
| White | `#ffffff` | All words, directly upon the sky |
| Sky | `#8fb7d6` | "Up" on instruments only |

Marcellus is for names of places and card headings; IBM Plex Sans for all else. Both are free under the Open Font Licence and travel inside the program.

## Comfort

- Width of view from 60 to 100 degrees, no head-bob by default, an optional steady dot at the centre, and an option to hide the turning stars from the ring's windows.
- Text from 100 to 200 per cent. English first, with all words in one file so that Bangla can follow.
- Orange never stands alone; a word or a shape says the same.
- Captions for speech and for sounds that matter. Sudden loud sounds are softened.
- Everything on the menus can be reached by keyboard alone.
