/* Amalgame : fonds animés par jeu, apparitions au défilement, parallaxe des bannières, en-tête compact. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const theme = document.body.dataset.page || 'home';

  /* ---------- en-tête compact au défilement ---------- */
  const top = document.querySelector('header.top');
  const onScroll = () => top && top.classList.toggle('small', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- apparitions au défilement ---------- */
  const els = document.querySelectorAll('main section h2, main section .sub, .pillar, .gcard, .otile, .pack, .offer, .gsh, .feat, .fac, .road li, .faq details, .spec, .ext, .stat');
  if ('IntersectionObserver' in window && !reduce) {
    els.forEach(e => e.classList.add('rv'));
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { const el = en.target; const sib = [...el.parentElement.children].indexOf(el); el.style.transitionDelay = Math.min(sib, 6) * 70 + 'ms'; el.classList.add('rvon'); io.unobserve(el); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
  }

  /* ---------- compteurs animés ---------- */
  document.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count; if (reduce) { el.textContent = to; return; }
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; io.disconnect(); const t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }); io.observe(el);
  });

  /* ---------- parallaxe + zoom lent des bannières ---------- */
  const ban = document.querySelector('.bimg img');
  if (ban && !reduce) {
    ban.parentElement.classList.add('kb');
    addEventListener('scroll', () => { const y = Math.min(scrollY, 900); ban.style.transform = `translateY(${y * 0.25}px) scale(${1.04 + y / 6000})`; }, { passive: true });
  }

  /* ---------- inclinaison des cartes au survol ---------- */
  if (matchMedia('(hover:hover)').matches && !reduce) {
    document.querySelectorAll('.gcard, .gsh, .pack, .feat, .otile').forEach(c => {
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg) translateY(-3px)`; c.style.setProperty('--mx', (x + .5) * 100 + '%'); c.style.setProperty('--my', (y + .5) * 100 + '%'); });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  /* ---------- fond animé par thème ---------- */
  if (reduce) return;
  const cv = document.createElement('canvas'); cv.id = 'fxbg'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const g = cv.getContext('2d');
  let W, H, DPR = Math.min(devicePixelRatio || 1, 1.5), P = [], t = 0, run = true;
  const R = (a, b) => a + Math.random() * (b - a);
  const T = {
    home:  { n: 90, make: () => ({ x: R(0, W), y: R(0, H), r: R(.4, 1.6), vx: R(-.05, .05), vy: R(-.25, -.05), c: Math.random() < .3 ? '246,210,122' : '200,215,235', a: R(.2, .8), tw: R(0, 6) }) },
    g6:    { n: 160, make: () => ({ x: R(0, W), y: R(0, H), r: R(.3, 1.5), vx: R(-.4, -.05), vy: 0, c: Math.random() < .2 ? '120,220,255' : '220,235,255', a: R(.3, 1), tw: R(0, 6) }) },
    g7:    { n: 70, make: () => ({ x: R(0, W), y: R(H * .3, H + 40), r: R(.8, 2.6), vx: R(-.15, .15), vy: R(-.6, -.2), c: Math.random() < .5 ? '255,170,80' : '200,150,255', a: R(.3, .9), tw: R(0, 6), glow: 1 }) },
    g2:    { n: 80, make: () => ({ x: R(0, W), y: R(H * .4, H + 40), r: R(.6, 2), vx: R(.1, .5), vy: R(-.9, -.3), c: '255,120,50', a: R(.3, .9), tw: R(0, 6), glow: 1 }) },
    g8:    { n: 140, rain: 1, make: () => ({ x: R(0, W), y: R(-H, H), l: R(10, 26), vx: -1.2, vy: R(9, 15), a: R(.08, .25) }) },
    g9:    { n: 26, make: () => ({ x: R(0, W), y: R(0, H), r: R(20, 70), vx: R(-.2, .2), vy: R(-.25, -.05), c: Math.random() < .5 ? '111,214,189' : '170,140,255', a: R(.03, .09), tw: R(0, 6), blob: 1 }) },
    g10:   { n: 40, make: () => ({ x: R(0, W), y: R(0, H), r: R(3, 8), vx: R(-.1, .1), vy: R(-.3, -.1), c: '240,165,74', a: R(.08, .25), tw: R(0, 6), sq: 1, rot: R(0, 6) }) },
    g11:   { n: 60, make: () => ({ x: R(0, W), y: R(0, H), r: R(1, 2.6), vx: R(-.3, .3), vy: R(-.3, .3), c: '255,214,120', a: R(.3, .9), tw: R(0, 6), glow: 1, wander: 1 }) }
  };
  const cfg = T[theme] || T.home;
  const bokeh = theme === 'g8' ? Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), r: R(20, 60), c: Math.random() < .5 ? '224,87,75' : '240,190,90', a: R(.04, .1), s: R(.002, .006) })) : null;
  function size() { W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0); }
  size(); addEventListener('resize', size);
  const n = innerWidth < 700 ? Math.round(cfg.n * .55) : cfg.n;
  for (let i = 0; i < n; i++) P.push(cfg.make());
  document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) requestAnimationFrame(draw); });
  let sy = scrollY; addEventListener('scroll', () => { sy = scrollY; }, { passive: true });
  function draw() {
    if (!run) return; t += 0.016; g.clearRect(0, 0, W, H);
    if (bokeh) for (const b of bokeh) { const x = b.x * W, y = ((b.y - sy * .0002) % 1 + 1) % 1 * H; const gr = g.createRadialGradient(x, y, 0, x, y, b.r); gr.addColorStop(0, `rgba(${b.c},${b.a * (0.7 + 0.3 * Math.sin(t * 2 + b.r))})`); gr.addColorStop(1, `rgba(${b.c},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, b.r, 0, 7); g.fill(); }
    for (const p of P) {
      if (cfg.rain) { p.x += p.vx; p.y += p.vy; if (p.y > H) { p.y = R(-60, -10); p.x = R(0, W + 100); } g.strokeStyle = `rgba(190,210,230,${p.a})`; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + p.vx * 2, p.y - p.l); g.stroke(); continue; }
      if (p.wander) { p.vx += R(-.03, .03); p.vy += R(-.03, .03); p.vx *= .98; p.vy *= .98; }
      p.x += p.vx; p.y += p.vy - (theme === 'g6' ? 0 : 0);
      const par = theme === 'g6' || theme === 'home' ? (p.r * 0.15) : 0;
      if (p.y < -80) { p.y = H + 40; p.x = R(0, W); } if (p.y > H + 80) p.y = -40; if (p.x < -80) p.x = W + 40; if (p.x > W + 80) p.x = -40;
      const a = p.a * (0.6 + 0.4 * Math.sin(t * 1.6 + p.tw));
      const y = ((p.y - sy * par) % (H + 80) + H + 80) % (H + 80) - 40;
      if (p.blob) { const gr = g.createRadialGradient(p.x, y, 0, p.x, y, p.r); gr.addColorStop(0, `rgba(${p.c},${a})`); gr.addColorStop(1, `rgba(${p.c},0)`); g.fillStyle = gr; g.beginPath(); g.arc(p.x, y, p.r, 0, 7); g.fill(); continue; }
      if (p.sq) { p.rot += .003; g.save(); g.translate(p.x, y); g.rotate(p.rot); g.strokeStyle = `rgba(${p.c},${a})`; g.strokeRect(-p.r, -p.r * 1.3, p.r * 2, p.r * 2.6); g.restore(); continue; }
      if (p.glow) { g.fillStyle = `rgba(${p.c},${a * .25})`; g.beginPath(); g.arc(p.x, y, p.r * 3.5, 0, 7); g.fill(); }
      g.fillStyle = `rgba(${p.c},${a})`; g.beginPath(); g.arc(p.x, y, p.r, 0, 7); g.fill();
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
