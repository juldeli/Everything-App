// Style 2, liquid: the window breaks into drops, each carrying its own piece of the app, they run together and turn over, and settle as
// the next app. Drawn by the phone's graphics chip, in one small program of our own (WebGL): twelve drops whose edges run into each
// other. Nothing is fetched and nothing outside is used.
import { type Box, drawn, type LandApp, load, PAGE_H, PAGE_W, pic, smooth, snap, type Way } from './apps';

const DROPS = 12;
const VERT = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float;
uniform vec2 size; uniform float long_, dpr, t, round_, free, wet; uniform vec3 colA, colB, footA, footB;
uniform sampler2D texA, texB; uniform vec4 at[${DROPS}]; uniform vec2 home[${DROPS}];
float pane(vec2 q) { // the window: square at the top, round at the foot
  vec2 c = vec2(size.x * .5, size.y * .5), d = abs(q - c) - c + round_;
  float r = q.y > c.y ? round_ : 0.;
  if (r == 0.) { d = abs(q - c) - c; return max(d.x, d.y); }
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r;
}
void main() {
  vec2 q = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  float f = 0.; vec2 uv = vec2(0.), g = vec2(0.); float mixed = 0.;
  const float k = .052;
  for (int i = 0; i < ${DROPS}; i++) {
    vec2 v = q - at[i].xy; float l = length(v), w = exp(clamp(-k * (l - at[i].z), -40., 40.));
    f += w; g += w * v / max(l, .001) * min(1., l / (at[i].z * .8)); uv += w * (home[i] + v * at[i].w); mixed += w * float(i);
  }
  uv /= f; g /= f; mixed /= f * ${DROPS}.;
  float drops = -log(f) / k + 14. * free, d = mix(pane(q), drops, free);
  float a = smoothstep(.75, -.75, d);
  if (a <= 0.) { gl_FragColor = vec4(0.); return; }
  float rim = smoothstep(-34., 0., d) * wet; // how near the edge of a drop: it bends what is seen through it, and catches the light
  vec2 look = mix(q, uv, free) - g * rim * 22.;
  vec2 pic = vec2(size.x, long_), s = clamp(look / pic, .002, .998); // the picture goes on under the window's foot
  float over = smoothstep(.36 + mixed * .16, .5 + mixed * .16, t);
  float past = smoothstep(.985, 1., look.y / long_); // and under its own, there is only the colour of the app's page
  vec3 col = mix(mix(texture2D(texA, s).rgb, footA, past * free), mix(texture2D(texB, s).rgb, footB, past * free), over), own = mix(colA, colB, over);
  float up = dot(normalize(vec3(g * rim, .55)), normalize(vec3(-.34, -.56, .8)));
  vec3 paint = own * (.86 + .3 * up) + .1 * (1. - q.y / size.y);
  col = mix(col, paint, wet * .9);
  col = col * (1. - .2 * wet * smoothstep(-14., 0., d)) + wet * .62 * pow(max(up, 0.), 34.);
  gl_FragColor = vec4(min(col, 1.), 1.) * a;
}`;

const rgb = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];

/** How tall the picture of an app is: more of it than the window shows. */
const long = (b: Box): number => Math.max(b.h, b.top + (b.w / PAGE_W) * PAGE_H);

export function liquidWay(cv: HTMLCanvasElement): Way | null {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  let prog: WebGLProgram;
  let spot: Record<string, WebGLUniformLocation | null> = {};
  let ready = false;
  let kept: { of: string; frame: (p: number) => void } | null = null; // the change that is on its way
  const setUp = (): boolean => {
    const make = (kind: number, src: string) => {
      const s = gl.createShader(kind) as WebGLShader;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    prog = gl.createProgram() as WebGLProgram;
    gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    spot = Object.fromEntries(['size', 'long_', 'dpr', 't', 'round_', 'free', 'wet', 'colA', 'colB', 'footA', 'footB', 'texA', 'texB', 'at', 'home'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    for (let i = 0; i < 2; i++) {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    gl.uniform1i(spot.texA, 0);
    gl.uniform1i(spot.texB, 1);
    return true;
  };
  ready = setUp();
  if (!ready) return null;
  // A phone may take the chip away while the app is in the background, and give it back.
  cv.addEventListener('webglcontextlost', (e) => (e.preventDefault(), (ready = false), (kept = null)));
  cv.addEventListener('webglcontextrestored', () => (ready = setUp()));
  const shot = document.createElement('canvas');

  function change(a: LandApp, b: LandApp, box: Box): (p: number) => void {
    if (!gl) return () => undefined;
    const { w, h } = box;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(spot.size, w, h);
    gl.uniform1f(spot.dpr, cv.width / w);
    gl.uniform1f(spot.round_, box.round);
    gl.uniform1f(spot.long_, long(box));
    gl.uniform3fv(spot.colA, rgb(a.col));
    gl.uniform3fv(spot.colB, rgb(b.col));
    gl.uniform3fv(spot.footA, rgb(a.foot));
    gl.uniform3fv(spot.footB, rgb(b.foot));
    const at = new Float32Array(DROPS * 4);
    const home = new Float32Array(DROPS * 2);
    const cell = Math.hypot(w / 3, h / 4) * 0.62;
    const unit = Math.min(w, h * 0.8);
    return (p) => {
      const loose = smooth(0, 0.42, p) * (1 - smooth(0.6, 1, p));
      for (let i = 0; i < DROPS; i++) {
        // In the second half each belongs somewhere else, so the pieces of the next app come from all over.
        const j = p < 0.51 ? i : (i * 5 + 7) % DROPS;
        const hx = ((j % 3) + 0.5) * (w / 3);
        const hy = (Math.floor(j / 3) + 0.5) * (h / 4);
        const wave = Math.sin(i * 2.4);
        const own = Math.min(1, loose * (1.12 + 0.12 * wave));
        const an = i * 2.4 + p * 5.2;
        const far = unit * (i < 4 ? 0.1 : 0.27 + 0.08 * wave) * (1 + 0.14 * Math.sin(p * 9 + i));
        const x = hx + (w / 2 + Math.cos(an) * far - hx) * own;
        const y = hy + (h * 0.5 + Math.sin(an) * far * 1.12 - hy) * own;
        const small = unit * (i < 4 ? 0.16 : 0.055 + 0.03 * (1 + wave));
        const r = cell + (small - cell) * own;
        at.set([x, y, r, 1 + (cell / small - 1) * own * 0.45], i * 4);
        home.set([hx, hy], i * 2);
      }
      gl.uniform4fv(spot.at, at);
      gl.uniform2fv(spot.home, home);
      gl.uniform1f(spot.t, p);
      gl.uniform1f(spot.free, smooth(0, 0.14, p) * (1 - smooth(0.86, 1, p)));
      gl.uniform1f(spot.wet, smooth(0.05, 0.34, p) * (1 - smooth(0.66, 0.95, p)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  return drawn(cv, async (a, b, box) => {
    if (!ready) return null;
    const of = [a.key, b.key, box.w, box.h, box.dpr].join();
    if (kept?.of === of) return kept.frame;
    const [x, y] = await Promise.all([load(pic(a, a.n - 1)), load(pic(b, 0))]);
    cv.width = Math.round(box.w * box.dpr);
    cv.height = Math.round(box.h * box.dpr);
    [[x, a], [y, b]].forEach(([im, app], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, snap(im as HTMLImageElement, app as LandApp, { ...box, h: long(box) }, shot));
    });
    const frame = change(a, b, box);
    frame(0); // drawn once unseen, so that nothing is done for the first time when it matters
    kept = { of, frame };
    return frame;
  });
}
