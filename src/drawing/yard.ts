import {
  AdditiveBlending, AmbientLight, BoxGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, Quaternion, Scene, SphereGeometry, TorusGeometry, Vector3,
  type BufferGeometry, type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RING_RADIUS, ringAngle } from '../simulation/ring';
import { length, scale, sub, type Vec } from '../simulation/vector';
import { EARTH_PLACE, YARD, type BodyName, type World } from '../simulation/world';
import type { Eye } from './camera';

const white = new MeshStandardMaterial({ color: 0xe9ebee, roughness: 0.55, metalness: 0.1 });
const graphite = new MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.6, metalness: 0.4 });
const orange = new MeshStandardMaterial({ color: 0xf0532d, roughness: 0.6 });
const glass = new MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.08, metalness: 0.7 });
const flame = new MeshBasicMaterial({
  color: 0x7fb0ff, transparent: true, opacity: 0.55, blending: AdditiveBlending, side: DoubleSide, depthWrite: false,
});

function put(group: Group, shape: BufferGeometry, material: Material, place: Vec, turn: Vec = [0, 0, 0]): Mesh {
  const mesh = new Mesh(shape, material);
  mesh.position.set(...place);
  mesh.rotation.set(...turn);
  group.add(mesh);
  return mesh;
}
const HALF = Math.PI / 2;

/** Every craft has its nose along -z. */
function buildCube(): Group {
  const cube = new Group();
  put(cube, new RoundedBoxGeometry(4, 4, 4, 4, 0.25), white, [0, 0, 0]);
  put(cube, new RoundedBoxGeometry(2.6, 1.5, 0.3, 4, 0.14), glass, [0, 0.35, -1.95]);
  put(cube, new BoxGeometry(4.05, 0.28, 4.05), orange, [0, -1.15, 0]);
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    put(cube, new BoxGeometry(0.3, 0.3, 4.12), graphite, [x * 1.86, y * 1.86, 0]);
    put(cube, new ConeGeometry(0.13, 0.3, 12, 1, true), graphite, [x * 2.05, y * 1.4, 1.5], [0, 0, x * HALF]);
  }
  put(cube, new CylinderGeometry(0.5, 0.95, 0.9, 32, 1, true), graphite, [0, 0, 2.4], [HALF, 0, 0]);
  return cube;
}

function buildSled(): Group {
  const sled = new Group();
  for (const x of [-0.8, 0.8]) for (const y of [-0.3, 0.3]) {
    put(sled, new CylinderGeometry(0.07, 0.07, 6.4, 12), graphite, [x, y, 0], [HALF, 0, 0]);
  }
  for (let z = -3; z <= 3; z += 1.5) put(sled, new BoxGeometry(1.8, 0.75, 0.08), graphite, [0, 0, z]);
  for (const x of [-0.62, 0.62]) put(sled, new CapsuleGeometry(0.42, 1.8, 8, 24), white, [x, 0.75, 1.8], [HALF, 0, 0]);
  put(sled, new RoundedBoxGeometry(0.8, 0.14, 0.7, 3, 0.06), white, [0, 0.55, 0.1]);
  put(sled, new RoundedBoxGeometry(0.8, 0.9, 0.14, 3, 0.06), white, [0, 1, 0.5]);
  put(sled, new BoxGeometry(1.1, 0.4, 0.08), glass, [0, 0.95, -1.1], [-0.5, 0, 0]);
  put(sled, new BoxGeometry(1.9, 0.8, 0.14), orange, [0, 0, -3.1]);
  put(sled, new CylinderGeometry(0.3, 0.6, 0.6, 32, 1, true), graphite, [0, 0, 3.4], [HALF, 0, 0]);
  return sled;
}

/** A plain figure in a suit, for the present. The true one is made in Stage 3. */
function buildYou(): Group {
  const you = new Group();
  put(you, new CapsuleGeometry(0.27, 0.5, 8, 20), white, [0, 0.05, 0]);
  put(you, new SphereGeometry(0.2, 24, 16), white, [0, 0.66, 0]);
  put(you, new SphereGeometry(0.175, 24, 16), glass, [0, 0.67, -0.05]);
  put(you, new RoundedBoxGeometry(0.5, 0.68, 0.24, 3, 0.07), white, [0, 0.12, 0.32]);
  for (const x of [-1, 1]) {
    put(you, new CapsuleGeometry(0.09, 0.5, 6, 14), white, [x * 0.38, 0.06, -0.12], [0.45, 0, x * 0.22]);
    put(you, new CylinderGeometry(0.1, 0.1, 0.07, 16), orange, [x * 0.36, 0.17, -0.07], [0.45, 0, x * 0.22]);
    put(you, new CapsuleGeometry(0.115, 0.62, 6, 14), white, [x * 0.15, -0.68, 0.06], [-0.18, 0, x * 0.05]);
  }
  return you;
}

