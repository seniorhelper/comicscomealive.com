// Fluffles and the Hay Fort: you shrink to guinea pig size and spend an afternoon with Fluffles.
// Fluffles is the family's real guinea pig. Facts here are checked against the notes kept with the flat Fluffles comics.
import * as THREE from 'three';
import { TAU, ease, lerp, floor, shadow, dots, rrect, FONT_T } from './engine.js';
import { loadFluffles } from './cast.js';

const HAY = 0xe9c75a, HAY2 = 0xc79a35;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function bale(E, p, s = 1, parent) { const g = new THREE.Group(); g.position.set(...p); (parent || E.root).add(g); E.prim(new THREE.BoxGeometry(0.62 * s, 0.4 * s, 0.42 * s), HAY, { parent: g, ink: 0.014 }); for (const x of [-0.16, 0.16]) E.prim(new THREE.BoxGeometry(0.035 * s, 0.415 * s, 0.435 * s), 0xd9482b, { parent: g, p: [x * s, 0, 0], ink: 0 }); return g; }
function pen(E, o = {}) {
  E.setSky({ top: o.top ?? 0x8fd6ff, bot: o.bot ?? 0xfff0c2, dot: 0xffffff, rays: o.rays ?? 0.6, rayDir: [0.3, 0.5, -1], hemi: [0xffffff, 0xd8b98a, o.dim ? 1.0 : 1.6], sun: [o.dim ? 0xffb86b : 0xffffff, o.dim ? 1.4 : 2.2, [3, 6, 4]] });
  floor(E, o.floor ?? 0xf7a8c4, { r: 16 });
  // the pen: white bars all around, far enough to feel like a big room when you are small
  const bar = new THREE.CylinderGeometry(0.05, 0.05, 5.2, 6), n = 44, bars = new THREE.InstancedMesh(bar, E.toon(0xffffff), n), m = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const a = i / n * TAU; m.makeTranslation(Math.sin(a) * 11, 2.6, Math.cos(a) * 11); bars.setMatrixAt(i, m); } E.root.add(bars);
  for (const y of [0.25, 5.1]) E.prim(new THREE.TorusGeometry(11, 0.09, 6, 60).rotateX(Math.PI / 2), 0x4aa3ff, { p: [0, y, 0], ink: 0 });
  // hidey house, water bottle, food bowl
  const house = new THREE.Group(); house.position.set(-5.2, 0, -5.6); house.rotation.y = 0.7; E.root.add(house); E.prim(new THREE.BoxGeometry(3.4, 2.2, 2.8), 0xff5a4d, { parent: house, p: [0, 1.1, 0], ink: 0.03 }); E.prim(new THREE.ConeGeometry(2.9, 1.5, 4).rotateY(Math.PI / 4), 0x2a6bff, { parent: house, p: [0, 2.95, 0], ink: 0.03 }); E.prim(new THREE.CylinderGeometry(0.8, 0.8, 0.1, 20, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), 0x3a1c22, { parent: house, p: [0, 0.75, 1.42], s: [1, 1.5, 1], ink: 0 });
  E.prim(new THREE.CylinderGeometry(0.55, 0.55, 2.6, 16), 0x9fe6ff, { p: [6.4, 3.6, -8.6], mat: E.toon(0x9fe6ff, { transparent: true, opacity: 0.75 }), ink: 0.03 }); E.prim(new THREE.CylinderGeometry(0.09, 0.09, 1.2, 8).rotateZ(1.1), 0xc9ced6, { p: [5.9, 2.1, -8.3], ink: 0.02 });
  E.prim(new THREE.CylinderGeometry(1.0, 0.75, 0.5, 20), 0x35c2a1, { p: [5.2, 0.25, -4.6], ink: 0.03 }); E.prim(new THREE.SphereGeometry(0.85, 16, 8, 0, TAU, 0, 1.2), 0xa9713a, { p: [5.2, 0.12, -4.6], s: [1, 0.5, 1], ink: 0 });
}
/** printed hay pile */
function pile(E, p, r = 1.2) { const g = new THREE.Group(); g.position.set(...p); E.root.add(g); E.prim(new THREE.SphereGeometry(r, 14, 8, 0, TAU, 0, Math.PI / 2), HAY, { parent: g, s: [1, 0.55, 1], ink: 0.03 }); const st = new THREE.CylinderGeometry(0.012, 0.012, 0.7, 4), im = new THREE.InstancedMesh(st, E.toon(HAY2), 40), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 40; i++) { const a = i * 2.4, rr = r * (0.2 + 0.75 * ((i * 0.618) % 1)); e.set((i % 5 - 2) * 0.4, a, 1.2 + (i % 3) * 0.3); m.compose(V(Math.sin(a) * rr, r * 0.5 * (1 - rr / r) + 0.12, Math.cos(a) * rr), q.setFromEuler(e), V(1, 1, 1)); im.setMatrixAt(i, m); } g.add(im); return g; }
async function fluff(E, p, yaw, size = 3.2, lift = 0) { const fl = await loadFluffles(E, size); fl.obj.position.set(p[0], lift, p[2]); fl.obj.rotation.y = yaw; E.root.add(fl.obj); if (lift) { E.prim(new THREE.CylinderGeometry(size * 0.62, size * 0.66, lift, 28), 0x7fd0ff, { p: [p[0], lift / 2, p[2]], ink: 0.02 }); E.prim(new THREE.TorusGeometry(size * 0.6, 0.06, 8, 36).rotateX(Math.PI / 2), 0xffffff, { p: [p[0], lift, p[2]], ink: 0 }); } shadow(E, p[0], p[2], size * 0.42, lift + 0.012); const look = V(); E.onUpdate((dt) => { look.copy(E.eye); fl.update(dt, look); }); return fl; }
const headPos = (fl, y = 0.5) => { const v = V(); fl.b.head.getWorldPosition(v); v.y += y; return v; };
const cap = (E, text, o = {}) => E.bubble(text, { kind: 'cap', w: 1.7, p: [0, 2.3, -2.8], ...o });

