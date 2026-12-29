// The Insaloft Spravel, in metres. Each part returns its distance and the number of its material.
vec2 thing(vec3 p) {
  float R0 = 21.;
  float rr = length(p.yz);
  float an = atan(p.z, p.y) + spin;
  vec2 q = abs(vec2(rr - R0, p.x)) - vec2(1.55, 2.);
  float ring = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .35;
  float seg = PI / 12.;
  float a2 = mod(an + seg * .5, seg) - seg * .5;
  float groove = max(ring - .05, abs(a2 * rr) - .12);
  vec2 r = vec2(max(ring, -(abs(a2 * rr) - .05) * 1.), 20);
  r = vec2(ring, 20);
  r = U(r, vec2(groove, 21));
  float a3 = mod(an + seg * .25, seg * .5) - seg * .25;
  float win = max(max(ring - .03, abs(a3 * rr) - .75), abs(rr - R0 + .1) - .42);
  if (abs(p.x) > 1.5) r = U(r, vec2(win, 24));
  float a4 = mod(an + PI / 4., PI / 2.) - PI / 4.;
  vec3 s = vec3(p.x, rr * cos(a4), rr * sin(a4));
  float sp = max(length(s.xz) - .85, abs(s.y - 11.) - 9.6);
  r = U(r, vec2(sp, 20));
  for (int i = 0; i < 2; i++) {
    float sg = i == 0 ? 1. : -1.;
    vec3 t = s - vec3(sg * 1.5, 0, 0);
    r = U(r, vec2(max(length(t.xz) - .09, abs(s.y - 11.) - 9.6), 21));
  }
  r = U(r, vec2(cylX(p - vec3(0, 0, 0), 3.4, 3.2) - .25, 20));
  r = U(r, vec2(cylX(p - vec3(13, 0, 0), 2.3, 10.) - .2, 20));
  r = U(r, vec2(cylX(p - vec3(8, 0, 0), 2.56, .35), 25));
  r = U(r, vec2(cylX(p - vec3(18, 0, 0), 2.56, .25), 21));
  float nx = clamp((p.x - 22.8) / 8., 0., 1.);
  float nose = max((length(p.yz) - 2.5 * sqrt(max(1. - nx * nx * .96, 0.))) * .72, 22.4 - p.x);
  nose = max(nose, p.x - 31.);
  r = U(r, vec2(nose, 20));
  r = U(r, vec2(max(nose - .05, max(abs(p.x - 26.2) - .62, -p.y + .1)), 7));
  r = U(r, vec2(max(nose - .04, abs(p.x - 23.1) - .1), 25));
  // spine: slim truss, seen between the tanks
  vec3 t = p - vec3(-19, 0, 0);
  float tl = 1e3;
  for (int i = 0; i < 4; i++) {
    float a = PI / 4. + float(i) * PI / 2.;
    tl = min(tl, cylX(t - vec3(0, cos(a), sin(a)) * 1.15, .12, 17.));
  }
  r = U(r, vec2(tl, 21));
  r = U(r, vec2(cylX(t, .62, 17.), 20));
  // four long tanks laid along the spine
  float a5 = atan(p.z, p.y);
  float ra = length(p.yz);
  a5 = mod(a5, PI / 2.) - PI / 4.;
  vec3 u = vec3(p.x, ra * cos(a5) - 2.75, ra * sin(a5));
  float tk = cap(u, vec3(-8.2, 0, 0), vec3(-26., 0, 0), 1.72, 1.72);
  r = U(r, vec2(tk, 20));
  r = U(r, vec2(max(tk - .07, abs(abs(p.x + 17.) - 6.2) - .42), 21));
  r = U(r, vec2(max(tk - .06, abs(p.x + 17.) - .22), 25));
  // collars that hold them
  r = U(r, vec2(max(max(ra - 4.75, 3.9 - ra), abs(abs(p.x + 17.) - 7.6) - .22), 21));
  // shield, swept radiators, engine
  float sx = p.x + 31.;
  float cone = max((ra - mix(4.4, 1.5, smoothstep(2.2, -2.4, sx))) * .8, abs(sx) - 2.2) - .1;
  r = U(r, vec2(cone, 20));
  r = U(r, vec2(max(cone - .05, abs(sx - 1.7) - .3), 21));
  vec3 f = vec3(p.x + 35.5 + .42 * (abs(p.z) - 2.), p.y, abs(p.z) - 9.2);
  r = U(r, vec2(box(f, vec3(3.1 - .13 * f.z, .07, 7.4), .04) * .8, 23));
  r = U(r, vec2(box(f - vec3(3.1 - .13 * f.z, 0, 0), vec3(.14, .13, 7.4), .05) * .8, 21));
  r = U(r, vec2(cylX(p - vec3(-36, 0, 0), 1.5, 3.4) - .15, 21));
  float ex = p.x + 42.;
  float bell = abs(ra - (.75 + 2.05 * sqrt(clamp(.5 - ex / 5.2, 0., 1.)))) - .09;
  bell = max(bell * .75, abs(ex) - 2.6);
  r = U(r, vec2(bell, 21));
  return r;
}