import * as THREE from "three";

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
attribute vec2 aCell;
attribute vec4 aRnd;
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
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;

const frag = /* glsl */ `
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
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.premultiplyAlpha = false;
  return tex;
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

export function createWall(canvas: HTMLCanvasElement, family: string): Wall {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.z = 10;

  const u = {
    uP: { value: 0 }, uTime: { value: 0 }, uSize: { value: 1 }, uPtrS: { value: 0 },
    uGrid: { value: new THREE.Vector2() }, uPtr: { value: new THREE.Vector2() },
    uImpact: { value: new THREE.Vector2() }, uHit: { value: new THREE.Vector3(0, 0, 9) },
    uText: { value: null as THREE.Texture | null }, uTextSize: { value: new THREE.Vector2(1, TEXT_H) },
    uScroll: { value: 0 }, uBand: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: u });
  const box = new THREE.BoxGeometry(1, 1, 0.16);
  let quality = 1;
  let mesh: THREE.Mesh | null = null;
  let scroll = 0;
  let ptrTarget = 0;
  let view = { w: 1, h: 1 };
  const tilt = new THREE.Vector2();

  const api: Wall = {
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio, w < 768 ? 2 : 1.5) * quality);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const vh = 2 * 10 * Math.tan((35 * Math.PI) / 360);
      view = { w: vh * camera.aspect, h: vh };

      const rows = 14, size = (vh * 1.16) / rows, cols = Math.ceil((view.w * 1.16) / size);
      const portrait = w < h;
      u.uSize.value = size;
      u.uImpact.value.set(portrait ? 0 : view.w * 0.2, 0.3);
      // Marquee sits behind the contestants' heads.
      u.uBand.value = Math.round(rows * DOTS * (portrait ? 0.39 : 0.63));
      if (u.uGrid.value.x === cols && mesh) return;

      u.uGrid.value.set(cols, rows);
      if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); }
      const geo = new THREE.InstancedBufferGeometry();
      geo.index = box.index;
      for (const k of ["position", "normal", "uv"]) geo.setAttribute(k, box.getAttribute(k));
      const n = cols * rows, cell = new Float32Array(n * 2), rnd = new Float32Array(n * 4);
      let seed = 7;
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < n; i++) {
        cell.set([i % cols, Math.floor(i / cols)], i * 2);
        rnd.set([rand(), rand(), rand(), rand()], i * 4);
      }
      geo.setAttribute("aCell", new THREE.InstancedBufferAttribute(cell, 2));
      geo.setAttribute("aRnd", new THREE.InstancedBufferAttribute(rnd, 4));
      geo.instanceCount = n;
      mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);
    },
    setText(segments, stretch) {
      u.uText.value?.dispose();
      const tex = marquee(segments, family, u.uGrid.value.x * DOTS, stretch);
      u.uText.value = tex;
      u.uTextSize.value.set((tex.image as HTMLCanvasElement).width, TEXT_H);
      scroll = 0;
    },
    pointer(x, y, on) {
      ptrTarget = on ? 1 : 0;
      if (on) { u.uPtr.value.set(x * view.w * 0.5, y * view.h * 0.5); tilt.set(x, y); }
    },
    hit(x, y) { u.uHit.value.set(x * view.w * 0.5, y * view.h * 0.5, 0); },
    render(p, dt) {
      u.uP.value = p;
      u.uTime.value += dt;
      u.uHit.value.z += dt;
      u.uPtrS.value += (ptrTarget - u.uPtrS.value) * Math.min(1, dt * 6);
      scroll += dt * 34;
      u.uScroll.value = Math.floor(scroll); // whole LEDs, like the real thing
      camera.position.x += (tilt.x * 0.35 - camera.position.x) * Math.min(1, dt * 3);
      camera.position.y += (tilt.y * 0.2 - camera.position.y) * Math.min(1, dt * 3);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    },
    setQuality(q) {
      quality = q;
      api.resize();
    },
    dispose() {
      u.uText.value?.dispose();
      mesh?.geometry.dispose();
      box.dispose(); mat.dispose(); renderer.dispose();
    },
  };
  return api;
}
