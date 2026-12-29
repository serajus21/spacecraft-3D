import {
  AdditiveBlending, Color, DirectionalLight, IcosahedronGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh,
  MeshStandardMaterial, OrthographicCamera, PCFShadowMap, PerspectiveCamera, PlaneGeometry, RepeatWrapping,
  Scene, ShaderMaterial, SphereGeometry, Vector3, WebGLRenderTarget, type WebGLRenderer,
} from 'three';

/**
 * Three loads, chosen by us to resemble what the simulator will ask for:
 * a world with a large map, air computed step by step, and many separate objects with shadows.
 * The crowd of rocks is a burden for the test, not a claim about space, which is nearly empty.
 */
export interface Load {
  name: string;
  rocks: number;
  /** Fineness of each rock: 20 × (fineness + 1)² triangles. */
  fineness: number;
  /** Width of each map of the world, in points. */
  mapWidth: number;
  maps: number;
  /** Steps taken through the air for every point of the picture. */
  airSteps: number;
  shadowSize: number;
}

export const LOADS: readonly Load[] = [
  { name: 'Light', rocks: 60, fineness: 7, mapWidth: 2048, maps: 1, airSteps: 6, shadowSize: 1024 },
  { name: 'Middle', rocks: 250, fineness: 9, mapWidth: 4096, maps: 1, airSteps: 12, shadowSize: 2048 },
  { name: 'Heavy', rocks: 700, fineness: 11, mapWidth: 4096, maps: 2, airSteps: 24, shadowSize: 4096 },
];

const SUN = new Vector3(-0.75, 0.4, 0.55).normalize();
const WORLD = new Vector3(6, -5, -30);
const WORLD_RADIUS = 14;
const AIR_RADIUS = 14.7;

const NOISE = /* glsl */ `
  float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`;

/** Paints an invented world map on the graphics hardware itself. Colour in rgb, height in a. */
function paintMap(renderer: WebGLRenderer, width: number, seed: number): WebGLRenderTarget {
  const target = new WebGLRenderTarget(width, width / 2, {
    generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter,
    wrapS: RepeatWrapping, depthBuffer: false, anisotropy: 4,
  });
  const material = new ShaderMaterial({
    uniforms: { seed: { value: seed } },
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */ `varying vec2 at; uniform float seed; ${NOISE}
      void main() {
        float a = at.x * 6.2831853, b = (at.y - .5) * 3.14159265;
        vec3 p = vec3(cos(b) * cos(a), sin(b), cos(b) * sin(a)) * 3. + seed;
        float h = 0., size = .5;
        for (int i = 0; i < 7; i++) { h += size * noise(p); p *= 2.07; size *= .5; }
        vec3 colour = mix(vec3(.20, .08, .05), vec3(.72, .42, .26), smoothstep(.3, .7, h));
        gl_FragColor = vec4(colour, h);
      }`,
    depthTest: false,
  });
  const sheet = new Mesh(new PlaneGeometry(2, 2), material);
  sheet.frustumCulled = false;
  const scene = new Scene().add(sheet);
  renderer.setRenderTarget(target);
  renderer.render(scene, new OrthographicCamera());
  renderer.setRenderTarget(null);
  sheet.geometry.dispose();
  material.dispose();
  return target;
}

const SURFACE_VERTEX = /* glsl */ `varying vec2 at; varying vec3 normalW; varying vec3 placeW;
  void main() {
    at = uv; normalW = normalize(mat3(modelMatrix) * normal);
    vec4 place = modelMatrix * vec4(position, 1.); placeW = place.xyz;
    gl_Position = projectionMatrix * viewMatrix * place;
  }`;

