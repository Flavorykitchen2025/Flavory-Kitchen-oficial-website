/* Lightweight New Year fireworks + Beirut-local countdown. No dependencies. */
(() => {
  const daysEl = document.getElementById('nyDays');
  const hoursEl = document.getElementById('nyHours');
  const minutesEl = document.getElementById('nyMinutes');
  const secondsEl = document.getElementById('nySeconds');
  const messageEl = document.getElementById('nyCountdownMessage');
  const target = new Date('2027-01-01T00:00:00+02:00').getTime();

  function updateCountdown() {
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;
    const remaining = Math.max(0, target - Date.now());
    const totalSeconds = Math.floor(remaining / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
    if (remaining === 0 && messageEl) {
      messageEl.textContent = 'Welcome to 2027! Happy New Year from Flavory Kitchen.';
    }
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  const canvas = document.createElement('canvas');
  canvas.id = 'fk-newyear-fireworks';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) { canvas.remove(); return; }

  let width = 0, height = 0, dpr = 1, raf = 0, last = 0, lastBurst = 0;
  let particles = [];
  const colors = ['#f5d58b', '#fff3d1', '#79c9f2', '#f08a9b', '#b9a0f4'];
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function burst(x, y) {
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = 34 + Math.floor(Math.random() * 20);
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count + Math.random() * .08;
      const speed = 1.1 + Math.random() * 3.1;
      particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 48 + Math.random() * 28, maxLife: 76, size: 1 + Math.random() * 1.6,
        color
      });
    }
  }
  function draw(time) {
    raf = requestAnimationFrame(draw);
    if (document.hidden || time - last < 30) return;
    const delta = Math.min(2, (time - (last || time)) / 16.7);
    last = time;
    ctx.clearRect(0, 0, width, height);
    if (time - lastBurst > 1250 && particles.length < 260) {
      burst(width * (.15 + Math.random() * .7), height * (.12 + Math.random() * .42));
      lastBurst = time;
    }
    particles = particles.filter(p => p.life > 0);
    for (const p of particles) {
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.vx *= Math.pow(.985, delta);
      p.vy = p.vy * Math.pow(.985, delta) + .035 * delta;
      p.life -= delta;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else { last = 0; raf = requestAnimationFrame(draw); }
  });
  raf = requestAnimationFrame(draw);
})();
