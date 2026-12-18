/* Widget VLibras (governo federal) – tradução do conteúdo para Libras.

   O script oficial é pesado, então só carrega depois que a página terminou
   de carregar e o navegador está ocioso. Isso mantém a página rápida sem
   deixar de oferecer o recurso (eMAG, recomendação 1.x de acessibilidade). */

import { VLIBRAS_SCRIPT_URL, VLIBRAS_APP_URL } from '../config.js';

function montar() {
  if (document.querySelector('[vw]')) return;
  const box = document.createElement('div');
  box.setAttribute('vw', '');
  box.className = 'enabled';
  box.innerHTML = '<div vw-access-button class="active"></div>'
    + '<div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
  document.body.appendChild(box);

  const script = document.createElement('script');
  script.src = VLIBRAS_SCRIPT_URL;
  script.async = true;
  script.onload = () => {
    try { new window.VLibras.Widget(VLIBRAS_APP_URL); } catch { /* serviço fora do ar */ }
  };
  document.body.appendChild(script);
}

export function initVlibras() {
  const agendar = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(montar, { timeout: 4000 });
    else setTimeout(montar, 2500);
  };
  if (document.readyState === 'complete') agendar();
  else window.addEventListener('load', agendar, { once: true });
}
