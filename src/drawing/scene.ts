import {
  BoxGeometry, Color, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh,
  MeshStandardMaterial, PerspectiveCamera, Scene, TorusGeometry, WebGLRenderer,
} from 'three';
import { RING_RADIUS } from '../simulation/ring';

/** Height of the picture in degrees, when the window is at least as wide as 16:9. */
const VIEW_ANGLE = 40;
const WIDE = 16 / 9;

const white = new MeshStandardMaterial({ color: 0xe9ebee, roughness: 0.55, metalness: 0.1 });
const graphite = new MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.6, metalness: 0.4 });
const orange = new MeshStandardMaterial({ color: 0xf0532d, roughness: 0.6 });

/** A simple stand-in for the ship's ring, true in its radius. The real ring is built in Stage 3. */
function buildRing(): Group {
  const ring = new Group();
  const tube = 2;
  // The floor is the inside of the outer wall, so the tube's centre lies closer in by its own radius.
  const centre = RING_RADIUS - tube;
  ring.add(new Mesh(new TorusGeometry(centre, tube, 32, 160), white));

  for (let i = 0; i < 4; i++) {
    const arm = new Group();
    arm.rotation.z = (i * Math.PI) / 2;

    const spoke = new Mesh(new CylinderGeometry(0.7, 0.7, centre, 24), white);
    spoke.position.y = centre / 2;
    const joint = new Mesh(new BoxGeometry(5, 4.5, 4.5), graphite);
    joint.position.y = centre;
    arm.add(spoke, joint);
    ring.add(arm);
  }

  // One orange band only, so that the eye can count the turns.
  const band = new Mesh(new BoxGeometry(1.4, 4.8, 4.8), orange);
  band.position.y = centre;
  ring.add(band);
  return ring;
}

function buildSpine(): Group {
  const spine = new Group();
  const hub = new Mesh(new CylinderGeometry(3, 3, 7, 48), white);
  const axle = new Mesh(new CylinderGeometry(1.3, 1.3, 26, 32), graphite);
  spine.add(hub, axle);
  spine.rotation.x = Math.PI / 2; // lay it along the axis of the ring
  return spine;
}

export interface Picture {
  /** Draws one picture, with the ring turned to `angle` radians. */
  draw(angle: number): void;
  resize(): void;
}

/** Throws an error if the browser cannot supply WebGL 2. */
export function createPicture(canvas: HTMLCanvasElement): Picture {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  const scene = new Scene();
  scene.background = new Color(0x000000);

  const sun = new DirectionalLight(0xffffff, 3.2);
  sun.position.set(-3, 2, 2.5);
  // In space the shadowed side would be nearly black. This faint light only keeps its shape visible.
  scene.add(sun, new HemisphereLight(0x8fb7d6, 0x000000, 0.25));

  const ring = buildRing();
  scene.add(ring, buildSpine());

  const camera = new PerspectiveCamera(VIEW_ANGLE, WIDE, 0.1, 500);
  camera.position.set(42, 18, 58);
  camera.lookAt(0, 0, 0);

  function resize(): void {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    camera.aspect = width / height;
    // In a narrow window, widen the angle so that a whole 16:9 picture still fits.
    const half = Math.tan((VIEW_ANGLE * Math.PI) / 360) * Math.max(1, WIDE / camera.aspect);
    camera.fov = (Math.atan(half) * 360) / Math.PI;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
  }

  resize();
  return {
    resize,
    draw(angle) {
      ring.rotation.z = angle;
      renderer.render(scene, camera);
    },
  };
}
