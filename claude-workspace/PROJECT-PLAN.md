# Spacecraft-3D: project plan

Version 2, 29 December 2026. Approved by Serajus, with the decisions in section 3 now fixed.

**In one sentence:** you live aboard the *Insaloft Spravel* in your browser, sail her through the real solar system on real dates, step outside on a rope, and walk on other worlds, while every force you feel can be opened and understood.

The companions are the [interface design](design/ui-ux-design.html), to be opened in full screen, and the [design rules](design/DESIGN-RULES.md).

**Contents**

1. What you asked for, and where it is
2. Where reality sets limits, and what we agreed
3. Decisions, now fixed
4. The ship
5. Where you may stand, what carries you there, and how travelling will look
6. How it will be built
7. The stages
8. What you will learn at each stage
9. Risks
10. Sources, and what I have not verified

---

## 1. What you asked for, and where it is

| Your wish | Where it is built |
|---|---|
| Travel the solar system as crew | Stage 2 (sky), Stage 4 (flight), Stage 9 (all worlds) |
| A human who represents you, walking inside the ship | Stage 3 |
| Fly to planets, moons and other bodies | Stage 4, then Stage 9 |
| Land anywhere suitable; stand, walk and run | Stage 5 (Moon), Stage 8 (Mars), Stage 9 (the rest) |
| Tie a rope to yourself and go outside | Stage 6 |
| Gentle, peaceful sound, and fitting effects | Begins in Stage 3, completed in Stage 7 |
| Suitable vehicles for each world | Stage 5 (lander), Stage 8 (rover, rotorcraft), Stage 9 (airship, hopper) |
| Collisions and debris storms | Stage 10 |
| Splendid views, and above all the sight of travelling | Stage 2 (first free flight), Stage 4 (the voyage), Stage 12 (finish) |
| One full screen, no scrolling, all reached from the first screen | Stage 1, and a test for every screen after it |
| Words only when called for | Stage 1, and a rule for every screen after it |
| An open world, as in *GTA: San Andreas*, but in space | Section 5 for its rules; Stage 1 (one continuous world), Stage 9 (places to find), Stage 11 (life in it) |
| Learning throughout | "Why?" cards from Stage 1; completed in Stage 11 |
| Later: `.deb`, `.rpm`, `.apk` | Stage 13 |

There are four milestones, each a complete experience in itself:

- **First Sight (end of Stage 2):** you glide freely through the true solar system, from Earth past Mars to the rings of Saturn. There is no ship yet, only the view.
- **Milestone A (end of Stage 4):** you walk about the ship while it carries you from Earth to an orbit around the Moon.
- **Milestone B (end of Stage 5):** you land on the Moon, walk, and return home. *If the project stopped here, it would already be worth having.*
- **Milestone C (end of Stage 8):** you voyage to Mars and drive across it.

---

## 2. Where reality sets limits, and what we agreed

You asked me to cover the gaps in your requirements. These are the places where the wish and the physical world disagree.

**1. Space is far too large to cross in real time.**
The least-energy route to Mars takes 259 days; to Neptune, 30.6 years.
*Agreed:* the route and the calendar stay true, and time is compressed. You choose to live the Mars voyage in, say, six minutes (62,160 times faster), or go straight to arrival.

**2. Without thrust or spin, nobody can walk in a spacecraft.**
A coasting ship and everyone in it fall together, so there is no floor to press against.
*Agreed:* the ship has a turning ring in which you walk, and a still centre in which you float. You experience both.

**3. Some worlds have no ground.**
Jupiter, Saturn, Uranus and Neptune are fluid to great depth, and the Sun has no surface to stand on.
*Agreed:* you descend into their clouds in an airship and stand on its open deck in a suit. The Sun you pass at a distance.

**4. Some worlds would kill a suited person.**
Venus is about 464 °C at the ground, with about 92 times Earth's surface pressure. The Soviet lander Venera 13 endured 127 minutes there. On Jupiter's moon Europa, the European Space Agency says radiation would be lethal to an astronaut within hours.
*Agreed:* two ways to visit. *Honest* uses a shielded vehicle and a time limit. *Free exploration* lets you walk anywhere in an imaginary indestructible suit, plainly marked as fiction.

**5. On tiny worlds, running would launch you.**
Gravity on Mars's moon Phobos is about 0.0058 m/s², some 1,700 times weaker than Earth's.
*Agreed:* there you pull yourself along anchored lines, or ride the hopper.

**6. There is no sound in a vacuum.**
*Agreed:* the default is true silence outside, broken only by what reaches you through your suit and your touch. "Softened" and "Cinema" sound are available in the settings.

**7. The asteroid belt is not a storm of rocks.**
Published estimates of the average distance between kilometre-sized asteroids run from a few hundred thousand to several million kilometres.
*Agreed:* debris storms occur where they truly may: broken satellites in low Earth orbit, the dust around a comet, the plane of Saturn's rings. Mars gives you dust storms. A separate "what if" scenario offers the dense storm of the cinema.

