// Mobile menu
const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
toggle.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(expanded));
  navigation.classList.toggle('is-open', expanded);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    toggle.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
    toggle.focus();
  }
});

// Light / dark switch. The choice is remembered in this browser.
const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const showTheme = () => {
  const other = root.dataset.theme === 'light' ? 'Dark' : 'Light';
  themeButton.textContent = other;
  themeButton.setAttribute('aria-label', `Switch to ${other.toLowerCase()} theme`);
};
themeButton.hidden = false;
showTheme();
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  showTheme();
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const onThemeChange = (callback) =>
  new MutationObserver(callback).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

// Header gets a shadow once the page scrolls under it.
const markScrolled = () => document.body.classList.toggle('is-scrolled', scrollY > 8);
addEventListener('scroll', markScrolled, { passive: true });
markScrolled();

// ------------------------------------------------------------ scroll reveal
// Snappy, restrained entrance for cards, figures, and sections.
const revealed = document.querySelectorAll(
  '.section-head, .statement, .ask, .tool-cards > *, .cards > *, .faces > li, ' +
  '.pub-list > li, .news-list > *, .vision-band, .theme, .theme-figure, .theme-sim, ' +
  '.person, .external-item, .alumni-card, .track-col, .practice-card, .horizon-wrap, ' +
  '.pub-year-group, .news-item, .tiles > *, .theme-index');
const revealObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const item = entry.target;
    const siblings = [...item.parentElement.children].filter((el) => !el.classList.contains('is-visible'));
    item.style.transitionDelay = `${Math.min(Math.max(siblings.indexOf(item), 0), 4) * 45}ms`;
    item.classList.add('is-visible');
    setTimeout(() => { item.style.transitionDelay = ''; }, 700);
    revealObserver.unobserve(item);
  }
}, { rootMargin: '0px 0px -4% 0px' });
revealed.forEach((item) => revealObserver.observe(item));