export const fluffles = {
  id: 'fluffles', title: 'Fluffles and the Hay Fort', tag: 'For little readers', color: '#ffd91a', blurb: 'Shrink to guinea pig size, pet Fluffles, feed him and build a fort.',
  panels: [
    // 1. hello
    async (E, C) => {
      pen(E); pile(E, [-3.2, 0, -3.4], 1.3); const fl = await fluff(E, [0.65, 0, -2.5], -0.8, 3.0, 0.42); fl.set({ look: 1, sniff: 0.3 });
      const c0 = cap(E, 'POOF! You shrank to guinea pig size.\nThis is Fluffles. He is a real guinea pig, and he is very curious about you.');
      const tip = E.bubble('Pet him! Look at Fluffles and hold still, point and squeeze, or reach out.', { kind: 'cap', w: 1.0, color: '#ffffff', p: [-1.45, 1.2, -1.8], delay: 0.8 });
      let pets = 0, say = null; const spot = new THREE.Object3D(); E.root.add(spot); E.onUpdate(() => { fl.b.head.getWorldPosition(spot.position); });
      E.hit(spot, { r: 0.75, touch: true, reach: 1.15, dwell: 0.9, on: () => {
        pets++; fl.set({ pet: 1 }); fl.petSide = 0.4; E.snd.purr(); const h = headPos(fl, 0.75); E.sfx(pets % 2 ? 'PURR!' : 'RRRR!', [h.x + (pets % 2 ? -0.5 : 0.5), h.y, h.z + 0.3], { color: '#ff7ab8', w: 0.55 }); E.tween(1.6, () => {}).then(() => fl.set({ pet: 0 }));
        if (pets === 2) { E.drop(tip); E.drop(c0); fl.wheek(3); E.snd.wheek(); const p = headPos(fl, 0); say = E.bubble('WHEEK! A visitor! Do you like hay? I LOVE hay.', { p: [p.x - 0.35, p.y + 1.25, p.z + 0.3], w: 1.3, tail: 0.6 }); C.done(); }
      } });
    },
    // 2. snack time
    async (E, C) => {
      pen(E, { floor: 0xbfe58a }); const fl = await fluff(E, [0.3, 0, -3.1], 0.55, 3.0, 0.42); fl.set({ look: 1 });
      cap(E, 'SNACK TIME. Fluffles is hungry. Pick a snack and send it over.');
      const facts = { hay: 'Hay is most of what a guinea pig eats. Chewing it wears down his teeth, which never stop growing.', pepper: 'Guinea pigs cannot make their own vitamin C. People cannot either. Bell pepper has lots of it.', carrot: 'Carrot is sweet, so it is a treat. Just a little bit!' };
      let eaten = 0, fact = null, busy = false;
      const mk = (id, x, build) => { const g = new THREE.Group(); g.position.set(x, 1.0, -1.3); E.root.add(g); build(g); const y0 = 1.0, ph = x * 3; E.onUpdate((dt, t) => { if (g.userData.go) return; g.position.y = y0 + 0.04 * Math.sin(t * 1.6 + ph); g.rotation.y += dt * 0.6; });
        const h = E.hit(g, { r: 0.24, touch: true, on: () => { if (busy) return; busy = true; h.live = false; g.userData.go = true; E.snd.whoosh(); const a = g.position.clone(), b = headPos(fl, -0.12); b.z += 0.55 * fl.size / 3.2;
          E.tween(0.7, (k) => { g.position.lerpVectors(a, b, k); g.position.y += Math.sin(k * Math.PI) * 0.5; g.scale.setScalar(1 + 0.6 * k); }, ease.io).then(() => { fl.set({ munch: 1, look: 0.3 }); E.snd.munch(); const hp = headPos(fl, 0.7); E.sfx('MUNCH!', [hp.x + 0.5, hp.y, hp.z + 0.3], { color: '#7be04a', w: 0.6 }); return E.tween(0.9, (k) => g.scale.setScalar(Math.max(0.001, 1.6 * (1 - k)))); })
            .then(() => { E.drop(g); if (fact) E.drop(fact); fact = E.bubble(facts[id], { kind: 'cap', w: 1.25, color: '#ffffff', p: [-1.35, 1.25, -1.9] }); eaten++; busy = false; return E.wait(1.2); })
            .then(() => { fl.set({ munch: 0, look: 1 }); if (eaten === 3) { fl.hop(); E.snd.wheek(); E.wait(0.35).then(() => fl.hop()); const hp = headPos(fl, 1.0); E.sfx('POPCORN!', [hp.x, hp.y + 0.2, hp.z], { color: '#ffd91a', w: 0.9, dur: 1.8 }); E.bubble('A happy guinea pig jumps straight up. It is called popcorning.', { kind: 'cap', w: 1.25, color: '#ffffff', p: [1.35, 1.55, -1.9], delay: 0.5 }); C.done(); } }); } }); return g; };
      mk('hay', -0.62, (g) => { for (let i = 0; i < 9; i++) E.prim(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5), i % 2 ? HAY : HAY2, { parent: g, p: [(i % 3 - 1) * 0.03, 0, (Math.floor(i / 3) - 1) * 0.03], r: [0.12 * (i % 3 - 1), 0, 0.1 * (i % 2 ? 1 : -1)], ink: 0.006 }); E.prim(new THREE.TorusGeometry(0.06, 0.012, 6, 14).rotateX(Math.PI / 2), 0xd9482b, { parent: g, ink: 0 }); });
      mk('pepper', 0, (g) => { E.prim(new THREE.SphereGeometry(0.12, 14, 10), 0xff3d2e, { parent: g, s: [1, 0.95, 1], ink: 0.01 }); E.prim(new THREE.CylinderGeometry(0.018, 0.024, 0.08, 6), 0x2f9d3a, { parent: g, p: [0, 0.14, 0], ink: 0.006 }); });
      mk('carrot', 0.62, (g) => { E.prim(new THREE.ConeGeometry(0.07, 0.34, 10).rotateX(Math.PI), 0xff8a1f, { parent: g, ink: 0.01 }); for (const a of [-0.4, 0, 0.4]) E.prim(new THREE.ConeGeometry(0.03, 0.16, 6), 0x2f9d3a, { parent: g, p: [Math.sin(a) * 0.04, 0.22, 0], r: [0, 0, -a], ink: 0.006 }); });
    },
    // 3. the hay fort
    async (E, C) => {
      pen(E, { floor: 0xffd9a3 }); const fl = await fluff(E, [-2.7, 0, -3.5], 0.8, 2.3); fl.set({ look: 1, sniff: 0.5 });
      cap(E, 'Every guinea pig needs a place to hide. Tap the hay bales to stack a fort!');
      const S = 1.5, slots = [[-1.0, 0.3, -3.8, 0], [1.0, 0.3, -3.8, 0], [-1.0, 0.9, -3.8, 0], [1.0, 0.9, -3.8, 0], [0, 1.5, -3.8, 0]], starts = [[1.3, 0.3, -2.0, 0.5], [2.6, 0.3, -3.0, -0.4], [0.2, 0.3, -2.5, 0.9], [2.4, 0.3, -4.7, 0.2], [-0.7, 0.3, -5.2, 1.3]]; let placed = 0;
      starts.forEach((s, i) => { const g = bale(E, [s[0], s[1], s[2]], S); g.rotation.y = s[3]; const h = E.hit(g, { r: 0.42, touch: true, on: () => { h.live = false; const k = placed++, to = slots[k], a = g.position.clone(), b = V(to[0], to[1], to[2]), r0 = g.rotation.y; E.snd.whoosh(); if (k === 4) g.scale.set(3.2, 1, 1);
        E.tween(0.75, (u) => { g.position.lerpVectors(a, b, u); g.position.y += Math.sin(u * Math.PI) * 0.9; g.rotation.y = lerp(r0, 0, u); }, ease.io).then(() => { E.snd.thud(); E.sfx(['THUMP!', 'STACK!', 'PLOP!', 'THUD!', 'TA-DA!'][k], [b.x, b.y + 0.55, b.z + 0.6], { color: k === 4 ? '#ffd91a' : '#ff8a1f', w: 0.6 });
          if (placed === 5) { fl.set({ walk: 1, look: 0 }); const p0 = fl.obj.position.clone(), pm = V(-0.15, 0, -2.45), p1 = V(0, 0, -3.15), y0 = fl.obj.rotation.y; E.tween(2.0, (u) => { fl.obj.position.lerpVectors(p0, pm, u); fl.obj.rotation.y = lerp(y0, 1.35, Math.min(1, u * 3)); }, ease.io).then(() => E.tween(1.3, (u) => { fl.obj.position.lerpVectors(pm, p1, u); fl.obj.rotation.y = lerp(1.35, 0, Math.min(1, u * 1.6)); }, ease.io)).then(() => { fl.set({ walk: 0, look: 1 }); fl.wheek(3); E.snd.wheek(); E.snd.win(); E.bubble('BEST. FORT. EVER.', { kind: 'shout', w: 1.3, p: [0, 2.3, -3.3] }); C.done(); }); } }); } }); });
    },
    // 4. the end
    async (E, C) => {
      pen(E, { top: 0x3b3f8f, bot: 0xffb37a, dim: true, floor: 0xffd9a3, rays: 0 }); const S = 1.5; for (const [x, y, sx] of [[-1.0, 0.3, 1], [1.0, 0.3, 1], [-1.0, 0.9, 1], [1.0, 0.9, 1], [0, 1.5, 3.2]]) { const g = bale(E, [x, y, -3.8], S); g.scale.x = sx; }
      const fl = await fluff(E, [0, 0, -3.15], 0, 2.3); fl.set({ look: 0.4, sniff: 0.2 }); E.wait(1.5).then(() => fl.yawn());
      const st = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.12), E.flat(0xfff7c2), 40), m = new THREE.Matrix4(); for (let i = 0; i < 40; i++) { const a = (i * 0.618) % 1 * TAU, h = 6 + (i * 0.37 % 1) * 14; m.makeTranslation(Math.sin(a) * 26, h, Math.cos(a) * 26); st.setMatrixAt(i, m); } E.root.add(st);
      cap(E, 'THE END. Good night, Fluffles.\nHe has 24 more adventures to read at comicscomealive.com/fluffles', { p: [0, 2.45, -3.2] });
      C.end();
    },
  ],
  cover(g, w, h) { g.fillStyle = '#9fe06a'; g.fillRect(0, 0, w, h); dots(g, 0, 0, w, h, 'rgba(255,255,255,.45)', 16, 1, 6, -1); g.fillStyle = '#e9c75a'; g.strokeStyle = '#14121a'; g.lineWidth = 6; for (const [x, y] of [[0.52, 0.62], [0.72, 0.62], [0.62, 0.42]]) { g.fillRect(w * x, h * y, w * 0.2, h * 0.2); g.strokeRect(w * x, h * y, w * 0.2, h * 0.2); } g.fillStyle = '#14121a'; g.beginPath(); g.ellipse(w * 0.3, h * 0.66, w * 0.2, h * 0.17, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(w * 0.31, h * 0.66, w * 0.05, h * 0.165, 0.1, 0, TAU); g.fill(); g.beginPath(); g.arc(w * 0.42, h * 0.6, 7, 0, TAU); g.fill(); },
};
