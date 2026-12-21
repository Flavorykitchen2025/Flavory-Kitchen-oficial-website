/* Lightweight, viewport-fixed Christmas snowfall. No dependencies. */
(() => {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.getElementById('fk-christmas-snow')) return;
  const canvas = document.createElement('canvas');
  canvas.id = 'fk-christmas-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) { canvas.remove(); return; }
  let width = 0, height = 0, flakes = [], raf = 0, last = 0;
  const density = () => Math.min(85, Math.max(32, Math.round(width / 16)));
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: density() }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      r: .8 + Math.random() * 2.4, speed: .45 + Math.random() * 1.15,
      drift: -.28 + Math.random() * .56, phase: Math.random() * Math.PI * 2,
      alpha: .32 + Math.random() * .52
    }));
  }
  function draw(time) {
    raf = requestAnimationFrame(draw);
    if (time - last < 28) return;
    last = time;
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      f.phase += .008;
      f.x += f.drift + Math.sin(f.phase) * .22;
      f.y += f.speed;
      if (f.y > height + 5) { f.y = -5; f.x = Math.random() * width; }
      if (f.x > width + 5) f.x = -5;
      if (f.x < -5) f.x = width + 5;
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255,255,255,' + f.alpha + ')';
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); }
    else if (!raf || document.visibilityState === 'visible') { last = 0; raf = requestAnimationFrame(draw); }
  });
  raf = requestAnimationFrame(draw);
})();
