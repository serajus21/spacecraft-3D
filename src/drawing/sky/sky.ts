import {
  BufferAttribute, BufferGeometry, Camera, ClampToEdgeWrapping, CustomBlending, GLSL3, LinearFilter,
  LinearMipmapLinearFilter, Matrix3, Mesh, NoColorSpace, OneFactor, OneMinusDstAlphaFactor, Points, RawShaderMaterial,
  RepeatWrapping, Scene, Texture, Vector2, Vector3, WebGLRenderTarget, type WebGLRenderer,
} from 'three';
import { WORLDS } from '../../data/worlds';
import type { Vec } from '../../simulation/vector';
import common from './common.glsl?raw';
import ship from './ship.glsl?raw';
import vehicles from './vehicles.glsl?raw';
import view from './view.glsl?raw';

/**
 * Everything needed to draw one picture of the sky. In this frame x points to the right, y up and z ahead.
 * The matrices are written column by column.
 */
export interface SkyView {
  world: number;
  /** Centre of the world, in its own radii, seen from the camera. */
  centre: Vec;
  /** Direction of the Sun; length one. */
  sun: Vec;
  /** Turns a direction in the picture into the frame of `centre` and `sun`. */
  pitch: readonly number[];
  /** Turns a direction in that frame into the frame of the stars. */
  yaw: readonly number[];
  /** Length of the lens: 1 / tan(half the height of the view). */
  lens: number;
  /** 0 to 1: how far the world has faded in. */
  fade: number;
  /** How far the world has turned on its axis, in radians. */
  worldTurn: number;
  /** Which model stands in the picture: the ship, or a vehicle by its number. */
  model: 'ship' | number;
  modelPlace: Vec;
  modelTurn: number;
  modelTilt: number;
  ringTurn: number;
  time: number;
}

const FLAT = 'in vec3 position; void main() { gl_Position = vec4(position.xy, 0., 1.); }';

const STAR_VERTEX = /* glsl */ `
in vec3 position; in vec3 look; uniform mat3 Y, Q; uniform vec2 R; uniform float z, foc; out vec3 c;
void main() {
  vec3 p = transpose(Q) * (transpose(Y) * position);
  gl_Position = p.z > .05 ? vec4(p.x * foc * R.y / R.x, p.y * foc, 0, p.z) : vec4(9, 9, 9, 1);
  gl_PointSize = look.x * z;
  c = mix(vec3(1., .76, .55), vec3(.66, .81, 1.), look.y) * look.z;
}`;
const STAR_POINT = /* glsl */ `precision highp float; in vec3 c; out vec4 F;
void main() { vec2 q = gl_PointCoord * 2. - 1.; F = vec4(c * exp(-dot(q, q) * 4.5), 0); }`;

const SHOW = /* glsl */ `precision highp float; uniform sampler2D picture; uniform vec2 size; out vec4 F;
void main() { F = vec4(texture(picture, gl_FragCoord.xy / size).rgb, 1.); }`;

const PICTURES = import.meta.glob<string>('./maps/*.webp', { eager: true, query: '?url', import: 'default' });