/** A stand-in for the ship's ring, true in its radius and its turning. The real ring is built in Stage 3. */
function buildRing(): Group {
  const ring = new Group();
  const tube = 2;
  // The floor is the inside of the outer wall, so the tube's centre lies closer in by its own radius.
  const centre = RING_RADIUS - tube;
  put(ring, new TorusGeometry(centre, tube, 32, 160), white, [0, 0, 0]);
  for (let i = 0; i < 4; i++) {
    const arm = new Group();
    arm.rotation.z = i * HALF;
    put(arm, new CylinderGeometry(0.7, 0.7, centre, 24), white, [0, centre / 2, 0]);
    put(arm, new BoxGeometry(5, 4.5, 4.5), graphite, [0, centre, 0]);
    ring.add(arm);
  }
  put(ring, new BoxGeometry(1.4, 4.8, 4.8), orange, [0, centre, 0]); // one only, so that the eye can count the turns
  return ring;
}

/** The training yard: the turning ring, the two craft, and you. */
export class Yard {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(50, 16 / 9, 0.1, 50_000);
  private readonly ring = buildRing();
  private readonly spine = new Group();
  private readonly figures: Record<BodyName, Group> = { cube: buildCube(), sled: buildSled(), you: buildYou() };
  private readonly flames: Record<'cube' | 'sled', Mesh>;
  private readonly sun = new DirectionalLight(0xfff6ea, 3.4);
  private readonly earthshine = new DirectionalLight(0x8fb7d6, 0.5);
  private readonly scratch = { turn: new Quaternion(), place: new Vector3() };

  constructor() {
    put(this.spine, new CylinderGeometry(3, 3, 7, 48), white, [0, 0, 0], [HALF, 0, 0]);
    put(this.spine, new CylinderGeometry(1.3, 1.3, 26, 32), graphite, [0, 0, 0], [HALF, 0, 0]);
    const jet = (z: number, size: number) => {
      const mesh = new Mesh(new ConeGeometry(size, 1, 24, 1, true).translate(0, -0.5, 0).rotateX(-HALF), flame);
      mesh.position.z = z;
      return mesh;
    };
    this.flames = { cube: jet(2.6, 0.7), sled: jet(3.6, 0.42) };
    this.figures.cube.add(this.flames.cube);
    this.figures.sled.add(this.flames.sled);
    // In space the side away from the Sun is nearly black. Earth lights it a little, and we add a trace more.
    this.scene.add(this.sun, this.sun.target, this.earthshine, this.earthshine.target, new AmbientLight(0xffffff, 0.12),
      this.ring, this.spine, this.figures.cube, this.figures.sled, this.figures.you);
  }

  setLens(lens: number, aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.fov = (Math.atan(1 / lens) * 360) / Math.PI;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Sets every thing in its place. Its true place is in 64-bit numbers, measured from the Sun. The graphics
   * hardware has only 32 bits, so the place of the eye is taken away first: the eye is always at zero,
   * and what is near it is always precise.
   */
  arrange(world: World, eye: Eye, own: boolean): void {
    const set = (thing: Group | DirectionalLight, place: Vec) => thing.position.set(...sub(place, eye.place));
    set(this.ring, YARD);
    set(this.spine, YARD);
    this.ring.rotation.z = ringAngle(world.time);
    for (const name of ['cube', 'sled', 'you'] as const) {
      const body = world.bodies[name];
      set(this.figures[name], body.place);
      this.figures[name].quaternion.set(...body.attitude);
    }
    // You sit upon the open sled, but are hidden within the cube, and from your own eyes.
    this.figures.you.visible = world.aboard === null ? !own : world.aboard === 'sled' && !own;
    if (world.aboard === 'sled') {
      const seat = this.scratch.place.set(0, 1.25, 0.05).applyQuaternion(this.figures.sled.quaternion);
      this.figures.you.position.add(seat);
    }
    for (const name of ['cube', 'sled'] as const) {
      const { engine } = world.bodies[name];
      this.flames[name].visible = engine > 0;
      this.flames[name].scale.set(1, 1, 0.5 + engine * (3 + 0.15 * Math.sin(world.time * 90)));
    }
    this.sun.position.set(...scale(eye.place, -1 / length(eye.place)));
    const earth = sub(EARTH_PLACE, eye.place);
    this.earthshine.position.set(...scale(earth, 1 / length(earth)));
    this.camera.quaternion.set(...eye.attitude);
  }

  /** Where a place appears on the screen, each from 0 to 1, or null if it lies behind the eye. */
  onScreen(place: Vec, eye: Eye): [number, number] | null {
    this.camera.updateMatrixWorld();
    const p = this.scratch.place.set(...sub(place, eye.place));
    if (p.clone().applyQuaternion(this.scratch.turn.copy(this.camera.quaternion).invert()).z >= 0) return null;
    p.project(this.camera);
    return [(p.x + 1) / 2, (1 - p.y) / 2];
  }
}
