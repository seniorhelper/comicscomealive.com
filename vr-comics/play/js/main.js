// Step Inside: the big book you pick a comic from, and the runner that turns the pages.
import * as THREE from 'three';
import { ComicVR, EYE, TAU, ease, lerp, floor, nextButton, homeButton, dots, burst, rrect, wrapLines, FONT_T, FONT_B } from './engine.js';
import { fluffles } from './fluffles.js';
import { zman } from './zman.js';
import { yogurt } from './yogurt.js';

const STORIES = [fluffles, zman, yogurt], byId = {};
const EXTRA = ['gus', 'path', 'draw', 'kablam'];   // each lives in its own file and is skipped if it fails to load
const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search); if (Q.get('shot')) document.body.classList.add('shot');
const E = new ComicVR($('stage'));
const covers = {};   // rendered cover pictures, if they loaded
const loadImg = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const seen = () => { try { return JSON.parse(localStorage.getItem('cca-vr-read') || '[]'); } catch (e) { return []; } }, markSeen = (id) => { try { const s = seen(); if (!s.includes(id)) { s.push(id); localStorage.setItem('cca-vr-read', JSON.stringify(s)); } } catch (e) {} };
const cta = (o) => { const a = $('cta'); if (!a) return; if (o) { a.textContent = o[0] + ' →'; a.href = o[1]; a.hidden = false; } else a.hidden = true; };
const track = (name, p) => { try { window.gtag && window.gtag('event', name, p); } catch (e) {} };

// ---------------------------------------------------------------- reading a comic
function play(story, i = 0) {
  const n = story.panels.length; i = Math.max(0, Math.min(n - 1, i)); cta(null); if (i === 0) track('vr_comic_start', { comic: story.id });
  return E.go(async () => {
    let shown = false; const home = () => hub();
    const C = {
      done(o = {}) { if (shown) return; shown = true; if (Q.get('shot')) return; if (i < n - 1) nextButton(E, () => play(story, i + 1), o); },
      end(o = {}) { if (shown) return; shown = true; if (Q.get('shot')) return; markSeen(story.id); track('vr_comic_finish', { comic: story.id }); const nx = STORIES[(STORIES.indexOf(story) + 1) % STORIES.length]; E.snd.ding();
        E.button('Next comic ▶', E.narrow ? [0.42, 0.52, -1.75] : [0.98, 0.62, -1.55], () => play(nx, 0), { w: 0.6, color: '#1fb655', delay: 0.9 }); E.button('↺ Read again', E.narrow ? [0.42, 0.26, -1.75] : [0.98, 0.33, -1.5], () => play(story, 0), { w: 0.46, color: '#ff8a1f', delay: 1.1, quiet: true }); if (o.link) cta(o.link); },
    };
    if (!Q.get('shot')) homeButton(E, home);
    if (!Q.get('shot')) E.bubble(`${story.title}  ·  ${i + 1} of ${n}`, { kind: 'cap', w: 0.62, fs: 40, color: '#14121a', ink: '#ffffff', p: E.narrow ? [-0.48, 0.28, -1.8] : [-1.3, 0.37, -1.5], quiet: true });
    await story.panels[i](E, C);
  }, { fallback: () => hubScene() });
}

