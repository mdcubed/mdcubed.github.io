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
// The stylesheet hides these (under html.js) until they scroll into view.
// Items in the same row come in one after another.
const revealed = document.querySelectorAll(
  '.section-head, .statement, .ask, .tool-cards > *, .cards > *, .faces > li, .pub-list > li, ' +
  '.news-list > *, .theme, .person, .pub-year-group, .news-item, .tiles > *, .theme-index');
const revealObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const item = entry.target;
    const siblings = [...item.parentElement.children].filter((el) => !el.classList.contains('is-visible'));
    item.style.transitionDelay = `${Math.min(siblings.indexOf(item), 5) * 70}ms`;
    item.classList.add('is-visible');
    // Drop the delay afterwards, so hover effects respond at once.
    setTimeout(() => { item.style.transitionDelay = ''; }, 1200);
    revealObserver.unobserve(item);
  }
}, { rootMargin: '0px 0px -8% 0px' });
revealed.forEach((item) => revealObserver.observe(item));

// Research illustrations play once when they come into view, and on hover.
const artObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const art = entry.target;
    artObserver.unobserve(art);
    if (reducedMotion.matches) continue;
    setTimeout(() => {
      art.classList.add('is-playing');
      setTimeout(() => art.classList.remove('is-playing'), 3200);  // one forward pass
    }, 500);
  }
}, { threshold: 0.6 });
document.querySelectorAll('.theme-art').forEach((art) => artObserver.observe(art));

// ---------------------------------------------------------------- particles
// A slow field of drifting "atoms" behind the top section. Nearby atoms are
// joined by faint bonds, and the pointer pushes them aside.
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
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(sparse ? 70 : 150, Math.round(width * height / (sparse ? 15000 : 8000)));
    atoms = Array.from({ length: count }, (_, i) => atoms[i] || {
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: 1.1 + Math.random() * 1.7, tone: Math.random() < 0.22 ? 1 : 0,
    });
    draw();
  };

  const step = (dt) => {
    const reach = 130;
    for (const a of atoms) {
      a.vx += (Math.random() - 0.5) * 0.05 * dt;       // thermal kicks
      a.vy += (Math.random() - 0.5) * 0.05 * dt;
      const dx = a.x - pointer.x, dy = a.y - pointer.y, d = Math.hypot(dx, dy);
      if (d < reach && d > 0.1) {
        const push = (1 - d / reach) * 0.35 * dt;
        a.vx += dx / d * push;
        a.vy += dy / d * push;
      }
      a.vx *= 0.97; a.vy *= 0.97;                      // friction
      a.x += a.vx * dt; a.y += a.vy * dt;
      if (a.x < -10) a.x = width + 10; else if (a.x > width + 10) a.x = -10;
      if (a.y < -10) a.y = height + 10; else if (a.y > height + 10) a.y = -10;
    }
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    const cutoff = sparse ? 95 : 85;
    ctx.lineWidth = 1;
    for (let i = 0; i < atoms.length; i++) {
      const a = atoms[i];
      for (let j = i + 1; j < atoms.length; j++) {
        const b = atoms[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < cutoff) {
          ctx.strokeStyle = `rgba(${bond}, ${(1 - d / cutoff) * 0.32})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const a of atoms) {
      ctx.fillStyle = `rgba(${colours[a.tone]}, ${a.tone ? 0.85 : 0.6})`;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
  };

  const tick = (now) => {
    const dt = Math.min((now - last) / 16.7, 3);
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

  playButton.addEventListener('click', () => {
    userPaused = !video.paused;
    update();
  });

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

window.md3Ready = true;
