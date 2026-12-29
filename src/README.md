# The parts of the program

| Folder | Its duty |
|---|---|
| `input/` | Turns keys, mouse and gamepad into intentions. Empty until Task 1.3 |
| `simulation/` | The physics, in 64-bit numbers. It knows nothing of the screen |
| `drawing/` | Turns the state of the simulation into a picture |
| `sound/` | Turns the state of the simulation into sound. Empty until Stage 3 |
| `display/` | Words and readings laid over the picture |
| `data/` | Constants and maps, each with its source |
| `measure/` | A separate page that measures what a computer can draw |

`main.ts` joins them. Knowledge flows one way: drawing, sound and display may read the simulation; the simulation may read only `data/`.
