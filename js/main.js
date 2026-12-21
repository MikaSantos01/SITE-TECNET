/* =========================================================
   TECNET – Ponto de entrada dos scripts (ES modules, sem build)
   ========================================================= */

import { SELOS } from './selos.js';
import { $, asset, esc } from './modulos/util.js';
import { initInterface } from './modulos/interface.js';
import { initHero } from './modulos/hero.js';
import { initTema } from './modulos/tema.js';
import { initMapa } from './modulos/mapa.js';
import { initProdutos } from './modulos/produtos-ui.js';
import { initFormulario } from './modulos/formulario.js';
import { initCookies } from './modulos/cookies.js';
import { initVlibras } from './modulos/vlibras.js';
import { capturarUtms } from './modulos/utm.js';

/** Selos de parceria (conteúdo em js/selos.js). */
function initSelos() {
  const lista = $('#selos');
  if (!lista) return;
  const icone = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>';
  lista.innerHTML = SELOS.map((s) => {
    const conteudo = `
      ${s.logo
        ? `<img class="partner__logo" src="${esc(asset(s.logo))}" alt="${esc(s.fabricante)}" width="160" height="38" loading="lazy" decoding="async">`
        : `<span class="partner__name">${esc(s.fabricante)}</span>`}
      <span class="partner__badge">${icone}${esc(s.designacao)}</span>
      <p class="partner__products">${esc(s.produtos)}</p>`;
    return s.link
      ? `<li><a class="partner partner--link" href="${esc(asset(s.link))}">${conteudo}</a></li>`
      : `<li class="partner">${conteudo}</li>`;
  }).join('');
}

capturarUtms();
initTema();
initInterface();
initHero();
initMapa();
initSelos();
initProdutos();
initFormulario();
initCookies();
initVlibras();
