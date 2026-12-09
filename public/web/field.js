/* VentureWeavers: one particle field shared by the whole page.
   The same dots form the hero scene (all five forms), each pillar's form, VEaaS, and a quiet field behind the rest.
   Sections opt in with data-fs="<scene>" and mark where the form sits with a [data-fa] box inside them. */
import * as THREE from "./vendor/three.module.min.js";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.getElementById("field");
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
catch (e) { document.documentElement.classList.add("no-gl"); throw e; }
renderer.setClearColor(0x000000, 0);
const small = Math.min(innerWidth, innerHeight) < 700;
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
const N = window.VW_APP ? (small ? 26000 : 42000) : small ? 15000 : 24000;
const scene = new THREE.Scene();
const D = 8, FOV = 36;
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
camera.position.set(0, 0, D);
const holder = new THREE.Group(); scene.add(holder);

/* ---------------- shapes: unit forms, each about 3.2 units across, never much wider than tall */
const GOLD = Math.PI * (3 - Math.sqrt(5));
const rnd = (a, b) => a + Math.random() * (b - a);
function sphere(n, R = 1.5) { const o = []; for (let i = 0; i < n; i++) { const y = 1 - (i / Math.max(1, n - 1)) * 2, r = Math.sqrt(1 - y * y), t = i * GOLD; o.push([Math.cos(t) * r * R, y * R, Math.sin(t) * r * R]); } return o; }
// Outloud: a horn of light sending sound waves out into the room
function ripple(n) {
  const o = [], waves = Math.round(n * 0.26), horn = n - waves, x0 = -1.7, x1 = 0.3;
  const rad = (x) => 0.16 + 0.82 * Math.pow((x - x0) / (x1 - x0), 1.9);
  let area = 0; const steps = 60; for (let k = 0; k < steps; k++) area += rad(x0 + (k / steps) * (x1 - x0));
  const rings = Math.round(Math.sqrt(horn * (x1 - x0) / (2 * Math.PI * area / steps)));
  let made = 0;
  for (let k = 0; k < rings && made < horn; k++) {
    const x = x0 + (k / (rings - 1)) * (x1 - x0), r = rad(x), per = Math.max(6, Math.round(horn * (r / (area / steps)) / rings));
    for (let j = 0; j < per && made < horn; j++, made++) { const t = (j / per) * Math.PI * 2 + k * 0.3; o.push([x, Math.cos(t) * r, Math.sin(t) * r]); }
  }
  while (made++ < horn) o.push([x0, 0, 0]);
  const arcs = [[1.05, 0.62], [1.45, 0.9], [1.85, 1.18]], per = Math.floor(waves / arcs.length);
  arcs.forEach(([cx, R], q) => { const cnt = q === 2 ? waves - per * 2 : per, rows = 4;
    for (let i = 0; i < cnt; i++) { const row = i % rows, t = (Math.floor(i / rows) / Math.ceil(cnt / rows) - 0.5) * 1.75; const RR = R + (row - 1) * 0.035;
      o.push([cx - 0.75 + Math.cos(t) * RR * 0.5, Math.sin(t) * RR, (row - 1.5) * 0.05]); } });
  return o;
}
// TVS: a book lying open, pages fanned upward
function book(n) {
  const o = [], P = 7, per = Math.floor(n / P), C = Math.max(4, Math.round(Math.sqrt(per * 0.62))), Rw = Math.ceil(per / C);
  for (let i = 0; i < n; i++) {
    const k = Math.min(P - 1, Math.floor(i / per)), li = i - k * per, u = (li % C) / (C - 1), v = Math.min(1, Math.floor(li / C) / Math.max(1, Rw - 1));
    const th = (0.13 + 0.74 * (k / (P - 1))) * Math.PI, w = u * 1.45, lift = Math.sin(u * Math.PI) * 0.1;
    o.push([Math.cos(th) * w, Math.sin(th) * w * 1.05 + lift - 0.55, (v - 0.5) * 1.9]);
  }
  return o;
}
// BRICKR: blocks stacked into a small pyramid, the top one landing
function blocks(n) {
  const s = 0.8, g = 0.1, step = s + g, cubes = [[-step, -step * 1.05], [0, -step * 1.05], [step, -step * 1.05], [-step / 2, 0], [step / 2, 0], [0, step * 1.12]];
  const o = [], per = Math.floor(n / cubes.length), face = Math.floor(per / 6), k = Math.max(3, Math.floor(Math.sqrt(face)));
  cubes.forEach(([cx, cy]) => {
    for (let f = 0; f < 6; f++) for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
      const u = (a / (k - 1) - 0.5) * s, v = (b / (k - 1) - 0.5) * s, h = s / 2;
      const p = [[h, u, v], [-h, u, v], [u, h, v], [u, -h, v], [u, v, h], [u, v, -h]][f];
      const X = cx + p[0], Z = p[2], ca = Math.cos(0.55), sa = Math.sin(0.55); o.push([ca * X + sa * Z, cy + p[1] + 0.1, -sa * X + ca * Z]);
    }
  });
  while (o.length < n) { const c = cubes[o.length % cubes.length]; o.push([c[0] + rnd(-.4, .4), c[1] + rnd(-.4, .4) + 0.1, rnd(-.4, .4)]); }
  return o.slice(0, n);
}
// Eureka: a lightbulb with a spark inside
function bulb(n) {
  const prof = [];
  for (let a = -0.62; a <= Math.PI + 0.001; a += 0.04) { const y = 0.42 + Math.cos(a) * 1.02, r = Math.sin(a) * 1.02; if (a > 0.05 && y > -0.35) prof.push([Math.max(0, r), y]); }
  prof.reverse(); // from the neck up over the dome
  const neck = [[0.62, -0.42], [0.5, -0.7], [0.44, -0.86]];
  const base = []; for (let y = -0.9; y >= -1.45; y -= 0.05) base.push([0.42 + 0.05 * Math.sin((y + 0.9) * 34), y]);
  const path = [...base.reverse(), ...neck.reverse(), ...prof].sort((p, q) => p[1] - q[1]);
  const seg = []; let L = 0; for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(d); L += d; }
  const o = [], spark = Math.round(n * 0.1), shell = n - spark;
  const avgR = path.reduce((s, p) => s + p[0], 0) / path.length, rows = Math.round(Math.sqrt(shell * L / (2 * Math.PI * avgR)));
  let made = 0;
  for (let row = 0; row < rows && made < shell; row++) {
    let target = (row / (rows - 1)) * L, i = 0; while (i < seg.length - 1 && target > seg[i]) { target -= seg[i]; i++; }
    const f = Math.min(1, target / seg[i]), r = path[i][0] + (path[i + 1][0] - path[i][0]) * f, y = path[i][1] + (path[i + 1][1] - path[i][1]) * f;
    const per = Math.max(3, Math.round(shell * (r / avgR) / rows));
    for (let j = 0; j < per && made < shell; j++, made++) { const t = (j / per) * Math.PI * 2 + row * 0.37; o.push([Math.cos(t) * r, y, Math.sin(t) * r]); }
  }
  while (made < shell) { const t = Math.random() * 6.283; o.push([Math.cos(t) * 0.42, -1.45, Math.sin(t) * 0.42]); made++; }
  for (let i = 0; i < spark; i++) { const d = new THREE.Vector3().randomDirection(), r = Math.pow(Math.random(), 2.2) * 0.42; o.push([d.x * r, 0.42 + d.y * r, d.z * r]); }
  return { pts: o, spark };
}
function threadLine(n) {
  const o = [];
  for (let i = 0; i < n; i++) { const k = i % 3, x = ((i / n) * 14 - 7), a = x * 1.15 + k * 2.094;
    o.push([x, Math.sin(a) * 0.32 + rnd(-.025, .025), Math.cos(a) * 0.32 + rnd(-.025, .025)]); }
  return o;
}
function puff(n) { const o = []; for (let i = 0; i < n; i++) { const d = new THREE.Vector3().randomDirection(), r = Math.pow(Math.random(), 0.45) * 1.9; o.push([d.x * r, d.y * r * 0.9, d.z * r * 0.7]); } return o; }
function ambient(n) { const o = []; for (let i = 0; i < n; i++) { const r = Math.pow(Math.random(), 0.6); const d = new THREE.Vector3().randomDirection(); o.push([d.x * r * 5.2, d.y * r * 2.9, d.z * r * 2.2 - 0.6]); } return o; }

