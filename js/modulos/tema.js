/* Tema claro/escuro.
   - O site sempre abre no claro; o escuro só vale se a pessoa escolheu antes.
   - A escolha fica em localStorage ("tecnet-tema"), é uma preferência de
     interface e não envolve dados pessoais.
   - Um script curto no <head> de cada página aplica o tema salvo antes da
     página aparecer, para não piscar o claro. */

import { $, prefersReducedMotion } from './util.js';

const CHAVE = 'tecnet-tema';

const salvar = (valor) => { try { localStorage.setItem(CHAVE, valor); } catch { /* modo privado */ } };

export function initTema() {
  const botao = $('#themeToggle');
  if (!botao) return;

  const raiz = document.documentElement;
  let timer = 0;

  const aplicar = (escuro, animar) => {
    if (animar && !prefersReducedMotion()) {
      raiz.classList.add('theme-anim');
      clearTimeout(timer);
      timer = setTimeout(() => raiz.classList.remove('theme-anim'), 450);
    }
    if (escuro) raiz.dataset.theme = 'dark';
    else delete raiz.dataset.theme;
    botao.setAttribute('aria-pressed', String(escuro));
  };

  aplicar(raiz.dataset.theme === 'dark', false);

  botao.addEventListener('click', () => {
    const escuro = raiz.dataset.theme !== 'dark';
    aplicar(escuro, true);
    salvar(escuro ? 'escuro' : 'claro');
  });
}
