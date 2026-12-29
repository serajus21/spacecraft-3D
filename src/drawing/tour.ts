import { VEHICLES, WORLDS, worldNumber } from '../data/worlds';
import { ringAngle } from '../simulation/ring';
import type { Vec } from '../simulation/vector';
import type { SkyView } from './sky/sky';

/** What the camera attends to behind the pages. */
export type Scene = 'home' | 'worlds' | 'ship' | 'vehicles';

const TAU = 2 * Math.PI;
const LENS = 1.6;
const AWAY: Vec = [0, -60, -200]; // behind the camera, and so out of sight

/** Seconds given to each world on the first screen. */
const LEG = 40;
/** The worlds of the first screen, and where each passes: right or left, above or below. */
const TOUR = [['Earth', 0.25, -1.13], ['Mars', 0.4, -1.12], ['Jupiter', 1.05, -0.72],
  ['Saturn', 1.35, -0.95], ['Neptune', -0.8, -0.95]] as const;
const stop = (n: number) => TOUR[n % TOUR.length] ?? TOUR[0];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const near = (x: number, y: number) => x + Math.round((y - x) / TAU) * TAU;

interface Aim {
  world: number;
  /** The world that will be needed soon. */
  soon?: number;
  centre: Vec;
  yaw: number; pitch: number; roll: number;
  place: Vec;
  turn: number; tilt: number;
  fade: number;
  vehicle: boolean;
}

/**
 * The camera of the living sky. Each page only names a place to be; the camera glides there.
 * It is an overture, not the simulation: here worlds follow one another within seconds.
 */
export class Tour {
  private scene: Scene = 'home';
  private pick = worldNumber('Mars');
  private vehicle = 1;
  private time = 19; // begins with Earth already near
  private since = 99; // seconds since the scene was changed
  private slide = 9; // from 0 to 1 while one world makes way for another
  private side = 1;
  private now: Aim;

  constructor(private readonly still: boolean) {
    this.now = this.aim();
  }

  show(scene: Scene): void {
    if (scene === this.scene) return;
    this.scene = scene;
    this.since = 0;
  }

  chooseWorld(pick: number): void {
    if (pick === this.pick) return;
    this.side = pick > this.pick ? 1 : -1;
    this.pick = pick;
    this.since = 0;
  }

  chooseVehicle(vehicle: number): void {
    if (vehicle === this.vehicle) return;
    this.side = vehicle > this.vehicle ? 1 : -1;
    this.vehicle = vehicle;
    this.since = 0;
  }

  private aim(): Aim {
    const q = this.time;
    const { sin } = Math;
    const base = { yaw: -0.3 + (q - 19) * 0.023, pitch: -0.1 + 0.035 * sin(q * 0.061), roll: 0.05 * sin(q * 0.047),
      place: [-22 + 1.5 * sin(q * 0.05), -8 + 0.8 * sin(q * 0.23), 108] as Vec,
      turn: 0.66 + 0.2 * sin(q * 0.071), tilt: 0.1 + 0.1 * sin(q * 0.053), fade: 1, vehicle: false };
    switch (this.scene) {
      case 'home': {
        const leg = Math.floor(q / LEG), u = (q / LEG) % 1;
        const [name, x, y] = stop(leg);
        const s = Math.max(0, (u - 0.86) / 0.14);
        // It grows from a spark, spreads its horizon across the screen, and passes beneath.
        const z = 168 * Math.exp(-12 * u) + 1.6 - 1.25 * u - 3.4 * s * s * (3 - 2 * s);
        return { ...base, world: worldNumber(name), soon: worldNumber(stop(leg + 1)[0]), centre: [x, y, z],
          fade: Math.min(1, u / 0.05) };
      }
      case 'worlds':
        return { ...base, world: this.pick, centre: [0, 0.1, WORLDS[this.pick]?.distance ?? 2.75],
          yaw: 2.35 + 0.12 * sin(q * 0.05), pitch: 0, place: AWAY };
      case 'ship':
        return { ...base, world: worldNumber('Earth'), centre: [0.9, -1.35, 1.5], yaw: 2.25 + 0.1 * sin(q * 0.04),
          pitch: 0, roll: 0.04 * sin(q * 0.05), place: [3, 1.5, 86], turn: 0.9 + q * 0.1,
          tilt: 0.16 + 0.08 * sin(q * 0.07) };
      case 'vehicles':
        return { ...base, world: worldNumber(VEHICLES[this.vehicle]?.above ?? 'Mars'), centre: [0.35, -1.3, 1.45],
          yaw: 2.35 + 0.08 * sin(q * 0.05), pitch: -0.1, place: [0, -2, 11.4], turn: 0.6 + q * 0.22, tilt: 0,
          vehicle: true };
    }
  }