/* ---------------- states: per point local position, centre, effects and look */
// F = noise, ripple, flutter, spin   M = tilt, palette, glow, scale
const PAL = {
  veaas:   ["#D6F78F", "#6DCB63", "#1E5F76"],
  outloud: ["#FFC566", "#F06A2A", "#7B2FD0"],
  tvs:     ["#A6DCFF", "#3C7BE6", "#2B1F9A"],
  brickr:  ["#FFB892", "#D2552E", "#5A1F3A"],
  eureka:  ["#ECE2FF", "#9572F2", "#3A1E9A"],
  thread:  ["#A8F7E0", "#29BE9C", "#0B5E5A"],
  mint:    ["#FFFFFF", "#DCF1DD", "#4E9C8E"],
};
const PAL_I = { veaas: 0, outloud: 1, tvs: 2, brickr: 3, eureka: 4, thread: 5, mint: 6 };
const FORM = {
  veaas:   { make: (n) => sphere(n, 1.5), fx: [1, 0, 0, 0.3], tilt: 0 },
  outloud: { make: ripple, fx: [0.06, 1, 0, -0.55], tilt: 0.12 },
  tvs:     { make: book, fx: [0.12, 0, 1, 0], tilt: 0.42 },
  brickr:  { make: blocks, fx: [0.1, 0, 0, 0], tilt: 0.32 },
  eureka:  { make: (n) => bulb(n), fx: [0.1, 0, 0, 0.25], tilt: 0.12 },
};
function writeForm(S, start, name, n, centre, scale, spinOverride) {
  const f = FORM[name]; let pts = f.make(n), spark = 0;
  if (pts.pts) { spark = pts.spark; pts = pts.pts; }
  for (let i = 0; i < n; i++) {
    const p = pts[i % pts.length], j = start + i;
    S.L.set([p[0] * scale, p[1] * scale, p[2] * scale], j * 3);
    S.C.set(centre, j * 3);
    S.F.set([f.fx[0], f.fx[1], f.fx[2], spinOverride ?? f.fx[3]], j * 4);
    S.M.set([f.tilt, PAL_I[name], name === "eureka" && i >= n - spark ? 1 : 0, scale], j * 4);
  }
}
const ANCH = { wide: { outloud: [-2.55, 1.2], tvs: [2.55, 1.2], brickr: [2.55, -1.25], eureka: [-2.55, -1.25] },
               tall: { outloud: [-1.25, 2.35], tvs: [1.25, 2.35], brickr: [1.25, -2.35], eureka: [-1.25, -2.35] } };
