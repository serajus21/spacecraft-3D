// The five vehicle families upon their deck, in metres. VH chooses one.
vec2 wheel(vec3 p, float r) {
  float d = max(abs(length(p.yz) - r + .07) - .07, abs(p.x) - .13);
  vec2 q = vec2(d, 21);
  float a = atan(p.z, p.y);
  float k = mod(a, PI / 3.) - PI / 6.;
  float rr = length(p.yz);
  q = U(q, vec2(max(max(abs(rr * sin(k)) - .025, rr - r + .05), abs(p.x) - .05), 20));
  return U(q, vec2(length(p) - .09, 25));
}
vec2 rover(vec3 p) {
  vec2 r = vec2(box(p - vec3(0, 1.55, -.15), vec3(.95, .72, 1.7), .38), 20);
  r = U(r, vec2(box(p - vec3(0, 1.78, -1.72), vec3(.72, .36, .24), .16), 7));
  r = U(r, vec2(box(vec3(abs(p.x) - .93, p.y - 1.8, p.z + .6), vec3(.05, .24, .42), .05), 7));
  r = U(r, vec2(box(p - vec3(0, .86, -.1), vec3(.8, .13, 1.95), .08), 21));
  r = U(r, vec2(box(vec3(abs(p.x) - .96, p.y - 1.4, p.z - .55), vec3(.03, .045, .8), .02), 25));
  for (int i = 0; i < 3; i++) {
    vec3 q = vec3(abs(p.x) - 1.2, p.y - .5, p.z + 1.5 - float(i) * 1.45);
    r = U(r, wheel(q, .5));
    r = U(r, vec2(cap(q, vec3(0), vec3(-.4, .36, 0), .05, .06), 21));
  }
  r = U(r, vec2(cylY(p - vec3(.5, 2.7, .9), .03, .55), 21));
  r = U(r, vec2(box(p - vec3(.5, 3.2, .85), vec3(.17, .1, .1), .04), 20));
  r = U(r, vec2(box(p - vec3(0, 2.36, .5), vec3(.85, .03, .8), .02), 23));
  r = U(r, vec2(cylX((p - vec3(0, 1.5, 1.62)).zxy, .45, .18), 21));
  return r;
}
vec2 heli(vec3 p) {
  vec2 r = vec2(box(p - vec3(0, 1.25, 0), vec3(.55, .42, .75), .24), 20);
  r = U(r, vec2(box(p - vec3(0, 1.32, -.68), vec3(.4, .24, .15), .12), 7));
  r = U(r, vec2(cylY(p - vec3(0, 2.1, 0), .05, .75), 21));
  for (int i = 0; i < 2; i++) {
    vec3 q = p - vec3(0, 2.35 + .42 * float(i), 0);
    q.xz = rot(i == 0 ? .45 : -.75) * q.xz;
    q.xy = rot(.02) * q.xy;
    r = U(r, vec2(box(q, vec3(2.55, .018, .16 - .06 * abs(q.x) / 2.5), .012), i == 0 ? 21. : 21.));
    r = U(r, vec2(box(vec3(abs(q.x) - 2.4, q.yz), vec3(.15, .024, .10), .012), 25));
    r = U(r, vec2(cylY(q, .14, .07), 20));
  }
  r = U(r, vec2(box(p - vec3(0, 3.0, 0), vec3(.5, .02, .35), .01), 23));
  vec3 q = vec3(abs(p.x), p.y, abs(p.z));
  r = U(r, vec2(cap(q, vec3(.4, 1., .5), vec3(1.05, .08, 1.05), .035, .028), 21));
  r = U(r, vec2(ell(q - vec3(1.05, .05, 1.05), vec3(.12, .05, .12)), 21));
  r = U(r, vec2(box(p - vec3(0, .98, 0), vec3(.57, .03, .77), .02), 25));
  return r;
}
vec2 aero(vec3 p) {
  vec3 q = p - vec3(0, 3.55, 0);
  float a = atan(q.z, q.x);
  float ra = length(q);
  float d = ell(q, vec3(2.3, 1.35, 1.5));
  d += .02 * abs(sin(atan(q.z, q.y) * 7.));
  vec2 r = vec2(d * .8, 20);
  r = U(r, vec2(max(d * .8 - .02, abs(q.x - .0) - .12), 25));
  r = U(r, vec2(box(p - vec3(0, 1.15, 0), vec3(1.05, .42, .5), .26), 20));
  r = U(r, vec2(box(p - vec3(-.35, 1.25, -.42), vec3(.5, .18, .12), .1), 7));
  vec3 s = vec3(abs(p.x), p.y, abs(p.z));
  r = U(r, vec2(cap(s, vec3(.8, 1.5, .35), vec3(1.15, 2.5, .7), .02, .02), 21));
  r = U(r, vec2(cylX(s - vec3(1.4, 1.2, 0), .34, .12), 21));
  r = U(r, vec2(cylX(s - vec3(1.4, 1.2, 0), .24, .14), 20));
  return r;
}
vec2 hop(vec3 p) {
  vec2 r = vec2(length(p - vec3(0, 1.75, 0)) - .92, 20);
  float an = atan(p.z, p.x), ra = length(p.xz);
  r = U(r, vec2(ell(p - vec3(-.1, 1.95, -.42), vec3(.72, .55, .62)), 7));
  r = U(r, vec2(max(length(p.xz) - 1.0, abs(p.y - 1.25) - .09) - .02, 25));
  float a3 = mod(an + PI / 3., 2. * PI / 3.) - PI / 3.;
  vec3 g = vec3(ra * cos(a3), p.y, ra * sin(a3));
  r = U(r, vec2(cap(g, vec3(.8, 1.3, 0), vec3(1.45, .9, 0), .06, .05), 21));
  r = U(r, vec2(cap(g, vec3(1.45, .9, 0), vec3(1.7, .12, 0), .05, .04), 21));
  r = U(r, vec2(cylY(g - vec3(1.7, .08, 0), .24, .05) - .02, 22));
  r = U(r, vec2(cap(g, vec3(1.7, .1, 0), vec3(1.7, -.02, 0), .03, .02), 21));
  vec3 q = vec3(abs(p.x) - 1.0, p.y - 1.8, p.z - .2);
  r = U(r, vec2(box(q, vec3(.14, .2, .2), .05), 21));
  r = U(r, vec2(cylY(p - vec3(.3, 2.9, .3), .018, .4), 21));
  return r;
}
vec2 land(vec3 p) {
  vec2 r = vec2(1e3, 0);
  p *= 1.45;
  p.y += .0;
  float an = atan(p.z, p.x), ra = length(p.xz);
  float a8 = mod(an + PI / 8., PI / 4.) - PI / 8.;
  vec3 o = vec3(ra * cos(a8), p.y, ra * sin(a8));
  r = U(r, vec2(max(o.x - 2.1, abs(p.y - 2.1) - .62) - .03, 22));
  r = U(r, vec2(box(p - vec3(0, 3.75, 0), vec3(1.25, 1.0, 1.15), .35), 20));
  r = U(r, vec2(cylX((p - vec3(0, 3.9, -.95)).zxy, .82, .35) - .06, 20));
  r = U(r, vec2(box(p - vec3(-.42, 4.2, -1.35), vec3(.24, .2, .06), .05), 7));
  r = U(r, vec2(box(p - vec3(.42, 4.2, -1.35), vec3(.24, .2, .06), .05), 7));
  r = U(r, vec2(box(p - vec3(0, 3.35, -1.33), vec3(.38, .42, .05), .05), 21));
  r = U(r, vec2(max(o.x - 2.13, abs(p.y - 2.62) - .05), 25));
  r = U(r, vec2(cylY(p - vec3(0, 4.95, 0), .5, .18), 21));
  float a4 = mod(an, PI / 2.) - PI / 4.;
  vec3 g = vec3(ra * cos(a4), p.y, ra * sin(a4));
  r = U(r, vec2(cap(g, vec3(1.8, 2.5, 0), vec3(3.3, .2, 0), .09, .08), 20));
  r = U(r, vec2(cap(vec3(g.xy, abs(g.z)), vec3(1.7, 1.55, .7), vec3(2.9, .75, 0), .05, .05), 21));
  r = U(r, vec2(cylY(g - vec3(3.35, .1, 0), .46, .06) - .02, 22));
  r = U(r,
        vec2(max(abs(length(p.xz) - (.42 + .4 * smoothstep(1.5, .7, p.y))) - .04, abs(p.y - 1.1) - .4), 21));
  r.x /= 1.45;
  return r;
}
uniform int VH;
vec2 thing(vec3 p) {
  vec2 r = VH == 0 ? land(p) : VH == 1 ? rover(p) : VH == 2 ? heli(p) : VH == 3 ? aero(p) : hop(p);
  float q = length(p.xz);
  r = U(r, vec2(max(q - 3.9, abs(p.y + .12) - .10) - .015, 26));
  r = U(r, vec2(max(abs(q - 3.9) - .035, abs(p.y + .03) - .03), 27));
  return r;
}