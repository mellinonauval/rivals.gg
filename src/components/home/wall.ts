/**
 * The LED wall. One instanced mesh of square panels; every bit of motion happens in the
 * vertex shader from a single 0..1 progress value, so it costs the same on a phone.
 *   0.00 - 0.08  live wall, marquee running
 *   0.05 - 0.42  the wall breaks outward from the impact point
 *   0.42 - 0.66  panels fly back and lock into the dark scoreboard
 */
const DOTS = 14; // LEDs along one panel edge
const TEXT_H = 38; // LED rows the marquee occupies

const vert = /* glsl */ `
attribute vec3 position, normal;
attribute vec2 uv, aCell;
attribute vec4 aRnd;
uniform mat4 uProj, uView;
uniform float uP, uTime, uSize, uPtrS;
uniform vec2 uGrid, uPtr, uImpact;
uniform vec3 uHit; // xy, age in seconds
varying vec2 vUv; varying vec2 vCell; varying float vFront, vShade, vBuild, vLoose;

mat3 rot(vec3 a, float t){
  float c=cos(t), s=sin(t), o=1.-c;
  return mat3(o*a.x*a.x+c, o*a.x*a.y+a.z*s, o*a.z*a.x-a.y*s,
              o*a.x*a.y-a.z*s, o*a.y*a.y+c, o*a.y*a.z+a.x*s,
              o*a.z*a.x+a.y*s, o*a.y*a.z-a.x*s, o*a.z*a.z+c);
}
float ease(float t){ t=clamp(t,0.,1.); return 1.-pow(1.-t,3.); }

void main(){
  vec2 home=(aCell-(uGrid-1.)*.5)*uSize;
  float d=length(home-uImpact);
  float brk=ease((uP-.05-d*.014-aRnd.x*.05)/.32);
  float row=1.-aCell.y/uGrid.y;
  float bld=smoothstep(0.,1.,clamp((uP-.42-row*.07-aRnd.y*.05)/.13,0.,1.));
  float k=brk*(1.-bld);

  vec3 p=position*uSize; p.xy*=.994;
  vec3 n=normal;
  mat3 R=rot(normalize(aRnd.xyz-.5+.001), k*(3.+aRnd.w*6.)+k*sin(uTime*.4+aRnd.w*20.)*.25);
  p=R*p; n=R*n;

  vec2 dir=(home-uImpact)/max(d,.4);
  vec3 off=vec3(dir*(.9+aRnd.x*2.6)*vec2(min(1.,uGrid.x/uGrid.y*.8),uGrid.x<uGrid.y?.45:1.), (aRnd.z*1.1-.58)*8.);
  off.y-=1.1*aRnd.w;
  off.xy+=vec2(sin(uTime*.5+aRnd.x*30.),cos(uTime*.4+aRnd.y*30.))*.12;

  float calm=1.-brk;
  float z=home.x*home.x*.018*calm;                                   // gentle arc while it is live
  vec2 q=home-uPtr; z-=.42*uPtrS*calm*exp(-dot(q,q)*1.1);              // panels give way under the pointer
  float hd=length(home-uHit.xy), wv=uHit.z*9.;
  z-=calm*.55*exp(-pow(hd-wv,2.)*1.6)*exp(-uHit.z*1.8);                // shockwave

  p+=vec3(home,z)+off*k;
  vUv=uv; vCell=aCell; vFront=step(.5,normal.z); vBuild=bld; vLoose=k;
  vShade=mix(1., .5+.5*max(n.z,0.)+.25*max(dot(n,normalize(vec3(-.5,.8,.4))),0.), smoothstep(0.,.12,k));
  gl_Position=uProj*uView*vec4(p,1.);
}`;

const frag = /* glsl */ `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D uText; uniform vec2 uTextSize; uniform float uScroll, uBand;
varying vec2 vUv; varying vec2 vCell; varying float vFront, vShade, vBuild, vLoose;
const vec3 RED=vec3(.898,.078,.176); const vec3 INK=vec3(.09,.07,.169); const vec3 EDGE=vec3(.22,.05,.14);
void main(){
  if(vFront<.5){ gl_FragColor=vec4(mix(mix(RED*.8,EDGE*1.3,smoothstep(0.,.1,vLoose)),INK*1.3,vBuild)*vShade,1.); return; }
  vec2 g=vUv*${DOTS}.; vec2 id=vCell*${DOTS}.+floor(g);
  float r=length(fract(g)-.5); float aa=fwidth(g.x);
  float dot_=1.-smoothstep(.46-aa,.46+aa,r);
  dot_=mix(dot_,.5,smoothstep(.35,.9,aa));
  vec3 base=mix(RED,INK,vBuild);
  vec3 col=mix(base, base*mix(.94,1.2,vBuild), dot_);
  float ty=id.y-uBand;
  if(ty>=0.&&ty<uTextSize.y){
    float tx=mod(id.x+uScroll,uTextSize.x);
    vec4 t=texture2D(uText,(vec2(tx,ty)+.5)/uTextSize);
    float lit=smoothstep(.3,.6,t.a);
    col=mix(col,t.rgb,mix(.35,1.,dot_)*lit*(1.-vBuild));
  }
  gl_FragColor=vec4(col*vShade,1.);
}`;