**8. Nobody has mapped every world closely.**
The Moon is measured at 118 m between points and Mars at 463 m or finer. Many outer moons were photographed once, in part, by a passing probe.
*Agreed:* measured shape wherever it exists, invented detail below that, and a panel on landing that tells you which is which. You may land anywhere; a few regions of each major world receive the finest measured data.

**9. The great ship cannot land.**
It is built for weightlessness and would collapse under its own weight.
*Agreed:* it stays in orbit, and a lander takes you down. This is also how Apollo did it.

**10. A browser on a laptop with 8 GB of memory is a modest machine.**
*Agreed:* we measure your laptop in the first stage, and let the measurement decide how much detail to draw. Section 6 gives the limits.

**Left out on purpose:** other stars, multiplayer, alien life, combat, and detailed cities on Earth. Any may be reconsidered after Milestone C.

---

## 3. Decisions, now fixed

| | Question | Decided by Serajus, 29 December 2026 |
|---|---|---|
| D1 | How do long voyages pass? | True routes and true dates, in compressed time |
| D2 | Alone, or with companions? | Alone with the ship's voice at first; companions arrive in Stage 11 |
| D3 | Which view? | Both your own eyes and watching yourself, changed with one key |
| D4 | How real should it look? | Realistic, as far as the laptop allows |
| D5 | The ship's name | ***Insaloft Spravel*** |
| D6 | The shape of the interface | One full screen that never scrolls; everything reached from the first screen |
| D7 | Words on the screen | Hidden by default, plentiful when called for |
| D8 | Freedom | An open world: go anywhere, at any time, in any order |
| D9 | Who flies the ship? | Serajus does. The co-pilot takes over whenever Serajus leaves the seat. The voyage may be halted anywhere, and a spacewalk begun there. This holds on every route |

---

## 4. The ship: *Insaloft Spravel*

```
                         ring (you walk on the inside of its rim)
                        ___
   radiators           /   \
     ____\  four long |  |  |
  <=[engine]==[=tanks=]==+==|==[ hub ]=======( bridge )>
     ____/            |  |  |
                       \___/
        <----------- still centre: you float here ----------->
```

| Part | What you do there |
|---|---|
| Bridge | Fly, plan voyages, look ahead |
| Hub and centre line | Float; move by handrails; reach the airlock and the vehicle bay |
| Ring | Walk, sleep, cook, exercise, tend the garden, sit by a window |
| Airlock | Put on the suit; begin a spacewalk |
| Vehicle bay | Choose and board a vehicle |
| Tanks, radiators, engine | Seen and repaired from outside. The tanks are four long cylinders laid along the spine; an earlier design with round tanks was rejected as ungainly |

**Why the ring has the size it has.** To walk in a circle, you must be pushed towards its centre with an acceleration

    a = ω² r        ω = turning rate (radians per second), r = radius (metres)

The floor supplies that push, and you feel it as weight. I choose 4 turns a minute, because faster spinning unsettles the balance organs of the inner ear. Early studies suggested a limit of 3 to 4 turns a minute; later work suggests people can adapt to more.

1. ω = 4 × 2π / 60 = 0.419 rad/s
2. For Martian gravity, a = 3.71 m/s²
3. r = a / ω² = 3.71 / 0.1755 = **21.1 m**

Earth gravity at the same rate would need a radius of 55.9 m, a far heavier ship.

**A pleasing consequence you will be able to test.** The rim moves at ω r = 8.86 m/s. Run *with* the spin at 3 m/s and you feel 6.65 m/s², nearly twice as heavy. Run *against* it at 3 m/s and you feel 1.62 m/s², which is lunar gravity.

**What is invented.** The ship, its engine and its vehicles are my designs, not real machines. The engine is assumed to expel its exhaust at 50 km/s. Chemical rockets manage roughly 4.5 km/s, so this is an advanced engine that nobody has yet built. Everything that *follows* from that assumption is computed honestly by the rocket equation.

---

## 5. Where you may stand, what carries you there, and how travelling will look

There are five vehicle families. **Lander:** rockets, for solid ground. **Rover:** wheels, a sealed cabin. **Rotorcraft:** needs air. **Airship:** needs thick air. **Hopper:** small jumps, for feeble gravity.

Gravity is in m/s², checked against NASA's and JPL's published tables. For the four giants it is what you would feel at the equator, at the level where the air pressure equals 1 bar; their swift rotation lightens you there.

