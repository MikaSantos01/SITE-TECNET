/* Mapa pontilhado do Brasil (vindo do Site B, bloco mapDots).
   Gera os pontos dentro do contorno e desenha as conexões ao aparecer na tela. */

import { $, prefersReducedMotion } from './util.js';

// Contorno simplificado do Brasil (longitude, latitude) → coordenadas do SVG
const BRASIL = [
  [-60.0, 5.2], [-56.5, 3.6], [-54.0, 3.6], [-51.6, 4.2], [-50.4, 2.0], [-49.9, 0.9], [-48.4, -1.2],
  [-46.0, -1.0], [-44.3, -2.4], [-41.8, -2.8], [-39.8, -2.9], [-38.4, -3.7], [-37.2, -4.8], [-35.4, -5.2],
  [-34.8, -7.1], [-34.9, -8.4], [-35.6, -9.6], [-36.9, -10.8], [-37.8, -12.2], [-38.9, -13.3], [-39.0, -15.0],
  [-39.2, -17.6], [-39.7, -19.5], [-40.4, -20.6], [-41.0, -21.8], [-42.0, -22.9], [-43.6, -23.1], [-44.8, -23.4],
  [-46.4, -24.0], [-47.9, -25.2], [-48.6, -26.5], [-48.7, -28.4], [-49.8, -29.6], [-50.7, -31.2], [-52.2, -32.4],
  [-53.4, -33.7], [-53.5, -32.5], [-55.2, -31.0], [-56.9, -30.1], [-55.7, -28.2], [-54.0, -27.3], [-54.6, -25.6],
  [-54.3, -24.0], [-55.6, -22.6], [-57.7, -22.1], [-58.1, -20.2], [-57.6, -18.0], [-58.4, -17.0], [-60.2, -16.2],
  [-60.4, -13.8], [-61.9, -13.4], [-63.6, -12.5], [-65.2, -11.6], [-65.3, -10.0], [-66.6, -9.9], [-68.6, -11.0],
  [-70.6, -11.0], [-72.4, -10.0], [-73.2, -9.4], [-73.9, -7.4], [-73.1, -5.8], [-72.0, -4.9], [-70.6, -4.2],
  [-69.9, -2.4], [-69.5, -1.1], [-70.0, 0.6], [-69.3, 1.0], [-67.4, 2.1], [-66.9, 1.2], [-64.2, 1.9],
  [-63.4, 3.9], [-62.0, 4.1], [-60.7, 4.9],
].map(([lon, lat]) => [(lon + 74) * 10, (5.5 - lat) * 10]);

const dentro = (x, y, poly) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

export function initMapa() {
  const grupo = $('#mapDots');
  const mapa = $('#brMap');
  if (!grupo || !mapa) return;

  const PASSO = 8.5;
  let html = '';
  for (let y = PASSO / 2; y < 400; y += PASSO) {
    for (let x = PASSO / 2; x < 400; x += PASSO) {
      if (dentro(x, y, BRASIL)) html += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.55"/>`;
    }
  }
  grupo.innerHTML = html;

  // A animação SMIL não obedece ao CSS: com movimento reduzido, tira o ponto que percorre o arco
  if (prefersReducedMotion()) mapa.querySelectorAll('.brmap__runner').forEach((el) => el.remove());

  if (!('IntersectionObserver' in window)) { mapa.classList.add('is-drawn'); return; }
  new IntersectionObserver(([entry], obs) => {
    if (entry.isIntersecting) { mapa.classList.add('is-drawn'); obs.disconnect(); }
  }, { threshold: 0.3 }).observe(mapa);
}
