import './display/style.css';
import { showNotice } from './display/notice';
import { createPicture, type Picture } from './drawing/scene';
import { ringAngle } from './simulation/ring';

const canvas = document.querySelector('canvas')!;

function start(picture: Picture): void {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let time = 0; // seconds of simulated time
  let before: number | undefined; // the browser's clock at the last picture, in milliseconds

  function frame(now: number): void {
    // A step of time is never below zero, whatever the clock says, nor longer than a tenth of a second.
    const step = Math.min(Math.max(now - (before ?? now), 0), 100) / 1000;
    before = now;
    if (!still.matches) time += step;

    picture.draw(ringAngle(time));
    canvas.classList.add('drawn'); // only now does the living view cover the still picture
    requestAnimationFrame(frame);
  }

  addEventListener('resize', () => picture.resize());

  // If the graphics connection is lost, the still picture returns until it is restored.
  canvas.addEventListener('webglcontextlost', () => { canvas.hidden = true; });
  canvas.addEventListener('webglcontextrestored', () => { canvas.hidden = false; });

  requestAnimationFrame(frame);
}

let picture: Picture | undefined;
try {
  picture = createPicture(canvas);
} catch (error) {
  console.error(error);
  showNotice('This browser could not start WebGL 2, which draws the moving view. You are seeing a still picture.');
}
if (picture) start(picture);