| World | Gravity | Ground? | How you go | What is memorable |
|---|---|---|---|---|
| Mercury | 3.70 | Yes | Lander, rover | A huge Sun; furnace by day, bitter cold by night |
| Venus | 8.87 | Yes, deadly | Airship in the high clouds; shielded lander below | Crushing heat; some 50 km up, pressure near Earth's and 30 to 70 °C |
| Earth | 9.82 | Yes | Lander | Home, seen after a voyage |
| Moon | 1.62 | Yes | Lander, rover | Long leaps; black sky at noon |
| Mars | 3.7 | Yes | Lander, rover, scout rotorcraft | Blue sunsets; dust storms |
| Phobos | 0.0058 | Barely | Hopper, anchored lines | Mars filling the sky |
| Ceres, Vesta, small asteroids | 0.28, 0.25, and far less | Barely, on the small ones | Lander or hopper | A horizon close at hand |
| Comets | almost none | Barely | Hopper | Jets of gas and dust near the Sun |
| Jupiter, Saturn | 23.1, 9.0 | **No** | Airship | Cloud canyons; rings from beneath |
| Uranus, Neptune | 8.7, 11.0 | **No** | Airship | Blue deeps; fierce winds |
| Io | 1.80 | Yes, deadly | Shielded lander | Volcanoes; Jupiter overhead |
| Europa | 1.31 | Yes, deadly | Shielded lander | A cracked ice shell, very probably over an ocean |
| Ganymede, Callisto | 1.43, 1.24 | Yes | Lander, rover | The largest moon; the most ancient craters |
| Titan | 1.35 | Yes | Rotorcraft, airship, lander | Lakes of methane; a person could fly with wings |
| Enceladus | 0.113 | Yes | Hopper | Fountains of ice |
| Miranda | 0.077 | Yes | Hopper | A cliff from which a dropped stone falls for ten minutes |
| Triton | 0.78 | Yes | Lander | Nitrogen plumes at the edge of the planets |
| Pluto | 0.62 | Yes | Lander | A plain of nitrogen ice shaped like a heart |

**What low gravity does to you.** A jump that lifts you 0.45 m on Earth lifts you by 0.45 × (9.81 / g), if your legs push off at the same speed:

| | Earth | Mars | Moon | Titan | Pluto |
|---|---|---|---|---|---|
| Height | 0.45 m | 1.2 m | 2.7 m | 3.3 m | 7.1 m |
| Time in the air | 0.6 s | 1.6 s | 3.7 s | 4.4 s | 9.6 s |

A suit's weight and stiffness will reduce these figures; the simulator will show both.

**Voyage times.** Least-energy routes, with orbits treated as circles. "Radio delay" is one way, at closest approach.

| From Earth to | Least-energy voyage | Radio delay |
|---|---|---|
| Venus | 146 days | 2.3 min |
| Mars | 259 days | 4.4 min |
| Jupiter | 2.7 years | 35 min |
| Saturn | 6.1 years | 71 min |
| Uranus | 16.0 years | 2.5 hours |
| Neptune | 30.6 years | 4.0 hours |
| Pluto | 45.5 years | 5.3 hours |

### How travelling will look

Travelling is the heart of the experience, so I state plainly what you will see.

1. **Departure.** The engine lights. Earth fills the windows, then curves, then becomes a globe.
2. **The long quiet.** Time quickens. Earth and Moon draw together into one bright point. The ring turns, sunlight creeps across the hull, and the Sun slowly dwindles or swells. You may watch from outside, from a window, or go about your day aboard.
3. **Arrival.** A spark ahead becomes a disc, then a world with clouds, craters or rings. Time slows by itself so that you miss nothing.

**One truth to know beforehand.** The stars will not streak past, as they do in films. The nearest is so remote that crossing the whole solar system scarcely shifts it. Space between the worlds is still. The beauty must therefore come from light, from the ship, from the true Milky Way, and from the worlds drifting and growing, and that is where I shall spend the effort.

### Your time during a voyage

**This holds for every route,** between any two places and in either direction: Earth to the Moon, Mars to Jupiter, Titan to Enceladus, or the long way home. Mars is only the example.

A voyage is played, not watched. Suppose Mars is to take ten minutes: 259 days pass about 37,300 times faster than life.

| When | What you do |
|---|---|
| Departure, in real time | You take the helm, turn the ship, light the engine and hold her on course |
| The long coast, in quickened time | You leave the seat and the co-pilot takes over. Walk, float, look through the windows, tend the garden, use the telescope, make repairs |
| Whenever you wish | Return to the seat and fly by hand, or press one key and time falls to its natural pace |
| Something appears | The co-pilot tells you quietly. Look, ignore it, or change course to visit it |
| Arrival, in real time | You take the helm again and brake into orbit, or ask the co-pilot to do so |

The rules:

1. **The helm is yours.** Sit down and you have control; stand up and the co-pilot holds the course. No menu lies between.
2. **You always move at natural speed.** Only the voyage and the sky outside are quickened. This is a liberty taken for the sake of play.
3. **Hand flying brings natural time.** At 37,300 times life, one second at the controls would be more than ten hours of flight.
4. **You may halt anywhere.** Time returns to its natural pace, you put on the suit, tie the rope and go out. Your ten minutes wait for you.
5. **A halt is not a standstill.** With the engine off, the ship coasts for ever and needs no fuel to do so. You step out at the same speed as she has, so you float beside her as if both were still. No braking is needed for a spacewalk.
6. **A visit costs fuel.** To stay beside an asteroid you must match its speed. The planner shows the price and the new arrival date before you decide.
7. **Encounters are honest.** Asteroids and comets stand where the catalogues place them, and real space is nearly empty. "Honest" shows only what is truly there. "Lively" brings more to meet on the way, and is marked as fiction. The normal setting is "Honest" unless Serajus decides otherwise.

### The open world