const BOX = { logo: [6.6, 2.5], thread: [13.2, 0.9], lockup: [6.7, 2.6], single: [4.3, 4.3], singleSmall: [3.45, 3.45], constellation: { wide: [6.8, 4.1], tall: [4.1, 6.3] } };
let tall = innerWidth / innerHeight < 0.9;
const cache = {};
/* the VentureWeavers logo, read from its own artwork: the mark (four loops, one per pillar colour) and the full lockup */
const LOGO = { icon: null, word: null };
function sampleImage(img, crop, w) {
  const h = Math.round(w * crop[3] / crop[2]), c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); g.drawImage(img, crop[0], crop[1], crop[2], crop[3], 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, px = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 140) px.push([x / w, y / h]);
  return { px, ar: w / h };
}
(async () => {
  try {
    const svg = await (await fetch("/web/brand/logo-on-dark.svg")).text();
    const img = new Image(); img.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })); await img.decode();
    const W = img.naturalWidth || 298.51, H = img.naturalHeight || 20.95, k = W / 298.51;
    const big = document.createElement("canvas"); big.width = 4800; big.height = Math.round(4800 * H / W);
    big.getContext("2d").drawImage(img, 0, 0, big.width, big.height);
    const s = big.width / 298.51;
    LOGO.icon = sampleImage(big, [0, 0, 71.5 * s, big.height], 900);
    LOGO.word = sampleImage(big, [75 * s, 0, 223.6 * s, big.height], 1600);
    if (cur === "logo" || cur === "lockup" || cur === "ambient") { const c = cur; cur = null; go(c); }
    void k;
  } catch (e) { /* the page keeps the quiet field */ }
})();
function writeLogo(S, start, n, src, cx, cy, width, palFor, shimmer) {
  const { px, ar } = src, height = width / ar;
  for (let i = 0; i < n; i++) {
    const p = px[(Math.random() * px.length) | 0], j = start + i;
    const u = p[0] + (Math.random() - 0.5) / 900, v = p[1] + (Math.random() - 0.5) / 300;
    S.C.set([cx + (u - 0.5) * width, cy + (0.5 - v) * height, (Math.random() - 0.5) * 0.12], j * 3);
    S.L.set([0, 0, 0], j * 3); S.F.set([0.03, 1, 0, 0], j * 4);
    S.M.set([0, palFor(u), shimmer ? 2 + u * 0.32 : 0.25, 0.7], j * 4);
  }
}
function build(name) {
  const key = name === "constellation" ? name + (tall ? "-t" : "-w") : name;
  if (cache[key]) return cache[key];
  if (name.startsWith("puff-")) return null;
  const S = { L: new Float32Array(N * 3), C: new Float32Array(N * 3), F: new Float32Array(N * 4), M: new Float32Array(N * 4) };
  if (name.startsWith("deck|")) {
    if (!DECK || DECK.sig !== name) return null;
    const per = Math.floor(N / DECK.tiles.length);
    DECK.tiles.forEach((t, i) => writeForm(S, i * per, t.key, i === DECK.tiles.length - 1 ? N - per * i : per, [t.dx, t.dy, 0], t.s, t.key === "eureka" || t.key === "veaas" ? 0.3 : undefined));
    return (cache[key] = S);
  }
  if (name === "logo" || name === "lockup") {
    if (!LOGO.icon) return null;
    if (name === "logo") writeLogo(S, 0, N, LOGO.icon, 0, 0, 6.2, () => PAL_I.thread, true);
    else { const nI = Math.round(N * 0.58); writeLogo(S, 0, nI, LOGO.icon, 0, 0.62, 3.9, () => PAL_I.thread, true); writeLogo(S, nI, N - nI, LOGO.word, 0, -0.78, 6.3, () => PAL_I.mint, false); }
    return (cache[key] = S);
  }
  if (FORM[name]) writeForm(S, 0, name, N, [0, 0, 0], 1);
  else if (name === "puff") puff(N).forEach((p, i) => { S.C.set(p, i * 3); S.L.set([0, 0, 0], i * 3); S.F.set([0, 0, 0, 0], i * 4); S.M.set([0, PAL_I.thread, 0.2, 0.6], i * 4); });
  else if (name === "thread") threadLine(N).forEach((p, i) => { S.C.set(p, i * 3); S.L.set([0, 0, 0], i * 3); S.F.set([0.03, 1, 0, 0], i * 4); S.M.set([0, PAL_I.thread, 2 + (i / N) * 0.32, 0.7], i * 4); });
  else if (name === "constellation") {
    const A = ANCH[tall ? "tall" : "wide"], nS = Math.round(N * 0.3), nP = Math.round(N * 0.155), sc = 0.38;
    writeForm(S, 0, "veaas", nS, [0, 0, 0], 0.66);
    let at = nS;
    ["outloud", "tvs", "brickr", "eureka"].forEach((k) => { writeForm(S, at, k, nP, [A[k][0], A[k][1], 0], sc, k === "tvs" || k === "brickr" ? 0 : k === "outloud" ? -0.55 : 0.6); at += nP; });
    const left = N - at, perT = Math.floor(left / 4);
    ["outloud", "tvs", "brickr", "eureka"].forEach((k, q) => {
      const [ax, ay] = A[k], len = Math.hypot(ax, ay), ux = ax / len, uy = ay / len;
      const sx = ux * 1.05, sy = uy * 1.05, ex = ax - ux * 0.62, ey = ay - uy * 0.62, cx = (sx + ex) / 2 - uy * 0.45 * (q % 2 ? 1 : -1), cy = (sy + ey) / 2 + ux * 0.45 * (q % 2 ? 1 : -1);
      const cnt = q === 3 ? left - perT * 3 : perT;
      for (let i = 0; i < cnt; i++) {
        const t = i / cnt, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t, j = at + i;
        S.C.set([a * sx + b * cx + c * ex + rnd(-.03, .03), a * sy + b * cy + c * ey + rnd(-.03, .03), rnd(-.05, .05)], j * 3);
        S.L.set([0, 0, 0], j * 3); S.F.set([0, 0, 0, 0], j * 4); S.M.set([0, PAL_I.thread, 2 + t, 0.3], j * 4);
      }
      at += cnt;
    });
  } else { // ambient field
    ambient(N).forEach((p, i) => { S.C.set(p, i * 3); S.L.set([0, 0, 0], i * 3); S.F.set([0, 0, 0, 0], i * 4); S.M.set([0, PAL_I.thread, 0.15, 0.6], i * 4); });
  }
  return (cache[key] = S);
}