// ---------------------------------------------------------------- the big book
function hub() { cta(null); return E.go(hubScene); }
async function hubScene() {
  E.setSky({ top: 0x2a8cff, bot: 0xfff3c4, dot: 0xffffff, rays: 1, rayDir: [0, 0.25, -1], hemi: [0xffffff, 0xe8c99a, 1.6], sun: [0xffffff, 1.8, [2, 6, 5]] }); floor(E, 0xffd91a, { r: 18 });
  const read = seen();
  // the book stands open in front of you: cover boards, spine, two pages
  const book = new THREE.Group(); book.position.set(0, 1.42, -3.15); E.root.add(book);
  const PW = 1.72, PH = 2.2, ANG = 0.26;
  const side = (s) => { const g = new THREE.Group(); g.rotation.y = -s * ANG; g.position.x = s * 0.02; book.add(g); E.prim(new THREE.BoxGeometry(PW + 0.14, PH + 0.16, 0.07), 0xd8201c, { parent: g, p: [s * (PW / 2 + 0.03), 0, -0.07], ink: 0.02 }); for (let k = 0; k < 3; k++) E.prim(new THREE.BoxGeometry(PW, PH, 0.016), 0xfffdf2, { parent: g, p: [s * (PW / 2 + 0.015 - k * 0.012), 0, -0.03 + k * 0.012], ink: k ? 0 : 0.008 }); return g; };
  const L = side(-1), R = side(1); E.prim(new THREE.CylinderGeometry(0.07, 0.07, PH + 0.16, 10), 0x9c1512, { parent: book, p: [0, 0, -0.08], ink: 0.014 });
  for (const s of [-1, 1]) E.prim(new THREE.BoxGeometry(0.5, 0.35, 0.7), 0x2448a8, { p: [s * 1.2, 0.16, -3.15], ink: 0.02 });
  // left page: masthead and how to read
  E.art(860, 1150, PW, (g, w, h) => {
    g.fillStyle = '#fffdf2'; g.fillRect(0, 0, w, h); dots(g, 0, h * 0.55, w, h * 0.45, 'rgba(255,61,46,.16)', 20, 0, 8, 1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.save(); g.translate(w / 2, 150); g.rotate(-0.04); g.font = `118px ${FONT_T}`; g.lineWidth = 22; g.strokeStyle = '#14121a'; g.strokeText('COMICS', 0, 0); g.fillStyle = '#ff3d2e'; g.fillText('COMICS', 0, 0); g.font = `92px ${FONT_T}`; g.strokeText('COME ALIVE!', 0, 122); g.fillStyle = '#ffd91a'; g.fillText('COME ALIVE!', 0, 122); g.restore();
    g.fillStyle = '#14121a'; burst(g, w / 2 + 8, 470, 330, 130, 15, 0.22); g.fill(); g.fillStyle = '#2a6bff'; burst(g, w / 2, 462, 330, 130, 15, 0.22); g.fill(); g.lineWidth = 8; g.stroke(); g.font = `84px ${FONT_T}`; g.lineWidth = 16; g.strokeText('STEP INSIDE', w / 2, 466); g.fillStyle = '#fff'; g.fillText('STEP INSIDE', w / 2, 466);
    g.fillStyle = '#14121a'; g.font = `50px ${FONT_B}`; let y = 660; for (const l of wrapLines(g, 'Pick a comic on the right page and you are in it. You never have to stand up or walk.', w - 150)) { g.fillText(l, w / 2, y); y += 56; }
    y += 26; g.textAlign = 'left'; for (const [k, t] of [['HEADSET', 'Look and hold, pinch, or pull the trigger'], ['COMPUTER', 'Drag to look around, click to pick'], ['PHONE', 'Drag to look around, tap to pick']]) { g.fillStyle = '#ffd91a'; g.fillRect(60, y - 30, 250, 60); g.strokeStyle = '#14121a'; g.lineWidth = 6; g.strokeRect(60, y - 30, 250, 60); g.fillStyle = '#14121a'; g.font = `34px ${FONT_T}`; g.textAlign = 'center'; g.fillText(k, 185, y + 2); g.textAlign = 'left'; g.font = `36px ${FONT_B}`; g.fillText(t, 330, y, 500); y += 84; }
    g.textAlign = 'center'; g.font = `40px ${FONT_T}`; g.fillStyle = '#ff3d2e'; g.fillText('COMICSCOMEALIVE.COM', w / 2, h - 60);
  }, { parent: L, p: [-(PW / 2 + 0.03), 0, 0.014], alpha: false });
  // right page: one panel per comic. Pick one and it flies off the page at you.
  // the first comic gets a wide panel across the top, the rest sit two to a row
  const n = STORIES.length, rows = 1 + Math.ceil((n - 1) / 2), gap = 0.045, top = PH / 2 - 0.09, rh = (PH - 0.18 - gap * (rows - 1)) / rows, fullW = PW - 0.2, halfW = (fullW - gap) / 2;
  STORIES.forEach((s, k) => {
    const wide = k === 0 || (k === n - 1 && (n - 1) % 2 === 1), row = k === 0 ? 0 : 1 + Math.floor((k - 1) / 2), col = (k - 1) % 2, w = wide ? fullW : halfW, x = PW / 2 + 0.03 + (wide ? 0 : (col ? 1 : -1) * (halfW + gap) / 2), y = top - rh / 2 - row * (rh + gap), pxW = wide ? 1100 : 640, pxH = Math.round(pxW * rh / w), F = wide ? 1 : 0.74;
    const done = read.includes(s.id), panel = E.art(pxW, pxH, w, (g, W, H) => {
      g.save(); if (covers[s.id]) { const im = covers[s.id], sc = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * sc) / 2, (H - im.height * sc) / 2, im.width * sc, im.height * sc); } else s.cover(g, W, H); g.restore();
      const bh = Math.round(92 * F); g.fillStyle = 'rgba(20,18,26,.84)'; g.fillRect(0, H - bh, W, bh); g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `${Math.round(50 * F)}px ${FONT_T}`; g.fillStyle = '#ffd91a'; g.fillText(s.title.toUpperCase(), 22, H - bh * 0.64, W - 44); g.font = `${Math.round(30 * F)}px ${FONT_B}`; g.fillStyle = '#fff'; g.fillText(s.blurb, 22, H - bh * 0.24, W - 44);
      g.font = `${Math.round(27 * F)}px ${FONT_T}`; const th = Math.round(46 * F), tw = g.measureText(s.tag.toUpperCase()).width + 28; g.fillStyle = '#ff3d2e'; g.fillRect(18, 18, tw, th); g.strokeStyle = '#14121a'; g.lineWidth = 5; g.strokeRect(18, 18, tw, th); g.fillStyle = '#fff'; g.fillText(s.tag.toUpperCase(), 32, 18 + th / 2 + 2);
      if (done) { const dw = Math.round(128 * F); g.fillStyle = '#1fb655'; g.fillRect(W - dw - 18, 18, dw, th); g.strokeRect(W - dw - 18, 18, dw, th); g.fillStyle = '#fff'; g.fillText('READ ✓', W - dw - 6, 18 + th / 2 + 2); }
      g.strokeStyle = '#14121a'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
    }, { parent: R, p: [x, y, 0.03], alpha: false });
    E.onUpdate((dt, t) => { if (!panel.userData.go) panel.position.z = 0.03 + 0.012 * (1 + Math.sin(t * 1.5 + k * 2)); });
    const h = E.hit(panel, { r: Math.min(w, rh * 1.5) * 0.46, dwell: 1.2, on: () => { if (panel.userData.go) return; panel.userData.go = true; E.snd.whoosh(); E.root.attach(panel); const a = panel.position.clone(), q = panel.quaternion.clone(), b = new THREE.Vector3(0, EYE, -0.62), q1 = new THREE.Quaternion(), s1 = wide ? 1.5 : 2.6; E.hits.forEach((x) => { x.live = false; });
      E.tween(0.55, (u) => { panel.position.lerpVectors(a, b, u); panel.quaternion.slerpQuaternions(q, q1, u); panel.scale.setScalar(1 + (s1 - 1) * u); }, ease.io); setTimeout(() => play(s, 0), 380); } });
  });
  // sound words drifting all around, so it feels like a comic in every direction
  const words = [['POW!', '#ff3d2e'], ['ZAP!', '#ffd91a'], ['WHEEK!', '#ff7ab8'], ['ZOOM!', '#2a6bff'], ['KAPOW!', '#ff8a1f'], ['QUACK!', '#ffd91a'], ['BAM!', '#1fb655'], ['WHOOSH!', '#58c7ff']];
  words.forEach(([w, c], i) => { const a = (i + 0.5) / words.length * TAU + 0.35, r = 8.5, y = 2.2 + (i % 3) * 1.5, m = E.bubble(w, { kind: 'title', w: 2.6, fs: 150, ink: c, p: [Math.sin(a) * r, y, -Math.cos(a) * r], pop: false }); m.userData.tilt = (i % 2 ? 1 : -1) * 0.12; E.onUpdate((dt, t) => { m.position.y = y + 0.15 * Math.sin(t * 0.7 + i); }); });
  // behind you: more worlds from the same family
  E.art(900, 620, 2.6, (g, w, h) => { g.fillStyle = '#14121a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fffdf2'; g.fillRect(12, 12, w - 24, h - 24); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `84px ${FONT_T}`; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#14121a'; g.strokeText('MORE WORLDS TO VISIT', w / 2, 86); g.fillStyle = '#ff3d2e'; g.fillText('MORE WORLDS TO VISIT', w / 2, 86);
    let y = 190; for (const [n, d, u] of [['CouchCape', 'Be a superhero from your couch', 'couchcape.com'], ['Look Inside VR', 'Ride inside a beehive, a volcano, the human body', 'lookinsidevr.com'], ['World VR Mall', 'Walk a mall floating in the clouds', 'worldvrmall.com'], ['SeatBreak', 'Escape rooms you solve sitting down', 'seatbreak.com']]) { g.textAlign = 'left'; g.font = `52px ${FONT_T}`; g.fillStyle = '#2a6bff'; g.fillText(n, 50, y); g.font = `bold 28px ${FONT_B}`; g.fillStyle = '#14121a'; g.fillText(d, 50, y + 42); g.textAlign = 'right'; g.font = `40px ${FONT_T}`; g.fillStyle = '#14121a'; g.fillText(u, w - 50, y + 10); y += 108; } }, { p: [0, 1.75, 3.6], r: [0, Math.PI, 0], alpha: false });
  if (!Q.get('shot')) E.bubble('Pick a comic to step inside', { kind: 'cap', w: 0.95, p: [0, 0.3, -2.0], delay: 0.6, quiet: true });
}

