import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';


export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

// A screenshot that stays black until fetch() is called
export function picture(url) {
  const t = new THREE.Texture();
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.flipY = false; // the picture is already turned over while it is unpacked, away from the page itself
  t.fetch = async () => {
    t.image = await createImageBitmap(await (await fetch(url)).blob(), { imageOrientation: 'flipY', colorSpaceConversion: 'none' });
    t.needsUpdate = true;
    return t;
  };
  return t;
}

// The studio lights, saved as small pictures with brightness on a log scale (see sculpture-source/lights/light.py).
// `top` is the brightest value in the original
export async function studioLight(file, top) {
  const img = await createImageBitmap(await (await file).blob(), { colorSpaceConversion: 'none' }), { width: w, height: h } = img;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const level = Uint16Array.from({ length: 256 }, (_, i) => THREE.DataUtils.toHalfFloat((2 ** (i / 255 * Math.log2(1 + top * 16)) - 1) / 16));
  const from = g.getImageData(0, 0, w, h).data, to = new Uint16Array(from.length);
  for (let i = 0; i < from.length; i++) to[i] = level[from[i]];
  const t = new THREE.DataTexture(to, w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.flipY = true; t.needsUpdate = true;
  return t;
}

export const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};
export const box = (w, h, d, r, mat, x, y, z) => mesh(new RoundedBoxGeometry(w, h, d, 5, r), mat, x, y, z);

function plate(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

// Metal frame, black glass border and a lit screen
export function phone(tex, frame) {
  const g = new THREE.Group(), w = 2.2, h = 4.76;
  const body = new THREE.ExtrudeGeometry(plate(w + .12, h + .12, .4), { depth: .14, bevelThickness: .045, bevelSize: .045, bevelSegments: 6, curveSegments: 24 });
  body.translate(0, 0, -.07);
  const face = new THREE.ShapeGeometry(plate(w, h, .34), 24), p = face.attributes.position, uv = face.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  const glass = { roughness: .05, clearcoat: 1 };
  const border = new THREE.Mesh(new THREE.ShapeGeometry(plate(w + .12, h + .12, .4), 24), new THREE.MeshPhysicalMaterial({ color: '#050507', ...glass })); border.position.z = .117;
  const screen = new THREE.Mesh(face, new THREE.MeshPhysicalMaterial({ color: '#000', emissive: '#fff', emissiveMap: tex, ...glass })); screen.position.z = .121;
  g.add(mesh(body, frame), border, screen);
  return g;
}
