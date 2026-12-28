// The small details both pages share: things arrive as you scroll, move at different speeds and answer the mouse.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const make = (tag, className) => Object.assign(document.createElement(tag), { className });

// The window, the scroll position and where things sit on the page. Kept up to date here because asking the browser
// for them in the middle of an animation makes it lay the whole page out again, on every frame. n counts the changes
export const view = { W: 0, H: 0, y: 0, n: 0 };
const spots = new Map();
const put = (el, p) => { const r = el.getBoundingClientRect(); return Object.assign(p, { top: r.top + scrollY, left: r.left, width: r.width, height: r.height }); };
const look = () => { view.W = document.documentElement.clientWidth; view.H = innerHeight; view.y = scrollY; view.n++; };
const measure = () => { look(); for (const [el, p] of spots) put(el, p); };
export const place = el => spots.get(el) ?? (spots.set(el, put(el, {})), spots.get(el)); // only for things that stay still on the page
look();
addEventListener('scroll', () => { view.y = scrollY; view.n++; }, { passive: true });
addEventListener('resize', measure);
new ResizeObserver(measure).observe(document.body);

// Calls back once, when an element is a little way into the screen (or was already scrolled past)
const seen = new Map();
const watch = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { watch.unobserve(e.target); seen.get(e.target).forEach(fn => fn()); seen.delete(e.target); } }), { rootMargin: '1000000px 0px -9% 0px' });
const once = (el, fn) => { seen.set(el, [...(seen.get(el) ?? []), fn]); watch.observe(el); };