/* ---------------- geometry and material */
const geo = new THREE.BufferGeometry();
const mk = (k) => new THREE.BufferAttribute(new Float32Array(N * k), k);
const A = { L: mk(3), C: mk(3), F: mk(4), M: mk(4) }, B = { L: mk(3), C: mk(3), F: mk(4), M: mk(4) };
geo.setAttribute("position", A.L); geo.setAttribute("aC", A.C); geo.setAttribute("aF", A.F); geo.setAttribute("aM", A.M);
geo.setAttribute("bL", B.L); geo.setAttribute("bC", B.C); geo.setAttribute("bF", B.F); geo.setAttribute("bM", B.M);
const rand = new Float32Array(N); for (let i = 0; i < N; i++) rand[i] = Math.random();
geo.setAttribute("aR", new THREE.BufferAttribute(rand, 1));
geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);

const pal = (i) => Object.values(PAL).map((p) => new THREE.Color(p[i]));
const U = {
  uTime: { value: 0 }, uMix: { value: 1 }, uPx: { value: renderer.getPixelRatio() }, uSize: { value: 1 },
  uScatter: { value: 0 }, uDim: { value: 1 }, uFocus: { value: -1 }, uVivid: { value: window.VW_APP ? 1 : 0 }, uGain: { value: 1 }, uPtK: { value: 1 },
  uPointer: { value: new THREE.Vector3(99, 99, 99) }, uPointerOn: { value: 0 }, uTap: { value: new THREE.Vector3(99, 99, 0) }, uTapT: { value: 9 },
  uHot: { value: pal(0) }, uMid: { value: pal(1) }, uCold: { value: pal(2) },
};
const NOISE = `vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;
const mat = new THREE.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `${NOISE}
    attribute vec3 aC, bL, bC; attribute vec4 aF, aM, bF, bM; attribute float aR;
    uniform float uTime, uMix, uPx, uSize, uScatter, uPointerOn, uFocus, uTapT, uVivid, uPtK; uniform vec3 uPointer, uTap;
    uniform vec3 uHot[7], uMid[7], uCold[7];
    varying vec3 vCol; varying float vA;
    vec3 shade(float pal, float h){ int i = int(pal + .5); vec3 c = h < .5 ? mix(uCold[i], uMid[i], h * 2.) : mix(uMid[i], uHot[i], min(1., (h - .5) * 2.)); return c; }
    void main(){
      float m = smoothstep(0., 1., clamp(uMix * 1.5 - aR * 0.5, 0., 1.));
      vec3 L = mix(position, bL, m), C = mix(aC, bC, m); vec4 F = mix(aF, bF, m);
      float tilt = mix(aM.x, bM.x, m), glow = mix(aM.z, bM.z, m), s = max(.05, mix(aM.w, bM.w, m));
      float thread = 0.; if (glow > 1.5) { thread = glow - 2.; glow = 0.; }
      vec3 ln = L / s; vec3 dir = normalize(ln + vec3(.0001));
      float n = snoise(ln * .75 + C * .5 + vec3(0., uTime * .18, uTime * .12)) + .5 * snoise(ln * 1.6 - uTime * .1);
      ln += dir * n * .3 * F.x;
      float r = length(ln.xz), wave = sin(ln.x * 4.2 - uTime * 3.);
      ln.yz *= 1. + wave * .045 * F.y * smoothstep(-1.5, .6, ln.x);
      float fl = sin(ln.z * 2.2 + uTime * 1.4 + ln.x * 1.5); ln.y += fl * .05 * F.z;
      float a = F.w < 0. ? F.w : uTime * .35 * F.w, ca = cos(a), sa = sin(a); ln = vec3(ca * ln.x + sa * ln.z, ln.y, -sa * ln.x + ca * ln.z);
      float ct = cos(tilt), st = sin(tilt); ln = vec3(ln.x, ct * ln.y - st * ln.z, st * ln.y + ct * ln.z);
      vec3 p = C + ln * s;
      float burst = sin(m * 3.14159);
      vec3 fq = p * .45 + vec3(aR * 9.);
      vec3 drift = vec3(snoise(fq + uTime * .15), snoise(fq + 11. + uTime * .13), snoise(fq + 23. - uTime * .12));
      p += drift * burst * (.55 + aR * 1.1) + normalize(p + vec3(.001)) * burst * .25 + drift * uScatter;
      float flat_ = step(length(L), .0001);
      p.y += sin(C.x * 1.25 - uTime * 1.5) * .07 * F.y * flat_;
      p.z += cos(C.x * 1.05 - uTime * 1.1) * .16 * F.y * flat_;
      if (F.x + F.y + F.z == 0. && thread == 0.) { vec3 q = C * .35 + vec3(aR * 7.); p += vec3(snoise(q + uTime * .06), snoise(q + 17. + uTime * .05), snoise(q + 31. - uTime * .04)) * .55; }
      vec4 wp = modelMatrix * vec4(p, 1.);
      vec3 dv = wp.xyz - uPointer; float d = length(dv);
      wp.xyz += normalize(dv + vec3(.0001)) * .42 * exp(-d * d * 2.2) * uPointerOn;
      vec2 tv = wp.xy - uTap.xy; float td = length(tv);
      float ring = exp(-pow((td - uTapT * 3.2) * 2.4, 2.)) * exp(-uTapT * 1.3);
      wp.xy += normalize(tv + vec2(.0001)) * ring * .38; wp.z += ring * .5;
      vec4 mv = viewMatrix * wp;
      vec3 vn = normalize(normalMatrix * dir); float rim = 1. - abs(vn.z);
      float heat = .3 + n * .4 * F.x + rim * .7 * min(1., F.x * 2.) + (wave * .5 + .5) * .75 * F.y + .25 * F.y + (fl * .2 + (ln.y + .5) * .3) * F.z + glow * .9 + exp(-d * d * 2.2) * uPointerOn * .4;
      heat += (F.x < .2 && F.y == 0. && F.z == 0.) ? rim * .35 + (ln.y + 1.4) * .12 : 0.;
      float pp = 0.; int pk = 1;
      if (thread > 0. || (mix(aM.y, bM.y, m) > 4.5 && mix(aM.y, bM.y, m) < 5.5)) {
        heat = .35 + .9 * pow(.5 + .5 * sin(thread * 14. - uTime * 3.), 8.);
        float u = thread / .32;
        pp = 0.; u = u;
      }
      heat = clamp(heat + ring * .8, 0., 1.15);
      vCol = mix(shade(aM.y, heat), shade(bM.y, heat), m) * (.55 + heat * .6);
      vCol = mix(vCol, uHot[pk] * 1.2, pp * .8);
      float foc = uFocus < 0. ? 1. : (abs(mix(aM.y, bM.y, m) - uFocus) < .5 ? 1.25 : .22);
      vA = mix(.62 + .38 * min(1., s * 1.6), 1., uVivid) * foc;
      gl_PointSize = uPtK * uPx * uSize * (1.7 + aR * 1.3) * mix(.6 + .4 * min(1., s * 1.5), .9 + .25 * min(1., s * 1.5), uVivid) * (8. / -mv.z);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `uniform float uDim, uGain; varying vec3 vCol; varying float vA;
    void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; float a = smoothstep(.5, .12, d); gl_FragColor = vec4(vCol * uDim * uGain, a * .9 * vA * uGain); }`,
});
holder.add(new THREE.Points(geo, mat));

