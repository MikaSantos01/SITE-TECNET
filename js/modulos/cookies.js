/* LGPD – banner de cookies simples (aceitar / recusar).

   Hoje o site só usa armazenamento essencial. Quando entrar uma ferramenta
   de medição (ex.: Google Analytics), carregue-a dentro de aoAceitar().
   A escolha fica em localStorage e pode ser revista em
   "Preferências de cookies", no rodapé. */

import { $, $$ } from './util.js';

const CHAVE = 'tecnet-consentimento';

export const consentimento = () => {
  try { return localStorage.getItem(CHAVE); } catch { return null; }
};

function aoAceitar() {
  // Ponto único para carregar scripts de medição após o consentimento.
  document.dispatchEvent(new CustomEvent('tecnet:consentimento', { detail: 'aceito' }));
}

export function initCookies() {
  const banner = $('#cookieBanner');
  if (!banner) return;

  const esconder = () => { banner.hidden = true; };
  const mostrar = () => { banner.hidden = false; };

  $$('[data-cookie]', banner).forEach((btn) => btn.addEventListener('click', () => {
    const escolha = btn.dataset.cookie;
    try { localStorage.setItem(CHAVE, escolha); } catch { /* sem armazenamento */ }
    esconder();
    if (escolha === 'aceito') aoAceitar();
  }));

  $$('[data-cookie-prefs]').forEach((btn) => btn.addEventListener('click', () => {
    mostrar();
    $('[data-cookie="aceito"]', banner)?.focus();
  }));

  const atual = consentimento();
  if (!atual) mostrar();
  else if (atual === 'aceito') aoAceitar();
}
