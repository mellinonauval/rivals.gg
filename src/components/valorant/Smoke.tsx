"use client";

import { useEffect, useRef } from "react";
import { lite, pace } from "@/lib/pace";
import type { Tones } from "@/lib/smoke";

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAG = `
precision highp float;
uniform vec2 uRes,uPtr,uFrom; uniform float uTime,uT,uScale; uniform vec3 uA[5],uB[5];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
vec3 ramp(vec3 c[5],float v,float w){
  vec3 k=c[0];
  k=mix(k,c[1],smoothstep(.34-w,.34+w,v)); k=mix(k,c[2],smoothstep(.48-w,.48+w,v)); k=mix(k,c[3],smoothstep(.62-w,.62+w,v));
  // a thin lit rim where the brightest puff begins, like an inked highlight
  k=mix(k,c[4],smoothstep(.62-w,.62+w,v)*(1.-smoothstep(.632-w,.632+w,v))); return k;}
void main(){
  float asp=uRes.x/uRes.y; vec2 uv=gl_FragCoord.xy/uRes; vec2 p=vec2(uv.x*asp,uv.y)*uScale; float t=uTime*.06;
  vec2 m=vec2(uPtr.x*asp,uPtr.y)*uScale; vec2 away=p-m; float push=exp(-dot(away,away)*2.2); p+=normalize(away+.0001)*push*.22;
  vec2 q=vec2(fbm(p+vec2(t,t*.7)),fbm(p+vec2(5.2-t,1.3)));
  vec2 r=vec2(fbm(p+2.4*q+vec2(1.7,9.2)+t*1.4),fbm(p+2.4*q+vec2(8.3,2.8)-t));
  float v=fbm(p+2.2*r); v=v*1.05+(.5-uv.y)*.16-push*.08; float w=fwidth(v)*.9+.0015;
  vec3 a=ramp(uA,v,w),b=ramp(uB,v,w);
  // the new colour arrives as a smoke bursting from where you clicked
  float reach=uT*(asp+1.4); float d=length(vec2((uv.x-uFrom.x)*asp,uv.y-uFrom.y))-reach+(r.x-.5)*.7*smoothstep(0.,.15,uT);
  float in_=1.-smoothstep(-.004,.004,d); vec3 col=mix(a,b,in_);
  float edge=smoothstep(-.05,-.045,d)*in_*(1.-step(.999,uT))*step(.001,uT); col=mix(col,uB[4],edge);
  gl_FragColor=vec4(col,1.);
}`;

/** Live cel-shaded smoke. Changing `tones` sends the new colour out from `from` (0..1, origin bottom left). */
export function Smoke({ tones, from, scale = 1.7, className = "" }: { tones: Tones; from?: React.MutableRefObject<[number, number]>; scale?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const next = useRef(tones);
  next.current = tones;
  const key = tones.flat().map((v) => v.toFixed(2)).join();
  const change = useRef<() => void>(() => {});

  useEffect(() => { change.current(); }, [key]);

  useEffect(() => {
    const cv = ref.current!;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl || !gl.getExtension("OES_standard_derivatives")) return; // the CSS colour behind stays
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    let L = {} as Record<"res" | "ptr" | "from" | "time" | "t" | "scale" | "a" | "b", WebGLUniformLocation | null>;
    const boot = () => {
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, "#extension GL_OES_standard_derivatives : enable\n" + FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    L = { res: u("uRes"), ptr: u("uPtr"), from: u("uFrom"), time: u("uTime"), t: u("uT"), scale: u("uScale"), a: u("uA"), b: u("uB") };
    gl.uniform1f(L.scale, scale);
    return true;
    };
    if (!boot()) { cv.style.display = "none"; return; }

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || lite();
    let a = next.current, b = next.current, t = 1, time = 20, last = 0, raf = 0, seen = true;
    let quality = 1, prev = 0;
    let px = -1, py = -1, tx = -1, ty = -1;
    const send = () => { gl.uniform3fv(L.a, a.flat()); gl.uniform3fv(L.b, b.flat()); };
    send();

    const draw = () => {
      gl.uniform2f(L.res, cv.width, cv.height); gl.uniform2f(L.ptr, px, py); gl.uniform1f(L.time, time); gl.uniform1f(L.t, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const size = () => {
      const k = Math.min(1, 1000 / Math.max(1, cv.clientWidth)) * quality; // smoke doesn't need every pixel
      cv.width = Math.max(1, Math.round(cv.clientWidth * k)); cv.height = Math.max(1, Math.round(cv.clientHeight * k));
      gl.viewport(0, 0, cv.width, cv.height); draw();
    };
    const tune = pace((q) => { quality = q; size(); });
    const loop = (now: number) => {
      raf = 0;
      if (!seen || document.hidden) return;
      tune(now - prev); prev = now;
      const dt = Math.min(0.06, (now - last) / 1000);
      if (dt >= 0.03 || t < 1) {
        last = now; time += dt; t = Math.min(1, t + dt / 0.95);
        px += (tx - px) * 0.12; py += (ty - py) * 0.12;
        draw();
      }
      raf = requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf && !still && seen) { last = prev = performance.now(); raf = requestAnimationFrame(loop); } };
    change.current = () => {
      if (next.current === b) return;
      a = b; b = next.current; t = still ? 1 : 0;
      const f = from?.current ?? [0.5, 0.5];
      gl.uniform2f(L.from, f[0], f[1]); send();
      if (still) draw();
    };
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width; ty = 1 - (e.clientY - r.top) / r.height;
      if (px < 0) { px = tx; py = ty; }
    };
    const ro = new ResizeObserver(size); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }); io.observe(cv);
    // Phones may take the GPU away from a background tab; start over when it comes back.
    const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; };
    const back = () => { if (boot()) { send(); size(); wake(); } };
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", back);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", wake);
    wake();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); change.current = () => {};
      cv.removeEventListener("webglcontextlost", lost); cv.removeEventListener("webglcontextrestored", back);
      window.removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", wake);
    };
  }, [scale, from]);

  return <canvas ref={ref} aria-hidden className={`absolute inset-0 h-full w-full ${className}`} />;
}
