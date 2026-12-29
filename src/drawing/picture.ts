import { WebGLRenderer } from 'three';
import { ringAngle } from '../simulation/ring';
import type { Vec } from '../simulation/vector';
import type { World } from '../simulation/world';
import { eyeOf, skyFrom, type Eye, type View } from './camera';
import { Sharpness } from './sharpness';
import { Sky } from './sky/sky';
import { Tour } from './tour';
import { Yard } from './yard';

export type Quality = 'Low' | 'Medium' | 'High';

/** The largest picture drawn at each level, in points. Section 6 of the plan gives the measurements behind them. */
const LARGEST: Record<Quality, number> = { Low: 1280 * 720, Medium: 1920 * 1080, High: 1920 * 1080 };

export interface YardView {
  world: World;
  view: View;
  gaze: readonly [number, number];
  /** Width of the view in degrees. */
  width: number;
}

/** Owns the canvas, and decides what is drawn on it. */
export class Picture {
  readonly tour: Tour;
  private readonly renderer: WebGLRenderer;
  private readonly sky: Sky;
  private readonly yard = new Yard();
  private readonly sharpness = new Sharpness();
  private quality: Quality = 'High';
  private eye: Eye | null = null;
  private shown = 0;

  /** Throws an error if the browser cannot supply WebGL 2. */
  constructor(private readonly canvas: HTMLCanvasElement, private readonly still: boolean) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.autoClear = false;
    this.sky = new Sky(this.renderer);
    this.tour = new Tour(still);
    // If the graphics connection is lost, the still picture returns until the living one can be drawn again.
    canvas.addEventListener('webglcontextlost', () => this.hide());
    canvas.addEventListener('webglcontextrestored', () => this.prepare());
    this.resize();
    this.prepare();
  }

  private hide(): void {
    this.shown = 0;
    this.canvas.classList.remove('drawn');
  }

  private prepare(): void {
    this.hide();
    const { scene, camera } = this.yard;
    this.sky.prepare()
      .then(() => this.renderer.compileAsync(scene, camera))
      .catch((error: unknown) => console.error(error));
  }

  setQuality(quality: Quality): void {
    if (quality === this.quality) return;
    this.quality = quality;
    this.resize();
  }

  resize(): void {
    const width = Math.max(1, innerWidth), height = Math.max(1, innerHeight);
    const ratio = Math.min(devicePixelRatio || 1, Math.sqrt(LARGEST[this.quality] / (width * height)));
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
  }

  /** Draws one picture. `gap` is real time in seconds since the last. With no yard, the living sky is shown. */
  draw(gap: number, yard: YardView | null): void {
    if (this.renderer.getContext().isContextLost()) return;
    if (!this.still && this.shown > 4) this.sharpness.update(gap);
    const step = Math.min(Math.max(gap, 0) || 0, 0.1);
    let drawn: boolean;
    if (yard) {
      const aspect = innerWidth / Math.max(1, innerHeight);
      const lens = aspect / Math.tan((yard.width * Math.PI) / 360);
      this.eye = eyeOf(yard.world, yard.view, yard.gaze);
      drawn = this.sky.draw(skyFrom(this.eye, lens, yard.world.time, ringAngle(yard.world.time)), this.sharpness.scale);
      this.yard.setLens(lens, aspect);
      this.yard.arrange(yard.world, this.eye, yard.view === 'eyes');
      if (drawn) {
        this.renderer.clearDepth();
        this.renderer.render(this.yard.scene, this.yard.camera);
      }
    } else {
      this.eye = null;
      const view = this.tour.move(step, (w) => this.sky.has(w), (w) => this.sky.want(w), this.sky.vehiclesReady);
      drawn = this.sky.draw(view, this.sharpness.scale);
    }
    // The living view covers the still picture only after it has truly drawn.
    if (drawn && ++this.shown === 3) this.canvas.classList.add('drawn');
  }

  /** Where a place in the yard appears on the screen, each from 0 to 1, or null if it cannot be seen. */
  onScreen(place: Vec): [number, number] | null {
    return this.eye && this.yard.onScreen(place, this.eye);
  }
}
