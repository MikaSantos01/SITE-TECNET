/* Hero – painel de licenças com interação leve:
   - as camadas [data-depth] acompanham o mouse em poucos pixels (parallax);
   - um brilho suave segue o cursor no fundo;
   - a linha em destaque do painel troca sozinha a cada poucos segundos.
   Nada disso roda com "reduzir movimento", em telas de toque, ou com a hero fora da tela. */

import { $, $$, prefersReducedMotion } from './util.js';
import { initEstrelas } from './estrelas.js';
import { initPontos } from './pontos.js';

const INTERVALO_MS = 2800;

export function initHero() {
  const card = $('#heroCard');
  if (!card) return;
  initEstrelas(card);
  initPontos(card);

  const linhas = $$('.console__row', card);
  const reduzir = prefersReducedMotion();
  const ponteiroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Parallax + brilho do mouse */
  if (!reduzir && ponteiroFino) {
    let quadro = 0;
    let ultimo = null;

    const aplicar = () => {
      quadro = 0;
      if (!ultimo) return;
      const r = card.getBoundingClientRect();
      const x = ultimo.clientX - r.left;
      const y = ultimo.clientY - r.top;
      // -1 a 1 a partir do centro; o sinal invertido dá a sensação de profundidade
      card.style.setProperty('--px', (-(x / r.width - 0.5) * 2).toFixed(3));
      card.style.setProperty('--py', (-(y / r.height - 0.5) * 2).toFixed(3));
      card.style.setProperty('--mx', `${Math.round(x)}px`);
      card.style.setProperty('--my', `${Math.round(y)}px`);
    };

    card.addEventListener('pointermove', (e) => {
      ultimo = e;
      card.classList.add('is-pointer');
      if (!quadro) quadro = requestAnimationFrame(aplicar);
    });
    card.addEventListener('pointerleave', () => {
      ultimo = null;
      card.classList.remove('is-pointer');
      card.style.setProperty('--px', '0');
      card.style.setProperty('--py', '0');
    });
  }

  /* Destaque que percorre as linhas do painel */
  if (reduzir || linhas.length < 2) return;

  let atual = linhas.findIndex((l) => l.classList.contains('is-active'));
  let timer = 0;
  let visivel = true;

  const proximo = () => {
    linhas[atual]?.classList.remove('is-active');
    atual = (atual + 1) % linhas.length;
    linhas[atual].classList.add('is-active');
  };
  const iniciar = () => { if (!timer && visivel && !document.hidden) timer = setInterval(proximo, INTERVALO_MS); };
  const parar = () => { clearInterval(timer); timer = 0; };

  new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    visivel ? iniciar() : parar();
  }).observe(card);
  document.addEventListener('visibilitychange', () => (document.hidden ? parar() : iniciar()));
  iniciar();
}