// letters: headings that react to the mouse. drift: headings that lag behind as they leave. arrive: groups whose children come in one by one
export function details({ letters = '', drift = '', arrive = '', words = '' }) {
  for (const b of $$('.button')) { // the label twice, so one can roll in as the other rolls out
    const roll = make('span', 'roll'), label = document.createElement('span');
    label.dataset.t = label.textContent = b.textContent; roll.append(label); b.replaceChildren(roll);
  }
  if (calm) return;

  // Headings: thin at first, then every letter takes on its weight. Changing the weight is slow work for a phone, so there they unroll instead
  if (!mouse) for (const h of $$(letters || 'none')) {
    h.classList.add('wait');
    once(h, () => { h.classList.remove('wait'); h.animate({ opacity: [0, 1], scale: ['1 .2', '1 1'] }, { duration: 700, easing: 'cubic-bezier(.16,.9,.25,1)' }); });
  }
  const heads = $$(mouse && letters || 'none').map(h => {
    const base = +getComputedStyle(h).fontWeight, thin = Math.max(100, base - 640), text = h.textContent, all = make('span', ''), inside = h.querySelector('a') ?? h;
    inside.setAttribute('aria-label', text); all.setAttribute('aria-hidden', 'true');
    const chars = [...text].map(t => { if (t === ' ') { all.append(' '); return null; } const c = make('span', 'ch'); c.textContent = t; c.style.setProperty('--g', thin); all.append(c); return c; }).filter(Boolean);
    inside.replaceChildren(all);
    const head = { h, home: h.closest('section'), chars, base, thin, ready: false };
    once(h, () => {
      chars.forEach((c, i) => { c.style.transitionDelay = i * 38 + 'ms'; c.style.setProperty('--g', base); });
      setTimeout(() => { chars.forEach(c => { c.style.transitionDelay = ''; }); head.ready = true; }, chars.length * 38 + 520);
    });
    return head;
  });

  for (const group of $$(arrive || 'none')) [...group.children].forEach((el, i) => {
    el.classList.add('wait');
    once(el, () => { el.classList.remove('wait'); el.animate({ opacity: [0, 1], translate: ['0 46px', '0 0'] }, { duration: 850, delay: (i % 5) * 85, easing: 'cubic-bezier(.16,.9,.25,1)', fill: 'backwards' }); });
  });
  for (const p of $$(words || 'none')) {
    const parts = p.textContent.split(' ').map(t => { const s = document.createElement('span'); s.textContent = t; s.style.opacity = .14; return s; });
    p.replaceChildren(...parts.flatMap((s, i) => i ? [' ', s] : [s]));
    once(p, () => parts.forEach((s, i) => { s.style.opacity = ''; s.animate({ opacity: [.14, 1] }, { duration: 500, delay: 120 + i * 32, fill: 'backwards' }); }));
  }
  for (const li of $$('.score li')) once(li, () => li.animate({ '--w': [0, li.style.getPropertyValue('--w')] }, { duration: 1300, delay: 200, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));

  // Where two sections meet: a dome, a slanted sheet, a wall of blocks or a sunrise that settles flat as you scroll
  const small = matchMedia('(max-width:1100px) and (orientation:portrait)'); // the same rule as in style.css
  const edges = $$('[data-edge]').map(section => {
    const kind = section.dataset.edge, blocks = kind === 'blocks', el = make(blocks ? 'canvas' : 'i', `edge ${kind}`);
    el.setAttribute('aria-hidden', 'true');
    const edge = { section, el, blocks };
    if (blocks) {
      edge.g = el.getContext('2d'); edge.colours = section.dataset.colours.split(' ');
      edge.fit = () => { el.width = small.matches ? 16 : 36; el.height = 4; edge.luck = Array.from({ length: el.width * 4 }, () => [Math.random(), Math.random()]); edge.e = null; };
      edge.fit();
    }
    if (kind === 'dome') el.style.clipPath = `polygon(${Array.from({ length: 61 }, (_, i) => `${(i / .6).toFixed(2)}% ${((i / 30 - 1) ** 2 * 100).toFixed(2)}%`)})`;
    section.prepend(el);
    return edge;
  });
  function build({ el, g, colours, luck }, e) {
    g.clearRect(0, 0, el.width, 4);
    luck.forEach(([a, b], i) => {
      const x = i % el.width, y = i / el.width | 0, up = (3 - y) / 4; // up: 0 at the section, near 1 at the top row
      if (a > (1 - e) * 1.5 - up) return;
      g.fillStyle = colours[b < .62 + (y === 3) * .2 ? 0 : b < .85 ? 1 : 2]; g.fillRect(x, y, 1, 1);
    });
  }

  small.addEventListener('change', () => edges.forEach(e => e.fit?.()));

  const slow = $$(drift || 'none').map(el => { el.style.willChange = 'translate'; return [el, el.closest('section,li')]; }), band = document.querySelector('.ticker'), strip = band?.firstElementChild.getAnimations()[0];
  if (strip) strip.currentTime = 4e8; // far from its start, so it can also run backwards
  let from = view.y, speed = 0, done = -1, last = performance.now();
  const at = { x: -1e4, y: -1e4, moved: false }, hero = document.querySelector('.name')?.parentElement;
  if (mouse) {
    addEventListener('pointermove', e => { at.x = e.clientX; at.y = e.clientY; at.moved = true; }, { passive: true });
    document.addEventListener('pointerleave', () => { at.x = at.y = -1e4; at.moved = true; });
  }

  requestAnimationFrame(function tick(now) {
    requestAnimationFrame(tick);
    const { H, y } = view, dt = Math.min(.1, (now - last) / 1000) || .016; last = now;
    if (strip && place(band).top < y + H && place(band).top + place(band).height > y) { // the ticker runs faster, or backwards, with your scrolling
      speed += (clamp((y - from) / dt / 420, -9, 9) - speed) * Math.min(1, dt * 7);
      const rate = Math.round((Math.abs(speed) < .05 ? 1 : speed > 0 ? 1 + speed : Math.min(-1, speed)) * 4) / 4;
      if (rate !== strip.rate) strip.updatePlaybackRate(strip.rate = rate);
    }
    from = y;
    if (done !== view.n) {
      done = view.n; at.moved ||= mouse;
      edges.forEach(edge => {
        const e = Math.round(clamp((H - place(edge.section).top + y) / (H * .62)) * 200) / 200;
        if (e === edge.e) return;
        edge.e = e; edge.el.style.visibility = e === 1 ? 'hidden' : '';
        edge.blocks ? build(edge, e) : edge.el.style.setProperty('--e', e);
      });
      slow.forEach(([el, box]) => { const { top, height } = place(box); if (top + height > y - H * .3 && top < y + H * 1.3) el.style.translate = `0 ${(clamp((y - top) / H) * H * .11).toFixed(1)}px`; }); // only on the way out, so the edge above never cuts them
    }
    if (at.moved) {
      at.moved = false;
      if (hero && y < H && at.x > 0) { hero.style.setProperty('--mx', (at.x / innerWidth - .5).toFixed(3)); hero.style.setProperty('--my', (at.y / H - .5).toFixed(3)); }
      for (const head of heads) {
        const { top, height } = place(head.home), under = y + at.y;
        if (!head.ready || !head.lit && (under < top - H * .1 || under > top + height)) continue; // the mouse is over another section
        const r = head.h.getBoundingClientRect(), close = at.y > r.top - r.height * .3 && at.y < r.bottom + r.height * .3 && at.x > r.left - r.height && at.x < r.right + r.height;
        if (!close && !head.lit) continue;
        head.lit = close;
        const mid = close ? head.chars.map(c => { const q = c.getBoundingClientRect(); return q.left + q.width / 2; }) : [];
        head.chars.forEach((c, i) => { const k = close ? Math.max(0, 1 - Math.abs(at.x - mid[i]) / (r.height * .85)) : 0; c.style.setProperty('--g', Math.round(head.base - (head.base - head.thin) * k * k * (3 - 2 * k))); });
      }
    }
  });

  if (mouse) for (const b of $$('.button,.turn button')) {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 14}px ${((e.clientY - r.top) / r.height - .5) * 12}px`; });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  }
  // Cards light up along the edge nearest the mouse, the neighbours too
  if (mouse) for (const deck of $$('.glow')) deck.addEventListener('pointermove', e => { for (const c of deck.children) { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); } }, { passive: true });
}