You may go anywhere, at any time, in any order. No mission is ever compulsory. These rules hold for every stage.

1. **One world, not levels.** Ship, lander, rover, spacewalk and your own two feet share one continuous solar system. You leave a seat, walk to the hatch, step out, and look up to see the very ship you left.
2. **No invisible walls.** Only physics stops you: fuel, air, heat, gravity. In Free exploration, not even those.
3. **It remembers.** Your footprints, your parked rover, the flag you planted and the ship in her orbit are where you left them.
4. **It goes on without you.** Worlds turn, storms gather, comets come and go by the true calendar.
5. **There is always something to find.** The great sights, the real landing places of Apollo and the Mars rovers, caves, plumes, eclipses seen from other moons.
6. **There is always something to do, if you wish.** Photograph, measure, collect, repair, race a rover, or simply sit and look.

**The honest difference.** A city game is small and crowded; space is vast and nearly empty. The Moon alone has some 38 million square kilometres of ground. I cannot fill that by hand. So the whole of every world is open, shaped by measurement where it exists and by rule where it does not, and the finest care goes to chosen regions. Time compression carries you across the emptiness between them.

---

## 6. How it will be built

### The tools

| Need | Choice | Why this one |
|---|---|---|
| Language | TypeScript | JavaScript with declared types; the computer finds many mistakes before the program runs |
| 3D drawing | Three.js 0.188, using WebGL 2 | Mature, free, small, works in every current browser |
| Contact physics | Rapier 0.21 | Feet on floors, wheels on ground, colliding bodies; compiled from Rust, hence quick |
| Orbits and gravity | Our own code | This is the heart of the subject. It must not be a black box |
| Planet positions | `astronomy-engine` 2.1, checked against NASA's Horizons service | Accurate and free, and it runs without the internet |
| Sound | Web Audio, built into browsers | Nothing to download; every filter is in our hands |
| Build tool | Vite 8 | Starts quickly and uses little memory |
| Tests | Vitest 5 | Proves the physics after every change |

**Alternatives set aside.** *Unity* and *Unreal*: heavy for 8 GB of memory, and their inner workings are closed to view or difficult to follow. *Godot*: a fine engine, but its browser export must download the engine itself before anything appears. *WebGPU*, the newer browser graphics system: its support on Linux was still incomplete in the latest account I found. We may adopt it later.

**A place for your C++.** The orbit code will be written as plain functions, separate from the graphics. After Milestone B you could rewrite that one part in C++ and compile it for the browser (WebAssembly), then compare the two for speed. This is optional.

### The one numerical problem that shapes everything

Graphics hardware works in 32-bit numbers, which hold about seven significant digits. Measure from the Sun in metres, and at Earth's distance (1.5 × 10¹¹ m) neighbouring 32-bit numbers lie **16,384 metres apart**. Your hand could not be placed more precisely than that; the whole ship would tremble and tear.

The remedy has two parts:

1. Compute positions in 64-bit numbers, whose spacing at the same distance is about 0.03 mm.
2. Before drawing, subtract your own position from everything. You are always at zero, and what is near you is always precise.

This is called a *floating origin*. It is why the sky is built before the ship.

### The parts of the program

```
   your keys ──> INPUT ──> SIMULATION ──> DRAWING ──> screen
                             │  (64-bit, fixed time steps, no graphics)
                             ├──────────> SOUND ────> speakers
                             └──────────> DISPLAY ──> readings, "Why?" cards
                DATA (planets, maps, constants with sources) feeds all of them
```

The simulation knows nothing of the graphics. It can therefore be tested alone, run faster than real time, and be trusted.

### Limits we shall hold to

Corrected on 29 December 2026 by the measurements of Task 1.2, given below.

| | Target |
|---|---|
| Smoothness | On Serajus's laptop, about 60 pictures a second, and never below 30 even in the slowest moments. On weaker computers, at least 30. The view fills the screen; if need be it is drawn at 1280 × 720 and enlarged, while words stay sharp |
| Fit | No scrolling at any of the five screen shapes in the design rules, checked by an automatic test |
| Memory | Under 1.2 GB for the browser tab |
| First download | Under 15 MB |
| Each further world | Under 40 MB, fetched as you approach |
| After first loading | Works without the internet |

### Your computer

**Measured on 29 December 2026** with `play/measure.html` in Chrome 159: Intel Iris Xe graphics (built into the processor), a screen of 1920 × 1080 renewed about 60 times a second, and 8 processor threads.

| Load | Size | Pictures a second | In the slowest twentieth |
|---|---|---|---|
| Light: 60 objects, 77,000 triangles | 1280 × 720 | 58.8 | 40.9 |
| Light | 1920 × 1080 | 60.2 | 59.9 |
| Middle: 250 objects, 500,000 triangles | 1280 × 720 | 60.0 | 56.2 |
| Middle | 1920 × 1080 | 60.0 | 56.2 |
| Heavy: 700 objects, 2,016,000 triangles | 1280 × 720 | 58.8 | 40.9 |
| Heavy | 1920 × 1080 | 45.2 | 26.4 |

