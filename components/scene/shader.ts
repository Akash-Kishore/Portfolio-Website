export const vertex = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

/**
 * Lays the painted layers over one another the way real watercolour works: each one takes light away from the paper.
 * `uDraw` runs the pen, `uPaint` lets the colour bleed out from the planet.
 */
export const fragment = `#version 300 es
precision highp float;
uniform vec2 uSize, uMouse, uArt; uniform float uDpr, uT, uDraw, uPaint, uDark, uScroll, uS;
uniform vec3 uPlanet; uniform vec4 uQuiet, uMoon[5]; uniform vec3 uInk[5]; uniform float uShow[5]; uniform vec4 uLast;
uniform sampler2D sky, skyInk, planet, planetInk, orbitInk, mountains, mountainsInk, hill, hillInk, front, frontInk, cloud, grain;
out vec4 result;

const vec3 PAPER = vec3(.965, .95, .93), NIGHT = vec3(.115, .098, .098);
const float SOFTEN = .24; // 0 is full strength, 1 is blank paper
vec3 col, gold; float pen = 0., k = 1.;

float inside(vec2 u){ vec2 s = step(vec2(0.), u) * step(u, vec2(1.)); return s.x * s.y; }
void paint(sampler2D t, vec2 u){
  vec4 c = texture(t, u) * inside(u);
  col = mix(col, PAPER, c.a * k) * pow(1. - c.rgb, vec3(k));
  pen *= 1. - c.a * .94;
}
void draw(sampler2D t, vec2 u, float amount){
  vec4 c = texture(t, u) * inside(u);
  float a = c.a * smoothstep(-.01, .025, uDraw * 1.04 - c.r) * amount;
  col = mix(col, gold, a);
  pen = max(pen, a);
}
vec3 soft(vec3 b, float s){ return s < .5 ? b - (1. - 2. * s) * b * (1. - b) : b + (2. * s - 1.) * (sqrt(b) - b); }

void main(){
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  float n = texture(cloud, p / 880.).r, g = texture(grain, p / 420.).r;

  // Paint reaches each point later the further it is from the planet, along an uneven front.
  float far = distance(p, uPlanet.xy) / length(uSize), late = far * .9 + (n - .3) * .75;
  float wet = smoothstep(0., .09, uPaint * 1.65 - late);
  k = smoothstep(0., .55, uPaint * 2.1 - late);

  gold = mix(vec3(.55, .36, .11), vec3(.86, .67, .34), .5 + .5 * sin(p.x * .011 + p.y * .007 + uT * .5 + uMouse.x * 2.5));
  col = PAPER;

  // Sky. Its stars keep clear of the words.
  vec2 q = p + uMouse * vec2(5., 3.);
  col *= pow(1. - texture(sky, vec2(q.x / uSize.x * .94 + .03, q.y / uSize.y * .94)).rgb, vec3(k * 1.25));
  vec2 e = smoothstep(uQuiet.xy - 40., uQuiet.xy + 10., p) * smoothstep(uQuiet.zw + 40., uQuiet.zw - 10., p);
  float open = 1. - e.x * e.y;
  float sw = max(uSize.x, uSize.y * 1.25);
  vec2 su = vec2((q.x - (uSize.x - sw) * .5) / sw, (q.y - uScroll * 60.) / (sw * .625));
  draw(skyInk, su, open * (.62 + .38 * sin(uT * 1.3 + n * 60.)));

  // A comet now and then: one quick stroke of the same gold.
  float ct = mod(uT, 13.) / 2.2, cw = 1. - step(1., ct);
  vec2 a0 = vec2(uSize.x * .44, uSize.y * .05), a1 = vec2(uSize.x * 1.05, uSize.y * .27), dir = normalize(a1 - a0);
  vec2 head = mix(a0, a1, ct), v = p - head;
  float along = -dot(v, dir), side = abs(dot(v, vec2(-dir.y, dir.x)));
  float tail = step(0., along) * smoothstep(240., 0., along) * smoothstep(2.6, .6, side + along * .007) * smoothstep(.3, .6, g + .25 - along / 700.);
  float com = cw * max(tail, smoothstep(5., 2., length(v))) * smoothstep(1., .75, ct) * k * open;
  col = mix(col, gold, com);

  // The planet, its orbit, and five small moons in the projects' colours.
  vec2 d = p - uPlanet.xy, pu = d / uPlanet.z;
  vec2 pi = pu / 4.6 + .5, oi = pu / 4.14 + .5;
  draw(orbitInk, oi, open);
  for (int i = 0; i < 5; i++) if (uMoon[i].w < 0.) {
    vec2 m = (p - uMoon[i].xy) / uMoon[i].z; float r = length(m) + (n - .5) * .3, c = smoothstep(1., .9, r) * uShow[i];
    col = mix(col, PAPER, c * k) * exp(-c * k * (.75 + .7 * smoothstep(.5, 1., r) + (g - .5)) * -log(uInk[i]));
  }
  paint(planet, d / (uPlanet.z * 2.558) + .5);
  draw(planetInk, pi, 1.);
  float disc = smoothstep(1.02, 1., length(pu));
  draw(orbitInk, oi, disc * step(0., d.x * .242 + d.y * .970));
  for (int i = 0; i < 5; i++) if (uMoon[i].w >= 0.) {
    vec2 m = (p - uMoon[i].xy) / uMoon[i].z; float r = length(m) + (n - .5) * .3, c = smoothstep(1., .9, r) * uShow[i];
    col = mix(col, PAPER, c * k) * exp(-c * k * (.75 + .7 * smoothstep(.5, 1., r) + (g - .5)) * -log(uInk[i]));
  }

  // Land, nearest last. Each layer slides and grows a little more than the one behind it.
  vec2 f = vec2(uArt.x + 1060. * uS, uArt.y - 330. * uS), w;
  #define AT(top, h, z) w = (p - f) / (1. + uScroll * z) + f + uMouse * (4. + z * 46.); w = vec2((w.x - uArt.x) / (1600. * uS), (w.y - (uArt.y - top * uS)) / (h * uS));
  AT(495., 533.33, .06)
  paint(mountains, w); draw(mountainsInk, w, 1.);
  float mist = texture(cloud, vec2(p.x / 1500. + uT * .006, p.y / 620.)).r;
  float band = smoothstep(-330. * uS, -150. * uS, p.y - uArt.y);
  col = mix(col, PAPER, smoothstep(.38, .75, mist) * band * .75 * k);
  AT(520., 600., .14)
  paint(hill, w); draw(hillInk, w, 1.);
  mist = texture(cloud, vec2(p.x / 1100. - uT * .009, p.y / 480. + .4)).r;
  col = mix(col, PAPER, smoothstep(.45, .8, mist) * smoothstep(-210. * uS, -60. * uS, p.y - uArt.y) * .6 * k);
  // Mist also lies over the land wherever words or buttons sit on it, so they always read clearly.
  float away = min(length(max(max(uQuiet.xy - p, p - vec2(uQuiet.z, uLast.x)), 0.)), length(max(max(uLast.xy - p.yx, p.yx - uLast.zw), 0.)));
  col = mix(col, PAPER, smoothstep(95., 5., away + (n - .5) * 120.) * .88 * k);
  AT(340., 466.67, .34)
  paint(front, w); draw(frontInk, w, 1.);

  // The whole picture is held back a little so the words lead, and it fades out behind the navigation.
  col = mix(col, PAPER, max(SOFTEN, smoothstep(104., 64., p.y) * .86) * k);

  // Before the paint arrives: a night sky with only the pen lines on it.
  vec2 c = p / uSize - .5;
  vec3 night = soft(NIGHT, clamp(.5 + (n - .5) * 1.7 + .12, 0., 1.)) * (1.15 - dot(c, c) * 1.5);
  night += vec3(.90, .82, .60) * pen * .55;
  vec3 ground = mix(mix(PAPER, gold, pen), night, uDark);
  float rim = wet * (1. - wet) * 4.;
  col = mix(ground, col, wet) * (1. - rim * mix(.10, .35, uDark));
  col *= 1. + (g - .5) * .08;
  result = vec4(col, 1.);
}`;
