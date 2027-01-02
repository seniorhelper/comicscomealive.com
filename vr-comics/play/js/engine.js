// Comics Come Alive: the step-inside comic engine.
// Seated and hands-free friendly. Works three ways: VR headset (gaze, controllers or hand pinch), mouse, touch.
// A comic is a list of panels. Each panel builds a small 3D set around the reader, who never has to move.
import * as THREE from 'three';

export const EYE = 1.2, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
export const ease = { out: (k) => 1 - (1 - k) ** 3, io: (k) => k * k * (3 - 2 * k), back: (k) => { const c = 1.70158; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; }, lin: (k) => k, bounce: (k) => { const n = 7.5625, d = 2.75; if (k < 1 / d) return n * k * k; if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75; if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375; return n * (k -= 2.625 / d) * k + 0.984375; } };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _a = V(), _b = V(), _c = V(), _d = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();
const FONT_T = '"Bowlby One", "Arial Black", "Impact", sans-serif', FONT_B = '"Patrick Hand", "Comic Sans MS", "Chalkboard SE", "Trebuchet MS", sans-serif';

// ---------------------------------------------------------------- sound: small synth, no files
class Sound {
  constructor() { this.on = true; this.ctx = null; }
  wake() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.on = false; } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }
  tone(f0, f1, dur, type = 'sine', vol = 0.12, at = 0) {
    if (!this.on || !this.ctx) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
  }
  noise(dur, f0, f1, vol = 0.1, at = 0) {
    if (!this.on || !this.ctx) return; const c = this.ctx, t = c.currentTime + at, n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(c.destination); s.start(t);
  }
  pop() { this.tone(520, 980, 0.09, 'triangle', 0.14); }
  ding() { this.tone(880, 880, 0.35, 'sine', 0.12); this.tone(1320, 1320, 0.45, 'sine', 0.08, 0.08); }
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, 0.3, 'triangle', 0.11, i * 0.11)); }
  whoosh() { this.noise(0.45, 300, 2400, 0.12); }
  page() { this.noise(0.28, 2600, 700, 0.1); }
  thud() { this.tone(140, 50, 0.22, 'sine', 0.22); this.noise(0.12, 300, 120, 0.1); }
  wheek() { this.tone(900, 2500, 0.16, 'sawtooth', 0.05); this.tone(1000, 2900, 0.2, 'sawtooth', 0.05, 0.2); }
  munch() { for (let i = 0; i < 4; i++) this.noise(0.05, 1800, 900, 0.09, i * 0.11); }
  purr() { for (let i = 0; i < 9; i++) this.tone(68, 60, 0.06, 'square', 0.035, i * 0.07); }
  zap() { this.tone(1400, 200, 0.25, 'sawtooth', 0.06); }
  hover() { this.tone(700, 760, 0.04, 'sine', 0.04); }
}

// ---------------------------------------------------------------- canvas art helpers
function wrapLines(g, text, maxW) { const out = []; for (const para of String(text).split('\n')) { let line = ''; for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } out.push(line); } return out; }
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function burst(g, cx, cy, rx, ry, n, depth, seed = 3) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU - Math.PI / 2, j = 0.5 + 0.5 * Math.sin(i * 12.9898 * seed), k = i % 2 ? 1 - depth * (0.75 + 0.25 * j) : 1 - 0.1 * j; g.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } g.closePath(); }
export function dots(g, x, y, w, h, color, step = 14, r0 = 1, r1 = 5, dir = 1) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = color; for (let j = 0, yy = y; yy < y + h + step; yy += step * 0.866, j++) for (let xx = x + (j % 2 ? step / 2 : 0); xx < x + w + step; xx += step) { const k = dir > 0 ? (yy - y) / h : 1 - (yy - y) / h, r = lerp(r0, r1, clamp(k)); if (r > 0.3) { g.beginPath(); g.arc(xx, yy, r, 0, TAU); g.fill(); } } g.restore(); }
export { rrect, burst, wrapLines, FONT_T, FONT_B };

