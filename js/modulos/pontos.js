/* Hero – campo de pontos interativo (só no MODO CLARO; o escuro usa js/modulos/estrelas.js).
   - uma malha de pontos na cor da marca, com uma onda suave passando sozinha;
   - com o mouse: os pontos perto do cursor se afastam como um ímã, crescem
     e ganham cor (roxo → azul da marca);
   - clique ou toque: uma onda circular se espalha a partir do ponto clicado.
   Leve: canvas único, pausa fora da tela/aba oculta e no modo escuro.
   Com "reduzir movimento" desenha uma vez, parado.
   Para voltar ao fundo anterior do modo claro: git checkout hero-claro-antes */

import { prefersReducedMotion } from './util.js';

/* ---- Ajustes rápidos ---- */
const CFG = {
  espaco: 28,          // px entre pontos
  raio: 1.2,           // raio base do ponto
  raioMouse: 190,      // px: alcance do efeito do cursor
  empurrao: 28,        // px: quanto os pontos se afastam do cursor
  crescer: 2.8,        // px extras de raio perto do cursor
  ondaVel: 0.0009,     // velocidade da onda que passa sozinha
  cliqueVel: 0.55,     // px/ms da onda do clique
  cliqueVida: 1300,    // ms de duração da onda do clique
  corA: [62, 64, 149],   // roxo da marca (#3e4095)
  corB: [30, 155, 224],  // azul da marca (#1E9BE0)
};

export function initPontos(card) {
  const canvas = card.querySelector('.hero__dots');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduzir = prefersReducedMotion();
  const temaClaro = () => document.documentElement.dataset.theme !== 'dark';

  let w = 0, h = 0, dpr = 1;
  let pontos = [];
  let mouse = null;          // posição real do cursor
  let suave = null;          // posição suavizada (o efeito "persegue" o cursor)
  let forca = 0;             // 0..1, entra e sai devagar
  let ondas = [];            // ondas de clique
  let rodando = false, visivel = true, raf = 0;

  const criar = () => {
    const r = card.getBoundingClientRect();
    w = r.width; h = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pontos = [];
    const e = CFG.espaco;
    const offX = (w % e) / 2, offY = (h % e) / 2;
    for (let y = offY; y <= h; y += e) {
      for (let x = offX; x <= w; x += e) pontos.push({ x, y, dx: 0, dy: 0, s: 0 });
    }
  };

  const mistura = (t) => CFG.corA.map((a, i) => Math.round(a + (CFG.corB[i] - a) * t)).join(' ');

  const desenhar = (t) => {
    ctx.clearRect(0, 0, w, h);

    // o efeito do cursor acompanha com um leve atraso e some devagar ao sair
    if (mouse) {
      suave = suave ? { x: suave.x + (mouse.x - suave.x) * 0.18, y: suave.y + (mouse.y - suave.y) * 0.18 } : { ...mouse };
    }
    forca += ((mouse ? 1 : 0) - forca) * 0.08;
    ondas = ondas.filter((o) => t - o.ini < CFG.cliqueVida);

    for (const p of pontos) {
      let alvoX = 0, alvoY = 0, realce = 0;

      if (suave && forca > 0.01) {
        const vx = p.x - suave.x, vy = p.y - suave.y;
        const dist = Math.hypot(vx, vy) || 1;
        if (dist < CFG.raioMouse) {
          const k = (1 - dist / CFG.raioMouse) ** 1.6 * forca;
          alvoX += (vx / dist) * CFG.empurrao * k;
          alvoY += (vy / dist) * CFG.empurrao * k;
          realce = Math.max(realce, k);
        }
      }

      for (const o of ondas) {
        const idade = t - o.ini;
        const frente = idade * CFG.cliqueVel;
        const vx = p.x - o.x, vy = p.y - o.y;
        const dist = Math.hypot(vx, vy) || 1;
        const faixa = 1 - Math.abs(dist - frente) / 40;
        if (faixa > 0) {
          const k = faixa * (1 - idade / CFG.cliqueVida);
          alvoX += (vx / dist) * 10 * k;
          alvoY += (vy / dist) * 10 * k;
          realce = Math.max(realce, k * 0.9);
        }
      }

      // mola: o ponto vai e volta suavemente
      p.dx += (alvoX - p.dx) * 0.2;
      p.dy += (alvoY - p.dy) * 0.2;
      p.s += (realce - p.s) * 0.15;

      // onda que passa sozinha na diagonal
      const onda = reduzir ? 0 : (Math.sin((p.x + p.y) * 0.012 - t * CFG.ondaVel * 3) + 1) / 2;
      const alfa = 0.16 + onda * 0.14 + p.s * 0.7;
      const raio = CFG.raio + onda * 0.4 + p.s * CFG.crescer;

      ctx.beginPath();
      ctx.arc(p.x + p.dx, p.y + p.dy, raio, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${mistura(p.s)} / ${Math.min(1, alfa).toFixed(3)})`;
      ctx.fill();
    }
  };

  const loop = (t) => {
    desenhar(t);
    raf = rodando ? requestAnimationFrame(loop) : 0;
  };
  const iniciar = () => {
    if (reduzir || rodando || !visivel || document.hidden || !temaClaro()) return;
    rodando = true;
    raf = requestAnimationFrame(loop);
  };
  const parar = () => { rodando = false; cancelAnimationFrame(raf); raf = 0; };

  criar();
  if (temaClaro()) desenhar(performance.now());

  const pos = (e) => {
    const r = card.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  if (!reduzir) {
    card.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mouse = pos(e); });
    card.addEventListener('pointerleave', () => { mouse = null; });
    card.addEventListener('pointerdown', (e) => {
      if (!temaClaro()) return;
      ondas.push({ ...pos(e), ini: performance.now() });
      if (ondas.length > 4) ondas.shift();
    });
  }

  let timerResize = 0;
  new ResizeObserver(() => {
    clearTimeout(timerResize);
    timerResize = setTimeout(() => { criar(); if (temaClaro()) desenhar(performance.now()); }, 150);
  }).observe(card);

  new MutationObserver(() => {
    if (temaClaro()) { desenhar(performance.now()); iniciar(); }
    else { parar(); ctx.clearRect(0, 0, w, h); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; visivel ? iniciar() : parar(); }).observe(card);
  document.addEventListener('visibilitychange', () => (document.hidden ? parar() : iniciar()));
  iniciar();
}