export type Segment = { text: string; color: string };

function marquee(segments: Segment[], family: string, minWidth: number, stretch = "normal") {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const setup = () => {
    ctx.font = `800 ${TEXT_H * 1.08}px ${family}`;
    (ctx as unknown as { fontStretch: string }).fontStretch = stretch;
    ctx.textBaseline = "alphabetic";
  };
  setup();
  const once = segments.reduce((w, s) => w + ctx.measureText(s.text).width, 0);
  const repeat = Math.max(1, Math.ceil(minWidth / once));
  c.width = Math.min(4096, Math.ceil(once * repeat));
  c.height = TEXT_H;
  setup();
  let x = 0;
  for (let r = 0; r < repeat; r++) {
    for (const s of segments) {
      ctx.fillStyle = s.color;
      ctx.fillText(s.text, x, TEXT_H * 0.8);
      x += ctx.measureText(s.text).width;
    }
  }
  return c;
}

export interface Wall {
  resize(): void;
  setText(segments: Segment[], stretch?: string): void;
  pointer(x: number, y: number, on: boolean): void;
  hit(x: number, y: number): void;
  render(progress: number, dt: number): void;
  /** Render scale, 1 is full resolution. */
  setQuality(q: number): void;
  dispose(): void;
}

/** Unit box, 0.16 deep, as [position, normal, uv] per corner. */
function box() {
  const faces = [
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
    [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  ];
  const data: number[] = [], index: number[] = [], half = [0.5, 0.5, 0.08];
  faces.forEach(([n, u, v], f) => {
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      data.push(...n.map((_, k) => (n[k] + a * u[k] + b * v[k]) * half[k]), ...n, (a + 1) / 2, (b + 1) / 2);
    }
    index.push(...[0, 1, 2, 0, 2, 3].map((k) => f * 4 + k));
  });
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}

const FOV = Math.tan((35 * Math.PI) / 360), NEAR = 0.1, FAR = 60;
const UNIFORMS = ["uP", "uTime", "uSize", "uPtrS", "uGrid", "uPtr", "uImpact", "uHit", "uText", "uTextSize", "uScroll", "uBand", "uProj", "uView"] as const;