// ---------------------------------------------------------------- particles
// Delicate drifting molecular network behind the hero and page headers.
function particleField(canvas) {
  const ctx = canvas.getContext('2d');
  const host = canvas.parentElement;
  const sparse = canvas.dataset.particles === 'sparse';
  const pointer = { x: -1e4, y: -1e4 };
  let width = 0, height = 0, atoms = [], colours = [], bond = '', frame = 0, inView = true, last = 0;

  const readColours = () => {
    const style = getComputedStyle(canvas);
    colours = [style.getPropertyValue('--particle').trim(), style.getPropertyValue('--particle-2').trim()];
    bond = style.getPropertyValue('--particle-bond').trim();
  };

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(sparse ? 58 : 118, Math.round(width * height / (sparse ? 18000 : 10000)));
    atoms = Array.from({ length: count }, (_, i) => atoms[i] || {
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: 1.0 + Math.random() * 1.5, tone: Math.random() < 0.2 ? 1 : 0,
    });
    draw();
  };

  const step = (dt) => {
    const reach = 125;
    for (const a of atoms) {
      a.vx += (Math.random() - 0.5) * 0.035 * dt;
      a.vy += (Math.random() - 0.5) * 0.035 * dt;
      const dx = a.x - pointer.x, dy = a.y - pointer.y, d = Math.hypot(dx, dy);
      if (d < reach && d > 0.1) {
        const push = (1 - d / reach) * 0.28 * dt;
        a.vx += (dx / d) * push;
        a.vy += (dy / d) * push;
      }
      a.vx *= 0.975; a.vy *= 0.975;
      a.x += a.vx * dt; a.y += a.vy * dt;
      if (a.x < -10) a.x = width + 10; else if (a.x > width + 10) a.x = -10;
      if (a.y < -10) a.y = height + 10; else if (a.y > height + 10) a.y = -10;
    }
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    const cutoff = sparse ? 92 : 84;
    ctx.lineWidth = 0.9;
    for (let i = 0; i < atoms.length; i++) {
      const a = atoms[i];
      for (let j = i + 1; j < atoms.length; j++) {
        const b = atoms[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < cutoff) {
          ctx.strokeStyle = `rgba(${bond}, ${(1 - d / cutoff) * 0.22})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const a of atoms) {
      ctx.fillStyle = `rgba(${colours[a.tone]}, ${a.tone ? 0.65 : 0.42})`;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
  };

  const tick = (now) => {
    const dt = Math.max(0.05, Math.min((now - last) / 16.7, 2.5));
    last = now;
    step(dt);
    draw();
    frame = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (inView && !document.hidden && !reducedMotion.matches) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  host.addEventListener('pointermove', (event) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
  });
  host.addEventListener('pointerleave', () => { pointer.x = pointer.y = -1e4; });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; run(); }).observe(canvas);
  document.addEventListener('visibilitychange', run);
  reducedMotion.addEventListener('change', run);
  onThemeChange(() => { readColours(); draw(); });
  readColours();
}
document.querySelectorAll('[data-particles]').forEach(particleField);

// ------------------------------------------------------------- pocket movie
// The molecular-dynamics movie in the top section, with a time line that can
// be dragged and the pocket residues lit while they touch the ligand.
function pocketMovie(figure) {
  const video = figure.querySelector('video');
  const data = JSON.parse(figure.querySelector('.pocket-data').textContent);
  const frames = data.t.length;
  const playButton = figure.querySelector('.pocket-play');
  const scrub = figure.querySelector('.pocket-scrub');
  const progress = figure.querySelector('.pocket-progress');
  const time = figure.querySelector('.pocket-time');
  const list = figure.querySelector('.pocket-residues');
  const saltIndex = data.residues.findIndex((name) => name.startsWith('Asp162'));
  let current = -1, userPaused = reducedMotion.matches, inView = true, resume = false;

  const chips = data.residues.map((name, k) => {
    const item = document.createElement('li');
    item.textContent = name;
    if (k === saltIndex) {
      item.classList.add('is-anchor');
      item.title = 'Salt bridge between Asp162 and the ligand’s amine (distance N–O)';
      item.append(Object.assign(document.createElement('span'), { className: 'pocket-distance' }));
    }
    list.append(item);
    return item;
  });

  const show = (index) => {
    if (index === current) return;
    current = index;
    time.textContent = `${data.t[index]} ns`;
    progress.style.setProperty('--at', index / (frames - 1));
    scrub.value = index;
    const contacts = data.contacts[index];
    chips.forEach((chip, k) => chip.classList.toggle('is-on', contacts[k] === '1'));
    if (saltIndex >= 0) chips[saltIndex].lastChild.textContent = `${data.salt[index].toFixed(1)} Å`;
  };
  const frameOf = () => Math.min(frames - 1, Math.floor(video.currentTime * data.fps + 1e-3));

  // Follow the video frame by frame while it plays.
  const follow = () => {
    show(frameOf());
    if (!video.paused) {
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(follow);
      else requestAnimationFrame(follow);
    }
  };

  const label = () => { playButton.textContent = video.paused ? 'Play' : 'Pause'; };
  const update = () => {
    if (!userPaused && inView && !document.hidden) video.play().catch(() => {});
    else video.pause();
  };

  video.addEventListener('play', () => { label(); follow(); });
  video.addEventListener('pause', label);
  video.addEventListener('seeked', () => show(frameOf()));

  const togglePlay = () => {
    userPaused = !video.paused;
    update();
  };
  playButton.addEventListener('click', togglePlay);
  video.addEventListener('click', togglePlay);

  // Browsers can refuse to start a video by itself (battery saver, site settings).
  // Try again when it is ready and at the visitor's first click, tap or key press.
  const retry = (event) => {
    if (!figure.contains(event.target) && video.paused) update();
  };
  video.addEventListener('canplay', () => { if (video.paused) update(); });
  for (const type of ['click', 'touchend', 'keydown']) addEventListener(type, retry, { once: true, passive: true });

  scrub.max = frames - 1;
  const hold = () => { resume = !video.paused; video.pause(); };
  scrub.addEventListener('pointerdown', hold);
  scrub.addEventListener('keydown', hold);
  scrub.addEventListener('input', () => {
    const index = Number(scrub.value);
    video.currentTime = (index + 0.5) / data.fps;
    show(index);
  });
  scrub.addEventListener('change', () => { if (resume) video.play().catch(() => {}); });

  // Each theme has its own render. Light is on white and multiplied into the
  // page; dark has a transparent background, which Safari only plays as HEVC
  // (.mov) and the other browsers as VP9 (.webm).
  const ua = navigator.userAgent;
  const safari = /iPhone|iPad|iPod/.test(ua) || (/AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua));
  const formats = {
    light: [['webm', 'video/webm'], ['mp4', 'video/mp4']],
    dark: safari ? [['mov', 'video/quicktime'], ['webm', 'video/webm']]
                 : [['webm', 'video/webm'], ['mov', 'video/quicktime']],
  };
  const useTheme = () => {
    const theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
    if (video.dataset.theme === theme) return;
    const at = video.currentTime;
    const base = `${video.dataset.base}-${theme}`, v = `?v=${video.dataset.version}`;
    video.dataset.theme = theme;
    video.poster = `${base}.webp${v}`;
    video.replaceChildren(...formats[theme].map(([ext, type]) =>
      Object.assign(document.createElement('source'), { src: `${base}.${ext}${v}`, type })));
    video.load();
    video.addEventListener('loadedmetadata', () => { video.currentTime = at; update(); }, { once: true });
  };
  video.dataset.theme = 'light';
  useTheme();
  onThemeChange(useTheme);

  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); }, { threshold: 0.2 })
    .observe(video);
  document.addEventListener('visibilitychange', update);

  playButton.hidden = false;
  scrub.hidden = false;
  figure.classList.add('is-ready');
  show(0);
  label();
  update();
}
document.querySelectorAll('[data-pocket]').forEach(pocketMovie);

// ------------------------------------------------------- research animations
// One simple schematic per research theme, without numbers (nothing here is data):
//   ensemble    — receptor states moving on an energy map, with its profile
//   photoswitch — azobenzene switching between trans and cis
//   pocket      — seven helices; one moves and a pocket opens for the ligand
//   fep         — overlapping windows linking two states

function readPalette() {
  return root.dataset.theme !== 'light' ? {
    bg: '#0E2140', line: '#9FB4DC', soft: 'rgba(159, 180, 220, 0.16)', fill: '#2A4E8C',
    accent: '#D4AF5A', accentSoft: 'rgba(212, 175, 90, 0.22)', label: '#9FB4DC',
  } : {
    bg: '#F4F7FC', line: '#1F4478', soft: 'rgba(31, 68, 120, 0.10)', fill: '#AFC3E0',
    accent: '#B58525', accentSoft: 'rgba(181, 133, 37, 0.18)', label: '#4D5B78',
  };
}

const simLabel = (ctx, text, x, y, colour) => {
  ctx.font = '13px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
};
const disc = (ctx, x, y, r, fill) => {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
};
const ease = (value, target, dt, rate) => value + (target - value) * Math.min(1, dt * rate);

// 1. Energy map with moving receptor states, and its profile underneath.
//    Hovering lowers the right-hand well.
function createEnsembleSim() {
  const walkers = Array.from({ length: 14 }, (_, i) => ({
    x: i % 2 ? 0.7 : -0.7, y: (Math.random() - 0.5) * 0.5, trail: [], hot: i % 5 === 0,
  }));
  const spanX = 1.32, spanY = 1.08;
  const well = (x) => 1.35 * (x * x - 0.5) ** 2;
  let tilt = 0, map = null;

  // Contour lines and basin shading; drawn once per size and theme.
  const drawMap = (w, h, p) => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(w * dpr), height: Math.round(h * dpr) });
    const c = canvas.getContext('2d');
    c.scale(dpr, dpr);
    const size = 3;
    const value = (px, py) => well((px / w - 0.5) * 2 * spanX) + 0.95 * ((py / h - 0.5) * 2 * spanY) ** 2;
    c.fillStyle = p.line;
    for (let py = 0; py < h; py += size) {
      for (let px = 0; px < w; px += size) {
        c.globalAlpha = Math.max(0, 0.42 - value(px, py)) * 0.42;
        c.fillRect(px, py, size, size);
      }
    }
    c.strokeStyle = p.line;
    c.lineWidth = 1;
    [0.05, 0.14, 0.26, 0.42, 0.62, 0.88, 1.2].forEach((level, k) => {
      c.globalAlpha = k < 3 ? 0.42 : 0.2;
      c.beginPath();
      for (let py = 0; py < h; py += size) {
        for (let px = 0; px < w; px += size) {
          // Marching squares: join the points where the level crosses the cell edges.
          const v = [value(px, py), value(px + size, py), value(px + size, py + size), value(px, py + size)];
          const corner = [[px, py], [px + size, py], [px + size, py + size], [px, py + size]];
          const cut = [];
          for (let e = 0; e < 4; e++) {
            const a = v[e] - level, b = v[(e + 1) % 4] - level;
            if (a < 0 === b < 0) continue;
            const f = a / (a - b), m = corner[e], n = corner[(e + 1) % 4];
            cut.push([m[0] + f * (n[0] - m[0]), m[1] + f * (n[1] - m[1])]);
          }
          for (let q = 0; q + 1 < cut.length; q += 2) { c.moveTo(...cut[q]); c.lineTo(...cut[q + 1]); }
        }
      }
      c.stroke();
    });
    map = { canvas, w, h, bg: p.bg };
  };

  return {
    step(dt, state) {
      tilt = ease(tilt, state.hover ? 0.24 : 0, dt, 0.05);
      const kick = 0.19 * Math.sqrt(dt);
      for (const a of walkers) {
        a.x += (-5.4 * a.x * (a.x * a.x - 0.5) + tilt) * 0.012 * dt + (Math.random() - 0.5) * kick;
        a.y += -1.9 * a.y * 0.014 * dt + (Math.random() - 0.5) * kick;
        a.x = Math.max(-1.2, Math.min(1.2, a.x));
        a.y = Math.max(-0.9, Math.min(0.9, a.y));
        a.trail.push([a.x, a.y]);
        if (a.trail.length > 20) a.trail.shift();
      }
    },
    draw(ctx, w, h, p) {
      const mapH = Math.round(h * 0.62);
      if (!map || map.w !== w || map.h !== mapH || map.bg !== p.bg) drawMap(w, mapH, p);
      ctx.drawImage(map.canvas, 0, 0, w, mapH);
      const X = (x) => (x / spanX + 1) * w / 2;
      const Y = (y) => (y / spanY + 1) * mapH / 2;
      const E = (x) => h * 0.92 - (well(x) - tilt * x * 0.6) * h * 0.5;

      ctx.lineCap = ctx.lineJoin = 'round';
      for (const a of walkers) {
        const colour = a.hot ? p.accent : p.line;
        ctx.beginPath();
        a.trail.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
        ctx.globalAlpha = 0.45; ctx.strokeStyle = colour; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.globalAlpha = 1;
        disc(ctx, X(a.x), Y(a.y), a.hot ? 3.8 : 3, colour);
      }

      // Profile along the same horizontal axis, kept below the map.
      ctx.save();
      ctx.beginPath(); ctx.rect(0, mapH, w, h - mapH); ctx.clip();
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const x = -spanX + (i / 90) * 2 * spanX;
        if (i) ctx.lineTo(X(x), E(x)); else ctx.moveTo(X(x), E(x));
      }
      ctx.strokeStyle = p.line; ctx.lineWidth = 2.2; ctx.stroke();
      for (const a of walkers) disc(ctx, X(a.x), E(a.x) - 4, a.hot ? 3.8 : 3, a.hot ? p.accent : p.line);
      ctx.restore();
      ctx.globalAlpha = 0.35; ctx.strokeStyle = p.line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, mapH + 0.5); ctx.lineTo(w, mapH + 0.5); ctx.stroke();
      ctx.globalAlpha = 1;
    },
  };
}

// 2. Azobenzene as a skeletal drawing, 120° bond angles.
function createPhotoswitchSim() {
  let phase = 0, time = 0, manual = null;
  return {
    onClick() { manual = !(manual === null ? phase > 0.5 : manual); },
    step(dt, state) {
      time += dt / 60;
      const cis = manual !== null ? manual : state.hover || time % 8 > 4;
      phase = ease(phase, cis ? 1 : 0, dt, 0.07);
    },
    draw(ctx, w, h, p) {
      const s = Math.min(h * 0.16, w * 0.11);
      const cx = w / 2, cy = h * (0.46 - 0.17 * phase);
      const line = (a, b) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); };
      const n = [[cx - 0.45 * s, cy], [cx + 0.45 * s, cy]];
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = p.line;
      const third = Math.PI / 3;
      // Direction of the bond from each nitrogen to its ring (canvas y points down).
      [2 * third, -third + 2 * third * phase].forEach((angle, side) => {
        const at = (r) => [n[side][0] + r * s * Math.cos(angle), n[side][1] + r * s * Math.sin(angle)];
        const c = at(2);
        const vertex = (k, r) => [c[0] + r * s * Math.cos(angle + Math.PI + k * third), c[1] + r * s * Math.sin(angle + Math.PI + k * third)];
        line(n[side], vertex(0, 1));
        for (let k = 0; k < 6; k++) {
          line(vertex(k, 1), vertex(k + 1, 1));
          if (k % 2 === 0) line(vertex(k + 0.12, 0.78), vertex(k + 0.88, 0.78));
        }
      });
      ctx.strokeStyle = p.accent;
      for (const d of [-0.09, 0.09]) line([n[0][0], n[0][1] + d * s], [n[1][0], n[1][1] + d * s]);
      for (const atom of n) disc(ctx, atom[0], atom[1], 0.2 * s, p.accent);
      simLabel(ctx, phase > 0.5 ? 'cis' : 'trans', w / 2 + 3.4 * s, h - 12, p.label);
    },
  };
}

// 3. Seven helices seen from above; one moves out and the ligand reaches in.
function createPocketSim() {
  let open = 0, time = 0;
  return {
    step(dt, state) {
      time += dt / 60;
      open = ease(open, state.hover || time % 7 > 3.5 ? 1 : 0, dt, 0.05);
    },
    draw(ctx, w, h, p) {
      const cx = w / 2, cy = h / 2, ring = h * 0.31, r = h * 0.105;
      const turn = (Math.PI * 2) / 7;
      ctx.lineWidth = 2;
      const gx = cx + ring;
      ctx.globalAlpha = open;
      disc(ctx, gx, cy, r * 1.25, p.accentSoft);
      ctx.globalAlpha = 1;
      for (let k = 0; k < 7; k++) {
        // Helix 0 swings outwards and makes room.
        const angle = k * turn - (k === 0 ? open * 0.32 : 0);
        const reach = ring + (k === 0 ? open * r * 1.9 : 0);
        const x = cx + reach * Math.cos(angle), y = cy + reach * Math.sin(angle);
        disc(ctx, x, y, r, p.fill);
        ctx.strokeStyle = p.line;
        ctx.stroke();
      }
      const tip = cx + r * 0.5 + open * (ring - r * 0.5);
      ctx.strokeStyle = p.accent; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - r * 0.5, cy); ctx.lineTo(tip, cy); ctx.stroke();
      disc(ctx, cx - r * 0.5, cy, r * 0.5, p.accent);
      disc(ctx, tip, cy, r * 0.3, p.accent);
    },
  };
}

// 4. Overlapping windows from state A to state B, lit one after the other.
function createFepSim() {
  let time = 0;
  const count = 6;
  return {
    step(dt, state) { time += (dt / 60) * (state.hover ? 2 : 1); },
    draw(ctx, w, h, p) {
      const half = Math.min(w * 0.36, 230), base = h * 0.76, top = h * 0.52;
      const at = 0.5 - 0.5 * Math.cos(time * 0.8);
      const x0 = w / 2 - half, x1 = w / 2 + half;
      for (let k = 0; k < count; k++) {
        const mid = k / (count - 1);
        const lit = Math.max(0, 1 - Math.abs(at - mid) * (count - 1));
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const u = -0.24 + (i / 48) * 0.48;
          const x = x0 + (mid + u) * (x1 - x0), y = base - top * Math.exp(-0.5 * (u / 0.075) ** 2);
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.fillStyle = p.soft; ctx.fill();
        ctx.globalAlpha = lit; ctx.fillStyle = p.accentSoft; ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = lit > 0.5 ? p.accent : p.line;
        ctx.lineWidth = 2; ctx.stroke();
      }
      disc(ctx, x0 + at * (x1 - x0), base, 5, p.accent);
      simLabel(ctx, 'State A', x0, h - 10, p.label);
      simLabel(ctx, 'State B', x1, h - 10, p.label);
    },
  };
}

const simFactories = {
  ensemble: createEnsembleSim,
  photoswitch: createPhotoswitchSim,
  pocket: createPocketSim,
  fep: createFepSim,
};

function simCanvas(canvas) {
  const type = canvas.dataset.sim;
  const factory = simFactories[type];
  if (!factory) return;
  const ctx = canvas.getContext('2d');
  const sim = factory();
  const host = canvas.closest('.theme-card, .theme-sim') || canvas;
  const state = { hover: false };
  let w = 0, h = 0, frame = 0, inView = true, last = 0, palette = readPalette();

  const paint = () => {
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);
    sim.draw(ctx, w, h, palette);
  };

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  };

  const tick = (now) => {
    const dt = Math.max(0.05, Math.min((now - last) / 16.7, 2.5));
    last = now;
    sim.step(dt, state);
    paint();
    frame = requestAnimationFrame(tick);
  };

  const run = () => {
    cancelAnimationFrame(frame);
    if (inView && !document.hidden && !reducedMotion.matches) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  host.addEventListener('pointerenter', () => { state.hover = true; });
  host.addEventListener('pointerleave', () => { state.hover = false; });
  if (sim.onClick) {
    canvas.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      sim.onClick();
    });
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; run(); }).observe(canvas);
  document.addEventListener('visibilitychange', run);
  reducedMotion.addEventListener('change', run);
  onThemeChange(() => {
    palette = readPalette();
    if (w && h) paint();
  });

  // Seed one initial step so reduced-motion still shows a frame
  sim.step(1, state);
  resize();
  run();
}
document.querySelectorAll('[data-sim]').forEach(simCanvas);

window.md3Ready = true;
