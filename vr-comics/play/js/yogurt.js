// The Yogurt Job: Lights Out. A midnight breakroom, one flashlight (yours) and a missing yogurt.
// Based on the flat strip "The Yogurt Job". Silly, no violence.
import * as THREE from 'three';
import { TAU, ease, lerp, floor, dots, FONT_T, FONT_B } from './engine.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cap = (E, text, o = {}) => E.bubble(text, { kind: 'cap', w: 1.7, p: [0, 2.3, -2.7], color: '#f3e7c4', ...o });

function room(E, lit) {
  E.setSky({ top: 0x070a1c, bot: 0x141a3a, dot: 0x232c5c, rays: 0, dots: 0.6, hemi: [0x9fb4ff, 0x30304a, lit ? 1.5 : 0.1], sun: [0xffffff, lit ? 1.4 : 0, [2, 5, 3]] });
  floor(E, 0x8fa3b8, { r: 9 });
  E.prim(new THREE.BoxGeometry(11, 3.6, 0.2), 0x6d7fa8, { p: [0, 1.8, -4.6], ink: 0 }); for (const s of [-1, 1]) E.prim(new THREE.BoxGeometry(0.2, 3.6, 9), 0x5f7099, { p: [s * 4.6, 1.8, -0.5], ink: 0 });
  // fridge
  E.prim(new THREE.BoxGeometry(1.05, 2.1, 0.85), 0xf2f5f7, { p: [-2.2, 1.05, -4.0], ink: 0.02 }); E.prim(new THREE.BoxGeometry(1.07, 0.03, 0.87), 0x9aa3ad, { p: [-2.2, 1.45, -4.0], ink: 0 }); E.prim(new THREE.BoxGeometry(0.05, 0.5, 0.05), 0x9aa3ad, { p: [-1.8, 1.0, -3.55], ink: 0.008 });
  // counter with a coffee maker and a sink
  E.prim(new THREE.BoxGeometry(3.4, 0.9, 0.8), 0xb9794a, { p: [0.9, 0.45, -4.1], ink: 0.02 }); E.prim(new THREE.BoxGeometry(3.5, 0.08, 0.86), 0xe8e2d4, { p: [0.9, 0.94, -4.1], ink: 0.012 }); E.prim(new THREE.BoxGeometry(0.36, 0.5, 0.3), 0x2b2b33, { p: [0.1, 1.23, -4.15], ink: 0.012 }); E.prim(new THREE.CylinderGeometry(0.1, 0.08, 0.2, 10), 0xbfe8ff, { p: [0.1, 1.1, -4.0], ink: 0.008 });
  // window with a moon
  E.prim(new THREE.BoxGeometry(1.5, 1.1, 0.06), 0x1a2250, { p: [2.9, 2.2, -4.5], ink: 0.03 }); E.prim(new THREE.CircleGeometry(0.26, 24), 0xfff7c2, { p: [3.1, 2.35, -4.46], ink: 0, mat: E.flat(0xfff7c2) });
  // table and chairs
  E.prim(new THREE.CylinderGeometry(0.75, 0.75, 0.07, 24), 0xe8e2d4, { p: [1.15, 0.76, -2.3], ink: 0.014 }); E.prim(new THREE.CylinderGeometry(0.06, 0.2, 0.74, 10), 0x4a4a55, { p: [1.15, 0.37, -2.3], ink: 0.01 });
  for (const [x, z, r] of [[2.15, -2.5, -1.2], [0.75, -3.25, 0.4]]) { E.prim(new THREE.BoxGeometry(0.45, 0.06, 0.45), 0xff5a4d, { p: [x, 0.46, z], r: [0, r, 0], ink: 0.012 }); E.prim(new THREE.BoxGeometry(0.45, 0.5, 0.05), 0xff5a4d, { p: [x + Math.sin(r) * 0.2, 0.74, z + Math.cos(r) * 0.2], r: [0, r, 0], ink: 0.012 }); }
  // vending machine and trash can
  E.prim(new THREE.BoxGeometry(1.0, 2.0, 0.8), 0xd8201c, { p: [-3.7, 1.0, -2.4], r: [0, 0.9, 0], ink: 0.02 }); E.prim(new THREE.CylinderGeometry(0.24, 0.2, 0.55, 12), 0x7d8794, { p: [-0.95, 0.28, -3.9], ink: 0.014 });
}
/** your flashlight: follows your hand, your mouse or your eyes */
function torch(E) {
  const s = new THREE.SpotLight(0xfff2b0, 34, 18, 0.36, 0.5, 1.0), o = V(), d = V(), q = new THREE.Quaternion(); E.root.add(s, s.target);
  E.onUpdate(() => { let ok = false; if (E.inXR) for (const c of E.ctrl) if (c.userData.on && !ok) { c.getWorldPosition(o); d.set(0, 0, -1).applyQuaternion(c.getWorldQuaternion(q)); ok = true; } if (!ok && !E.inXR && E.mouse) { o.copy(E.mouse.o); d.copy(E.mouse.d); ok = true; } if (!ok) { o.copy(E.eye); d.copy(E.look); } s.position.copy(o); s.target.position.copy(o).addScaledVector(d, 6); });
  return s;
}
function frank(E, p) {
  const g = new THREE.Group(); g.position.set(...p); E.root.add(g); const COAT = 0xc9a36b, SKIN = 0xf1c7a0;
  E.prim(new THREE.CylinderGeometry(0.26, 0.42, 1.25, 14), COAT, { parent: g, p: [0, 0.7, 0], ink: 0.016 }); E.prim(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 14), 0x5a3a22, { parent: g, p: [0, 0.82, 0], ink: 0 });
  for (const s of [-1, 1]) { E.prim(new THREE.CylinderGeometry(0.08, 0.09, 0.35, 8), 0x3b3f55, { parent: g, p: [s * 0.14, 0.14, 0], ink: 0.01 }); E.prim(new THREE.BoxGeometry(0.16, 0.08, 0.3), 0x23232b, { parent: g, p: [s * 0.14, 0.04, 0.06], ink: 0.01 }); }
  E.prim(new THREE.SphereGeometry(0.23, 16, 12), SKIN, { parent: g, p: [0, 1.52, 0], ink: 0.014 }); E.prim(new THREE.SphereGeometry(0.04, 8, 6), 0xe9b48c, { parent: g, p: [0, 1.5, 0.23], ink: 0.006 }); for (const y of [1.05, 0.9, 0.75]) E.prim(new THREE.SphereGeometry(0.025, 8, 6), 0x5a3a22, { parent: g, p: [0, y, 0.31 + (1.05 - y) * 0.13], ink: 0 }); for (const s of [-1, 1]) E.prim(new THREE.BoxGeometry(0.1, 0.02, 0.02), 0x3a2a1c, { parent: g, p: [s * 0.09, 1.65, 0.2], r: [0, 0, s * -0.25], ink: 0 }); E.prim(new THREE.ConeGeometry(0.3, 0.16, 14, 1, true), COAT, { parent: g, p: [0, 1.32, 0], ink: 0.012, mat: E.toon(0xb58f58, { side: THREE.DoubleSide }) });
  for (const s of [-1, 1]) { E.prim(new THREE.SphereGeometry(0.055, 10, 8), 0xffffff, { parent: g, p: [s * 0.09, 1.58, 0.185], ink: 0.006 }); E.prim(new THREE.SphereGeometry(0.026, 8, 6), 0x14121a, { parent: g, p: [s * 0.09, 1.575, 0.235], ink: 0 }); }
  E.prim(new THREE.SphereGeometry(0.06, 8, 6), 0xff9ec4, { parent: g, p: [0.02, 1.42, 0.2], s: [1.6, 0.5, 0.6], ink: 0 });   // the yogurt moustache
  E.prim(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 18), 0x5a4632, { parent: g, p: [0, 1.7, 0], r: [0.08, 0, 0], ink: 0.012 }); E.prim(new THREE.CylinderGeometry(0.2, 0.24, 0.2, 14), 0x5a4632, { parent: g, p: [0, 1.81, 0], r: [0.08, 0, 0], ink: 0.012 }); E.prim(new THREE.CylinderGeometry(0.245, 0.245, 0.05, 14), 0x14121a, { parent: g, p: [0, 1.74, 0], r: [0.08, 0, 0], ink: 0 });
  // arms: one holds the cup, one holds the spoon
  const armL = E.prim(new THREE.CapsuleGeometry(0.07, 0.42, 4, 8), COAT, { parent: g, p: [0.33, 1.05, 0.2], r: [-1.0, 0, -0.3], ink: 0.012 }), armR = E.prim(new THREE.CapsuleGeometry(0.07, 0.42, 4, 8), COAT, { parent: g, p: [-0.33, 1.05, 0.2], r: [-1.0, 0, 0.3], ink: 0.012 });
  const cup = E.prim(new THREE.CylinderGeometry(0.085, 0.065, 0.14, 12), 0xff7ab8, { parent: g, p: [0.4, 1.2, 0.46], ink: 0.01 }); E.prim(new THREE.CylinderGeometry(0.087, 0.087, 0.03, 12), 0xffffff, { parent: cup, p: [0, 0.07, 0], ink: 0 });
  const spoon = new THREE.Group(); spoon.position.set(-0.4, 1.22, 0.46); g.add(spoon); E.prim(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 6), 0xdfe4ea, { parent: spoon, ink: 0.005 }); E.prim(new THREE.SphereGeometry(0.03, 8, 6), 0xdfe4ea, { parent: spoon, p: [0, 0.11, 0], s: [1, 1.3, 0.5], ink: 0.005 });
  E.onUpdate((dt, t) => { g.position.y = p[1] + 0.012 * Math.sin(t * 2.2); spoon.rotation.z = 0.25 * Math.sin(t * 2.6); g.rotation.y = 0.1 * Math.sin(t * 0.7); });
  return g;
}

