// One point of the picture: sky, world, air, rings, Sun, and then whatever thing() describes.
vec3 matc(float m) {
  int i = int(m + .5);
  if (i == 1) return vec3(.13, .21, .33);
  if (i == 2) return vec3(.36, .2, .12);
  if (i == 3) return vec3(.022, .018, .016);
  if (i == 4) return vec3(.7);
  if (i == 5) return vec3(.8, .79, .77);
  if (i == 6) return vec3(.74, .74, .74);
  if (i == 7) return vec3(.05, .045, .04);
  if (i == 8) return vec3(.86, .17, .035);
  if (i == 9) return vec3(.09, .095, .105);
  if (i == 20) return vec3(.72, .72, .71);
  if (i == 21) return vec3(.13, .135, .15);
  if (i == 22) return vec3(.62, .38, .12);
  if (i == 23) return vec3(.8, .8, .78);
  if (i == 24) return vec3(.9, .72, .45);
  if (i == 25) return vec3(.86, .17, .035);
  return vec3(.5);
}

vec4 eq(sampler2D s, vec3 n, float l) {
  return textureLod(s, vec2(atan(n.x, n.z) / (2. * PI) + .5, asin(clamp(n.y, -1., 1.)) / PI + .5), l);
}
float rd1(float x) {
  if (x < 1.24 || x > 2.27) return 0.;
  float d = .55 + .45 * n2(vec2(x * 90., 1.));
  d *= mix(.18, 1., smoothstep(1.48, 1.56, x)) *
       (1. - .95 * smoothstep(1.945, 1.955, x) * smoothstep(2.03, 2.02, x)) * smoothstep(1.24, 1.27, x) *
       smoothstep(2.27, 2.262, x);
  return d;
}
vec3 dirS(vec3 p) {
  p.xz = rot(sa) * p.xz;
  p.xy = rot(sb) * p.xy;
  return p;
}
void main() {
  vec2 uv = (2. * gl_FragCoord.xy - R) / R.y;
  vec3 d = normalize(vec3(uv, foc));
  d = Q * d;
  vec3 mk = eq(M, Y * d, 0.).rgb;
  vec3 col = mk * mk * .42;
  float al = 0.;
  float sd = max(dot(d, L), 0.);
  float vis = 1.;
  float b = dot(C, d), q = dot(C, C) - 1., h = b * b - q;
  float cl = sqrt(max(dot(C, C) - b * b, 0.));
  float T = 1e9;
  vec3 pc = vec3(0);
  float pa = 0.;
  if (h > 0. && b > 0.) {
    T = b - sqrt(h);
    vec3 n = normalize(d * T - C);
    float mu = max(dot(n, -d), 0.), sl = dot(n, L);
    vec3 u = normalize(cross(vec3(0, 0, 1), ax)), w = cross(ax, u);
    vec3 m = vec3(dot(n, u), dot(n, ax), dot(n, w));
    float s = sin(tw), c = cos(tw);
    m.xz = vec2(c * m.x + s * m.z, -s * m.x + c * m.z);
    float lod = log2(max(T * px / max(mu, .12) * float(textureSize(A, 0).x) / 6.283, 1.));
    vec4 t = vec4(eq(A, m, lod).rgb, eq(D, m, max(lod - 1., 0.)).r);
    vec3 a = t.rgb * t.rgb;
    float near = smoothstep(1.2, .2, T);
    if (near > 0.) a *= mix(1., .72 + .36 * n3(m * 90.) + .20 * n3(m * 230.), near * .7);
    float bs = sl;
    if (night < .5) {
      vec2 e = normalize(vec2(m.z, -m.x) + 1e-5);
      vec3 ev = u * (c * e.x - s * e.y) + w * (s * e.x + c * e.y);
      bs = sl - (t.a - .502) * 3.2 * dot(L, ev);
    }
    float df = smoothstep(-.04, .18, sl) * max(bs, 0.);
    if (ring > .5) {
      float tt = dot(-n, ax) / dot(L, ax);
      if (tt > 0.) df *= 1. - .8 * rd1(length(n + L * tt));
    }
    pc = a * (df * gain + .004);
    pc *= mix(vec3(1), vec3(1.25, .72, .45), smoothstep(.22, .0, sl) * step(.01, at.b + at.r) * .6);
    pc += night * t.a * vec3(1., .62, .27) * smoothstep(.04, -.12, sl) * 1.5 * mu;
    float rim = pow(1. - mu, 3.2);
    pc = mix(pc, at * (max(sl, 0.) * 1.25 + .35 * smoothstep(-.22, .12, sl)),
             clamp(rim * .9 * step(.01, dot(at, vec3(1))), 0., 1.));
    pa = 1.;
    vis = 0.;
  } else if (b > 0. && dot(at, vec3(1)) > .01) {
    vec3 n = normalize(d * b - C);
    float e = (cl - 1.);
    float g = exp(-e * 46.) + .22 * exp(-e * 13.);
    float sl = dot(n, L);
    float fw = 1. + 3. * pow(sd, 10.);
    vec3 tint = mix(vec3(1.2, .55, .25), at, smoothstep(-.12, .22, sl));
    pc = tint * g * smoothstep(-.32, .35, sl) * .95 * fw;
    pa = clamp(g, 0., 1.) * .8;
  }
  pc *= fade;
  pa *= fade;
  vis = mix(1., vis, fade);
  col = col * (1. - pa) + pc;
  al = pa;
  if (ring > .5) {
    float t = dot(C, ax) / dot(d, ax);
    if (t > 0. && t < T) {
      vec3 p = d * t - C;
      float x = length(p), o = rd1(x) * fade;
      if (o > 0.) {
        float bb = dot(p, L);
        float sh = bb < 0. ? smoothstep(.985, 1.015, length(p - L * bb)) : 1.;
        float ph = .55 + .45 * abs(dot(L, ax)) * 2.;
        col = mix(col, mix(vec3(.62, .52, .40), vec3(.95, .87, .74), n2(vec2(x * 40., 2.))) * sh * ph + .003,
                  o * .95);
        al = max(al, o * .95);
        vis *= 1. - o * .9;
      }
    }
  }
  float ang = acos(min(sd, 1.));
  vec3 sun =
      vec3(1., .95, .86) * (smoothstep(.0125, .0085, ang) * 9. + .045 / (ang * 9. + .05) * exp(-ang * 3.));
  sun += vec3(1., .75, .5) * .16 * exp(-ang * 5.);
  float edge = smoothstep(-.05, .02, length(cross(C, L)) - 1.);
  if (dot(C, L) < 0.) edge = 1.;
  col += sun * vis + vec3(1., .72, .45) * .20 * exp(-ang * 4.) * edge * (1. - vis);
#if KIND == 0
  vec3 mc = vec3(-8., 0, 0);
  float br = 42., k0 = .0007, s0 = .4, s1 = .25, s2 = 45.;
#else
  vec3 mc = vec3(0, 2.1, 0);
  float br = 4.7, k0 = .0009, s0 = .03, s1 = .02, s2 = 6.;
#endif
  vec3 o = dirS(-sp), r = dirS(d);
  float sb2 = dot(mc - o, r), sq = dot(o - mc, o - mc) - br * br, sh2 = sb2 * sb2 - sq;
  if (sh2 > 0. && sb2 > 0.) {
    float t = sb2 - sqrt(sh2), te = sb2 + sqrt(sh2);
    t = max(t, .1);
    vec2 k = vec2(1e3, 0);
    for (int i = 0; i < 90; i++) {
      k = thing(o + r * t);
      if (k.x < k0 * t || t > te) break;
      t += k.x * .85;
    }
    if (t < te && k.x < k0 * t * 4.) {
      vec3 p = o + r * t;
      float e = .0009 * t;
      vec2 z = vec2(1, -1);
      vec3 n = normalize(z.xyy * thing(p + z.xyy * e).x + z.yyx * thing(p + z.yyx * e).x +
                         z.yxy * thing(p + z.yxy * e).x + z.xxx * thing(p + z.xxx * e).x);
      vec3 l = dirS(L);
      float s = 1., v = s0;
      for (int i = 0; i < 24; i++) {
        float g = thing(p + l * v).x;
        s = min(s, 10. * g / v);
        if (g < s0 * .02) {
          s = 0.;
          break;
        }
        v += max(g, s1);
        if (v > s2) break;
      }
      s = clamp(s, 0., 1.);
      vec3 a = k.y > 26.5 ? vec3(1.) : k.y > 25.5 ? vec3(.055, .058, .065) : matc(k.y);
#if KIND == 0
      if (k.y > 19.5 && k.y < 20.5) {
        float g = atan(p.z, p.y);
        a *= .90 + .10 * step(.45, fract(p.x * .42 + floor(g * 2.55) * .37));
        a *= 1. - .35 * step(.965, fract(p.x * .42));
      }
#endif
      float df = max(dot(n, l), 0.) * s;
      vec3 pd = dirS(normalize(C));
      float amt = clamp(1.6 / dot(C, C), 0., 1.) * max(dot(normalize(-C), L) * .6 + .5, .12) * fade;
      vec3 c = a * (df * vec3(1.42, 1.36, 1.26) + vec3(.055, .062, .078) * (KIND == 1 ? 1.6 : 1.) +
                    max(dot(n, pd) * .6 + .4, 0.) * amt * (at * .55 + .12));
      c += pow(max(dot(n, normalize(l - r)), 0.), 36.) * df * (k.y > 6.5 && k.y < 7.5 ? 1.2 : .35);
      c += pow(1. - max(dot(n, -r), 0.), 4.) * pow(sd, 6.) * vec3(1., .85, .65) * .5 * s;
      if (k.y > 6.5 && k.y < 7.5) c += smoothstep(.0, .9, reflect(r, n).y) * vec3(.05, .06, .075);
      if (k.y > 23.5 && k.y < 24.5) c = vec3(1.45, .98, .52);
      if (k.y > 26.5) c = vec3(.94, .33, .18) * 1.1;
      col = c;
      al = 1.;
    }
  }
  col = pow(aces(col), vec3(1. / 2.2));
  vec2 g = gl_FragCoord.xy / R;
  col += (h21(gl_FragCoord.xy + fract(tm) * 61.) - .5) / 200.;
  F = vec4(col, clamp(al, 0., 1.));
}