// Z-Man and the Couch Cape Caper: your couch gets a cape and you ride along with Z-Man.
// Z-Man is a hero from CouchCape (couchcape.com), the seated superhero game. This comic is its story trailer.
import * as THREE from 'three';
import { TAU, ease, lerp, floor, shadow, dots, burst, FONT_T, FONT_B } from './engine.js';
import { loadZman } from './cast.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cap = (E, text, o = {}) => E.bubble(text, { kind: 'cap', w: 1.7, p: [0, 2.3, -2.7], ...o });

/** the couch you sit on. Its cape shows from the second panel on. */
function couch(E, caped) {
  const g = new THREE.Group(); E.root.add(g); const C1 = 0xff7a2e, C2 = 0xe2541a;
  E.prim(new THREE.BoxGeometry(1.5, 0.3, 1.0), C1, { parent: g, p: [0, 0.32, 0], ink: 0.014 }); E.prim(new THREE.BoxGeometry(1.24, 0.12, 0.84), 0xffa25c, { parent: g, p: [0, 0.5, -0.04], ink: 0.01 });
  for (const s of [-1, 1]) { E.prim(new THREE.BoxGeometry(0.24, 0.58, 1.02), C2, { parent: g, p: [s * 0.74, 0.46, 0], ink: 0.014 }); E.prim(new THREE.CylinderGeometry(0.13, 0.13, 1.02, 12).rotateX(Math.PI / 2), C1, { parent: g, p: [s * 0.74, 0.76, 0], ink: 0.012 }); for (const z of [-0.4, 0.4]) E.prim(new THREE.CylinderGeometry(0.04, 0.03, 0.17, 8), 0x5a3a22, { parent: g, p: [s * 0.62, 0.085, z], ink: 0.008 }); }
  E.prim(new THREE.BoxGeometry(1.5, 0.7, 0.24), C2, { parent: g, p: [0, 0.72, 0.5], ink: 0.014 });
  // the cape: a strip of cloth pinned to the backrest that waves behind
  const cape = new THREE.Group(); cape.position.set(0, 1.02, 0.62); g.add(cape); const geo = new THREE.PlaneGeometry(1.3, 1.7, 6, 10); geo.translate(0, -0.85, 0); const mesh = new THREE.Mesh(geo, E.toon(0xffc21a, { side: THREE.DoubleSide })); cape.add(mesh); E.prim(new THREE.BoxGeometry(1.36, 0.09, 0.05), 0xd8201c, { parent: cape, ink: 0.008 });
  const base = geo.attributes.position.array.slice(), pos = geo.attributes.position; g.userData.wind = 0.5; cape.visible = !!caped; cape.rotation.x = -1.15;
  E.onUpdate((dt, t) => { if (!cape.visible) return; const w = g.userData.wind; for (let i = 0; i < pos.count; i++) { const y = -base[i * 3 + 1], x = base[i * 3]; pos.array[i * 3 + 2] = (0.1 + 0.16 * w) * y * Math.sin(t * (2.2 + 3 * w) - y * 3.2 + x * 1.3) * 0.5; } pos.needsUpdate = true; cape.rotation.x = -1.15 - 0.25 * w + 0.05 * Math.sin(t * 1.3); });
  g.userData.cape = cape; return g;
}
/** Z-Man standing on the ground */
async function standing(E, p, yaw) { const z = await loadZman(E); z.group.position.set(...p); z.group.rotation.y = yaw; E.root.add(z.group); shadow(E, p[0], p[2], 0.5); E.onUpdate((dt, t) => z.update(dt, t)); return z; }
/** Z-Man in the air: carrier sits at his middle. pitch 0 = hovering upright, 1.1 = flying flat */
async function flying(E, p, yaw, pitch) { const z = await loadZman(E), c = new THREE.Group(); c.rotation.order = 'YXZ'; c.position.set(...p); c.rotation.set(pitch, yaw, 0); E.root.add(c); z.group.position.set(0, -0.95, 0); z.group.rotation.set(0, 0, 0); c.add(z.group); E.onUpdate((dt, t) => z.update(dt, t)); z.carrier = c; return z; }
function say(E, z, text, o = {}) { const v = V(); z.kit.bones.head.getWorldPosition(v); return E.bubble(text, { p: [v.x + (o.dx ?? 1.0), v.y + (o.dy ?? 0.2), v.z + 0.4], w: o.w || 1.2, tail: o.tail ?? 0.22, ...o }); }
function city(E, o = {}) {
  const n = 150, geo = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(geo, E.toon(0xffffff), n), ink = new THREE.InstancedMesh(geo, E.inkMat(0), n), m = new THREE.Matrix4(), col = new THREE.Color(), pal = [0x6c7bd9, 0xff8f6b, 0x57c7b6, 0xf7c948, 0x9b6bd6, 0xe86a92, 0x5aa9e6], B = [];
  for (let i = 0; i < n; i++) { const r = (k) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1 + 1) % 1; let x = (r(1) - 0.5) * 150; if (Math.abs(x) < 7) x += x < 0 ? -9 : 9; B.push({ x, z: -170 + r(2) * 190, w: 5 + r(3) * 6, d: 5 + r(4) * 6, h: 6 + r(5) * r(5) * 30 }); im.setColorAt(i, col.set(pal[i % pal.length])); }
  const gy = o.ground ?? -40, put = () => { for (let i = 0; i < n; i++) { const b = B[i]; m.makeScale(b.w, b.h, b.d).setPosition(b.x, gy + b.h / 2, b.z); im.setMatrixAt(i, m); m.makeScale(b.w + 0.5, b.h + 0.5, b.d + 0.5).setPosition(b.x, gy + b.h / 2, b.z); ink.setMatrixAt(i, m); } im.instanceMatrix.needsUpdate = true; ink.instanceMatrix.needsUpdate = true; };
  put(); im.frustumCulled = ink.frustumCulled = false; E.root.add(im, ink); const g = new THREE.Mesh(new THREE.CircleGeometry(260, 40).rotateX(-Math.PI / 2), E.toon(o.street ?? 0x4b5570)); g.position.y = gy; E.root.add(g);
  if (o.speed) E.onUpdate((dt) => { for (const b of B) { b.z += o.speed * dt; if (b.z > 20) b.z -= 190; } put(); });
}
function cloud(E, p, s = 1) { const g = new THREE.Group(); g.position.set(...p); g.scale.setScalar(s); E.root.add(g); for (const [x, y, r] of [[0, 0, 1], [1.1, 0.1, 0.8], [-1.1, 0, 0.75], [0.4, 0.5, 0.7]]) E.prim(new THREE.SphereGeometry(r, 12, 8), 0xffffff, { parent: g, p: [x, y, 0], s: [1, 0.7, 0.8], ink: 0.05 }); return g; }

