// Shapes and noise used by every view of the sky.
// R size of the picture · C centre of the world, in its own radii · L direction of the Sun · ax its axis
// at colour of its air · sp place of the ship · spin turn of the ring · fade, ring, night, gain: how the world looks
// px angle of one point · tw turn of the world · tm time · sa, sb attitude of the ship · foc length of the lens
// Y, Q attitude of the camera · A map · D heights or city lights · M Milky Way
uniform vec2 R;
uniform vec3 C, L, ax, at, sp;
uniform float spin, fade, ring, night, px, tw, tm, sa, sb, gain, foc;
uniform mat3 Y, Q;
uniform sampler2D A, M, D;
out vec4 F;
#define PI 3.14159265
float h11(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float h31(vec3 p) {
  p = fract(p * .1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
vec2 h22(vec2 p) { return vec2(h21(p), h21(p + 71.7)); }
float n2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y);
}
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x),
                 mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x),
                 mix(h31(i + vec3(0, 1, 1)), h31(i + 1.), f.x), f.y),
             f.z);
}
float fbm(vec3 p) {
  float a = .5, s = 0.;
  for (int i = 0; i < 7; i++) {
    s += a * n3(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    a *= .5;
  }
  return s;
}
float fbm2(vec2 p, int o) {
  float a = .5, s = 0.;
  for (int i = 0; i < o; i++) {
    s += a * n2(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    a *= .5;
  }
  return s;
}
float smin(float a, float b, float k) {
  float h = clamp(.5 + .5 * (b - a) / k, 0., 1.);
  return mix(b, a, h) - k * h * (1. - h);
}
float cap(vec3 p, vec3 a, vec3 b, float r1, float r2) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.);
  return length(pa - ba * h) - mix(r1, r2, h);
}
float box(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r;
}
float cylX(vec3 p, float r, float h) {
  vec2 d = abs(vec2(length(p.yz), p.x)) - vec2(r, h);
  return min(max(d.x, d.y), 0.) + length(max(d, 0.));
}
float cylY(vec3 p, float r, float h) { return cylX(p.yxz, r, h); }
float ell(vec3 p, vec3 r) {
  float k = length(p / r);
  return k * (k - 1.) / length(p / (r * r));
}
mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
vec2 U(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }