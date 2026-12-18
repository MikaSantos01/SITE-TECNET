/* Hero – rede de pontos conectados que flutua e reage ao mouse (Site A).
   As cores vêm das variáveis CSS --brand-rgb e --brand-300-rgb. */

import { $, cssVar, prefersReducedMotion } from './util.js';

export function initHero() {
  const canvas = $('#heroCanvas');
  if (!canvas?.getContext) return;

  const card = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const reduceMotion = prefersReducedMotion();
  const TONE_A = cssVar('--brand-rgb');
  const TONE_B = cssVar('--brand-300-rgb');
  const LINK = 130;
  const MOUSE_RADIUS = 170;
  const rgba = (tone, a) => `rgb(${tone} / ${a.toFixed(3)})`;

  let w = 0;
  let h = 0;
  let points = [];
  let running = false;
  let rafId = 0;
  let time = 0;
  const mouse = { x: 0, y: 0, active: false };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = card.clientWidth;
    h = card.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Mais pontos à direita, longe do texto; menos pontos em telas pequenas
    const mobile = w < 760;
    const count = Math.min(mobile ? 34 : 90, Math.round((w * h) / (mobile ? 12000 : 9500)));
    points = Array.from({ length: count }, () => ({
      x: mobile ? Math.random() * w : w * (0.45 + 0.55 * Math.random()),
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: 1.4 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      tone: Math.random() < 0.65 ? TONE_A : TONE_B,
    }));
  }

  function step() {
    for (const p of points) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      if (mouse.active) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < MOUSE_RADIUS && d > 1) {
          const f = (1 - d / MOUSE_RADIUS) * 0.5;
          p.x += (dx / d) * f;
          p.y += (dy / d) * f;
        }
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1.1;
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j++) {
        const b = points[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = rgba(TONE_A, (1 - d / LINK) * 0.45);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      if (mouse.active) {
        const d = Math.hypot(mouse.x - a.x, mouse.y - a.y);
        if (d < MOUSE_RADIUS) {
          ctx.strokeStyle = rgba(TONE_A, (1 - d / MOUSE_RADIUS) * 0.7);
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(a.x, a.y);
          ctx.stroke();
        }
      }
    }
    for (const p of points) {
      const twinkle = 0.65 + 0.35 * Math.sin(time * 1.6 + p.phase);
      ctx.fillStyle = rgba(p.tone, 0.75 * twinkle);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame() {
    time += 0.016;
    step();
    draw();
    rafId = running && !document.hidden ? requestAnimationFrame(frame) : 0;
  }

  const start = () => {
    running = true;
    if (!rafId && !reduceMotion) rafId = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(rafId);
    rafId = 0;
  };

  card.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const rect = card.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
    if (reduceMotion) draw();
  });
  card.addEventListener('pointerleave', () => {
    mouse.active = false;
    if (reduceMotion) draw();
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); draw(); }, 150);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && running) start(); });

  resize();
  draw();

  // Só anima quando o topo está na tela
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(card);
  } else {
    start();
  }
}