/** Plain WebGL 1 with two extensions every phone since 2014 has. Throws when there is no WebGL. */
export function createWall(canvas: HTMLCanvasElement, family: string): Wall {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true, powerPreference: "high-performance" });
  const inst = gl?.getExtension("ANGLE_instanced_arrays");
  if (!gl || !inst || !gl.getExtension("OES_standard_derivatives")) throw new Error("no webgl");

  const cube = box();
  let at = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  let cells: WebGLBuffer | null = null, tex: WebGLTexture | null = null, prog: WebGLProgram | null = null;
  let quality = 1, count = 0, cols = 0, size = 1, band = 0, textW = 1, scroll = 0, time = 0, lost = false;
  let ptrTarget = 0, ptrS = 0;
  const rows = 14;
  let view = { w: 1, h: 1 }, aspect = 1;
  let text: { segments: Segment[]; stretch?: string } | null = null;
  const ptr = [0, 0], impact = [0, 0], hit = [0, 0, 9], tilt = [0, 0], eye = [0, 0];

  const attr = (name: string, n: number, stride: number, offset: number, per: number) => {
    const l = gl.getAttribLocation(prog!, name);
    if (l < 0) return;
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride * 4, offset * 4);
    inst.vertexAttribDivisorANGLE(l, per);
  };

  // Everything the GPU holds. Runs again if a phone takes the context away and gives it back.
  const boot = () => {
    const shader = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, vert));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("wall shader");
    gl.useProgram(prog);
    at = Object.fromEntries(UNIFORMS.map((u) => [u, gl.getUniformLocation(prog!, u)])) as typeof at;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, cube.index, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, cube.data, gl.STATIC_DRAW);
    attr("position", 3, 8, 0, 0); attr("normal", 3, 8, 3, 0); attr("uv", 2, 8, 6, 0);
    cells = gl.createBuffer();
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    gl.clearColor(0, 0, 0, 0);
    cols = 0;
  };
  boot();

  const onLost = (e: Event) => { e.preventDefault(); lost = true; };
  const onBack = () => { lost = false; boot(); api.resize(); if (text) api.setText(text.segments, text.stretch); api.render(lastP, 0); };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onBack);
  let lastP = 0;

  const api: Wall = {
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h || lost) return;
      const ratio = Math.min(devicePixelRatio, w < 768 ? 2 : 1.5) * quality;
      canvas.width = Math.floor(w * ratio); canvas.height = Math.floor(h * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      aspect = w / h;
      const vh = 20 * FOV, portrait = w < h;
      view = { w: vh * aspect, h: vh };
      size = (vh * 1.16) / rows;
      impact[0] = portrait ? 0 : view.w * 0.2; impact[1] = 0.3;
      // Marquee sits behind the contestants' heads.
      band = Math.round(rows * DOTS * (portrait ? 0.39 : 0.63));
      const across = Math.ceil((view.w * 1.16) / size);
      if (across === cols) return;

      cols = across; count = cols * rows;
      const data = new Float32Array(count * 6);
      let seed = 7;
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < count; i++) data.set([i % cols, Math.floor(i / cols), rand(), rand(), rand(), rand()], i * 6);
      gl.bindBuffer(gl.ARRAY_BUFFER, cells);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      attr("aCell", 2, 6, 0, 1); attr("aRnd", 4, 6, 2, 1);
    },
    setText(segments, stretch) {
      text = { segments, stretch };
      if (lost) return;
      const c = marquee(segments, family, cols * DOTS, stretch);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      textW = c.width;
      scroll = 0;
    },
    pointer(x, y, on) {
      ptrTarget = on ? 1 : 0;
      if (on) { ptr[0] = x * view.w * 0.5; ptr[1] = y * view.h * 0.5; tilt[0] = x; tilt[1] = y; }
    },
    hit(x, y) { hit[0] = x * view.w * 0.5; hit[1] = y * view.h * 0.5; hit[2] = 0; },
    render(p, dt) {
      lastP = p;
      if (lost) return;
      time += dt; hit[2] += dt; scroll += dt * 34;
      ptrS += (ptrTarget - ptrS) * Math.min(1, dt * 6);
      eye[0] += (tilt[0] * 0.35 - eye[0]) * Math.min(1, dt * 3);
      eye[1] += (tilt[1] * 0.2 - eye[1]) * Math.min(1, dt * 3);

      // Camera at (eye, 10) looking at the middle of the wall
      const [ex, ey] = eye, d = Math.hypot(ex, ey, 10), z = [ex / d, ey / d, 10 / d], g = Math.hypot(z[2], z[0]);
      const x = [z[2] / g, 0, -z[0] / g], y = [z[1] * x[2], z[2] * x[0] - z[0] * x[2], -z[1] * x[0]];
      gl.uniformMatrix4fv(at.uView, false, [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, 0, 0, -d, 1]);
      gl.uniformMatrix4fv(at.uProj, false, [1 / (FOV * aspect), 0, 0, 0, 0, 1 / FOV, 0, 0, 0, 0, (FAR + NEAR) / (NEAR - FAR), -1, 0, 0, (2 * FAR * NEAR) / (NEAR - FAR), 0]);
      gl.uniform1f(at.uP, p); gl.uniform1f(at.uTime, time); gl.uniform1f(at.uSize, size); gl.uniform1f(at.uPtrS, ptrS);
      gl.uniform2f(at.uGrid, cols, rows); gl.uniform2f(at.uPtr, ptr[0], ptr[1]); gl.uniform2f(at.uImpact, impact[0], impact[1]);
      gl.uniform3f(at.uHit, hit[0], hit[1], hit[2]);
      gl.uniform2f(at.uTextSize, textW, TEXT_H); gl.uniform1f(at.uBand, band);
      gl.uniform1f(at.uScroll, Math.floor(scroll)); // whole LEDs, like the real thing
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      inst.drawElementsInstancedANGLE(gl.TRIANGLES, cube.index.length, gl.UNSIGNED_SHORT, 0, count);
    },
    setQuality(q) {
      quality = q;
      api.resize();
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onBack);
      gl.deleteTexture(tex); gl.deleteBuffer(cells); gl.deleteProgram(prog);
    },
  };
  return api;
}
