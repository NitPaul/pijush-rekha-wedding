/* পিযুষ ও রেখা: front-end interactions. Content is fully visible without GSAP. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverable = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const animate = hasGsap && !reduced;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  const main = $('main');
  const R = Math.random;
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs, parent) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); if (parent) parent.appendChild(el); return el; };

  /* ---------- Music ---------- */
  const music = $('bgMusic'), musicBtn = $('musicToggle');
  const playMusic = () => { const p = music.play(); if (p) p.catch(() => {}); };
  music.addEventListener('play', () => musicBtn.setAttribute('aria-pressed', 'true'));
  music.addEventListener('pause', () => musicBtn.setAttribute('aria-pressed', 'false'));
  musicBtn.addEventListener('click', () => (music.paused ? playMusic() : music.pause()));

  /* ---------- Background thread between the two hands (desktop) ---------- */
  function drawBackdropThread() {
    const W = innerWidth, s = document.querySelector('.backdrop').clientHeight / 1307;
    const x1 = 338 * s, y1 = 594 * s, x2 = W - 331 * s, y2 = 582 * s;
    const sag = Math.min(s * 1307 * 0.15, 150);
    $('bdThreadPath').setAttribute('d',
      `M${x1} ${y1} C${x1 + (x2 - x1) * 0.3} ${y1 + sag}, ${x1 + (x2 - x1) * 0.7} ${y2 + sag}, ${x2} ${y2}`);
  }
  drawBackdropThread();

  /* ---------- Mandala ---------- */
  (function buildMandala() {
    const NS = 'http://www.w3.org/2000/svg', svg = $('mandala');
    const add = (tag, attrs) => {
      const el = document.createElementNS(NS, tag);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      svg.appendChild(el);
    };
    add('circle', { r: 212, class: 'm-disc' });
    [212, 222, 238].forEach((r) => add('circle', { r, class: 'm-line', pathLength: 1 }));
    const N = 24;
    for (let i = 0; i < N; i++) {
      const rot = (360 / N) * i;
      add('path', { d: 'M0 -242 C-16 -258 -14 -276 0 -292 C14 -276 16 -258 0 -242Z', transform: `rotate(${rot})`, class: 'm-pet' });
      add('circle', { cx: 0, cy: -252, r: 2.6, transform: `rotate(${rot + 360 / N / 2})`, class: 'm-dot' });
    }
  })();

  /* ---------- The red thread that follows the reader down the page ---------- */
  const thread = $('thread'), tPath = $('threadPath');
  const knot = $('threadKnot'), bow = $('bow');
  let table = [], total = 0;
  // Where the hands' thread sags lowest, in viewport pixels (mirrors drawBackdropThread / theme.jpg).
  function knotPoint() {
    const W = innerWidth, H = document.querySelector('.backdrop').clientHeight;
    if (W > 820) {
      const s = H / 1307, sag = Math.min(H * 0.15, 150);
      return { x: (338 * s + W - 331 * s) / 2, y: (594 * s + 582 * s) / 2 + 0.75 * sag, span: W - 669 * s };
    }
    const sc = Math.max(W / 736, H / 1307); // background-size: cover
    return { x: (W - 736 * sc) / 2 + 376 * sc, y: (H - 1307 * sc) / 2 + 601 * sc, span: 85 * sc };
  }
  function buildThread() {
    const W = main.clientWidth, H = main.offsetHeight; // offsetHeight: the svg itself must not stretch the page
    const secs = [...main.querySelectorAll('section')].slice(1);
    const gut = W > 820 ? Math.max(40, (W - 1100) / 2) : 12;
    const k = knotPoint(), maxScroll = Math.max(0, main.offsetTop + H - innerHeight);
    const endX = k.x, endY = maxScroll + k.y;
    thread.setAttribute('width', W); thread.setAttribute('height', H);
    let x = W / 2, y = secs[0].offsetTop - 4;
    let d = `M${x} ${y}`;
    secs.forEach((sec, i) => {
      const side = i % 2 ? W - gut : gut;
      const top = sec.offsetTop, bot = top + sec.offsetHeight;
      const yIn = top + Math.min(110, sec.offsetHeight * 0.25), yOut = bot - 20;
      d += ` C${x} ${y + 60}, ${side} ${yIn - 70}, ${side} ${yIn}`;
      d += ` L${side} ${yOut}`;
      x = side; y = yOut;
    });
    d += ` C${x} ${y + 120}, ${endX} ${endY - 160}, ${endX} ${endY}`;
    knot.setAttribute('cx', endX); knot.setAttribute('cy', endY);
    const bs = Math.min(160, Math.max(56, k.span * 0.7)) / 160; // bow drawn in a 160-wide box, knot at (80, 46)
    bow.setAttribute('transform', `translate(${endX - 80 * bs} ${endY - 46 * bs}) scale(${bs})`);
    bow.style.strokeWidth = 2.4 / bs;
    tPath.setAttribute('d', d);
    total = tPath.getTotalLength();
    table = [];
    for (let i = 0; i <= 300; i++) { const l = (total * i) / 300; table.push([tPath.getPointAtLength(l).y, l]); }
    tPath.style.strokeDasharray = reduced ? 'none' : total;
    if (reduced) { knot.classList.add('on'); bow.classList.add('on'); }
    moveThread();
  }
  function moveThread() {
    root.classList.toggle('reading', scrollY > innerHeight * 0.45);
    root.classList.toggle('at-end', scrollY + innerHeight > root.scrollHeight - innerHeight * 0.35);
    if (reduced || !total) return;
    const atEnd = scrollY + innerHeight >= root.scrollHeight - 4;
    const tip = scrollY + innerHeight * 0.72;
    let len = 0;
    for (const [py, l] of table) { if (py > tip) break; len = l; }
    if (atEnd) len = total;
    tPath.style.strokeDashoffset = total - len;
    knot.classList.toggle('on', len >= total - 1);
    bow.classList.toggle('on', len >= total - 1);
  }
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; moveThread(); });
  }, { passive: true });
  let rz;
  const relayout = () => { clearTimeout(rz); rz = setTimeout(() => { drawBackdropThread(); buildThread(); }, 120); };
  addEventListener('resize', relayout);
  addEventListener('load', relayout);
  if (window.ResizeObserver) new ResizeObserver(relayout).observe(main);
  buildThread();

  /* ---------- Handwritten names (Galada), written stroke by stroke after opening ---------- */
  const sig = { words: [] };
  const sigReady = (document.fonts && document.fonts.load ? document.fonts.load('100px Galada', 'পিযুষ ও রেখা') : Promise.resolve())
    .catch(() => {}).then(buildSignature);
  function buildSignature() {
    const h1 = document.querySelector('.hero-names');
    const svg = mk('svg', { class: 'sig', 'aria-hidden': 'true' }, h1);
    const defs = mk('defs', {}, svg);
    const grad = mk('linearGradient', { id: 'sigFoil', x1: 0, x2: 1, y1: 0, y2: 0.25 }, defs);
    [['0', '#6e480b'], ['.3', '#9a6f16'], ['.55', '#7a5310'], ['.8', '#a8801f'], ['1', '#6e480b']].forEach(([o, c]) => mk('stop', { offset: o, 'stop-color': c }, grad));
    let x = 0;
    [...h1.querySelectorAll('.line')].forEach((span, i) => {
      const amp = span.classList.contains('amp');
      const t = mk('text', { x, y: amp ? -12 : 0, class: 'sig-word', 'font-size': amp ? 54 : 110 }, svg);
      t.textContent = span.textContent.trim();
      const bb = t.getBBox();
      const clip = mk('clipPath', { id: 'sigClip' + i }, defs);
      const r = mk('rect', { x: bb.x - 8, y: bb.y - 30, width: 0, height: bb.height + 60 }, clip);
      t.setAttribute('clip-path', `url(#sigClip${i})`);
      sig.words.push({ t, r, bb, w: bb.width + 16 });
      x += bb.width + (amp ? 18 : 22);
    });
    const b = svg.getBBox();
    svg.setAttribute('viewBox', `${b.x - 10} ${b.y - 10} ${b.width + 20} ${b.height + 20}`);
    sig.pen = mk('circle', { r: 4.5, class: 'sig-pen' }, svg);
    h1.classList.add('signed');
    if (!animate) sig.words.forEach((w) => { w.r.setAttribute('width', w.w); w.t.style.fillOpacity = 1; w.t.style.strokeDashoffset = 0; });
  }

  /* ---------- Butterflies and marigold petals leave the envelope ---------- */
  function flutter() {
    const layer = document.createElement('div');
    layer.className = 'flutter';
    document.body.appendChild(layer);
    const rc = $('envelope').getBoundingClientRect(), cx = rc.left + rc.width / 2, cy = rc.top + rc.height * 0.45;
    const cols = [['#e9a08f', '#a9493d'], ['#f0a940', '#a85c14'], ['#e5c45a', '#8f6a10'], ['#a3b46f', '#56652f'], ['#f3c1b5', '#b45f52']];
    const reach = Math.max(innerWidth, innerHeight);
    for (let i = 0; i < 9; i++) {
      const [f, s] = cols[i % cols.length];
      const el = document.createElement('div');
      el.className = 'bfly';
      el.innerHTML = `<svg viewBox="-22 -18 44 36"><path class="w wl" fill="${f}" stroke="${s}" d="M0 0C-5-14-21-19-20-6-19 1-9 3 0 0ZM0 1C-4 7-15 14-13 5-12 1-6 0 0 1Z"/><path class="w wr" fill="${f}" stroke="${s}" d="M0 0C5-14 21-19 20-6 19 1 9 3 0 0ZM0 1C4 7 15 14 13 5 12 1 6 0 0 1Z"/><path d="M0-7V8" stroke="#4a0e17" stroke-width="1.8" stroke-linecap="round"/></svg>`;
      el.querySelector('.wr').style.animationDelay = el.querySelector('.wl').style.animationDelay = -(R() * 0.15) + 's';
      layer.appendChild(el);
      const ang = -Math.PI / 2 + (i - 4) * 0.34 + (R() - 0.5) * 0.3, dist = reach * (0.7 + R() * 0.4);
      const tx = Math.cos(ang) * dist, ty = Math.sin(ang) * dist;
      gsap.set(el, { x: cx, y: cy, xPercent: -50, yPercent: -50, scale: 0.3, rotation: ang * 57.3 + 90 });
      gsap.timeline({ delay: 0.1 + i * 0.08 })
        .to(el, { scale: 0.7 + R() * 0.6, duration: 0.5, ease: 'back.out(2)' })
        .to(el, { keyframes: [
            { x: cx + tx * 0.3 + (R() - 0.5) * 130, y: cy + ty * 0.3, ease: 'sine.inOut' },
            { x: cx + tx * 0.65 - (R() - 0.5) * 150, y: cy + ty * 0.62, ease: 'sine.inOut' },
            { x: cx + tx, y: cy + ty, ease: 'sine.in' }], duration: 2.8 + R() * 1.2 }, 0.05)
        .to(el, { rotation: '+=' + (R() - 0.5) * 60, duration: 0.7, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.2);
    }
    for (let i = 0; i < 22; i++) {
      const p = document.createElement('i');
      p.className = 'spill';
      p.style.background = ['#e05a2b', '#eb8f2a', '#f2b33d', '#c9483a'][i % 4];
      layer.appendChild(p);
      const vx = (R() - 0.5) * innerWidth;
      gsap.set(p, { x: cx, y: cy, rotation: R() * 360 });
      gsap.timeline({ delay: R() * 0.15 })
        .to(p, { x: cx + vx * 0.4, y: cy - 110 - R() * 200, duration: 0.6, ease: 'power2.out' })
        .to(p, { x: cx + vx, y: innerHeight + 40, rotation: '+=540', duration: 1.8 + R(), ease: 'power1.in' });
    }
    setTimeout(() => layer.remove(), 5500);
  }

  /* ---------- Envelope ---------- */
  const screen = $('envelopeScreen'), openBtn = $('openBtn');
  let opened = false;
  function finishOpen() {
    screen.classList.add('gone');
    document.querySelector('.hero-names').setAttribute('tabindex', '-1');
    document.querySelector('.hero-names').focus({ preventScroll: true });
  }
  async function heroIn() {
    root.classList.remove('sealed');
    await sigReady;
    if (!animate) return;
    const o = { ease: 'expo.out', clearProps: 'all' };
    const tl = gsap.timeline();
    tl.from('.invocation', { ...o, autoAlpha: 0, y: 20, scale: 0.97, duration: 1 });
    let at = 0.45;
    sig.words.forEach((w) => {
      const d = Math.max(0.4, w.w / 250);
      const base = w.bb.y + w.bb.height * 0.62, high = w.bb.y + w.bb.height * 0.3;
      tl.to(w.r, { attr: { width: w.w }, duration: d, ease: 'power1.inOut' }, at)
        .to(w.t, { strokeDashoffset: 0, duration: d * 1.4, ease: 'power1.out' }, at)
        .to(w.t, { fillOpacity: 1, duration: 0.7, ease: 'power2.out' }, at + d * 0.55)
        .set(sig.pen, { attr: { cx: w.bb.x - 8, cy: base }, opacity: 1 }, at)
        .to(sig.pen, { attr: { cx: w.bb.x + w.w - 8 }, duration: d, ease: 'power1.inOut' }, at)
        .to(sig.pen, { attr: { cy: high }, duration: d / 6, yoyo: true, repeat: 5, ease: 'sine.inOut' }, at);
      at += d + 0.1;
    });
    tl.to(sig.pen, { opacity: 0, duration: 0.3 }, at)
      .from('.hero-en, .hero-bottom', { ...o, autoAlpha: 0, y: 18, duration: 1, stagger: 0.12 }, at - 0.35);
  }
  openBtn.addEventListener('click', () => {
    if (opened) return;
    opened = true;
    playMusic();
    if (!animate) { heroIn(); finishOpen(); return; }
    if (navigator.vibrate) navigator.vibrate(25);
    gsap.timeline({ onComplete: finishOpen })
      .to('.seal', { scale: 0.92, duration: 0.12, ease: 'power2.out' })
      .to('.seal', { scale: 1, duration: 0.18, ease: 'back.out(3)' })
      .to('.seal-mono', { autoAlpha: 0, duration: 0.2 }, '<')
      .to('.seal-half.l', { x: -14, y: 10, rotation: -24, svgOrigin: '50 100', autoAlpha: 0, duration: 0.6, ease: 'power2.in' })
      .to('.seal-half.r', { x: 14, y: 10, rotation: 24, svgOrigin: '50 100', autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, '<')
      .to('.env-hint', { autoAlpha: 0, duration: 0.3 }, '<')
      .add(flutter, '-=.25')
      .to('.env-flap', { rotationX: 180, duration: 0.8, ease: 'power3.inOut' })
      .set('.env-flap', { zIndex: -1 }, '-=.4')
      .to('.env-letter', { yPercent: -62, duration: 0.9, ease: 'expo.out' }, '-=.2')
      .to('.envelope', { y: -30, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, '+=.25')
      .add(heroIn, '-=.15');
  });
  if (root.classList.contains('sealed')) { scrollTo(0, 0); if (history.scrollRestoration) history.scrollRestoration = 'manual'; }

  /* ---------- Scroll choreography ---------- */
  if (animate) {
    gsap.set('.m-line', { strokeDasharray: '1 1' });
    gsap.fromTo('.m-line', { strokeDashoffset: 1 }, { scrollTrigger: { trigger: '#mandala', start: 'top 75%' }, strokeDashoffset: 0, duration: 1.6, stagger: 0.15, ease: 'expo.out' });
    gsap.from('.m-pet, .m-dot', { scrollTrigger: { trigger: '#mandala', start: 'top 75%' }, opacity: 0, duration: 0.6, stagger: 0.03, delay: 0.7, ease: 'power2.out' });
    gsap.fromTo('#coupleImg', { y: 34 }, { y: -34, ease: 'none', scrollTrigger: { trigger: '.couple-stage', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    gsap.fromTo('.scene img', { yPercent: -3, scale: 1.07 }, { yPercent: 3, scale: 1.07, ease: 'none', scrollTrigger: { trigger: '.scene', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    // lotus dividers unfold: the <use> shadow tree can't be targeted, so inline the petals first
    document.querySelectorAll('.bloom').forEach((svg) => {
      svg.innerHTML = $('lotus').innerHTML;
      const pets = svg.querySelectorAll('.pt');
      gsap.from(pets, { scrollTrigger: { trigger: svg, start: 'top 88%', end: 'top 55%', scrub: 0.5 }, svgOrigin: '60 58', rotation: (i, el) => (el.classList.contains('p1') ? 0 : (i % 2 ? -1 : 1) * (el.classList.contains('p2') ? 32 : 62)), scaleY: 0.85, ease: 'none' });
    });
    gsap.from('.event', { scrollTrigger: { trigger: '.event-grid', start: 'top 78%' }, autoAlpha: 0, x: (i) => (i ? 60 : -60), duration: 1.1, stagger: 0.18, ease: 'expo.out', clearProps: 'all' });
  }
  if (animate && hoverable) {
    document.querySelectorAll('.event, .letter, .venue-card').forEach((el) => {
      const lim = el.classList.contains('letter') ? 1.2 : 3;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { rotationY: ((e.clientX - r.left) / r.width - 0.5) * 2 * lim, rotationX: -((e.clientY - r.top) / r.height - 0.5) * 2 * lim, transformPerspective: 1000, duration: 0.5, ease: 'power3.out' });
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.7, ease: 'power3.out' }));
    });
    document.querySelectorAll('.btn').forEach((el) => {
      const x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.16); y((e.clientY - r.top - r.height / 2) * 0.22); });
      el.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  }

  /* ---------- Marigold petals and zari dust ---------- */
  if (!reduced) {
    const cv = $('petals'), ctx = cv.getContext('2d');
    let W, H, raf = 0;
    const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0); };
    size(); addEventListener('resize', size);
    const parts = [];
    for (let i = 0; i < 34; i++) {
      const dust = i > 12 && i < 24, leaf = i >= 24;
      parts.push({ dust, x: R(), y: R() * 1.1, v: dust ? 0.008 + R() * 0.012 : 0.022 + R() * 0.026, s: dust ? 0.8 + R() * 1.2 : 5 + R() * 5, p: R() * 6.28, leaf, c: leaf ? ['#7f8f58', '#97a56c', '#6c7b48'][i % 3] : dust ? '#c79a2e' : ['#e05a2b', '#eb8f2a', '#c9483a'][i % 3] });
      if (leaf) { parts[i].s = 7 + R() * 5; parts[i].v = 0.018 + R() * 0.02; }
    }
    let last = 0;
    const frame = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      ctx.clearRect(0, 0, W, H);
      for (const q of parts) {
        q.y += q.v * dt; if (q.y > 1.05) { q.y = -0.05; q.x = R(); }
        q.p += dt * 0.7;
        ctx.save();
        ctx.translate(q.x * W + Math.sin(q.p) * 18, q.y * H);
        ctx.fillStyle = q.c;
        ctx.globalAlpha = q.dust ? 0.35 + 0.3 * Math.sin(q.p * 2) : q.leaf ? 0.75 : 0.65;
        ctx.beginPath();
        if (q.dust) ctx.arc(0, 0, q.s, 0, 6.28);
        else if (q.leaf) { ctx.rotate(q.p * 0.6); ctx.moveTo(-q.s, 0); ctx.quadraticCurveTo(0, -q.s * 0.55, q.s, 0); ctx.quadraticCurveTo(0, q.s * 0.55, -q.s, 0); }
        else { ctx.rotate(q.p); ctx.scale(1, 0.45 + 0.4 * Math.abs(Math.cos(q.p))); ctx.moveTo(-q.s, 0); ctx.quadraticCurveTo(0, -q.s, q.s, 0); ctx.quadraticCurveTo(0, q.s, -q.s, 0); }
        ctx.fill(); ctx.restore();
      }
      raf = requestAnimationFrame(frame);
    };
    const run = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    document.addEventListener('visibilitychange', run); run();
  }

  /* ---------- Flip cards ---------- */
  document.querySelectorAll('.flip').forEach((c) => {
    const t = () => c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true'));
    c.addEventListener('click', t);
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
  });

  /* ---------- Countdown to the reception (Bangladesh time) ---------- */
  const TARGET = Date.parse('2026-12-16T13:30:00+06:00');
  const DAY_END = Date.parse('2026-12-17T00:00:00+06:00');
  const bn = (n) => String(n).padStart(2, '0').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
  const nums = {}; document.querySelectorAll('#count b').forEach((el) => { nums[el.dataset.unit] = el; });
  let timer;
  function tick() {
    const now = Date.now(), left = TARGET - now;
    if (left > 0) {
      const s = Math.floor(left / 1000);
      nums.d.textContent = bn(Math.floor(s / 86400)); nums.h.textContent = bn(Math.floor(s / 3600) % 24);
      nums.m.textContent = bn(Math.floor(s / 60) % 60); nums.s.textContent = bn(s % 60);
      return;
    }
    $('count').hidden = true; $('countMsg').hidden = false;
    if (now < DAY_END) $('countMsg').textContent = 'আজ আমাদের বৌভাত ও প্রীতিভোজ। আপনাকে স্বাগতম!';
    else {
      $('countMsg').textContent = 'আমাদের আনন্দে সামিল হওয়ার জন্য আন্তরিক ধন্যবাদ।';
      document.querySelector('.countdown .title').hidden = true;
      clearInterval(timer);
    }
  }
  timer = setInterval(tick, 1000); tick();

  /* ---------- RSVP ----------
     Both endpoints are shared with the earlier site. The Sheet script stores only
     `name` and `message`, so every other answer is folded into the message text. */
  const WEB3FORMS_KEY = 'a15a63f2-3358-418e-b277-7cc3f7742821';
  const SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyAi-BCdNPfkppHomeQok3vn9dLhmAPJTscJeQFKzWK2EXFKwE0f92DwLFYmgZrIYLp/exec';
  const STORE = 'pijush-rekha-rsvps';
  const form = $('rsvpForm'), status = $('formStatus');
  window.weddingRSVPs = () => { try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch (_) { return []; } };
  const say = (text, bad) => { status.textContent = text; status.classList.toggle('error', !!bad); status.hidden = false; status.focus({ preventScroll: true }); status.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); };
  let sheetSent = '';
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form), v = (k) => (f.get(k) || '').toString().trim();
    if (f.get('botcheck')) return;
    const name = v('name');
    if (!name) { form.elements.name.focus(); return; }
    const text = '[পিযুষ–রেখা] ' + (v('message') || '(বার্তা নেই)');

    const btn = form.querySelector('[type=submit]'), label = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'পাঠানো হচ্ছে';
    const key = name + '\n' + text;
    if (sheetSent !== key) { // a retry must not add a second row
      sheetSent = key;
      try {
        const all = window.weddingRSVPs(); all.push({ name, message: text, at: new Date().toISOString() });
        localStorage.setItem(STORE, JSON.stringify(all));
      } catch (_) {}
      fetch(SHEET_ENDPOINT, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ name, message: text }) }).catch(() => { sheetSent = ''; });
    }
    let ok = false;
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: 'নতুন আশীর্বাদ: পিযুষ ও রেখা', from_name: name, name, message: text }),
      });
      const j = await res.json();
      ok = res.ok && j.success === true;
    } catch (_) {}
    btn.disabled = false; btn.innerHTML = label;
    if (ok) { form.reset(); sheetSent = ''; say('ধন্যবাদ! আপনার বার্তা পৌঁছেছে। Thank you, your message was sent.'); }
    else say('বার্তাটি পাঠানো নিশ্চিত করা যায়নি। আবার চেষ্টা করুন, অথবা ফোন করুন: রতন বনিক ০১৭১২১০৪৮২৪, সঞ্জয় বনিক ০১৭১১১৯৭০৭৩, রনি বনিক ০১৬৭৬৩৮৬৫৪১। We could not confirm delivery. Please try again or call.', true);
  });

  /* ---------- Add to calendar (Google Calendar on Android, an .ics file elsewhere) ---------- */
  const CAL = {
    wedding: { title: 'পিযুষ ও রেখার শুভ বিবাহ', start: '20261213T111800Z', end: '20261213T182900Z',
      where: 'কনের পিত্রালয়, দেবুখালী, নবাবগঞ্জ, ঢাকা', note: 'লগ্ন: বিকেল ৫:১৮ মিনিট থেকে রাত ১২:২৯ মিনিট' },
    // the card gives only the start (1:30 PM); the end time here is an estimate
    reception: { title: 'পিযুষ ও রেখার বৌভাত ও প্রীতিভোজ', start: '20261216T073000Z', end: '20261216T110000Z',
      where: 'স্মৃতি কমিউনিটি সেন্টার (পুরাতন সোনাগাজী বাস স্ট্যান্ড), পশ্চিম উকিল পাড়া, ফেনী', note: 'দুপুর ১টা ৩০ মিনিট' },
  };
  document.querySelectorAll('[data-cal]').forEach((btn) => btn.addEventListener('click', () => {
    const e = CAL[btn.dataset.cal], page = location.href.split('#')[0];
    if (/android/i.test(navigator.userAgent)) {
      window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.title) + '&dates=' + e.start + '/' + e.end +
        '&location=' + encodeURIComponent(e.where) + '&details=' + encodeURIComponent(e.note + '\n' + page), '_blank', 'noopener');
      return;
    }
    const esc = (s) => s.replace(/[\\,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//pijush-rekha//bn', 'BEGIN:VEVENT', 'UID:' + btn.dataset.cal + '@pijush-rekha',
      'DTSTAMP:20261201T000000Z', 'DTSTART:' + e.start, 'DTEND:' + e.end, 'SUMMARY:' + esc(e.title), 'LOCATION:' + esc(e.where),
      'DESCRIPTION:' + esc(e.note + '\n' + page), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    a.download = 'pijush-rekha-' + btn.dataset.cal + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
  }));

  /* ---------- Share the invitation (phone share sheet, else WhatsApp) ---------- */
  $('shareBtn').addEventListener('click', async () => {
    const text = 'পিযুষ ও রেখার বৌভাত ও প্রীতিভোজ: বুধবার, ১৬ ডিসেম্বর ২০২৬, দুপুর ১টা ৩০ মিনিট, স্মৃতি কমিউনিটি সেন্টার, ফেনী।';
    const url = location.href.split('#')[0];
    if (navigator.share) { try { await navigator.share({ title: document.title, text, url }); } catch (_) {} return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
  });

  /* ---------- FAQ assistant (offline keyword matching) ---------- */
  const FAQ = [
    { k: ['বৌভাত', 'প্রীতিভোজ', 'reception', 'feast', 'ভোজ', 'lunch', 'খাওয়া', 'কখন', 'when', 'time', 'date', 'তারিখ', 'সময়'],
      a: 'বৌভাত ও প্রীতিভোজ: বুধবার, ১৬ ডিসেম্বর ২০২৬, দুপুর ১টা ৩০ মিনিট, স্মৃতি কমিউনিটি সেন্টার, ফেনী।', e: 'Reception: Wednesday, 16 December 2026, 1:30 PM at Smriti Community Center, Feni.' },
    { k: ['বিয়ে', 'বিবাহ', 'লগ্ন', 'wedding', 'marriage', 'lagna', 'ceremony'], w: 2,
      a: 'শুভ বিবাহ: রবিবার, ১৩ ডিসেম্বর ২০২৬। লগ্ন বিকেল ৫:১৮ মিনিট থেকে রাত ১২:২৯ মিনিট। স্থান: কনের পিত্রালয়, দেবুখালী, নবাবগঞ্জ, ঢাকা।', e: 'Wedding: Sunday, 13 December 2026. Lagna 5:18 PM to 12:29 AM, at the bride’s family home, Debukhali, Nawabganj, Dhaka.' },
    { k: ['কোথায়', 'স্থান', 'ঠিকানা', 'where', 'venue', 'location', 'address', 'map', 'মানচিত্র', 'direction'], w: 2,
      a: 'বৌভাতের স্থান: স্মৃতি কমিউনিটি সেন্টার (পুরাতন সোনাগাজী বাস স্ট্যান্ড), পশ্চিম উকিল পাড়া, ফেনী। “অনুষ্ঠানস্থল” অংশে মানচিত্র আছে।', e: 'Reception venue: Smriti Community Center, Paschim Ukilpara, Feni. The map is in the venue section.' },
    { k: ['পোশাক', 'পরব', 'dress', 'wear', 'attire'],
      a: 'ঐতিহ্যবাহী বা উৎসবের যেকোনো পোশাক স্বাগত।', e: 'Traditional or festive wear is welcome.' },
    { k: ['যোগাযোগ', 'ফোন', 'নম্বর', 'contact', 'phone', 'call'],
      a: 'রতন বনিক ০১৭১২১০৪৮২৪, সঞ্জয় বনিক ০১৭১১১৯৭০৭৩, রনি বনিক ০১৬৭৬৩৮৬৫৪১।', e: 'Ratan 01712104824, Sanjay 01711197073, Roni 01676386541.' },
    { k: ['বর', 'পিযুষ', 'groom', 'pijush', 'piyush'],
      a: 'বর: পিযুষ কান্তি বনিক। পিতা স্বর্গীয় নিখিল চন্দ্র বনিক, মাতা চিত্ররেখা বনিক।', e: 'The groom is Pijush Kanti Banik.' },
    { k: ['কনে', 'রেখা', 'bride', 'rekha'],
      a: 'কনে: রেখা বিশ্বাস। পিতা গোবিন্দ বিশ্বাস, মাতা সূর্য্য রানী বিশ্বাস।', e: 'The bride is Rekha Biswas.' },
  ];
  const norm = (s) => s.normalize('NFC').toLowerCase();
  function answer(q) {
    const s = norm(q); let best = null, score = 0;
    for (const it of FAQ) {
      const hits = it.k.filter((k) => s.includes(norm(k))).length * (it.w || 1);
      if (hits > score) { score = hits; best = it; }
    }
    return best || { a: 'এ বিষয়ে আমার জানা নেই। রনি বনিককে ফোন করুন: ০১৬৭৬৩৮৬৫৪১।', e: 'I don’t know that one. Please call 01676386541.' };
  }
  const panel = $('chatPanel'), fab = $('chatFab'), body = $('chatBody');
  const setChat = (on) => { panel.classList.toggle('open', on); panel.inert = !on; fab.setAttribute('aria-expanded', String(on)); (on ? $('chatText') : fab).focus({ preventScroll: true }); };
  fab.addEventListener('click', () => setChat(!panel.classList.contains('open')));
  $('chatClose').addEventListener('click', () => setChat(false));
  function addMsg(who, text, en) {
    const el = document.createElement('div'); el.className = 'msg ' + who; el.textContent = text;
    if (en) { const s = document.createElement('span'); s.lang = 'en'; s.style.display = 'block'; s.textContent = en; el.appendChild(s); }
    body.appendChild(el); body.scrollTop = body.scrollHeight;
  }
  const ask = (q) => { addMsg('user', q); const r = answer(q); addMsg('bot', r.a, r.e); };
  $('chatForm').addEventListener('submit', (e) => { e.preventDefault(); const q = $('chatText').value.trim(); if (q) { $('chatText').value = ''; ask(q); } });
  $('chatChips').addEventListener('click', (e) => { if (e.target.tagName === 'BUTTON') ask(e.target.textContent); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('open')) setChat(false);
  });
})();