// ---------------------------------------------------------------- the engine
export class ComicVR {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.xr.enabled = true; r.xr.setReferenceSpaceType('local-floor'); r.xr.setFoveation(1);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0xfff3c4);
    this.rig = new THREE.Group(); this.scene.add(this.rig);
    this.camera = new THREE.PerspectiveCamera(68, 1, 0.05, 400); this.camera.position.set(0, EYE, 0); this.rig.add(this.camera);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xb9a487, 1.5); this.sun = new THREE.DirectionalLight(0xffffff, 2.2); this.sun.position.set(3, 6, 4); this.scene.add(this.hemi, this.sun);
    this.ptr = { o: V(0, EYE, 0), d: V(0, 0, -1), down: false, src: 'gaze' }; this.lockLook = false; this._pdown = false; this.snd = new Sound(); this.t = 0; this.yaw = 0; this.pitch = 0; this.inXR = false; this.hits = []; this.updaters = []; this.tweens = []; this.boards = []; this.root = null; this.busy = false; this.hover = null; this.dwell = 0; this.lastSelect = -99; this.onExit = null; this.reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.lifeU = { uRev: { value: 999 }, uRim: { value: 0.16 } }; this._grad = this._gradient(); this._ink = new Map(); this._mk();
    this._input(canvas);
    const size = () => { if (r.xr.isPresenting) return; const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; r.setSize(w, h, false); this.camera.aspect = w / h; this.camera.fov = w < h ? 86 : 68; this.camera.updateProjectionMatrix(); };
    this.resize = size; addEventListener('resize', size); size();
    r.xr.addEventListener('sessionstart', () => { this.inXR = true; this.reticle.visible = true; this._recenterIn = 0.6; document.body.classList.add('in-xr'); if (this.onEnter) this.onEnter(); });
    r.xr.addEventListener('sessionend', () => { this.inXR = false; this.reticle.visible = false; this.rig.position.set(0, 0, 0); this.rig.rotation.set(0, 0, 0); this.camera.position.set(0, EYE, 0); this.camera.rotation.set(0, 0, 0); this.yaw = this.pitch = 0; document.body.classList.remove('in-xr'); size(); if (this.onExit) this.onExit(); });
    let last = 0; r.setAnimationLoop((ms) => { const now = ms / 1000, dt = clamp(now - last, 0, 0.05); last = now; if (!this.paused) this._frame(dt); });
  }
  // ---------- fixed helpers: sky dome, fade shell, reticle, hover ring, hands
  _gradient() { const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 255, 255, 255, 255]), t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; }
  _mk() {
    // halftone sky: two tone gradient with printed dots that grow toward the horizon, plus optional rays
    this.skyU = { uLife: { value: 1 }, uTop: { value: new THREE.Color(0x58c7ff) }, uBot: { value: new THREE.Color(0xfff3c4) }, uDot: { value: new THREE.Color(0xffffff) }, uRay: { value: 0 }, uRayDir: { value: V(0, 0.2, -1).normalize() }, uDotAmt: { value: 1 } };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyU,
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vD; uniform vec3 uTop, uBot, uDot, uRayDir; uniform float uRay, uDotAmt, uLife;
        void main(){ vec3 d = normalize(vD); float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0); vec3 c = mix(uBot, uTop, smoothstep(0.42, 0.95, h));
          vec2 g = vec2(atan(d.x, d.z) * 28.0, asin(clamp(d.y, -1.0, 1.0)) * 44.0); g.x += step(1.0, mod(floor(g.y), 2.0)) * 0.5; vec2 f = fract(g) - 0.5; f.x *= max(cos(asin(clamp(d.y, -1.0, 1.0))), 0.25);
          float rad = 0.44 * (1.0 - smoothstep(0.38, 0.86, h)) * uDotAmt; float dotm = 1.0 - smoothstep(rad - 0.05, rad + 0.05, length(f)); c = mix(c, uDot, dotm * 0.55 * step(0.02, rad));
          if (uRay > 0.0) { vec3 r = normalize(uRayDir); vec3 p = normalize(d - r * dot(d, r)); vec3 ux = normalize(cross(r, vec3(0.0, 1.0, 0.0))); vec3 uy = cross(r, ux); float a = atan(dot(p, uy), dot(p, ux)); float ray = step(0.5, fract(a * 12.0 / 6.2831853)); float near = smoothstep(-0.3, 0.9, dot(d, r)); c = mix(c, mix(c, uDot, 0.38), ray * near * uRay); }
          float sl = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(0.965, 0.94, 0.865) * (0.3 + 0.75 * sl), c, uLife); gl_FragColor = vec4(c, 1.0); }` }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -100; this.scene.add(this.sky);
    // page-turn fade: a shell around the eyes that fills with halftone dots
    this.fadeU = { uK: { value: 0 }, uCol: { value: new THREE.Color(0xfffdf2) } };
    this.fade = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, fog: false, uniforms: this.fadeU,
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vD; uniform float uK; uniform vec3 uCol; void main(){ vec3 d = normalize(vD); vec2 g = vec2(atan(d.x, -d.z) * 9.0, asin(clamp(d.y, -1.0, 1.0)) * 9.0); g.x += step(1.0, mod(floor(g.y), 2.0)) * 0.5; float l = length(fract(g) - 0.5); float edge = uK * 1.25 - 0.25 * (0.5 + 0.5 * d.y); float a = 1.0 - smoothstep(edge * 0.78 - 0.04, edge * 0.78 + 0.04, l); a = max(a, smoothstep(0.82, 1.0, uK)); if (a < 0.01) discard; gl_FragColor = vec4(uCol, a); }` }));
    this.fade.renderOrder = 999; this.fade.frustumCulled = false; this.fade.visible = false; this.camera.add(this.fade);
    // gaze reticle (headset only)
    this.reticle = new THREE.Mesh(new THREE.RingGeometry(0.006, 0.011, 20), new THREE.MeshBasicMaterial({ color: 0x111111, depthTest: false, transparent: true, opacity: 0.85, fog: false })); this.reticle.position.z = -1.2; this.reticle.renderOrder = 998; this.reticle.visible = false; this.camera.add(this.reticle);
    // hover ring: shows what is picked and fills while you hold your gaze
    this.ringU = { uP: { value: 0 }, uT: { value: 0 } };
    this.ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, uniforms: this.ringU,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vU; uniform float uP, uT; void main(){ float r = length(vU) * 2.0; float a = atan(vU.x, vU.y) / 6.2831853 + 0.5; float band = smoothstep(0.80, 0.84, r) * (1.0 - smoothstep(0.96, 1.0, r)); float dash = step(0.5, fract(a * 16.0 + uT * 0.6)); float fill = step(a, uP); vec3 c = mix(vec3(1.0), vec3(1.0, 0.82, 0.1), fill); float al = band * max(fill, dash * 0.9); float ink = smoothstep(0.76, 0.80, r) * (1.0 - smoothstep(1.0, 1.04, r)) * 0.0; if (al < 0.02) discard; gl_FragColor = vec4(c, al + ink); }` }));
    this.ring.renderOrder = 997; this.ring.visible = false; this.scene.add(this.ring);
    // hands or controllers: a white comic glove dot and a short pointing line
    this.ctrl = [0, 1].map((i) => { const c = this.renderer.xr.getController(i); c.userData.on = false; const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); const ink = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.BackSide })); const line = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 1, 6).rotateX(Math.PI / 2).translate(0, 0, -0.5), new THREE.MeshBasicMaterial({ color: 0xffd91a, transparent: true, opacity: 0.8 })); line.scale.z = 1.2; c.add(dot, ink, line); c.visible = false;
      c.addEventListener('connected', () => { c.visible = true; c.userData.on = true; }); c.addEventListener('disconnected', () => { c.visible = false; c.userData.on = false; });
      c.addEventListener('selectend', () => { c.userData.sel = false; }); c.addEventListener('selectstart', () => { c.userData.sel = true; this.snd.wake(); this.lastSelect = this.t; c.getWorldPosition(_a); _b.set(0, 0, -1).applyQuaternion(c.getWorldQuaternion(_q)); const h = this._pick(_a, _b); if (h) this._fire(h); });
      this.rig.add(c); return c; });
  }
  /** true on an upright phone screen, where things far to the side are off screen */
  get narrow() { return !this.inXR && this.camera.aspect < 0.85; }
  // ---------- comic look
  /** toon material. Every toon surface starts as gray ink on paper and floods with color in a wave that rolls out from the reader. */
  toon(color, o = {}) { const m = new THREE.MeshToonMaterial({ color, gradientMap: this._grad, ...o }), U = this.lifeU;
    m.onBeforeCompile = (s) => { s.uniforms.uRev = U.uRev; s.uniforms.uRim = U.uRim;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCW;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 cw = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n cw = instanceMatrix * cw;\n#endif\n vCW = (modelMatrix * cw).xyz; }');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCW; uniform float uRev; uniform float uRim;').replace('#include <dithering_fragment>', `#include <dithering_fragment>
        { float rim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 3.0); gl_FragColor.rgb += rim * uRim * vec3(1.0, 0.97, 0.88);
          float d = length(vCW - vec3(0.0, 1.2, 0.0)); float k = smoothstep(uRev, uRev - 1.6, d); float l = dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11)); vec3 inked = vec3(0.965, 0.94, 0.865) * (0.22 + 0.86 * l);
          float edge = smoothstep(uRev - 2.2, uRev - 1.2, d) * (1.0 - smoothstep(uRev - 0.5, uRev, d)); gl_FragColor.rgb = mix(inked, gl_FragColor.rgb, k) + edge * vec3(1.0, 0.85, 0.2) * 0.55 * step(uRev, 90.0); }`); };
    m.customProgramCacheKey = () => 'life1'; return m; }
  flat(color, o = {}) { return new THREE.MeshBasicMaterial({ color, ...o }); }
  inkMat(w) { let m = this._ink.get(w); if (!m) { m = new THREE.MeshBasicMaterial({ color: 0x14121a, side: THREE.BackSide }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${w.toFixed(4)};`); }; m.customProgramCacheKey = () => 'ink' + w; m.userData.keep = true; this._ink.set(w, m); } return m; }
  /** a toon mesh with a printed ink outline. o: { p, r, s, ink (width in meters, 0 = none), parent, mat } */
  prim(geo, color, o = {}) {
    const m = new THREE.Mesh(geo, o.mat || this.toon(color)); if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.s !== undefined) { if (typeof o.s === 'number') m.scale.setScalar(o.s); else m.scale.set(...o.s); }
    const w = o.ink === undefined ? 0.012 : o.ink; if (w) { const box = geo.type === 'BoxGeometry' && geo.parameters, k = new THREE.Mesh(geo, this.inkMat(box ? 0 : w)); if (box) k.scale.set(1 + 2 * w / (box.width * m.scale.x), 1 + 2 * w / (box.height * m.scale.y), 1 + 2 * w / (box.depth * m.scale.z)); k.userData.ink = true; m.add(k); }
    (o.parent || this.root).add(m); return m;
  }
  setSky(o = {}) { const u = this.skyU; if (o.top !== undefined) u.uTop.value.set(o.top); if (o.bot !== undefined) u.uBot.value.set(o.bot); if (o.dot !== undefined) u.uDot.value.set(o.dot); u.uRay.value = o.rays || 0; u.uDotAmt.value = o.dots ?? 1; if (o.rayDir) u.uRayDir.value.set(...o.rayDir).normalize(); if (o.hemi) { this.hemi.color.set(o.hemi[0]); this.hemi.groundColor.set(o.hemi[1]); this.hemi.intensity = o.hemi[2] ?? 1.5; } if (o.sun) { this.sun.color.set(o.sun[0]); this.sun.intensity = o.sun[1]; if (o.sun[2]) this.sun.position.set(...o.sun[2]); } this.scene.fog = o.fog ? new THREE.Fog(o.fog[0], o.fog[1], o.fog[2]) : null; }
  tex(canvas) { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  /** paint a canvas and get a flat mesh of it. w = width in meters */
  art(pw, ph, w, draw, o = {}) { const c = document.createElement('canvas'); c.width = pw; c.height = ph; draw(c.getContext('2d'), pw, ph); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * ph / pw), new (o.lit ? THREE.MeshToonMaterial : THREE.MeshBasicMaterial)({ map: this.tex(c), transparent: o.alpha !== false, side: o.side ?? THREE.DoubleSide, depthWrite: o.alpha === false, fog: false, alphaTest: o.alpha === false ? 0 : 0.02, ...(o.lit ? { gradientMap: this._grad } : {}) })); if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); (o.parent || this.root).add(m); return m; }
  /** a speech bubble, caption box, shout or button. kind: say | cap | shout | think | btn | title */
  bubble(text, o = {}) {
    const kind = o.kind || 'say', W = o.w || (kind === 'cap' ? 1.1 : 0.9), px = 640, pad = kind === 'shout' ? 96 : 42, fs = o.fs || (kind === 'shout' || kind === 'title' ? 84 : kind === 'btn' ? 54 : kind === 'cap' ? 44 : 50);
    const font = (kind === 'shout' || kind === 'btn' || kind === 'title' ? `${Math.round(fs * 0.9)}px ${FONT_T}` : `${Math.round(fs * 1.12)}px ${FONT_B}`), mc = document.createElement('canvas').getContext('2d'); mc.font = font; const lines = wrapLines(mc, kind === 'cap' || kind === 'btn' ? String(text).toUpperCase() : text, px - pad * 2), lh = fs * 1.16, tail = kind === 'say' || kind === 'think' ? 64 : 0, ph = Math.ceil(lines.length * lh + pad * 2 + tail);
    const mesh = this.art(px, ph, W, (g) => {
      g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#14121a'; const bh = ph - tail;
      if (kind === 'cap') { g.fillStyle = '#14121a'; g.fillRect(14, 14, px - 16, bh - 16); g.fillStyle = o.color || '#ffd91a'; g.fillRect(5, 5, px - 20, bh - 20); g.strokeRect(5, 5, px - 20, bh - 20); }
      else if (kind === 'btn') { g.fillStyle = '#14121a'; g.fillRect(16, 16, px - 18, bh - 18); g.fillStyle = o.color || '#ff3d2e'; g.fillRect(5, 5, px - 22, bh - 22); g.strokeRect(5, 5, px - 22, bh - 22); }
      else if (kind === 'shout') { g.fillStyle = '#14121a'; burst(g, px / 2 + 8, bh / 2 + 8, px / 2 - 10, bh / 2 - 10, 13, 0.24); g.fill(); g.fillStyle = o.color || '#fff'; burst(g, px / 2, bh / 2, px / 2 - 12, bh / 2 - 12, 13, 0.24); g.fill(); g.stroke(); }
      else if (kind === 'title') { /* bare lettering */ }
      else { const tx = px * (o.tail ?? 0.3); g.fillStyle = o.color || '#fff'; rrect(g, 6, 6, px - 12, bh - 12, kind === 'think' ? 90 : 56); g.fill(); g.stroke(); if (kind === 'think') { for (const [dx, dy, r] of [[0, 14, 17], [-22, 42, 10]]) { g.beginPath(); g.arc(tx + dx, bh + dy - 8, r, 0, TAU); g.fill(); g.stroke(); } } else { g.beginPath(); g.moveTo(tx - 30, bh - 11); g.lineTo(tx - 44, ph - 6); g.lineTo(tx + 34, bh - 11); g.fill(); g.beginPath(); g.moveTo(tx - 30, bh - 10); g.lineTo(tx - 44, ph - 6); g.lineTo(tx + 34, bh - 10); g.stroke(); } }
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { const y = pad + lh * (i + 0.5) + (kind === 'btn' || kind === 'cap' ? -4 : 0);
        if (kind === 'title' || kind === 'shout' || kind === 'btn') { g.lineWidth = kind === 'btn' ? 8 : 14; g.strokeStyle = '#14121a'; g.strokeText(l, px / 2, y); g.fillStyle = o.ink || (kind === 'btn' ? '#fff' : kind === 'shout' ? '#ff3d2e' : '#ffd91a'); g.fillText(l, px / 2, y); }
        else { g.fillStyle = o.ink || '#14121a'; g.fillText(l, px / 2, y); } });
    }, { parent: o.parent });
    mesh.renderOrder = 20; mesh.material.depthTest = o.depth ?? true; if (o.p) mesh.position.set(...o.p); mesh.userData.h = W * ph / px; mesh.userData.w = W;
    if (o.face !== false) this.boards.push(mesh); if (o.pop !== false) { mesh.scale.setScalar(0.001); this.tween(0.35, (k) => mesh.scale.setScalar(Math.max(0.001, k)), ease.back, o.delay || 0); if (!o.quiet) setTimeout(() => this.snd.pop(), (o.delay || 0) * 1000); }
    return mesh;
  }
  /** a big sound-effect word that pops and floats away */
  sfx(text, p, o = {}) { const m = this.bubble(text, { kind: 'title', w: o.w || 0.7, fs: 110, ink: o.color || '#ffd91a', p, pop: false, depth: false }); const rz = (Math.random() - 0.5) * 0.5, y0 = p[1]; m.userData.tilt = rz; this.tween(o.dur || 1.3, (k) => { m.scale.setScalar(k < 0.2 ? ease.back(k / 0.2) : 1 + 0.15 * k); m.position.y = y0 + 0.25 * k; m.material.opacity = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1; }, ease.lin).then(() => this.drop(m)); return m; }
  drop(o) { if (!o) return; const i = this.boards.indexOf(o); if (i >= 0) this.boards.splice(i, 1); this.hits = this.hits.filter((h) => h.obj !== o); if (o.parent) o.parent.remove(o); o.traverse((n) => { if (n.geometry && !n.geometry.userData.keep) n.geometry.dispose(); const ms = n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : []; for (const m of ms) if (!m.userData.keep) { if (m.map && !m.map.userData.keep) m.map.dispose(); m.dispose(); } }); }
  // ---------- things you can pick
  /** o: { r (pick radius, meters), on(), touch (also fires when a hand reaches toward it), reach (how close the hand must get), dwell (seconds), y (ring lift) } */
  hit(obj, o) { const h = { obj, r: o.r || 0.25, on: o.on, touch: !!o.touch, reach: o.reach || (o.r || 0.25) * 0.85, dwell: o.dwell || 1.1, y: o.y || 0, live: true, in: false, cool: 0 }; this.hits.push(h); return h; }
  button(text, p, on, o = {}) { const b = this.bubble(text, { kind: 'btn', w: o.w || 0.62, p, ...o }); const h = this.hit(b, { r: (o.w || 0.62) * 0.42, on: () => { this.snd.pop(); on(); } }); b.userData.hit = h; return b; }
  _pick(org, dir) { let best = null, bd = 1e9; for (const h of this.hits) { if (!h.live || !h.obj.parent) continue; h.obj.getWorldPosition(_c); _c.y += h.y; _d.subVectors(_c, org); const along = _d.dot(dir); if (along < 0.15) continue; const miss = Math.sqrt(Math.max(0, _d.lengthSq() - along * along)); if (miss < h.r && along < bd) { bd = along; best = h; } } return best; }
  _fire(h) { if (this.busy || !h.live || h.cool > 0) return; h.cool = 0.5; this.dwell = 0; if (h.on) h.on(h); }
  _input(cv) {
    let down = null, moved = 0; const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); this.mouse = null;
    const at = (e) => { const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, this.camera); return ray.ray; };
    cv.addEventListener('pointerdown', (e) => { this.snd.wake(); down = { x: e.clientX, y: e.clientY }; moved = 0; this._pdown = true; if (!this.inXR) { const r0 = at(e); this.mouse = { o: r0.origin.clone(), d: r0.direction.clone(), touch: e.pointerType === 'touch' }; } cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (this.inXR) return; if (down) { const dx = e.clientX - down.x, dy = e.clientY - down.y; moved += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY; const k = this.lockLook ? 0 : 0.0042 * (this.camera.fov / 68); this.yaw = clamp(this.yaw + dx * k, -1.9, 1.9); this.pitch = clamp(this.pitch + dy * k, -0.9, 0.9); } const r = at(e); this.mouse = { o: r.origin.clone(), d: r.direction.clone(), touch: e.pointerType === 'touch' }; });
    const up = (e) => { this._pdown = false; if (!down) return; down = null; if (this.inXR || (moved > 9 && !this.lockLook)) return; const r = at(e), h = this._pick(r.origin, r.direction); if (h) this._fire(h); if (e.pointerType === 'touch') this.mouse = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { down = null; this._pdown = false; }); cv.addEventListener('pointerleave', () => { if (!down) this.mouse = null; });
  }
  // ---------- time
  tween(dur, fn, ez = ease.io, delay = 0) { let done; const p = new Promise((r) => { done = r; }); this.tweens.push({ t: -delay, dur: Math.max(0.001, dur), fn, ez, done, root: this.root }); return p; }
  wait(s) { return this.tween(s, () => {}); }
  onUpdate(fn) { this.updaters.push(fn); }
  /** call often during a long build so the picture keeps moving */
  tick() { return new Promise((r) => setTimeout(r, 0)); }
  async fadeTo(k1, dur = 0.45, color) { if (color !== undefined) this.fadeU.uCol.value.set(color); const k0 = this.fadeU.uK.value; this.fade.visible = true; if (this.reduce) dur *= 0.6; await this.tween(dur, (k) => { this.fadeU.uK.value = lerp(k0, k1, k); }, ease.io); if (k1 <= 0) this.fade.visible = false; }
  /** leave the current panel and build the next one behind a page-turn of halftone dots */
  async go(build, o = {}) {
    if (this.busy) return; this.busy = true; this.snd.page(); await this.fadeTo(1, 0.4, o.color ?? 0xfffdf2);
    this.clear(); this.root = new THREE.Group(); this.scene.add(this.root); this.setSky({});
    try { await build(this); } catch (e) { console.error('[comic] panel failed', e); if (o.fallback && !o._fb) { this.busy = false; return this.go(o.fallback, { _fb: true }); } }
    if (this.inXR && this.onEnter) this.onEnter(); this.recenter(); this.busy = false; this._motes(); if (this.reduce || o.noInk) { this.lifeU.uRev.value = 999; this.skyU.uLife.value = 1; } else { this.lifeU.uRev.value = 0; this.skyU.uLife.value = 0; const r = this.root; this.tweens.push({ t: -0.55, dur: 2.6, fn: (k) => { this.lifeU.uRev.value = k >= 1 ? 999 : 0.4 + k * k * 75; this.skyU.uLife.value = Math.min(1, k * 1.6); }, ez: ease.lin, done: () => {}, root: r }); setTimeout(() => this.snd.tone(260, 880, 0.9, 'sine', 0.05), 650); }
    await this.fadeTo(0, 0.5);
  }
  /** slow drifting paper flecks: depth cues that make a set feel like a place */
  _motes() { if (this.noMotes || !this.root) { this.noMotes = false; return; } const n = 70, g = new THREE.PlaneGeometry(0.035, 0.035), im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, fog: false }), n), P = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V(1, 1, 1), p = V(); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = 1.6 + Math.random() * 7; P.push([Math.sin(a) * r, 0.3 + Math.random() * 4.2, Math.cos(a) * r, Math.random() * TAU, 0.4 + Math.random()]); } im.frustumCulled = false; im.renderOrder = 5; this.root.add(im); this.onUpdate((dt, t) => { for (let i = 0; i < n; i++) { const a = P[i]; p.set(a[0] + 0.25 * Math.sin(t * 0.3 * a[4] + a[3]), a[1] + 0.2 * Math.sin(t * 0.23 * a[4] + a[3] * 2), a[2] + 0.25 * Math.cos(t * 0.27 * a[4] + a[3])); e.set(t * 0.4 * a[4] + a[3], t * 0.3 + a[3], 0); m.compose(p, q.setFromEuler(e), s); im.setMatrixAt(i, m); } im.instanceMatrix.needsUpdate = true; }); }
  clear() { this.lockLook = false; this.hits.length = 0; this.updaters.length = 0; this.boards.length = 0; this.lifeU.uRev.value = 999; this.skyU.uLife.value = 1; for (const t of this.tweens) if (t.root === this.root && t.fn !== undefined && !t.keep) t.dead = true; this.tweens = this.tweens.filter((t) => !t.dead); this.ring.visible = false; this.hover = null; if (this.root) { const r = this.root; this.scene.remove(r); r.traverse((n) => { if (n.geometry && !n.geometry.userData.keep) n.geometry.dispose(); const ms = n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : []; for (const m of ms) if (!m.userData.keep) { for (const k of ['map', 'alphaMap']) if (m[k] && !m[k].userData.keep) m[k].dispose(); m.dispose(); } }); this.root = null; } }
  /** put the reader back at the center of the panel, facing it, whatever chair or recliner they are in */
  recenter() {
    if (!this.inXR) { this.yaw = 0; this.pitch = 0; return; }
    const c = this.camera, p = c.position; if (!this._seen && p.x === 0 && p.z === 0 && Math.abs(p.y - EYE) < 1e-6) { this._recenterIn = 0.3; return; } this._seen = true;   // no head pose yet: try again shortly
    _b.set(0, 0, 1).applyQuaternion(c.quaternion); const fy = Math.atan2(_b.x, _b.z);   // which way the head faces, inside the rig
    this.rig.rotation.set(0, -fy, 0); _a.copy(p).applyAxisAngle(_d.set(0, 1, 0), -fy); this.rig.position.set(-_a.x, EYE - _a.y, -_a.z);
  }
  _frame(dt) {
    this.t += dt; const t = this.t;
    if (!this.inXR) { this.camera.rotation.set(0, 0, 0); this.camera.rotateY(-this.yaw); this.camera.rotateX(-this.pitch); } else if (this._recenterIn > 0) { this._recenterIn -= dt; if (this._recenterIn <= 0) this.recenter(); }
    for (let i = this.tweens.length - 1; i >= 0; i--) { const w = this.tweens[i]; w.t += dt; if (w.t < 0) continue; const k = clamp(w.t / w.dur); try { w.fn(w.ez(k), k); } catch (e) { console.warn(e); w.t = w.dur; } if (w.t >= w.dur) { this.tweens.splice(i, 1); w.done(); } }
    for (let i = 0; i < this.updaters.length; i++) { try { this.updaters[i](dt, t); } catch (e) { console.warn('[comic] update', e); this.updaters.splice(i, 1); i--; } }
    // eyes
    const cam = this.camera; if (!this.inXR) { this.rig.updateMatrixWorld(true); } const ce = cam.matrixWorld.elements; this.eye = this.eye || V(); this.look = this.look || V(); this.eye.set(ce[12], ce[13], ce[14]); this.look.set(-ce[8], -ce[9], -ce[10]).normalize();
    for (const b of this.boards) { if (!b.parent) continue; b.getWorldPosition(_a); b.rotation.set(0, Math.atan2(this.eye.x - _a.x, this.eye.z - _a.z), b.userData.tilt || 0); }
    // the live pointer for comics that draw or aim: a hand or controller ray, the mouse or finger, or else the eyes
    { const P = this.ptr; let got = false; if (this.inXR) { let best = null; for (const c of this.ctrl) if (c.userData.on && (!best || (c.userData.sel && !best.userData.sel))) best = c; if (best) { best.getWorldPosition(P.o); P.d.set(0, 0, -1).applyQuaternion(best.getWorldQuaternion(_q)); P.down = !!best.userData.sel; P.src = 'hand'; got = true; } } else if (this.mouse) { P.o.copy(this.mouse.o); P.d.copy(this.mouse.d); P.down = this._pdown; P.src = 'mouse'; got = true; } if (!got) { P.o.copy(this.eye); P.d.copy(this.look); P.down = false; P.src = 'gaze'; } }
    // what is being looked at or pointed at
    let h = null, org = null, dir = null, dwell = false;
    if (!this.busy) { if (this.inXR) { for (const c of this.ctrl) if (c.userData.on && !h) { c.getWorldPosition(_a); _b.set(0, 0, -1).applyQuaternion(c.getWorldQuaternion(_q)); h = this._pick(_a, _b); } if (!h) { h = this._pick(this.eye, this.look); dwell = !!h; } } else if (this.mouse && !this.mouse.touch) h = this._pick(this.mouse.o, this.mouse.d); }
    for (const x of this.hits) { if (x.cool > 0) x.cool -= dt; }
    if (h !== this.hover) { this.hover = h; this.dwell = 0; if (h) this.snd.hover(); document.body.style.cursor = h ? 'pointer' : ''; }
    if (h && h.live) { h.obj.getWorldPosition(_a); _a.y += h.y; this.ring.position.copy(_a); cam.getWorldQuaternion(_q); this.ring.quaternion.copy(_q); const s = h.r * 2.25; this.ring.scale.set(s, s, s); this.ring.visible = true; this.ringU.uT.value = t; if (dwell && h.cool <= 0) { this.dwell += dt; if (this.dwell >= h.dwell) this._fire(h); } this.ringU.uP.value = dwell ? clamp(this.dwell / h.dwell) : 0; } else this.ring.visible = false;
    // reaching out with a hand
    if (this.inXR && !this.busy) for (const x of this.hits) { if (!x.touch || !x.live || !x.obj.parent) continue; x.obj.getWorldPosition(_a); _a.y += x.y; let near = false; for (const c of this.ctrl) if (c.userData.on) { c.getWorldPosition(_b); if (_b.distanceTo(_a) < x.reach) near = true; } if (near && !x.in) this._fire(x); x.in = near; }
    this.renderer.render(this.scene, this.camera);
  }
  // ---------- headset
  async vrSupported() { try { return !!(navigator.xr && await navigator.xr.isSessionSupported('immersive-vr')); } catch (e) { return false; } }
  async enterVR() { this.snd.wake(); const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] }); try { await this.renderer.xr.setSession(s); } catch (e) { this.renderer.xr.setReferenceSpaceType('local'); await this.renderer.xr.setSession(s); } return s; }
  exitVR() { const s = this.renderer.xr.getSession(); if (s) s.end(); }
}

