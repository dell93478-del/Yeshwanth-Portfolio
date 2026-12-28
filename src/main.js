import { contact } from './content.js';
import { details } from './details.js';

// Paper grain for the colour fields
const c = document.createElement('canvas');
c.width = c.height = 220;
const g = c.getContext('2d'), im = g.createImageData(220, 220);
for (let i = 0; i < im.data.length; i += 4) {
  const v = Math.random() < .5 ? 0 : 255;
  im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() * 10;
}
g.putImageData(im, 0, 0);
c.toBlob(b => document.documentElement.style.setProperty('--grain', `url(${URL.createObjectURL(b)})`));

const words = ['EV charging', 'AI phone agent', '3D house tours', '3D car showroom', 'Dashboards', 'Online shop', 'Phone apps', 'Coffee house'];
const strip = document.querySelector('.ticker div');
for (let k = 0; k < 6; k++) for (const w of words) strip.append(Object.assign(document.createElement('span'), { textContent: w }));

const links = document.getElementById('links');
const items = [
  ['Email me', contact.email && `mailto:${contact.email}`], ['GitHub', contact.github],
  ['LinkedIn', contact.linkedin], ['Instagram', contact.instagram],
].filter(x => x[1]);
for (const [text, href] of items) links.append(Object.assign(document.createElement('a'), { textContent: text, href, className: 'button' }));
if (!items.length && import.meta.env.DEV) {
  links.append(Object.assign(document.createElement('p'), { className: 'note', textContent: 'Only you see this: add your links in src/content.js' }));
}

details({ letters: '.big,.mid', drift: 'h1,.big,.mid', arrive: '.col,.body,.pairs,.links', words: '.lead' });

import('./sculpture.js').then(m => m.start()).catch(err => console.warn('Sculpture unavailable.', err));
const lamps = ['studio', 'panels'].map(n => fetch(`${import.meta.env.BASE_URL}light/${n}.webp`)); // asked for now, so they arrive together with the 3D code
import('./stage.js').then(m => m.start(document.getElementById('stage'), lamps))
  .catch(err => console.warn('3D unavailable, showing the page without it.', err));