// ---------------------------------------------------------------- start card and page chrome
const card = $('start'), msg = $('startMsg');
async function begin(vr) {
  E.snd.wake(); if (vr) { try { await E.enterVR(); } catch (e) { msg.textContent = 'The headset did not start VR. You can still play on this screen.'; return; } }
  card.hidden = true; document.body.classList.add('playing'); E.resize(); track('vr_comics_enter', { mode: vr ? 'vr' : 'screen' });
}
E.onEnter = () => { if (!E.root || E.root.userData.leave) return; E.root.userData.leave = true; E.button('Leave VR ✕', [1.35, 0.3, -1.4], () => E.exitVR(), { w: 0.4, color: '#555555', quiet: true, pop: false }); };
E.onExit = () => { card.hidden = false; document.body.classList.remove('playing'); $('playScreen').textContent = 'Keep reading on this screen'; };
$('playScreen').addEventListener('click', () => begin(false)); $('enterVR').addEventListener('click', () => begin(true)); $('hudVR') && $('hudVR').addEventListener('click', () => begin(true));
$('sound').addEventListener('click', (e) => { E.snd.on = !E.snd.on; e.currentTarget.textContent = E.snd.on ? 'Sound: on' : 'Sound: off'; e.currentTarget.setAttribute('aria-pressed', String(!E.snd.on)); });
E.vrSupported().then((ok) => { if (ok) { $('enterVR').hidden = false; $('hudVR') && ($('hudVR').hidden = false); msg.textContent = 'Headset found. Sit back, then choose Enter VR.'; } else msg.textContent = 'No headset on this device, so it will play right here. Open this page in a VR headset browser to step all the way in.'; });
(async () => {
  try { await Promise.race([Promise.all([document.fonts.load(`40px "Bowlby One"`), document.fonts.load(`40px "Patrick Hand"`)]), new Promise((r) => setTimeout(r, 2500))]); } catch (e) {}
  for (const id of EXTRA) { try { const m = await import(`./${id}.js?v=2`); if (m.story && m.story.panels) STORIES.push(m.story); } catch (e) { console.warn('[comic] could not load', id, e); } }
  for (const s of STORIES) byId[s.id] = s;
  await Promise.all(STORIES.map(async (s) => { const im = await loadImg(`./assets/covers/${s.id}.jpg?v=2`); if (im) covers[s.id] = im; }));
  const s0 = byId[Q.get('comic')]; await (s0 ? play(s0, +(Q.get('p') || 1) - 1) : hub());
  $('playScreen').disabled = false; $('enterVR').disabled = false; window.ready = 1;
  if (Q.get('auto')) begin(false);
})();
window.__cc = { E, play: (id, p = 1) => play(byId[id], p - 1), hub, STORIES };