The Heavy load at full size falls below 30 in its slowest moments, and so is refused. The three levels are these:

| | Low | Medium | High |
|---|---|---|---|
| Picture drawn at, at most | 1280 × 720 | 1920 × 1080 | 1920 × 1080 |
| Objects in view | 60 | 60 | 250 |
| Triangles in view | 80,000 | 80,000 | 500,000 |
| Width of a world's map | 2,048 points | 2,048 points | 4,096 points |
| Steps through the air | 6 | 6 | 12 |
| Shadow map | 1,024 points | 1,024 points | 2,048 points |
| Measured on this laptop | 58.8 | 60.2 | 60.0 |

- **High is the starting level on this laptop.** Low is meant for weaker computers, on none of which it has been tried.
- These are budgets for a whole scene. If a scene exceeds its budget, the scene is changed, or it is measured anew.
- At every level the picture lowers its own size when it falters, as the design rules require.
- **What the test does not show:** each load ran for a few seconds, so slowing from heat in a long session is unknown. Physics and sound were absent. Graphics memory was tried only up to a computed 158 MB, and built-in graphics share the laptop's 8 GB with everything else. The levels are therefore checked again at the end of Stage 2, on real scenes.

Debian 13 supplies Node.js 20.19. That is sufficient for the build tool, but the current test tool demands version 22.12 or later. You will need neither merely to *play*: I shall provide a finished build that opens in the browser, and Task 1.1 settles the simplest way to deliver it.

---

## 7. The stages

**How to read this.** `3.2` is a Task, `3.2.1` a sub-task, and `a, b, c` are sub-sub-tasks. I stop for your approval after every Task. Stages 1 to 3 are planned to the finest level. Later stages are planned to sub-tasks, and I shall propose their sub-sub-tasks when we reach them, since what we learn earlier ought to shape them.

I give no dates, for I have nothing yet on which to base them. Relative size is marked small, medium or large.

### Stage 1. Foundations (small)

*A window opens in the browser, and we know what your laptop can do.*

- **1.1 Skeleton**
  - 1.1.1 Create the project: a) folders for the parts in section 6, b) pinned versions, c) strict type checking
  - 1.1.2 Tests: a) one real physics test, b) one command that runs all of them
  - 1.1.3 Delivery to you: a) finished build, b) simplest way to open it on Debian 13, c) each command explained
- **1.2 Measure your laptop**
  - 1.2.1 A test page: a) names your graphics hardware, b) draws three increasing loads, c) reports smoothness and memory
  - 1.2.2 Set the Low, Medium and High picture levels from your results (recorded in section 6)
- **1.3 The beating heart**
  - 1.3.1 Main loop: a) fixed physics steps, b) smooth drawing between steps, c) pause
  - 1.3.2 Input: a) keyboard and mouse, b) changeable keys, c) gamepad
  - 1.3.3 Saving: a) save and restore, b) export to a file you keep
  - 1.3.4 One continuous world: a) every thing has one true position in one solar system, b) you may leave one vehicle and enter another without a change of scene
- **1.4 The interface shell**
  - 1.4.1 The first screen: a) fills the display at every shape, b) a living flight past the worlds, as in the design, c) "Press any key" enters full screen, d) seven doors in one line of words
  - 1.4.2 Words on call: a) quiet by default, b) readings with `Tab`, c) explanation with `H`
  - 1.4.3 Settings in five tabs: a) built, b) saved
  - 1.4.4 An automatic test that no screen ever scrolls or spills over

**Done when:** the first screen fills your laptop's display with nothing to scroll, a cube obeys your keys, and your laptop's figures are written in the plan.

### Stage 2. The true sky (medium). First Sight

*The solar system at its true size, on today's date.*

- **2.1 Vast numbers**
  - 2.1.1 a) 64-bit positions, b) floating origin, c) proof: no trembling beside an object at Neptune's distance
  - 2.1.2 Depth: a) draw a handrail at 1 m and a planet at a billion km together, b) no flicker between them
- **2.2 Where everything is**
  - 2.2.1 a) Sun and planets, b) principal moons, c) dwarf planets, asteroids, comets
  - 2.2.2 Tests against NASA's published positions on several dates. A first trial, for Mars on 7 January 2029, already agrees with NASA's Horizons service to about 1,700 km in 249 million, an angle of 1.4 arcseconds. The simpler method JPL publishes may err by 1.5 million km for Saturn, which is why I do not use it
- **2.3 How everything looks**
  - 2.3.1 a) planet maps, b) Saturn's rings and their shadow, c) air glowing at the edge of a world
  - 2.3.2 Stars: a) real catalogue, b) true brightness and colour, c) the Milky Way
  - 2.3.3 Sunlight that weakens with distance, as it must
- **2.4 Time:** 2.4.1 a) pause, b) real time to years per second, c) jump to a date
- **2.5 The map:** 2.5.1 a) orbits, b) choose a body, c) its facts and their sources, on call
- **2.6 Free flight**
  - 2.6.1 a) glide anywhere, slowly or swiftly, b) choose a world and be carried to it, c) the world grows from a spark to a globe
  - 2.6.2 a) photographs, b) the thin line of progress, c) not one word on the screen unless called