/** Unpacks one stored picture away from the drawing, so that the view does not halt. */
async function unpack(name: string): Promise<ImageBitmap> {
  const url = PICTURES[`./maps/${name}.webp`];
  if (!url) throw new Error(`There is no map named ${name}`);
  const packed = await (await fetch(url)).blob();
  return createImageBitmap(packed, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
}

/** Invented stars, denser towards the Milky Way. The true catalogue replaces them in Stage 2. */
function buildStars(): BufferGeometry {
  const COUNT = 5200;
  const milkyWay: Vec = [-0.436, 0.893, 0.104]; // the direction at right angles to its band
  let seed = 7; // the same sky every time
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const places: number[] = [];
  const looks: number[] = [];
  while (looks.length < COUNT * 3) {
    const z = chance() * 2 - 1, a = chance() * 2 * Math.PI, r = Math.sqrt(1 - z * z);
    const x = r * Math.cos(a), y = r * Math.sin(a);
    const off = Math.abs(x * milkyWay[0] + y * milkyWay[1] + z * milkyWay[2]);
    if (chance() > 0.35 + 0.65 * Math.exp(-off * off * 14)) continue;
    const bright = chance() ** 9; // many faint, few brilliant
    places.push(x, y, z);
    looks.push(2.1 + bright * 4.5, chance(), 0.16 + 0.3 * chance() + bright * 1.1);
  }
  const stars = new BufferGeometry();
  stars.setAttribute('position', new BufferAttribute(new Float32Array(places), 3));
  stars.setAttribute('look', new BufferAttribute(new Float32Array(looks), 3));
  return stars;
}

interface Maps { colour: Texture; detail: Texture; used: number }

/** The living sky: one world, the Sun, the stars, and a model of the ship or of a vehicle. */
export class Sky {
  private readonly uniforms = {
    R: { value: new Vector2() }, C: { value: new Vector3() }, L: { value: new Vector3() },
    ax: { value: new Vector3() }, at: { value: new Vector3() }, sp: { value: new Vector3() },
    spin: { value: 0 }, fade: { value: 0 }, ring: { value: 0 }, night: { value: 0 }, gain: { value: 0 },
    px: { value: 0 }, tw: { value: 0 }, tm: { value: 0 }, sa: { value: 0 }, sb: { value: 0 },
    foc: { value: 1.6 }, VH: { value: 0 }, z: { value: 1 },
    Y: { value: new Matrix3() }, Q: { value: new Matrix3() },
    A: { value: null as Texture | null }, M: { value: null as Texture | null }, D: { value: null as Texture | null },
  };
  private readonly target = new WebGLRenderTarget(1, 1, { depthBuffer: false, minFilter: LinearFilter });
  private readonly camera = new Camera();
  private readonly shipScene: Scene;
  private readonly vehicleScene: Scene;
  private readonly starScene: Scene;
  private readonly showScene: Scene;
  private readonly show = { picture: { value: this.target.texture }, size: { value: new Vector2() } };

  private maps = new Map<number, Maps | 'coming'>();
  private milkyWay: Texture | null = null;
  private life = 0; // raised when the graphics connection is lost, so that late arrivals are thrown away
  private tick = 0;
  private shipReady = false;
  vehiclesReady = false;

  constructor(private readonly renderer: WebGLRenderer) {
    const flat = new BufferGeometry();
    flat.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const sheet = (kind: number, model: string) => this.scene(new Mesh(flat, new RawShaderMaterial({
      glslVersion: GLSL3, uniforms: this.uniforms, defines: { KIND: kind }, vertexShader: FLAT,
      fragmentShader: `precision highp float; precision highp int;\n${common}\n${model}\n${view}`,
      depthTest: false, depthWrite: false,
    })));
    this.shipScene = sheet(0, ship);
    this.vehicleScene = sheet(1, vehicles);
    // The view leaves in its fourth channel how much it hides. The stars are added only behind what is clear.
    this.starScene = this.scene(new Points(buildStars(), new RawShaderMaterial({
      glslVersion: GLSL3, uniforms: this.uniforms, vertexShader: STAR_VERTEX, fragmentShader: STAR_POINT,
      depthTest: false, depthWrite: false, transparent: true,
      blending: CustomBlending, blendSrc: OneMinusDstAlphaFactor, blendDst: OneFactor,
    })));
    this.showScene = this.scene(new Mesh(flat, new RawShaderMaterial({
      glslVersion: GLSL3, uniforms: this.show, vertexShader: FLAT, fragmentShader: SHOW,
      depthTest: false, depthWrite: false,
    })));
  }

  private scene(thing: Mesh | Points): Scene {
    thing.frustumCulled = false;
    return new Scene().add(thing);
  }

  /** Prepares the programs in the background, and fetches the Milky Way. Called again after a lost connection. */
  async prepare(): Promise<void> {
    const life = ++this.life;
    this.maps.clear();
    this.milkyWay = null;
    this.shipReady = this.vehiclesReady = false;
    const stars = await unpack('milky-way');
    if (life !== this.life) return;
    this.milkyWay = this.upload(stars);
    await Promise.all([this.shipScene, this.starScene, this.showScene]
      .map((scene) => this.renderer.compileAsync(scene, this.camera)));
    if (life !== this.life) return;
    this.shipReady = true;
    await this.renderer.compileAsync(this.vehicleScene, this.camera);
    if (life === this.life) this.vehiclesReady = true;
  }

  private upload(picture: ImageBitmap): Texture {
    const map = new Texture(picture);
    map.colorSpace = NoColorSpace; // the program does its own reckoning with colour
    map.flipY = false;
    map.minFilter = LinearMipmapLinearFilter;
    map.wrapS = RepeatWrapping;
    map.wrapT = ClampToEdgeWrapping;
    map.needsUpdate = true;
    this.renderer.initTexture(map);
    return map;
  }

  has(world: number): boolean {
    return typeof this.maps.get(world) === 'object';
  }

  /** Asks for the maps of a world, if they are not yet here. The least recently used are let go beyond six. */
  want(world: number): void {
    const known = this.maps.get(world);
    if (known) {
      if (known !== 'coming') known.used = this.tick;
      return;
    }
    const name = WORLDS[world]?.map;
    if (!name) return;
    const life = this.life;
    this.maps.set(world, 'coming');
    Promise.all([unpack(name), unpack(`${name}-detail`)]).then(([colour, detail]) => {
      if (life !== this.life) return;
      this.maps.set(world, { colour: this.upload(colour), detail: this.upload(detail), used: this.tick });
      const here = [...this.maps].filter((e): e is [number, Maps] => e[1] !== 'coming')
        .sort((a, b) => a[1].used - b[1].used);
      for (const [old, maps] of here.slice(0, Math.max(0, here.length - 6))) {
        for (const map of [maps.colour, maps.detail]) {
          (map.image as ImageBitmap).close();
          map.dispose();
        }
        this.maps.delete(old);
      }
    }).catch((error: unknown) => {
      console.error(error);
      if (life === this.life) this.maps.delete(world);
    });
  }

  get ready(): boolean {
    return this.shipReady && this.milkyWay !== null;
  }

  /** Draws the sky over the whole canvas. Returns false, and draws nothing, while something is still missing. */
  draw(sky: SkyView, sharpness: number): boolean {
    this.tick++;
    this.want(sky.world);
    const look = WORLDS[sky.world];
    const maps = this.maps.get(sky.world);
    if (!this.ready || !look || !maps || maps === 'coming') return false;

    const full = this.renderer.getDrawingBufferSize(this.show.size.value);
    const width = Math.max(1, Math.round(full.x * sharpness)), height = Math.max(1, Math.round(full.y * sharpness));
    this.target.setSize(width, height);

    const u = this.uniforms;
    u.R.value.set(width, height);
    u.C.value.set(...sky.centre);
    u.L.value.set(...sky.sun);
    u.ax.value.set(...look.axis).normalize();
    u.at.value.set(...look.air);
    u.sp.value.set(...sky.modelPlace);
    u.spin.value = sky.ringTurn;
    u.fade.value = sky.fade;
    u.ring.value = look.name === 'Saturn' ? 1 : 0;
    u.night.value = look.name === 'Earth' ? 1 : 0;
    u.gain.value = look.brightness;
    u.foc.value = sky.lens;
    u.px.value = 2 / (height * sky.lens);
    u.tw.value = sky.worldTurn;
    u.tm.value = sky.time;
    u.sa.value = sky.modelTurn;
    u.sb.value = sky.modelTilt;
    u.VH.value = sky.model === 'ship' ? 0 : sky.model;
    u.z.value = Math.max(0.62, height / 800);
    u.Y.value.fromArray(sky.yaw);
    u.Q.value.fromArray(sky.pitch);
    u.A.value = maps.colour;
    u.D.value = maps.detail;
    u.M.value = this.milkyWay;

    this.renderer.setRenderTarget(this.target);
    this.renderer.render(sky.model === 'ship' || !this.vehiclesReady ? this.shipScene : this.vehicleScene, this.camera);
    this.renderer.render(this.starScene, this.camera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.showScene, this.camera);
    return true;
  }
}