function buildWorld(maps: WebGLRenderTarget[]): Mesh {
  const material = new ShaderMaterial({
    uniforms: { first: { value: maps[0]?.texture }, second: { value: maps.at(-1)?.texture }, sun: { value: SUN } },
    vertexShader: SURFACE_VERTEX,
    fragmentShader: /* glsl */ `varying vec2 at; varying vec3 normalW; varying vec3 placeW;
      uniform sampler2D first, second; uniform vec3 sun;
      void main() {
        vec4 ground = mix(texture2D(first, at), texture2D(second, at * vec2(8., 4.)), .35);
        vec3 dx = dFdx(placeW), dy = dFdy(placeW);
        vec3 r1 = cross(dy, normalW), r2 = cross(normalW, dx);
        vec3 slope = (r1 * dFdx(ground.a) + r2 * dFdy(ground.a)) / max(abs(dot(dx, r1)), 1e-6);
        float light = max(dot(normalize(normalW - slope * .5), sun), 0.);
        gl_FragColor = vec4(ground.rgb * light * 1.8, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const world = new Mesh(new SphereGeometry(WORLD_RADIUS, 192, 96), material);
  world.position.copy(WORLD);
  return world;
}

function buildAir(steps: number): Mesh {
  const material = new ShaderMaterial({
    defines: { STEPS: steps },
    uniforms: { sun: { value: SUN }, middle: { value: WORLD } },
    vertexShader: SURFACE_VERTEX,
    fragmentShader: /* glsl */ `varying vec3 placeW; uniform vec3 sun, middle;
      const float R = ${WORLD_RADIUS.toFixed(2)}, A = ${AIR_RADIUS.toFixed(2)};
      void main() {
        vec3 o = cameraPosition - middle, d = normalize(placeW - cameraPosition);
        float b = dot(o, d), near = dot(o, o) - b * b;
        float half1 = sqrt(max(A * A - near, 0.)), start = -b - half1, end = -b + half1;
        if (near < R * R) end = -b - sqrt(R * R - near);
        float pace = (end - start) / float(STEPS), sum = 0.;
        for (int i = 0; i < STEPS; i++) {
          vec3 p = o + d * (start + pace * (float(i) + .5));
          float up = length(p);
          sum += exp(-(up - R) / .16) * smoothstep(-.15, .35, dot(p / up, sun)) * pace;
        }
        gl_FragColor = vec4(vec3(.62, .36, .24) * (1. - exp(-sum * .7)), 1.);
      }`,
    transparent: true, blending: AdditiveBlending, depthWrite: false,
  });
  const air = new Mesh(new SphereGeometry(AIR_RADIUS, 96, 48), material);
  air.position.copy(WORLD);
  return air;
}

function rockShape(fineness: number): IcosahedronGeometry {
  const shape = new IcosahedronGeometry(1, fineness);
  const places = shape.getAttribute('position');
  for (let i = 0; i < places.count; i++) {
    const x = places.getX(i), y = places.getY(i), z = places.getZ(i);
    const k = 1 + 0.16 * Math.sin(3 * x + 1) * Math.cos(4 * y) + 0.07 * Math.sin(9 * z + 5 * x);
    places.setXYZ(i, x * k, y * k * 0.8, z * k);
  }
  shape.computeVertexNormals();
  return shape;
}

export interface Trial {
  scene: Scene;
  camera: PerspectiveCamera;
  triangles: number;
  /** Bytes of maps, shapes and shadows handed to the graphics hardware. Computed, not measured. */
  graphicsBytes: number;
  turn(time: number): void;
  dispose(): void;
}

export function buildTrial(renderer: WebGLRenderer, load: Load): Trial {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  scene.background = new Color(0x000000);

  const sun = new DirectionalLight(0xffffff, 3);
  sun.position.copy(SUN).multiplyScalar(40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(load.shadowSize, load.shadowSize);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 90 });
  scene.add(sun);

  const maps = Array.from({ length: load.maps }, (_, i) => paintMap(renderer, load.mapWidth, 5 + i * 9));
  const world = buildWorld(maps);
  const air = buildAir(load.airSteps);
  scene.add(world, air);

  const shape = rockShape(load.fineness);
  const stone = new MeshStandardMaterial({ color: 0x8d8780, roughness: 0.95 });
  const rocks: Mesh[] = [];
  for (let i = 0; i < load.rocks; i++) {
    const rock = new Mesh(shape, stone);
    // Scattered evenly by fixed fractions, not by chance, so every computer draws the same scene.
    const across = ((i * 0.8191725) % 1) * 2 - 1;
    const down = ((i * 0.6710436) % 1) * 2 - 1;
    rock.position.set(across * 9, down * 5, -((i * 0.5497005) % 1) * 9);
    rock.scale.setScalar(0.12 + 0.3 * ((i * 0.3247180) % 1));
    rock.castShadow = rock.receiveShadow = true;
    rock.frustumCulled = false; // every rock is counted, whatever the shape of the window
    rocks.push(rock);
    scene.add(rock);
  }

  const camera = new PerspectiveCamera(45, 1, 0.1, 200);
  camera.position.z = 14;

  const rockTriangles = 20 * (load.fineness + 1) ** 2;
  const shapeBytes = [shape, world.geometry, air.geometry].reduce((sum, geometry) =>
    sum + Object.values(geometry.attributes).reduce((s, a) => s + a.array.byteLength, 0)
    + (geometry.index?.array.byteLength ?? 0), 0);
  // Four bytes a point; the smaller copies kept for distant views add a third.
  const mapBytes = load.maps * load.mapWidth * (load.mapWidth / 2) * 4 * (4 / 3);

  return {
    scene, camera,
    triangles: rockTriangles * load.rocks,
    graphicsBytes: shapeBytes + mapBytes + load.shadowSize ** 2 * 4,
    turn(time) {
      world.rotation.y = time * 0.03;
      rocks.forEach((rock, i) => rock.rotation.set(time * 0.2 + i, time * 0.15 + i * 2, 0));
    },
    dispose() {
      maps.forEach((map) => map.dispose());
      shape.dispose();
      stone.dispose();
      for (const part of [world, air]) {
        part.geometry.dispose();
        (part.material as ShaderMaterial).dispose();
      }
      sun.dispose();
    },
  };
}