export const zman = {
  id: 'zman', title: 'Z-Man and the Couch Cape Caper', tag: 'Superhero adventure', color: '#2a6bff', blurb: 'Your couch gets a cape. Catch the groceries and help Z-Man lift a truck.',
  panels: [
    // 1. an ordinary couch
    async (E, C) => {
      E.setSky({ top: 0x58c7ff, bot: 0xd9f3ff, dot: 0xffffff, rays: 0, hemi: [0xffffff, 0xcaa77c, 1.5], sun: [0xffffff, 2.0, [2, 5, 4]] }); floor(E, 0xd9a066, { r: 7 });
      const W = 0xffe9b8; for (const [x, y, w, h] of [[-3.6, 1.7, 3.2, 3.4], [3.6, 1.7, 3.2, 3.4], [0, 0.35, 4.0, 0.7], [0, 3.05, 4.0, 0.7]]) E.prim(new THREE.BoxGeometry(w, h, 0.2), W, { p: [x, y, -5], ink: 0.02 });
      for (const s of [-1, 1]) E.prim(new THREE.BoxGeometry(0.2, 3.4, 10), W, { p: [s * 5.2, 1.7, 0], ink: 0 });
      E.prim(new THREE.BoxGeometry(4.2, 0.12, 0.3), 0xffffff, { p: [0, 0.74, -4.9], ink: 0.012 }); E.prim(new THREE.CircleGeometry(1.7, 32).rotateX(-Math.PI / 2), 0x4aa3ff, { p: [0, 0.012, -1.6], ink: 0 }); E.prim(new THREE.RingGeometry(1.25, 1.4, 32).rotateX(-Math.PI / 2), 0xffd91a, { p: [0, 0.016, -1.6], ink: 0 });
      E.prim(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 8), 0x333333, { p: [-2.6, 0.85, -3.6], ink: 0.01 }); E.prim(new THREE.ConeGeometry(0.42, 0.5, 14, 1, true), 0xffd91a, { p: [-2.6, 1.85, -3.6], ink: 0.014, mat: E.toon(0xffd91a, { side: THREE.DoubleSide }) });
      E.prim(new THREE.CylinderGeometry(0.28, 0.2, 0.45, 12), 0xd9482b, { p: [2.7, 0.23, -3.7], ink: 0.014 }); for (let i = 0; i < 5; i++) E.prim(new THREE.SphereGeometry(0.3, 8, 6), 0x2f9d3a, { p: [2.7 + Math.sin(i * 1.3) * 0.25, 0.85 + (i % 3) * 0.25, -3.7 + Math.cos(i * 1.3) * 0.25], s: [1, 1.3, 1], ink: 0.014 });
      const sofa = couch(E, false), c0 = cap(E, 'It was a quiet afternoon on a perfectly ordinary couch. Until...');
      await E.tick(); const z = await flying(E, [0.6, 3.4, -30], 0, 1.1); z.carrier.scale.setScalar(1);
      E.wait(2.6).then(() => { E.drop(c0); E.snd.whoosh(); return E.tween(1.6, (k) => { z.carrier.position.set(lerp(0.6, 0.3, k), lerp(3.4, 1.2, k), lerp(-30, -2.6, k)); z.carrier.rotation.x = lerp(1.1, 0, Math.max(0, (k - 0.6) / 0.4)); }, ease.out); }).then(() => {
        E.sfx('WHOOSH!', [-0.9, 2.1, -2.6], { color: '#58c7ff', w: 0.9 }); say(E, z, 'Citizen! That is a very fine couch. I need a partner today. High five?', { dx: 1.05, dy: 0.1 }); z.signature(true);
        const spot = new THREE.Object3D(); E.root.add(spot); E.onUpdate(() => z.kit.bones.handR.getWorldPosition(spot.position)); const star = E.art(256, 256, 0.5, (g) => { g.fillStyle = '#ffd91a'; g.strokeStyle = '#14121a'; g.lineWidth = 10; burst(g, 128, 128, 118, 118, 9, 0.35); g.fill(); g.stroke(); g.fillStyle = '#14121a'; g.font = `54px ${FONT_T}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HIGH', 128, 104); g.fillText('FIVE!', 128, 154); }, { parent: spot }); E.boards.push(star); E.onUpdate((dt, t) => star.scale.setScalar(1 + 0.08 * Math.sin(t * 5)));
        const h = E.hit(spot, { r: 0.36, touch: true, dwell: 0.9, on: () => { h.live = false; E.drop(star); z.cast(); E.snd.thud(); E.snd.win(); const p = spot.position; E.sfx('KAPOW!', [p.x, p.y + 0.1, p.z + 0.3], { color: '#ff3d2e', w: 1.1, dur: 1.6 }); z.signature(false);
          const c = sofa.userData.cape; c.visible = true; c.scale.setScalar(0.01); E.tween(0.6, (k) => c.scale.setScalar(Math.max(0.01, k)), ease.back, 0.5); E.wait(1.0).then(() => { say(E, z, 'Every hero needs a cape. Even a couch. Hold on tight!', { dx: -1.05, dy: -0.25, tail: 0.8 }); C.done(); }); } });
      });
    },
    // 2. up, up and a couch
    async (E, C) => {
      E.setSky({ top: 0x2f7bff, bot: 0xbfe8ff, dot: 0xffffff, rays: 0.5, rayDir: [0.2, 0.25, -1], hemi: [0xffffff, 0x9fb4d9, 1.5], sun: [0xffffff, 2.1, [2, 6, 3]], fog: [0xbfe8ff, 80, 230] });
      city(E, { speed: E.reduce ? 3 : 7 }); for (const [x, y, z, s] of [[-14, -4, -30, 2.2], [16, 2, -44, 2.8], [-22, 6, -70, 3.2], [24, -8, -20, 2]]) { const c = cloud(E, [x, y, z], s); E.onUpdate((dt) => { c.position.z += dt * 2.5; if (c.position.z > 25) c.position.z -= 110; }); }
      const sofa = couch(E, true); sofa.userData.wind = 1; E.onUpdate((dt, t) => { sofa.position.y = 0.03 * Math.sin(t * 1.1); sofa.rotation.z = 0.012 * Math.sin(t * 0.8); });
      const z = await flying(E, [-1.55, 1.25, -2.7], Math.PI, 1.1); E.onUpdate((dt, t) => { z.carrier.position.y = 1.25 + 0.08 * Math.sin(t * 1.4); z.carrier.rotation.z = 0.05 * Math.sin(t * 0.9); });
      const c0 = cap(E, 'UP, UP AND A COUCH! High over Aurelia City, a delivery drone drops its whole load.', { p: [1.9, 1.95, -2.5], w: 1.25 });
      const b0 = E.bubble('Groceries overboard! Catch them, partner!', { p: [-1.0, 2.05, -2.3], w: 1.1, tail: 0.25, delay: 0.8 });
      // the grocery bag on the armrest
      const bag = new THREE.Group(); bag.position.set(0.74, 0.83, -0.28); E.root.add(bag); E.prim(new THREE.BoxGeometry(0.3, 0.36, 0.22), 0xc79a63, { parent: bag, p: [0, 0.18, 0], ink: 0.01 });
      const items = [['apple', (g) => { E.prim(new THREE.SphereGeometry(0.1, 12, 10), 0xff3d2e, { parent: g, ink: 0.01 }); E.prim(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 5), 0x5a3a22, { parent: g, p: [0, 0.11, 0], ink: 0.005 }); }], ['milk', (g) => { E.prim(new THREE.BoxGeometry(0.13, 0.2, 0.13), 0xffffff, { parent: g, ink: 0.01 }); E.prim(new THREE.ConeGeometry(0.095, 0.08, 4).rotateY(Math.PI / 4), 0x2a6bff, { parent: g, p: [0, 0.14, 0], ink: 0.008 }); }], ['bread', (g) => { E.prim(new THREE.CapsuleGeometry(0.075, 0.2, 4, 10).rotateZ(Math.PI / 2), 0xd9a066, { parent: g, ink: 0.01 }); }], ['banana', (g) => { E.prim(new THREE.TorusGeometry(0.13, 0.035, 8, 14, 2.2), 0xffd91a, { parent: g, r: [0, 0, 0.5], ink: 0.01 }); }], ['cheese', (g) => { E.prim(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 3), 0xffb91e, { parent: g, ink: 0.01 }); }]];
      let got = 0; const spots = [[-0.55, 2.3, -1.7], [0.35, 2.7, -1.9], [1.0, 2.2, -1.6], [-0.1, 3.1, -2.2], [0.75, 3.3, -2.1]];
      items.forEach(([id, build], i) => { const g = new THREE.Group(); g.position.set(...spots[i]); E.root.add(g); build(g); const ch = E.prim(new THREE.SphereGeometry(0.17, 12, 6, 0, TAU, 0, Math.PI / 2), [0xff3d2e, 0xffd91a, 0x1fb655, 0x2a6bff, 0xff7ab8][i], { parent: g, p: [0, 0.3, 0], ink: 0.01, mat: E.toon([0xff3d2e, 0xffd91a, 0x1fb655, 0x2a6bff, 0xff7ab8][i], { side: THREE.DoubleSide }) });
        const floorY = 1.0 + (i % 3) * 0.14, ph = i * 1.7; E.onUpdate((dt, t) => { if (g.userData.go) return; if (g.position.y > floorY) g.position.y -= dt * 0.16; g.position.x = spots[i][0] + 0.06 * Math.sin(t * 1.2 + ph); g.rotation.z = 0.12 * Math.sin(t * 1.5 + ph); });
        const h = E.hit(g, { r: 0.26, touch: true, dwell: 0.8, on: () => { h.live = false; g.userData.go = true; E.snd.pop(); const a = g.position.clone(), b = V(0.74, 1.1, -0.28); E.sfx(['YOINK!', 'GOT IT!', 'NICE!', 'SNAG!', 'CATCH!'][got % 5], [a.x, a.y + 0.3, a.z], { color: '#ffd91a', w: 0.5 }); ch.visible = false;
          E.tween(0.55, (k) => { g.position.lerpVectors(a, b, k); g.position.y += Math.sin(k * Math.PI) * 0.3; g.rotation.z = 0; g.scale.setScalar(lerp(1, 0.8, k)); }, ease.io).then(() => { g.position.set(0.74 + (got % 2 ? 0.06 : -0.06), 1.2 + got * 0.015, -0.28 + (got % 3 - 1) * 0.05); got++; if (got === 5) { E.snd.win(); E.sfx('ALL FIVE!', [0, 1.9, -1.8], { color: '#1fb655', w: 1.0, dur: 1.8 }); E.drop(c0); E.drop(b0); E.bubble('Strong enough to lift a truck. Kind enough to carry your groceries. That is the job.', { p: [-0.75, 2.15, -2.3], w: 1.3, tail: 0.2, delay: 0.6 }); C.done(); } }); } }); });
    },
    // 3. the truck
    async (E, C) => {
      E.setSky({ top: 0x58c7ff, bot: 0xfff0c2, dot: 0xffffff, rays: 0.4, hemi: [0xffffff, 0xa9a9b5, 1.5], sun: [0xffffff, 2.1, [-3, 6, 4]] }); floor(E, 0x6b7186, { r: 30 });
      for (let i = 0; i < 7; i++) E.prim(new THREE.BoxGeometry(0.55, 0.02, 2.4), 0xffffff, { p: [-4.2 + i * 1.4, 0.012, -5.2], ink: 0 });
      const pal = [0xff8f6b, 0x57c7b6, 0xf7c948, 0x9b6bd6, 0x6c7bd9, 0xe86a92]; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const h = 7 + ((i * 7 + (s > 0 ? 3 : 0)) % 5) * 2.2; E.prim(new THREE.BoxGeometry(6, h, 6), pal[(i + (s > 0 ? 2 : 0)) % 6], { p: [s * 10.5, h / 2, -2 - i * 6.6], ink: 0.05 }); }
      couch(E, true);
      // the truck, stuck across the crosswalk
      const tr = new THREE.Group(); tr.position.set(0.1, 0, -5.6); E.root.add(tr); E.prim(new THREE.BoxGeometry(3.0, 1.6, 1.6), 0x35c2a1, { parent: tr, p: [-0.55, 1.35, 0], ink: 0.03 }); E.prim(new THREE.BoxGeometry(1.1, 1.15, 1.5), 0xffd91a, { parent: tr, p: [1.55, 1.12, 0], ink: 0.03 }); E.prim(new THREE.BoxGeometry(0.5, 0.45, 1.3), 0xbfe8ff, { parent: tr, p: [1.85, 1.35, 0], ink: 0 });
      for (const x of [-1.5, -0.3, 1.5]) for (const zz of [-0.72, 0.72]) E.prim(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 14).rotateX(Math.PI / 2), 0x23232b, { parent: tr, p: [x, 0.36, zz], ink: 0.02 });
      E.art(512, 200, 2.2, (g) => { g.font = `120px ${FONT_T}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.strokeStyle = '#14121a'; g.lineWidth = 12; g.strokeText('MOO-VERS', 256, 100); g.fillText('MOO-VERS', 256, 100); }, { parent: tr, p: [-0.55, 1.4, 0.81] });
      const sh = shadow(E, 0.1, -5.6, 1.7);
      // ducklings waiting to cross
      const ducks = []; for (let i = 0; i < 5; i++) { const d = new THREE.Group(), big = i === 0, s = big ? 2.3 : 1.5; d.position.set(-3.2 - i * 0.8, 0, -4.4 + (i % 2) * 0.3); d.rotation.y = Math.PI / 2; E.root.add(d); E.prim(new THREE.SphereGeometry(0.17 * s, 12, 8), big ? 0xffffff : 0xffd91a, { parent: d, p: [0, 0.2 * s, 0], s: [1, 0.85, 1.25], ink: 0.01 }); E.prim(new THREE.SphereGeometry(0.11 * s, 12, 8), big ? 0xffffff : 0xffd91a, { parent: d, p: [0, 0.4 * s, 0.14 * s], ink: 0.01 }); E.prim(new THREE.ConeGeometry(0.04 * s, 0.1 * s, 6).rotateX(Math.PI / 2), 0xff8a1f, { parent: d, p: [0, 0.39 * s, 0.27 * s], ink: 0.005 }); for (const e of [-1, 1]) E.prim(new THREE.SphereGeometry(0.016 * s, 6, 4), 0x14121a, { parent: d, p: [e * 0.05 * s, 0.44 * s, 0.22 * s], ink: 0 }); ducks.push(d); }
      E.onUpdate((dt, t) => ducks.forEach((d, i) => { d.children[0].position.y = (i === 0 ? 0.46 : 0.3) + 0.02 * Math.sin(t * 6 + i); }));
      const z = await standing(E, [1.9, 0, -3.5], -0.45);
      const c0 = cap(E, 'Back on the ground, trouble! A moving truck is stuck on the crosswalk, and a duck family needs to get across.', { p: [-0.9, 2.75, -3.4], w: 1.6 });
      const b0 = E.bubble('I lift, you cheer. Tap the truck three times!', { p: [1.25, 2.25, -2.7], w: 1.15, tail: 0.6, delay: 0.7 });
      let n = 0; const spot = new THREE.Object3D(); spot.position.set(0.1, 1.4, -5.6); E.root.add(spot);
      const h = E.hit(spot, { r: 1.5, dwell: 0.8, on: () => { if (n >= 3) return; n++; if (n === 1) { E.drop(c0); E.drop(b0); } z.cast(); E.snd.thud(); const y0 = tr.position.y, y1 = n * 0.7 + (n === 3 ? 0.5 : 0); E.sfx(['HEAVE!', 'HO!', 'UP SHE GOES!'][n - 1], [-1.0 + n * 0.5, 2.0 + n * 0.3, -3.6], { color: '#ff8a1f', w: 1.0 });
        E.tween(0.6, (k) => { tr.position.y = lerp(y0, y1, k); tr.rotation.z = 0.05 * Math.sin(k * 9) * (1 - k) + (n === 3 ? 0.08 * k : 0); spot.position.y = 1.4 + tr.position.y; sh.scale.setScalar(1 - 0.12 * n * k); }, ease.out).then(() => { if (n < 3) return; h.live = false; z.signature(true); const p0 = z.group.position.clone(), p1 = V(1.25, 0, -4.9), r0 = z.group.rotation.y; E.tween(0.6, (k) => { z.group.position.lerpVectors(p0, p1, k); z.group.rotation.y = lerp(r0, 0, k); });
          E.snd.win(); ducks.forEach((d, i) => { const a = d.position.clone(), b = V(5.6 - i * 0.8, 0, a.z); E.tween(4.2, (k) => { d.position.lerpVectors(a, b, k); d.rotation.z = 0.12 * Math.sin(k * 60 + i); }, ease.lin, 0.4 + i * 0.12); }); E.wait(1.2).then(() => { E.sfx('QUACK!', [-1.4, 1.2, -3.6], { color: '#ffd91a', w: 0.9 }); E.snd.tone(520, 380, 0.14, 'square', 0.07); E.snd.tone(520, 380, 0.14, 'square', 0.07, 0.25); });
          E.wait(2.4).then(() => { E.sfx('QUACK! QUACK!', [0.4, 1.2, -3.4], { color: '#ffd91a', w: 1.1 }); E.bubble('Nobody is too small to stop traffic for.', { p: [0.1, 2.35, -3.0], w: 1.3, tail: 0.8 }); C.done(); }); }); } });
    },
    // 4. the end: your turn
    async (E, C) => {
      E.setSky({ top: 0x5a3fb0, bot: 0xffb37a, dot: 0xffe08a, rays: 0.8, rayDir: [0, 0.12, -1], hemi: [0xffd9b0, 0x6b5a8f, 1.4], sun: [0xffc48a, 2.0, [-2, 3, -5]], fog: [0xffb37a, 60, 220] });
      city(E, { ground: -26, street: 0x3d3566 }); E.prim(new THREE.CylinderGeometry(9, 9, 0.5, 40), 0x8f86b5, { p: [0, -0.25, -2], ink: 0.05 }); couch(E, true).userData.wind = 0.6;
      const z = await standing(E, [1.85, 0, -3.0], -0.55); z.signature(true);
      E.art(1024, 640, 2.7, (g, w, h) => { g.fillStyle = '#14121a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a49d0'; g.fillRect(14, 14, w - 28, h - 28); dots(g, 14, 14, w - 28, h - 28, 'rgba(255,255,255,.16)', 22, 1, 8, 1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        g.font = `150px ${FONT_T}`; g.lineWidth = 20; g.strokeStyle = '#14121a'; g.strokeText('YOUR TURN, HERO', w / 2, 130); g.fillStyle = '#ffd91a'; g.fillText('YOUR TURN, HERO', w / 2, 130);
        g.font = `bold 50px ${FONT_B}`; g.fillStyle = '#fff'; g.fillText('Fly, lift and save the day in CouchCape,', w / 2, 262); g.fillText('the superhero game you play sitting down.', w / 2, 324); g.fillText('13 heroes. 9 worlds. Just your hands.', w / 2, 404);
        g.fillStyle = '#ffd91a'; g.fillRect(w / 2 - 330, 468, 660, 118); g.strokeStyle = '#14121a'; g.lineWidth = 10; g.strokeRect(w / 2 - 330, 468, 660, 118); g.fillStyle = '#14121a'; g.font = `96px ${FONT_T}`; g.fillText('COUCHCAPE.COM', w / 2, 532); }, { p: [-0.55, 2.2, -4.2], r: [0, 0.12, 0], alpha: false });
      for (const x of [-1.7, 0.6]) E.prim(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8), 0x444444, { p: [x, 0.7, -4.25], ink: 0.012 });
      say(E, z, 'Thanks, partner. Every hero starts on a couch.', { dx: 0.2, dy: 0.62, tail: 0.4, w: 1.15, delay: 0.6 });
      C.end({ link: ['Play CouchCape', 'https://www.couchcape.com/'] });
    },
  ],
  cover(g, w, h) { g.fillStyle = '#2a6bff'; g.fillRect(0, 0, w, h); dots(g, 0, 0, w, h, 'rgba(255,255,255,.3)', 18, 1, 7, 1); g.fillStyle = '#ffd91a'; g.strokeStyle = '#14121a'; g.lineWidth = 8; burst(g, w / 2, h / 2, w * 0.3, h * 0.38, 11, 0.3); g.fill(); g.stroke(); g.fillStyle = '#14121a'; g.font = `${h * 0.5}px ${FONT_T}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Z', w / 2, h / 2); },
};