  /** Moves the camera on by `dt` seconds. `has` tells whether a world's maps have arrived; `want` asks for them. */
  move(dt: number, has: (world: number) => boolean, want: (world: number) => void, vehiclesReady: boolean): SkyView {
    if (!this.still) this.time += dt;
    this.since = Math.min(60, this.since + dt);
    const a = this.aim();
    if (a.vehicle && !vehiclesReady) { a.vehicle = false; a.place = AWAY; }
    const s = this.now;
    want(s.world);
    want(a.world !== s.world ? a.world : a.soon ?? a.world);

    // Changing worlds: one leaves to the side as the next enters.
    if (a.world !== s.world && has(a.world)) {
      if (this.still || (this.scene === 'home' && this.since > 3)) {
        s.world = a.world;
        s.centre = a.centre;
        this.slide = 9;
      } else if (this.slide >= 1) {
        if (s.centre[2] < -1) { // the old world already lies behind us
          s.world = a.world;
          s.centre = [a.centre[0] + 4 * this.side, a.centre[1], a.centre[2]];
        } else this.slide = 0;
      }
    }
    let off = 0;
    const leaving = this.slide < 0.5;
    if (leaving) {
      this.slide += dt * 1.6;
      off = -this.side * 7 * clamp(this.slide / 0.5) ** 2;
      if (this.slide >= 0.5) {
        s.world = a.world;
        s.centre = a.centre;
        this.slide = 0.5;
        off = this.side * 7;
      }
    } else if (this.slide < 1) {
      this.slide += dt * 0.8;
      off = this.side * 7 * (1 - clamp((this.slide - 0.5) / 0.5)) ** 3;
    }

    const k = this.still ? 1 : 1 - Math.exp(-dt * (2.2 + this.since ** 3 * 0.5));
    if (this.since <= dt * 1.01) { // begin by the shorter way round
      s.yaw = near(s.yaw, a.yaw);
      s.turn = near(s.turn, a.turn);
    }
    if (s.vehicle !== a.vehicle) {
      s.vehicle = a.vehicle;
      s.place = a.vehicle ? [0, -9, 16] : a.place;
    }
    for (const part of ['yaw', 'pitch', 'roll', 'turn', 'tilt'] as const) s[part] = lerp(s[part], a[part], k);
    const glide = (from: Vec, to: Vec): Vec => [lerp(from[0], to[0], k), lerp(from[1], to[1], k), lerp(from[2], to[2], k)];
    if (!(this.slide < 0.5)) s.centre = glide(s.centre, a.centre);
    s.place = glide(s.place, a.place);
    s.fade = a.fade;
    // If a position is ever not a number, it is set anew at once.
    if (![s.yaw, s.pitch, s.roll, s.turn, s.tilt, ...s.centre, ...s.place].every(Number.isFinite)) this.now = a;

    return this.view(off);
  }

  private view(off: number): SkyView {
    const s = this.now;
    const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw);
    const cr = Math.cos(s.roll), sr = Math.sin(s.roll), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);
    const size = Math.hypot(0.1, 0.16, 0.95);
    const sun: Vec = [0.1 / size, 0.16 / size, 0.95 / size]; // fixed among the stars
    return {
      world: s.world,
      centre: [s.centre[0] + off, s.centre[1], s.centre[2]],
      sun: [cy * sun[0] - sy * sun[2], sun[1], sy * sun[0] + cy * sun[2]],
      yaw: [cy, 0, -sy, 0, 1, 0, sy, 0, cy],
      pitch: [cr, sr * cp, sr * sp, -sr, cr * cp, cr * sp, 0, -sp, cp],
      lens: LENS,
      fade: s.fade,
      worldTurn: this.time * (this.scene === 'worlds' ? 0.09 : 0.022) + s.world * 1.3,
      model: s.vehicle ? this.vehicle : 'ship',
      modelPlace: s.place, modelTurn: s.turn, modelTilt: s.tilt,
      ringTurn: ringAngle(this.time),
      time: this.time,
    };
  }
}
