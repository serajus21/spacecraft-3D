# The parts of the program

| Folder | Its duty |
|---|---|
| `input/` | Turns keys, mouse and gamepad into one wish, which the simulation obeys |
| `simulation/` | The physics, in 64-bit numbers. It knows nothing of the screen |
| `drawing/` | Turns the state of the simulation into a picture. `sky/` holds the living sky, `tour.ts` its camera behind the pages, `yard.ts` the training yard |
| `sound/` | Turns the state of the simulation into sound. Empty until Stage 3 |
| `display/` | Pages, words and readings laid over the picture. `fit.ts` keeps them within the screen |
| `data/` | Constants, each with its source, and every word of the interface |
| `measure/` | A separate page that measures what a computer can draw |

`main.ts` joins them; `settings.ts` holds your choices and `store.ts` keeps them in the browser. Knowledge flows one way: drawing, sound and display may read the simulation; the simulation may read only `data/`.