/* ---------------- scenes: which section is in front, and where its box is */
let cur = null, pending = null;
function load(set, S) { set.L.array.set(S.L); set.C.array.set(S.C); set.F.array.set(S.F); set.M.array.set(S.M); Object.values(set).forEach((a) => (a.needsUpdate = true)); }
const sst = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
// freeze a half-finished change where it is, so a new one can start from there at once (no waiting, no jump)
function snapshot() {
  const m = U.uMix.value;
  for (let i = 0; i < N; i++) {
    const e = sst(Math.min(1, Math.max(0, m * 1.5 - rand[i] * 0.5)));
    for (const [k, c] of [["L", 3], ["C", 3], ["F", 4], ["M", 4]]) {
      const a = A[k].array, b = B[k].array;
      for (let q = 0; q < c; q++) { const n = i * c + q; a[n] = k === "M" && q === 1 ? (e < 0.5 ? a[n] : b[n]) : a[n] + (b[n] - a[n]) * e; }
    }
  }
}
function go(name) {
  if (name === cur) return;
  const S = build(name);
  if (!S) { if (!cur) go("ambient"); return; }
  if (!cur) { load(A, S); load(B, S); U.uMix.value = 1; }
  else {
    if (U.uMix.value < 1) snapshot(); else { A.L.array.set(B.L.array); A.C.array.set(B.C.array); A.F.array.set(B.F.array); A.M.array.set(B.M.array); }
    Object.values(A).forEach((a) => (a.needsUpdate = true)); load(B, S); U.uMix.value = still ? 1 : 0;
  }
  cur = name; pending = null;
  document.documentElement.dataset.field = name;
}
const sections = () => Array.from(document.querySelectorAll("[data-fs]"));
let secs = sections();
const halfH = () => D * Math.tan((FOV / 2) * Math.PI / 180);
function boxToWorld(r, name) {
  const hh = halfH(), hw = hh * camera.aspect, vw = innerWidth, vh = innerHeight;
  const x = ((r.left + r.width / 2) / vw - 0.5) * 2 * hw, y = -((r.top + r.height / 2) / vh - 0.5) * 2 * hh;
  const ww = (r.width / vw) * 2 * hw, wh = (r.height / vh) * 2 * hh;
  const box = name === "constellation" ? BOX.constellation[tall ? "tall" : "wide"] : BOX[name] || (small ? BOX.singleSmall : BOX.single);
  return { x, y, s: Math.min(ww / box[0], wh / box[1]) };
}
const T = { x: 0, y: 0, s: 1, ry: 0, dim: 1 }, NOW = { x: 0, y: 0, s: 1, ry: 0, dim: 1 };
let activeEl = null, prog = 0;
const CYCLE = ["outloud", "tvs", "brickr", "eureka", "veaas"];
let ci = 0, lastCycle = performance.now(), cycling = false;
function setCi(i) { ci = (i + CYCLE.length) % CYCLE.length; lastCycle = performance.now(); dispatchEvent(new CustomEvent("vw:form", { detail: { name: CYCLE[ci], i: ci, dwell: DWELL } })); }
const DWELL = 4300;
/* how far a section is from being in place: 0 while it fills the screen (pinned), growing as it arrives or leaves */
function measure(el) {
  const vh = innerHeight, r = el.getBoundingClientRect(), pin = el.querySelector(":scope > .pin");
  const box = el.querySelector("[data-fa]") || el, br = box.getBoundingClientRect();
  let over, rect;
  if (pin) {
    over = r.top > 0 ? r.top : r.bottom < vh ? vh - r.bottom : 0;
    const pr = pin.getBoundingClientRect();
    rect = { left: br.left, top: br.top - pr.top, width: br.width, height: br.height }; // where the box sits once pinned
  } else {
    const seen = Math.max(0, Math.min(1, (Math.min(vh, br.bottom) - Math.max(0, br.top)) / Math.max(1, br.height)));
    over = (1 - seen) * vh * 0.9;
    rect = br;
  }
  const len = r.height - vh;
  return { el, over, rect, prog: len > 0 ? Math.min(1, Math.max(0, -r.top / len)) : 0.5 };
}
let puffFlip = "puff-b", DECK = null, want = null, phase = "", phaseAt = 0, morphDur = 1.6;
const DISSOLVE = 0.32, GATHER = 0.62;
function appTarget() {
  const r = window.VW_APP.resolve(); if (!r) return;
  const key = r.name === "deck" ? "deck" : r.name;
  const now = performance.now() / 1000;
  if (want === null) want = key;
  if (key !== want && !still) {               // the screen changed: dissolve the current shape where it stands
    want = key; phase = "dissolve"; phaseAt = now; morphDur = DISSOLVE;
    const P = build("puff"), S = { L: P.L, C: P.C, F: P.F, M: new Float32Array(P.M) };
    for (let i = 0; i < N; i++) S.M[i * 4 + 1] = B.M.array[i * 4 + 1];   // keep the colour each dot had in its shape
    puffFlip = puffFlip === "puff-a" ? "puff-b" : "puff-a"; cache[puffFlip] = S; go(puffFlip);
  }
  if (phase === "dissolve") {
    if (now - phaseAt < DISSOLVE * 0.9) return; // hold position while it loosens
    phase = "form"; morphDur = GATHER;            // then glide to the new screen and gather there
  }
  if (phase === "form" && U.uMix.value >= 1) { phase = ""; morphDur = 1.6; }
  const vw = innerWidth, vh = innerHeight, hh = halfH(), hw = hh * camera.aspect, k = (2 * hh) / vh;
  activeEl = null; cycling = false;
  if (r.name === "deck") {
    const d = r.deck, dr = d.getBoundingClientRect(), scale = dr.width / Math.max(1, d.offsetWidth);
    const sig = `deck|${d.offsetWidth}x${d.offsetHeight}|${small ? "s" : "l"}`;
    if (!DECK || DECK.sig !== sig) {
      const cx = dr.left + dr.width / 2, cy = dr.top + dr.height / 2;
      DECK = { sig, tiles: r.tiles.map((t) => { const b = t.getBoundingClientRect();
        return { key: t.dataset.tile, dx: ((b.left + b.width / 2 - cx) / scale) * k, dy: (-(b.top + b.height / 2 - cy) / scale) * k, s: (Math.min(b.width, b.height) / scale) * k / 3.5 }; }) };
    }
    go(sig);
    const rr = r.deckRest || dr;
    Object.assign(T, { x: ((rr.left + rr.width / 2) / vw - 0.5) * 2 * hw, y: -((rr.top + rr.height / 2) / vh - 0.5) * 2 * hh, s: r.deckRest ? 1 : scale, ry: 0, dim: r.dim });
    return;
  }
  if (r.name === "ambient") { go("ambient"); Object.assign(T, { x: 0, y: 0, s: small ? 0.75 : 1, ry: 0, dim: r.dim }); return; }
  go(r.name);
  const w = boxToWorld(r.rect, r.name);
  Object.assign(T, { x: w.x, y: w.y, s: w.s, ry: 0, dim: r.dim });
}
function target() {
  if (window.VW_APP) return appTarget();
  const vh = innerHeight; let best = null;
  for (const el of secs) { const m = measure(el); if (!best || m.over < best.over) best = m; }
  activeEl = best?.el || null;
  if (!best || best.over > vh * 0.45) { go("ambient"); Object.assign(T, { x: 0, y: 0, s: small ? 0.75 : 1, ry: 0, dim: 0.55 }); return; }
  let name = best.el.dataset.fs;
  cycling = name === "cycle"; if (cycling) name = CYCLE[ci];
  go(name);
  const w = boxToWorld(best.rect, name);
  prog = best.prog;
  const dim = 0.4 + 0.6 * (1 - sst(best.over / (vh * 0.45)));
  const turn = FORM[name] && name !== "veaas" ? (prog - 0.5) * 1.3 : 0;
  Object.assign(T, { x: w.x, y: w.y, s: w.s, ry: turn, dim: Math.max(0.0, dim) });
}