export const yogurt = {
  id: 'yogurt', title: 'The Yogurt Job: Lights Out', tag: 'Flashlight mystery', color: '#141a3a', blurb: 'Sweep your flashlight around a midnight breakroom and crack the case.',
  panels: [
    async (E, C) => {
      room(E, false); torch(E);
      let line = cap(E, 'MIDNIGHT. THE BREAKROOM. Somebody ate Linda\'s yogurt, and Detective Frank is on the case.\nYou hold the flashlight. Find three clues.');
      const tell = (t) => { E.drop(line); line = cap(E, t); }; let found = 0;
      const clue = (obj, r, text, y = 0) => { const h = E.hit(obj, { r, y, dwell: 0.9, on: () => { h.live = false; found++; E.snd.ding(); const p = V(); obj.getWorldPosition(p); E.sfx('CLUE ' + found + '!', [p.x, p.y + 0.45, p.z + 0.2], { color: '#ffd91a', w: 0.7 }); tell(text); const mark = E.art(128, 128, 0.22, (g) => { g.fillStyle = '#ffd91a'; g.strokeStyle = '#14121a'; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 54, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#14121a'; g.font = `80px ${FONT_T}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(found), 64, 70); }, { p: [p.x, p.y + 0.28 + y, p.z + 0.05] }); E.boards.push(mark); if (found === 3) E.wait(2.6).then(() => { tell('Three clues. And one more somebody, hiding in the dark...'); C.done({ text: 'Find the suspect ▶' }); }); } }); return h; };
      // A: the note on the fridge
      const note = E.art(256, 256, 0.5, (g) => { g.fillStyle = '#ffe45c'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#14121a'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 248); g.fillStyle = '#14121a'; g.textAlign = 'center'; g.font = `60px ${FONT_T}`; g.fillText("LINDA'S!", 128, 92); g.font = `44px ${FONT_T}`; g.fillText('DO NOT', 128, 152); g.fillText('EAT', 128, 202); }, { p: [-2.25, 1.62, -3.56], r: [0, 0, -0.08], lit: true, alpha: false });
      clue(note, 0.4, 'EXHIBIT A. A note on the fridge. "LINDA\'S! DO NOT EAT." Somebody did not read it.');
      // B: the spoon on the table
      const spoon = new THREE.Group(); spoon.position.set(1.0, 0.84, -2.05); spoon.rotation.y = 0.7; spoon.scale.setScalar(2.2); E.root.add(spoon); E.prim(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6).rotateZ(Math.PI / 2), 0xdfe4ea, { parent: spoon, ink: 0.006 }); E.prim(new THREE.SphereGeometry(0.04, 10, 6), 0xdfe4ea, { parent: spoon, p: [0.15, 0, 0], s: [1.3, 0.4, 1], ink: 0.006 }); E.prim(new THREE.SphereGeometry(0.03, 8, 6), 0xff9ec4, { parent: spoon, p: [0.15, 0.012, 0], s: [1.1, 0.4, 0.8], ink: 0 });
      clue(spoon, 0.3, 'EXHIBIT B. One spoon. Still sticky. Strawberry.');
      // C: the lid on the floor
      const lid = E.prim(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 16), 0xff7ab8, { p: [-0.75, 0.05, -2.3], r: [0.12, 0, 0.1], s: 2, ink: 0.008 }); E.prim(new THREE.CylinderGeometry(0.08, 0.08, 0.014, 16), 0xffffff, { parent: lid, ink: 0 });
      clue(lid, 0.3, 'EXHIBIT C. The lid. Licked clean. We are dealing with a professional.');
      const tip = E.bubble('Tip: point, look or move your mouse to aim the light.', { kind: 'cap', w: 0.8, color: '#ffffff', p: [-1.3, 1.0, -1.7], delay: 1 }); E.wait(9).then(() => E.drop(tip));
    },
    async (E, C) => {
      room(E, false); const tl = torch(E), f = frank(E, [0.1, 0, -2.7]);
      let line = cap(E, 'The flashlight lands on a trench coat. A hat. A spoon. Flip the light switch!');
      const sw = E.art(160, 220, 0.2, (g) => { g.fillStyle = '#fff7c2'; g.fillRect(0, 0, 160, 220); g.strokeStyle = '#14121a'; g.lineWidth = 10; g.strokeRect(5, 5, 150, 210); g.fillStyle = '#14121a'; g.fillRect(60, 60, 40, 100); g.fillStyle = '#ffd91a'; g.fillRect(64, 64, 32, 44); }, { p: [-1.2, 1.35, -4.48], alpha: false }); E.onUpdate((dt, t) => sw.scale.setScalar(1 + 0.07 * Math.sin(t * 4)));
      const h = E.hit(sw, { r: 0.3, dwell: 0.8, on: () => { h.live = false; E.snd.pop(); E.sfx('CLICK!', [-1.2, 1.8, -4.2], { color: '#ffd91a', w: 0.6 }); E.tween(0.5, (k) => { tl.intensity = 34 * (1 - k); E.hemi.intensity = lerp(0.1, 1.5, k); E.sun.intensity = 1.4 * k; E.skyU.uTop.value.setRGB(lerp(0.03, 0.1, k), lerp(0.04, 0.16, k), lerp(0.11, 0.4, k)); });
        E.drop(line); line = cap(E, 'CASE CLOSED. It was Detective Frank all along.'); E.bubble('Fine. It was me. I was on a stakeout. I got hungry.', { p: [1.15, 1.95, -2.3], w: 1.2, tail: 0.15, delay: 0.5 }); E.bubble('I am buying Linda a whole case. Do not tell Linda.', { p: [-1.1, 1.7, -2.3], w: 1.15, tail: 0.85, delay: 2.2 }); E.wait(2.4).then(() => { E.snd.win(); C.end(); }); } });
    },
  ],
  cover(g, w, h) { g.fillStyle = '#141a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff2b0'; g.beginPath(); g.moveTo(w * 0.1, h * 0.2); g.lineTo(w * 0.85, h * 0.25); g.lineTo(w * 0.85, h * 0.95); g.closePath(); g.fill(); g.fillStyle = '#ff7ab8'; g.strokeStyle = '#14121a'; g.lineWidth = 6; g.fillRect(w * 0.62, h * 0.52, w * 0.14, h * 0.3); g.strokeRect(w * 0.62, h * 0.52, w * 0.14, h * 0.3); },
};
