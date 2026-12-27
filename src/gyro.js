import * as THREE from 'three';
import { mesh } from './objects.js';

// A gyroscope: three rings hung inside each other on pins, around a polished core.
// `light` is a picture of the studio, so the metal reflects the same lamps as the rendered car.
export function gyroscope(light) {
  const metal = (color, roughness, extra) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, envMap: light, side: THREE.DoubleSide, ...extra });
  const gold = metal('#f6bd72', .13), chrome = metal('#e6eaf0', .03), steel = metal('#c3c8d1', .2), navy = metal('#1a53b0', .24, { clearcoat: 1, clearcoatRoughness: .03 }), blue = metal('#2f74d6', .1);
  const sapphire = metal('#123a96', .07, { clearcoat: 1, clearcoatRoughness: 0 });

  // One ring facing the viewer: flat faces in `face`, polished rounded edges in `edge`
  function ring(R, width, thick, face, edge) {
    const g = new THREE.Group(), b = .04, ro = R + thick / 2, ri = R - thick / 2, h = width / 2, P = (x, y) => new THREE.Vector2(x, y);
    const turn = (pts, m) => { const o = mesh(new THREE.LatheGeometry(pts, 220), m); o.rotation.x = Math.PI / 2; g.add(o); };
    turn([P(ro, -h + b), P(ro, h - b)], face); turn([P(ri, h - b), P(ri, -h + b)], face);
    turn([P(ro - b, h), P(ri + b, h)], face); turn([P(ri + b, -h), P(ro - b, -h)], face);
    const corner = (cx, cy, from) => turn(Array.from({ length: 7 }, (_, i) => { const a = from + i / 6 * Math.PI / 2; return P(cx + Math.cos(a) * b, cy + Math.sin(a) * b); }), edge);
    corner(ro - b, h - b, 0); corner(ri + b, h - b, Math.PI / 2); corner(ri + b, -h + b, Math.PI); corner(ro - b, -h + b, Math.PI * 1.5);
    return g;
  }
  // Engraved degree marks on the front and back of a ring
  function marks(g, R, width, thick, mat) {
    const small = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, 144), m = new THREE.Matrix4(), q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < 144; i++) {
      const a = (i % 72) / 72 * Math.PI * 2, long = i % 6 === 0, side = i < 72 ? 1 : -1;
      m.compose(new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, side * width / 2), q.setFromAxisAngle(z, a), new THREE.Vector3(thick * (long ? .62 : .34), long ? .026 : .016, .012));
      small.setMatrixAt(i, m);
    }
    g.add(small);
  }
  // Pins joining a ring to the one inside it
  function pins(g, outer, inner, upright, mat) {
    for (const s of [1, -1]) {
      const rod = mesh(new THREE.CylinderGeometry(.06, .06, outer - inner + .1, 32), mat), cap = mesh(new THREE.SphereGeometry(.13, 40, 24), mat), foot = mesh(new THREE.CylinderGeometry(.12, .12, .06, 40), mat);
      rod.position.y = s * (outer + inner) / 2; cap.position.y = s * (outer + .1); cap.scale.y = .55; foot.position.y = s * (inner + .1);
      const p = new THREE.Group(); p.add(rod, cap, foot); if (!upright) p.rotation.z = -Math.PI / 2; g.add(p);
    }
  }
  const orb = (r, m) => mesh(new THREE.SphereGeometry(r, 72, 48), m);

  return () => {
    const g = new THREE.Group(), a = ring(3, .62, .22, navy, gold), b = ring(2.4, .5, .18, steel, chrome), c = ring(1.86, .42, .16, gold, gold);
    marks(a, 3, .62, .22, gold); pins(a, 3, 2.4, false, gold); pins(b, 2.4, 1.86, true, chrome);
    a.add(b); b.add(c); c.add(orb(1.18, sapphire));
    const balls = [[.38, chrome, -2.95, 2.7, 1.4], [.21, gold, 3.15, 2.5, 1], [.31, blue, 2.95, -2.5, 1.4], [.15, gold, -2.75, -2.7, 1.4]].map(([r, m, x, y, z]) => { const o = orb(r, m); o.home = [x, y, z]; g.add(o); return o; });
    g.add(a);
    return { g, size: 8.1, play(t, k, mx, my) {
      a.rotation.set(-.16 + Math.sin(t * .31) * .1 + my * .22, -.42 + Math.sin(t * .23) * .26 + mx * .45, Math.sin(t * .17) * .12);
      b.rotation.x = -1.05 + t * .42 + k * 1.6;
      c.rotation.y = .8 + t * .66 - k * 1.2;
      balls.forEach((o, i) => o.position.set(o.home[0], o.home[1] + Math.sin(t * .8 + i * 1.7) * .12, o.home[2]));
    } };
  };
}
