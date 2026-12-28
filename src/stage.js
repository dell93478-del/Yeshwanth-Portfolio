import * as THREE from 'three';
import { V, mesh, box, phone, picture, studioLight } from './objects.js';
import { gyroscope } from './gyro.js';
import { view, place } from './details.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const metal = (color, roughness = .06) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });
const ball = new THREE.SphereGeometry(1, 64, 48), orb = (r, mat) => { const o = mesh(ball, mat); o.scale.setScalar(r); return o; };
const rest = () => new Promise(r => setTimeout(r)); // lets the page answer a scroll or a tap in between

export async function start(canvas, [studioLamps, panelLamps]) {
  const base = import.meta.env.BASE_URL;
  const [home, owner, astra, office, ravi, studio, tour, jewels, cafe] = ['evpulse-home', 'evpulse-owner', 'astraflow', 'vennela', 'vennela-phone', 'ar-architects', 'ar-tour', 'aparna-aura', 'aura-coffee'].map(n => picture(`${base}screens/${n}.webp`));
  const [light, panels] = await Promise.all([studioLight(studioLamps, 1), studioLight(panelLamps, 426)]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.debug.checkShaderErrors = import.meta.env.DEV; // checking stops the page until the graphics card answers
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(light).texture;
  scene.environmentIntensity = 1.1;
  const key = new THREE.DirectionalLight('#fff4e2', 1.1); key.position.set(-5, 8, 9); scene.add(key);
  const cam = new THREE.PerspectiveCamera(22, 1, 1, 100);
  cam.position.z = 40;

  const silver = metal('#dfe3ea'), gold = metal('#f0b65a', .1), blue = metal('#3b62e8', .1), steel = metal('#23262d', .28);
  let deep = 0; // where the section is on the screen: nearer objects travel further
  const float = (o, x, y, z, t, k) => o.position.set(x, y + Math.sin(t * .8 + k) * .1 - deep * z * .38, z);
  const monitor = tex => {
    const g = new THREE.Group();
    g.add(box(8, 5.15, .2, .09, steel, 0, 0, 0));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(7.78, 4.86), new THREE.MeshPhysicalMaterial({ color: '#000', emissive: '#fff', emissiveMap: tex, roughness: .08, clearcoat: 1 }));
    f.position.z = .102;
    g.add(f, box(.9, 1.5, .16, .06, steel, 0, -3.1, -.25), box(3, .12, 1.7, .05, steel, 0, -3.85, .2));
    return g;
  };
  const evpulse = () => {
    const g = new THREE.Group(), p1 = phone(home, steel), p2 = phone(owner, steel), a = orb(.62, silver), b = orb(.3, gold), c = orb(.22, blue);
    p1.scale.setScalar(1.2); p2.scale.setScalar(1.08); g.add(p1, p2, a, b, c);
    return { g, shots: [home, owner], size: 7.4, play(t, k, mx) {
      float(p1, -1.25, 0, .9, t, 0); p1.rotation.set(-.04, .3 + Math.sin(t * .5) * .1 + mx * .3 - k * .5, .06);
      float(p2, 1.6, .35, -.5, t, 2); p2.rotation.set(0, -.3 + Math.sin(t * .5 + 1) * .1 + mx * .3 - k * .5, -.07);
      float(a, 2.7, -2.4, 1.6, t, 1); float(b, -3.3, 2.2, .5, t, 3); float(c, -3.1, -2.1, 1.4, t, 4);
    } };
  };
  // Vennela: the office app, and what Ravi says on the phone. AR Architects: the home page and the interior tour
  const pair = (wide, tall, m2) => () => {
    const g = new THREE.Group(), desk = monitor(wide), p = phone(tall, steel), a = orb(.5, silver), b = orb(.26, m2);
    desk.scale.setScalar(.84); p.scale.setScalar(.86); g.add(desk, p, a, b);
    return { g, shots: [wide, tall], size: 8, play(t, k, mx, my) {
      desk.position.set(-.45, .7, -.6); desk.rotation.set(-.03 + my * .08, .3 + Math.sin(t * .4) * .07 + mx * .3 - k * .4, 0);
      float(p, 2.55, -1.1, 1.9, t, 1); p.rotation.set(-.03, -.26 + Math.sin(t * .5) * .09 + mx * .3 - k * .4, -.05);
      float(a, -3.2, -2.5, 1.6, t, 3); float(b, 3.5, 2.7, .4, t, 5);
    } };
  };
  const astraflow = () => {
    const g = new THREE.Group(), desk = monitor(astra), a = orb(.7, gold), b = orb(.34, silver), c = orb(.24, silver);
    desk.scale.setScalar(.9); g.add(desk, a, b, c);
    return { g, shots: [astra], size: 7.8, play(t, k, mx, my) {
      desk.position.y = .5; desk.rotation.set(-.03 + my * .08, .32 + Math.sin(t * .4) * .08 + mx * .3 - k * .45, 0);
      float(a, 3, -2.3, 2, t, 0); float(b, -3.3, -2.6, 1.8, t, 2); float(c, 3.4, 2.7, .6, t, 4);
    } };
  };
  const shop = (tex, side, m1, m2) => () => {
    const g = new THREE.Group(), p = phone(tex, steel), a = orb(.55, m1), b = orb(.24, m2);
    p.scale.setScalar(1.3); g.add(p, a, b);
    return { g, shots: [tex], size: 7, play(t, k, mx) {
      float(p, 0, 0, 0, t, side); p.rotation.set(-.04, side * .34 + Math.sin(t * .5) * .1 + mx * .3 - k * .5, side * .05);
      float(a, side * 2.1, -1.9, 1.4, t, 2); float(b, side * -2.1, 2.1, .6, t, 4);
    } };
  };
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .8;
  const acts = [], spot = n => document.querySelector(`[data-spot=${n}]`);
  // An act joins the scene once the graphics card is ready for it, so it never holds up the page
  async function enter(act, ...spots) { act.spots = spots; act.g.visible = false; await renderer.compileAsync(act.g, cam, scene); scene.add(act.g); acts.push(act); }

  let W, H, unit; // unit: world size of one pixel at z = 0
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    cam.aspect = W / H; cam.updateProjectionMatrix(); renderer.setSize(W, H, false);
    unit = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z / H;
  }
  resize(); addEventListener('resize', resize);
  const m = { x: 0, y: 0, sx: 0, sy: 0, on: false };
  if (!still) addEventListener('pointermove', e => { m.x = e.clientX / W * 2 - 1; m.y = e.clientY / H * 2 - 1; m.on = e.pointerType === 'mouse'; }, { passive: true });

  await enter(gyroscope(pmrem.fromEquirectangular(panels).texture), spot('top'), spot('end')); // one for both ends of the page: they are never on the screen together
  let last = performance.now(), t = 0, blank = false;
  function draw(now) {
    const dt = (now - last) / 1000; last = now;
    if (!still) t += Math.min(.05, dt);
    const e = 1 - Math.exp(-dt * 5);
    m.sx += (m.x - m.sx) * e; m.sy += (m.y - m.sy) * e;
    let any = false;
    for (const a of acts) {
      const r = place(a.spots[1] && view.y > place(a.spots[1]).top - H * 2 ? a.spots[1] : a.spots[0]), top = r.top - view.y, right = r.left + r.width, bottom = top + r.height, s = Math.min(r.width, r.height) * unit / a.size;
      if (a.shots && bottom > -H * 1.5 && top < H * 2.5) { // its screenshots load a little before it scrolls into view
        for (const t of a.shots) t.fetch().then(() => renderer.initTexture(t)).catch(err => console.warn('Screenshot missing.', err));
        a.shots = null;
      }
      a.g.visible = bottom > -r.height * .3 && top < H + r.height * .3;
      if (!a.g.visible) continue;
      any = true;
      const cx = r.left + r.width / 2, cy = top + r.height / 2;
      a.g.position.set((cx - W / 2) * unit, (H / 2 - cy) * unit, 0);
      const k = still ? 0 : (cy - H / 2) / H, px = (m.x + 1) / 2 * W, py = (m.y + 1) / 2 * H, over = m.on && px > r.left && px < right && py > top && py < bottom;
      a.grow = (a.grow ?? 0) + (over - (a.grow ?? 0)) * e;
      deep = Math.max(-1, Math.min(1, k));
      a.g.scale.setScalar(s * (1 + a.grow * .055) * (1 - .3 * THREE.MathUtils.smoothstep(k, .3, 1)));
      a.play(t, k, m.sx, m.sy);
    }
    if (any || !blank) renderer.render(scene, cam); // nothing to draw while only the sculpture is on screen
    blank = !any;
  }
  renderer.setAnimationLoop(draw);
  // Everything else after that, one at a time. The gyroscope is lit like a photograph; these keep their exact screen colours
  for (const [name, make] of [['ev', evpulse], ['ven', pair(office, ravi, blue)], ['arch', pair(studio, tour, gold)], ['astra', astraflow], ['aura', shop(jewels, 1, silver, blue)], ['coffee', shop(cafe, -1, blue, silver)]]) {
    await rest();
    const act = make(); act.g.traverse(o => { if (o.material) o.material.toneMapped = false; });
    await enter(act, spot(name));
  }
  if (import.meta.env.DEV) window.__stage = { renderer, scene, cam };
}
