// The cast: Fluffles (the family's real guinea pig, modeled for Look Inside VR) and Z-Man (from CouchCape).
// Each is loaded once and kept for the whole visit.
import * as THREE from 'three';
import { loadCavy, loadHair, cavyLight, cavyMaterial, Cavy } from '../lib/cavy.js';

const keep = (root) => root.traverse((n) => { if (n.geometry) n.geometry.userData.keep = true; const ms = n.material ? (Array.isArray(n.material) ? n.material : [n.material]) : []; for (const m of ms) { m.userData.keep = true; for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) if (m[k]) m[k].userData.keep = true; } });
let flP = null, zP = null;

/** Fluffles. size = body length in metres. Returns the Cavy: .obj (group), .b.head, .set({munch, walk, sniff, look, pet}), .hop(), .wheek(), .yawn(), .update(dt, lookAtPoint) */
export function loadFluffles(E, size = 1.5) {
  if (!flP) flP = (async () => {
    const [model, hair] = await Promise.all([loadCavy('fluffles.bin?v=1'), loadHair(E.renderer)]); hair.userData.keep = true;
    const light = cavyLight({ key: [0.5, 0.8, 0.6], keyC: [1.25, 1.16, 1.0], rim: [-0.5, 0.7, -0.5], rimC: [1.0, 1.0, 1.05], sky: [0.62, 0.62, 0.62], gnd: [0.55, 0.48, 0.4], eyeWin: 1 });
    const mat = cavyMaterial(hair, light, 1 / model.info.scale), fl = new Cavy(model, mat, size, 1); fl.mat = mat; fl.light = light; fl.mesh.frustumCulled = false; keep(fl.obj); return fl;
  })();
  return flP.then((fl) => { fl.body.scale.setScalar(size); fl.size = size; fl.obj.position.set(0, 0, 0); fl.obj.rotation.set(0, 0, 0); fl.set({ munch: 0, walk: 0, sniff: 0.4, look: 0, graze: 0, freeze: 0, pet: 0 }); return fl; });
}

/** Z-Man. Returns { group, update(dt, t), cast(), signature(on), kit } . Stands 1.9 m tall at scale 1, feet at y = 0, facing +Z. */
export function loadZman(E) {
  if (!zP) zP = (async () => { const { HEROES_C } = await import('../lib/heroes-c.js'); await E.tick(); const z = HEROES_C.zman.build(); keep(z.group); z.group.traverse((n) => { if (n.isMesh) n.frustumCulled = false; }); return z; })();
  return zP.then((z) => { z.group.position.set(0, 0, 0); z.group.rotation.set(0, 0, 0); z.group.scale.setScalar(1); z.signature(false); return z; });
}
export { THREE };