**Done when:** you have glided from Earth to Saturn and thought it beautiful, and the sky matches a trusted planetarium program (I suggest Stellarium, which is packaged for Debian) for a date you choose.

### Stage 3. Aboard the ship (large)

*You exist, and you have a home.*

- **3.1 A body**
  - 3.1.1 a) walk, run, crouch, jump, b) never pass through walls, c) ladders and doors
  - 3.1.2 a) own-eyes view, b) watching view, c) smooth change between them
- **3.2 The ring in plain blocks**
  - 3.2.1 a) curved floor, b) rooms to true size, c) you walk the whole circle and judge its proportions
- **3.3 Weight from spinning**
  - 3.3.1 a) ω² r at your feet and at your head, b) the change when you run with or against the spin, c) thrown balls that seem to curve
- **3.4 The still centre**
  - 3.4.1 a) floating and pushing off, b) handrails, c) the lift from ring to hub, weight fading as you rise
- **3.5 Making it a home**
  - 3.5.1 Rooms: a) cabin, b) galley, c) garden, d) exercise and medical, e) window lounge, f) bridge
  - 3.5.2 a) materials and light, b) day and night aboard, c) small usable things
- **3.6 You**
  - 3.6.1 a) body and coverall, b) walking and floating movement, c) choice of appearance
- **3.7 First sounds:** 3.7.1 a) ventilation, b) footsteps by floor, c) doors

**Done when:** you can spend a pleasant quarter of an hour aboard with nothing to do.

### Stage 4. Flight (large). Milestone A

*The ship obeys Newton, and then it obeys you.*

- **4.1 Turning:** 4.1.1 orientation without the "gimbal lock" trap · 4.1.2 thrusters and spinning wheels · 4.1.3 hold steady
- **4.2 Pushing:** 4.2.1 engine and propellant · 4.2.2 the rocket equation, shown as you spend fuel
- **4.3 Falling:** 4.3.1 gravity of Sun, planets and moons · 4.3.2 a method of calculation that does not slowly invent energy · 4.3.3 orbits predicted and drawn
- **4.4 Planning a voyage:** 4.4.1 least-energy routes and departure dates · 4.4.2 faster routes at greater cost · 4.4.3 the planner screen · 4.4.4 routes between any two worlds, not only from Earth
- **4.5 Help at the helm:** 4.5.1 passenger · 4.5.2 co-pilot · 4.5.3 pilot
- **4.6 Living through a voyage:** 4.6.1 departure, long quiet, arrival, as described in section 5 · 4.6.2 three cameras: window, aboard, outside · 4.6.3 compressed time while you walk about · 4.6.4 slowing itself before events · 4.6.5 the helm passes between you and the co-pilot as you sit or stand · 4.6.6 halt anywhere, then resume · 4.6.7 sightings, and changing course to visit one

**Done when:** you travel from Earth to lunar orbit in each of the three levels of help, leave and retake the helm on the way, halt and resume, and the tests show energy conserved to a stated tolerance.

### Stage 5. First footsteps: the Moon (large). Milestone B

- **5.1 Ground:** 5.1.1 one unbroken surface from orbit to boot · 5.1.2 measured shape · 5.1.3 invented fine detail, labelled · 5.1.4 long shadows and black sky
- **5.2 The lander:** 5.2.1 boarding and undocking · 5.2.2 descent, by hand or guided · 5.2.3 touchdown and its failures · 5.2.4 ascent and docking
- **5.3 Suit and airlock:** 5.3.1 suit, oxygen, cooling · 5.3.2 letting the air out
- **5.4 Moving in one sixth of your weight:** 5.4.1 walk, lope, jump, fall, rise · 5.4.2 footprints · 5.4.3 dust that flies in clean arcs, since no air holds it up
- **5.5 Experiments:** 5.5.1 hammer and feather · 5.5.2 pendulum, from which you measure gravity yourself · 5.5.3 collecting stones

**Done when:** you go from Earth to the lunar surface and home again without a break. **We then pause and review the whole plan together.**

### Stage 6. Spacewalk (medium)

- **6.1 Going out:** 6.1.1 the airlock procedure · 6.1.2 silence as the air departs
- **6.2 Moving with nothing to stand on:** 6.2.1 push and be pushed · 6.2.2 handrails · 6.2.3 a small jet pack for rescue
- **6.3 The rope:** 6.3.1 a true rope of linked points · 6.3.2 slack, taut, rebounding, catching on the hull · 6.3.3 clipping, reeling in
- **6.4 Purpose:** 6.4.1 inspect the hull · 6.4.2 replace a part · 6.4.3 simply look
- **6.5 If you drift away:** 6.5.1 the ship comes for you
- **6.6 A spacewalk in mid-voyage:** 6.6.1 halt between the worlds, go out, return, and resume the course

**Done when:** you may leave, work, become entangled, free yourself and return, and the rope never behaves absurdly.

### Stage 7. Sound and music (medium)