/* hero labels follow the five forms */
const labels = Array.from(document.querySelectorAll("[data-anchor]"));
const v3 = new THREE.Vector3();
function placeLabels(show) {
  labels.forEach((l) => {
    const k = l.dataset.anchor, a = k === "veaas" ? [0, 0] : ANCH[tall ? "tall" : "wide"][k];
    const lift = k === "veaas" ? 1.12 : 0.78;
    v3.set(a[0], a[1] + lift, 0).applyMatrix4(holder.matrixWorld).project(camera);
    l.style.setProperty("--lx", ((v3.x * 0.5 + 0.5) * innerWidth).toFixed(1) + "px");
    l.style.setProperty("--ly", ((-v3.y * 0.5 + 0.5) * innerHeight).toFixed(1) + "px");
    l.classList.toggle("on", show);
  });
}
labels.forEach((l) => {
  const k = PAL_I[l.dataset.anchor];
  l.addEventListener("pointerenter", () => (U.uFocus.value = k));
  l.addEventListener("pointerleave", () => (U.uFocus.value = -1));
  l.addEventListener("focus", () => (U.uFocus.value = k));
  l.addEventListener("blur", () => (U.uFocus.value = -1));
});

/* pointer pushes the dots */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
let pointerOn = 0, px = 0, py = 0;
const drag = { on: false, x: 0, y: 0, moved: 0, ry: 0, rx: 0, v: 0 };
addEventListener("pointerdown", (e) => {
  if (!e.target.closest?.("[data-tap]") || e.target.closest("a, button")) return;
  Object.assign(drag, { on: true, x: e.clientX, y: e.clientY, moved: 0, v: 0 });
}, { passive: true });
addEventListener("pointermove", (e) => {
  if (!drag.on) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
  drag.moved += Math.abs(dx) + Math.abs(dy);
  drag.ry += dx * 0.009; drag.v = dx * 0.0016; drag.rx = Math.max(-0.5, Math.min(0.5, drag.rx + dy * 0.004));
}, { passive: true });
const endDrag = (e) => {
  if (!drag.on) return; drag.on = false;
  if (drag.moved < 8 && e.type === "pointerup") {
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hit)) { U.uTap.value.copy(hit); U.uTapT.value = 0; }
  }
};
addEventListener("pointerup", endDrag, { passive: true });
addEventListener("pointercancel", endDrag, { passive: true });
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  px = ndc.x; py = ndc.y;
  ray.setFromCamera(ndc, camera);
  if (ray.ray.intersectPlane(plane, hit)) { U.uPointer.value.copy(hit); pointerOn = 1; }
}, { passive: true });
document.addEventListener("pointerleave", () => (pointerOn = 0));

