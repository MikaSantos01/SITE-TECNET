/* Hero – fundo de estrelas (só no MODO ESCURO; o claro usa js/modulos/pontos.js).
   - estrelas pequenas piscando devagar, em 3 camadas de profundidade;
   - com o mouse: as camadas se deslocam de leve (parallax) e as estrelas perto
     do cursor brilham mais e se ligam por linhas finas, como uma constelação;
   - de vez em quando passa uma estrela cadente.
   Leve: canvas único, densidade limitada, pausa fora da tela/aba oculta.
   Com "reduzir movimento" desenha uma vez, parado.
   Para voltar ao fundo anterior: git checkout hero-antes-estrelas */

import { prefersReducedMotion } from './util.js';

/* ---- Ajustes rápidos ---- */
const CFG = {
  densidade: 1 / 5000,   // estrelas por px² da hero
  maxEstrelas: 260,
  raioMouse: 170,        // px: alcance do brilho/constelação em volta do cursor
  distLinha: 95,         // px: distância máxima entre estrelas ligadas
  parallax: [4, 10, 18], // px de deslocamento por camada (fundo → frente)
  cadenteCada: [6000, 12000], // ms entre estrelas cadentes (mín, máx)
};

export function initEstrelas(card) {
  const canvas = card.querySelector('.hero__stars');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduzir = prefersReducedMotion();
  const ponteiroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let w = 0, h = 0, dpr = 1;
  let estrelas = [];
  let cor = '255 255 255';
  let mouse = null;          // {x, y} relativo à hero
  let par = { x: 0, y: 0 };  // parallax suavizado (-1..1)
  let alvo = { x: 0, y: 0 };
  let cadente = null;
  let proximaCadente = 0;
  let rodando = false, visivel = true, raf = 0;

  const lerCor = () => {
    const escuro = document.documentElement.dataset.theme === 'dark';
    // escuro: estrelas claras; claro: pontos na cor da marca
    cor = escuro ? '226 228 255' : getComputedStyle(document.documentElement).getPropertyValue('--brand-rgb').trim() || '62 64 149';
  };

  const criar = () => {
    const r = card.getBoundingClientRect();
    w = r.width; h = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(CFG.maxEstrelas, Math.round(w * h * CFG.densidade));
    estrelas = Array.from({ length: n }, () => {
      const camada = Math.random() < 0.6 ? 0 : Math.random() < 0.7 ? 1 : 2;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        camada,
        r: 0.7 + camada * 0.45 + Math.random() * 0.6,
        base: 0.35 + Math.random() * 0.5,
        fase: Math.random() * Math.PI * 2,
        vel: 0.0006 + Math.random() * 0.0014,
        brilho: 0, // realce do mouse, suavizado
      };
    });
  };

  const agendarCadente = (t) => {
    const [a, b] = CFG.cadenteCada;
    proximaCadente = t + a + Math.random() * (b - a);
  };

  const desenhar = (t) => {
    ctx.clearRect(0, 0, w, h);

    par.x += (alvo.x - par.x) * 0.06;
    par.y += (alvo.y - par.y) * 0.06;

    const perto = [];
    for (const s of estrelas) {
      const d = CFG.parallax[s.camada];
      const x = s.x + par.x * d;
      const y = s.y + par.y * d;
      let realce = 0;
      if (mouse) {
        const dist = Math.hypot(x - mouse.x, y - mouse.y);
        if (dist < CFG.raioMouse) realce = 1 - dist / CFG.raioMouse;
      }
      s.brilho += (realce - s.brilho) * 0.12;
      const pisca = reduzir ? 1 : 0.65 + 0.35 * Math.sin(t * s.vel + s.fase);
      const a = Math.min(1, s.base * pisca + s.brilho * 0.7);
      const raio = s.r + s.brilho * 1.2;
      ctx.beginPath();
      ctx.arc(x, y, raio, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${cor} / ${a.toFixed(3)})`;
      ctx.fill();
      if (s.brilho > 0.05) perto.push({ x, y, b: s.brilho });
    }

    // constelação em volta do cursor
    if (perto.length > 1) {
      ctx.lineWidth = 0.8;
      for (let i = 0; i < perto.length; i++) {
        for (let j = i + 1; j < perto.length; j++) {
          const p = perto[i], q = perto[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist > CFG.distLinha) continue;
          const a = (1 - dist / CFG.distLinha) * Math.min(p.b, q.b) * 0.75;
          ctx.strokeStyle = `rgb(${cor} / ${a.toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }

    // estrela cadente
    if (!reduzir) {
      if (!cadente && t > proximaCadente) {
        const ang = Math.PI * (0.12 + Math.random() * 0.1);
        cadente = { x: w * (0.15 + Math.random() * 0.6), y: -10, vx: Math.cos(ang) * 0.55, vy: Math.sin(ang) * 0.55, ini: t };
      }
      if (cadente) {
        const vida = (t - cadente.ini) / 1400; // 0..1
        if (vida >= 1) { cadente = null; agendarCadente(t); }
        else {
          const dt = t - cadente.ini;
          const x = cadente.x + cadente.vx * dt, y = cadente.y + cadente.vy * dt;
          const rabo = 90;
          const g = ctx.createLinearGradient(x, y, x - cadente.vx * rabo, y - cadente.vy * rabo);
          const a = Math.sin(vida * Math.PI) * 0.8;
          g.addColorStop(0, `rgb(${cor} / ${a.toFixed(3)})`);
          g.addColorStop(1, `rgb(${cor} / 0)`);
          ctx.strokeStyle = g; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - cadente.vx * rabo, y - cadente.vy * rabo); ctx.stroke();
        }
      }
    }
  };

  const loop = (t) => {
    desenhar(t);
    raf = rodando ? requestAnimationFrame(loop) : 0;
  };
  const temaEscuro = () => document.documentElement.dataset.theme === 'dark';
  const iniciar = () => {
    if (reduzir || rodando || !visivel || document.hidden || !temaEscuro()) return;
    rodando = true;
    raf = requestAnimationFrame(loop);
  };
  const parar = () => { rodando = false; cancelAnimationFrame(raf); raf = 0; };

  lerCor();
  criar();
  agendarCadente(performance.now());
  if (temaEscuro()) desenhar(performance.now());

  if (ponteiroFino && !reduzir) {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
      alvo = { x: -((mouse.x / w) - 0.5) * 2, y: -((mouse.y / h) - 0.5) * 2 };
    });
    card.addEventListener('pointerleave', () => { mouse = null; alvo = { x: 0, y: 0 }; });
  }

  let timerResize = 0;
  new ResizeObserver(() => {
    clearTimeout(timerResize);
    timerResize = setTimeout(() => { criar(); if (temaEscuro()) desenhar(performance.now()); }, 150);
  }).observe(card);

  new MutationObserver(() => {
    lerCor();
    if (temaEscuro()) { desenhar(performance.now()); iniciar(); }
    else { parar(); ctx.clearRect(0, 0, w, h); }
  })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; visivel ? iniciar() : parar(); }).observe(card);
  document.addEventListener('visibilitychange', () => (document.hidden ? parar() : iniciar()));
  iniciar();
}