// ---------------------------------------------------------------- shared set dressing
/** round floor with a printed halftone edge */
export function floor(E, color, o = {}) { const R = o.r || 14, c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512); const grd = g.createRadialGradient(256, 256, 40, 256, 256, 256); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,0.28)'); g.fillStyle = grd; g.fillRect(0, 0, 512, 512); g.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 0; y < 512; y += 13) for (let x = (y / 13 % 2) * 6.5; x < 512; x += 13) { const d = Math.hypot(x - 256, y - 256) / 256, r = clamp((d - 0.25) * 5.5, 0, 4.4); if (r > 0.4) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } } const t = E.tex(c); const m = new THREE.Mesh(new THREE.CircleGeometry(R, 48).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color, map: t, gradientMap: E._grad })); m.position.y = o.y || 0; E.root.add(m); return m; }
/** soft printed shadow under something */
export function shadow(E, x, z, r, y = 0.012) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x14121a, transparent: true, opacity: 0.22, depthWrite: false })); m.position.set(x, y, z); E.root.add(m); return m; }
/** "Turn the page" button, shown when the panel's job is done */
export function nextButton(E, next, o = {}) { E.snd.ding(); return E.button(o.text || 'Turn the page ▶', o.p || (E.narrow ? [0.42, 0.5, -1.75] : [0.95, 0.62, -1.55]), next, { w: 0.6, color: '#1fb655', ...o }); }
/** small "back to the book" button, always low on the left */
export function homeButton(E, home) { return E.button('◀ The book', E.narrow ? [-0.48, 0.5, -1.8] : [-1.3, 0.6, -1.5], home, { w: 0.42, color: '#2a6bff', quiet: true }); }