- **7.1 Hearing by physics:** 7.1.1 what lies between you and the source · 7.1.2 air, thin air, dense air, metal, vacuum · 7.1.3 echo by room size
- **7.2 The living ship:** 7.2.1 a distinct murmur for each room · 7.2.2 engine felt more than heard
- **7.3 Music:** 7.3.1 slow, sparse, unrepeating · 7.3.2 withdraws when attention is needed · 7.3.3 a character for each world
- **7.4 Events:** 7.4.1 impacts · 7.4.2 hiss of escaping air · 7.4.3 radio, breath, heartbeat · 7.4.4 calm alarms
- **7.5 Rights:** 7.5.1 every sound made by us, or free to use and credited

**Done when:** you can close your eyes and know where you are.

### Stage 8. Mars and vehicles (large). Milestone C

- **8.1 Air:** 8.1.1 drag and heating on entry · 8.1.2 heat shield, parachute, rockets · 8.1.3 butterscotch day and blue sunset
- **8.2 Martian ground:** 8.2.1 measured shape · 8.2.2 canyon, volcano, plain, polar ice
- **8.3 Rover:** 8.3.1 wheels, springs, grip · 8.3.2 a cabin you enter · 8.3.3 battery and range
- **8.4 Scout rotorcraft:** 8.4.1 lift in thin air · 8.4.2 flown from the rover, with its camera view
- **8.5 Vehicle bay:** 8.5.1 the choice, with physical reasons
- **8.6 Weather:** 8.6.1 wind, dust devils, dust storm

**Done when:** you drive for an hour over Mars and return to orbit.

### Stage 9. Every world (large)

Worlds are made by family, so that each new one is mostly data. Each Task ends with several worlds complete.

- **9.1 Airless rock and ice:** Mercury, Ceres, Vesta, Ganymede, Callisto, Iapetus, Charon
- **9.2 Tiny bodies:** Phobos, Deimos, an asteroid, a comet; the hopper
- **9.3 Restless moons:** Io, Europa, Enceladus, Triton, with volcanoes, ice cracks and plumes
- **9.4 Thick air:** Venus and Titan; the airship and the passenger rotorcraft; rain, haze, lakes
- **9.5 The giants:** descent into Jupiter, Saturn, Uranus and Neptune
- **9.6 The edge:** Pluto and beyond
- **9.7 Earth, and the Sun at a respectful distance**
- **9.8 Places worth finding:** real landing sites, great sights, and quiet marvels, none of them announced unless you ask

**Done when:** every row of the table in section 5 may be visited, and the voyage between any two of them may be flown, halted and walked through as section 5 describes.

### Stage 10. Danger and repair (medium)

- **10.1 Harm:** 10.1.1 damage in proportion to energy, ½mv² · 10.1.2 leaks, sealed hatches
- **10.2 Debris:** 10.2.1 single grains, tracked wreckage, the comet's dust · 10.2.2 warning, shelter, avoidance · 10.2.3 the "what if" storm
- **10.3 The Sun's temper:** 10.3.1 radiation storm and shelter · 10.3.2 flipped bits in the ship's computers, and three computers that vote
- **10.4 Repair:** 10.4.1 find the fault by reasoning · 10.4.2 mend it, inside or outside
- **10.5 Choice:** 10.5.1 Peaceful, Honest, Demanding

**Done when:** each danger can be understood, survived and switched off.

### Stage 11. Learning and companions (medium)

- **11.1 "Why?" everywhere:** picture, words, formula, then the code itself
- **11.2 Logbook:** where you have been, what you measured, your own notes
- **11.3 The laboratory:** change gravity, mass or spin, and watch
- **11.4 Companions (decision D2):** a small crew with duties, habits and courteous conversation
- **11.5 Your own hardware:** an ESP32 with a motion sensor, steering the ship

**Done when:** you can explain to another person, from the logbook alone, how you reached Saturn.

### Stage 12. Finish (medium)

- **12.1** Finer detail for ship, suit, vehicles and light
- **12.2** Speed and memory
- **12.3** Comfort: motion sickness, text size, captions, one-handed play
- **12.4** A gentle first hour for a newcomer
- **12.5** Bangla, if you wish it

### Stage 13. Installable packages (medium)

- **13.1 `.deb` and `.rpm`:** compare two ways of wrapping a browser program. *Tauri* is small, but its own documentation warns that 3D graphics on Linux may silently run slowly. *Electron* is large, but carries its own Chromium and so behaves alike everywhere. We measure both on your machine, then choose.
- **13.2 `.apk`:** Capacitor, with touch controls and lighter graphics
- **13.3** Test each on a clean system

---

## 8. What you will learn at each stage

The bench projects are optional companions, each small enough for an Arduino, ATmega328P or ESP32.