function resize() {
  const w = innerWidth, h = innerHeight, t = w / h < 0.9;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (t !== tall) { tall = t; if (cur === "constellation") { const c = cur; cur = null; go(c); } }
  secs = sections();
}
addEventListener("resize", resize); resize();

/* ---------------- loop */
const clock = new THREE.Clock();
let lastY = scrollY, vel = 0;
{ const S0 = build("thread"); load(A, S0); load(B, S0); cur = "thread"; U.uMix.value = 1; }
target(); NOW.x = T.x; NOW.y = T.y; NOW.s = T.s;
renderer.setAnimationLoop(() => {
  if (document.hidden) return;
  const dt = Math.min(clock.getDelta(), 0.05);
  U.uTime.value += dt * (still ? 0.15 : 1);
  U.uTapT.value = Math.min(9, U.uTapT.value + dt);
  target();
  if (cycling && !still && U.uMix.value >= 1 && performance.now() - lastCycle > DWELL) setCi(ci + 1);
  if (U.uMix.value < 1) U.uMix.value = Math.min(1, U.uMix.value + dt / (window.VW_APP ? morphDur : 1.6));
  const y = scrollY; vel += (Math.abs(y - lastY) / Math.max(dt, 0.001) - vel) * 0.12; lastY = y;
  U.uScatter.value = still ? 0 : Math.min(0.28, vel * 0.00018);
  const app = !!window.VW_APP, fast = app && phase === "form", k = Math.min(1, dt * (still ? 20 : fast ? 10 : app ? 6 : 5)), kp = Math.min(1, dt * (still ? 20 : fast ? 11 : app ? 8 : 6));
  NOW.x += (T.x - NOW.x) * kp; NOW.y += (T.y - NOW.y) * kp;
  for (const key of ["s", "ry", "dim"]) NOW[key] += (T[key] - NOW[key]) * k;
  holder.position.set(NOW.x, NOW.y, 0);
  holder.scale.setScalar(NOW.s);
  if (!drag.on) { drag.ry *= 0.985; drag.rx *= 0.95; drag.ry += drag.v; drag.v *= 0.92; }
  holder.rotation.y = NOW.ry + (still ? 0 : Math.sin(U.uTime.value * 0.16) * 0.12) + px * 0.12 + drag.ry;
  holder.rotation.x = -py * 0.08 + drag.rx;
  U.uSize.value = Math.min(1.3, Math.max(small ? 0.9 : 0.7, Math.sqrt(NOW.s) * (small ? 1.15 : 1)));
  U.uDim.value = NOW.dim;
  // phones: dots sit closer together, so the app's forms are toned down (most on Home, where five share the screen)
  // desktop: Home spreads the dots over five large forms, so they get bigger, brighter dots
  const onDeck = !!(cur && cur.startsWith("deck"));
  const gainT = !window.VW_APP ? 1 : small ? (onDeck ? 0.5 : 0.68) : onDeck ? 1.45 : 1.1;
  const ptT = window.VW_APP && !small ? (onDeck ? 1.3 : 1.1) : 1;
  U.uGain.value += (gainT - U.uGain.value) * Math.min(1, dt * 4);
  U.uPtK.value += (ptT - U.uPtK.value) * Math.min(1, dt * 4);
  U.uPointerOn.value += (pointerOn - U.uPointerOn.value) * Math.min(1, dt * 5);
  holder.updateMatrixWorld();
  if (labels.length) placeLabels(cur === "constellation" && U.uMix.value >= 1 && activeEl?.id === "top" && document.documentElement.style.getPropertyValue("--hero-t") > 0.75);
  renderer.render(scene, camera);
});
window.VWField = { dbg: () => ({ cur, phase, want, mix: U.uMix.value, dim: NOW.dim, s: NOW.s, x: NOW.x }), go, focus: (k) => { U.uFocus.value = k && PAL_I[k] !== undefined ? PAL_I[k] : -1; }, pick: (name) => { const i = CYCLE.indexOf(name); if (i >= 0) setCi(i); }, refresh: () => { secs = sections(); } };
setCi(0);