| Stage | Ideas you will meet | Bench project |
|---|---|---|
| 1 | Loops, fixed time steps, how a picture is drawn | Blink an LED with a hardware timer in place of `delay()`: the same idea as fixed steps |
| 2 | Floating-point numbers, Kepler's laws, coordinate frames | Print 16,777,216 + 1 as a 32-bit `float`, and explain the answer |
| 3 | Circular motion, rotating frames, vectors | Spin an accelerometer on a turntable; verify a = ω² r |
| 4 | Rotations, differential equations, energy, the rocket equation | Steady a wheel with a motor and gyroscope |
| 5 | Work and energy, control, surface mathematics | Time a pendulum with a light gate; compute g |
| 6 | Momentum, springs, damping | Measure the tension in a string with a load cell |
| 7 | Waves, frequency, filters | Build a resistor and capacitor filter; hear it, then see it |
| 8 | Drag, lift, friction, suspension | A small rover with speed control on each motor |
| 9 | Pressure, density, buoyancy, radiation | Log temperature and pressure through a day |
| 10 | Probability, fault tolerance | Three microcontrollers that vote, one of them deliberately wrong |
| 11 | Sensor fusion, communication | The ESP32 ship controller itself |
| 12, 13 | Measurement, optimisation, packaging | Profile your own code |

---

## 9. Risks

| Risk | What I shall do |
|---|---|
| The laptop cannot draw what we wish | Measure first (1.2); three picture levels; every stage tested on yours, not only on mine |
| The project is large and might never be finished | First Sight and Milestones A, B and C are each complete in themselves |
| Ground that is unbroken from orbit to boot is difficult | It is attempted on one world, the Moon, before any other |
| Convincing people and movement are difficult without artists | A simple, well-proportioned figure first; freely licensed movements where they suit |
| Data with awkward licences | NASA material is generally free of copyright in the United States, with exceptions, so each item is checked. The finer 200 m Mars map (11 GB) includes European data under a share-alike licence, so I shall use the 463 m NASA map (2 GB), which is in the public domain, unless we decide otherwise |
| Errors in the physics that look plausible | Automated tests against published values, and your own checking against independent sources |

---

## 10. Sources, and what I have not verified

**Read directly at the source this session**

- Gravity, temperature, pressure: [NASA planetary fact sheets](https://nssdc.gsfc.nasa.gov/planetary/factsheet/). NASA gives Mars a mean of 3.73 m/s², and 3.69 at its equator; I use 3.71 for the ring
- Moons: [JPL satellite parameters](https://ssd.jpl.nasa.gov/sats/phys_par/). I computed gravity from these as GM / r². Ceres and Vesta come from [JPL's small-body database](https://ssd-api.jpl.nasa.gov/doc/sbdb.html) in the same way
- Planet positions: [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), and the [accuracy table for the simpler method](https://ssd.jpl.nasa.gov/planets/approx_pos.html)
- [Moon map, 118 m, 8 GB, public domain](https://astrogeology.usgs.gov/search/map/moon_lro_lola_dem_118m). The gaps between its measured tracks, 1 to 4 km wide in places, were filled by estimate
- Mars maps: [463 m](https://astrogeology.usgs.gov/search/map/mars_mgs_mola_dem_463m) and the [200 m blend](https://astrogeology.usgs.gov/search/map/mars_mgs_mola_mex_hrsc_blended_dem_global_200m)
- [Venus above the clouds](https://science.nasa.gov/venus/venus-facts/) and [Miranda's cliff](https://science.nasa.gov/uranus/moons/miranda/), NASA

**Known only through search summaries; I have not read these pages themselves**

- Asteroid spacing, with differing estimates: [Lucy mission, SwRI](https://lucy.swri.edu/MainBeltDensity.html), [Astronomy](https://www.astronomy.com/science/how-do-spacecraft-safely-navigate-the-asteroid-belt/)
- Spin tolerance: [NASA technical reports](https://ntrs.nasa.gov/citations/20040142187), [Globus](https://space.nss.org/wp-content/uploads/Space-Settlement-Population-Rotation-Tolerance-Globus.pdf)
- Sound on Mars: [NASA JPL](https://www.jpl.nasa.gov/news/what-sounds-captured-by-nasas-perseverance-rover-reveal-about-mars/)
- Europa's radiation: [ESA](https://www.esa.int/Enabling_Support/Space_Engineering_Technology/Jupiter_s_radiation_belts_and_how_to_survive_them). Venera 13: [Wikipedia](https://en.wikipedia.org/wiki/Venera_13)
- Suit pressure, 29.6 kPa: [NASA technical chapter](https://nasa.gov/wp-content/uploads/2023/03/gernhardt-eva-ops-chp-5.4-2013.pdf)
- Use of NASA material: [NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/)
- Node.js in Debian 13: [Debian](https://packages.debian.org/trixie/nodejs). Tauri on Linux: [Tauri](https://v2.tauri.app/develop/debug/linux-graphics/). WebGPU: [web.dev](https://web.dev/blog/webgpu-supported-major-browsers)

**Computed this session, and yours to check by hand:** the voyage times, radio delays, ring dimensions, jump heights, number spacing and time compression. The orbits were taken as circles, so real voyages will differ somewhat.

**Not verified:** the exhaust speed of chemical rockets, which I give from general knowledge; the descriptive remarks in the last column of the table in section 5, apart from those on Venus and Miranda; the behaviour of your particular laptop.

**My own design choices, not facts:** the ship, its engine, its vehicles, the 25 m rope, and all targets in section 6.
