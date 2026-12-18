/* Software e licenciamento: lista da home (com o notebook ilustrativo),
   grade de produtos das páginas de fabricante e painel de detalhes. */

import { PRODUTOS, produtosDe, nomeFabricante } from '../produtos.js';
import { $, $$, asset, esc, prefersReducedMotion, scrollToEl } from './util.js';

const ICON_CHEVRON = '<svg class="lic-item__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

const porId = (id) => PRODUTOS.find((p) => p.id === id);

/* ---------- Painel de detalhes (dialog) ---------- */
function criarPainel() {
  const dialog = $('#productDrawer');
  if (!dialog) return null;

  let gatilho = null;
  let devolverFoco = true;

  const fechar = (depois) => {
    if (!dialog.open) return;
    const finalizar = () => {
      dialog.classList.remove('is-closing');
      dialog.close();
      depois?.();
    };
    if (prefersReducedMotion()) { finalizar(); return; }
    dialog.classList.add('is-closing');
    setTimeout(finalizar, 200);
  };

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('is-locked');
    if (devolverFoco && gatilho?.isConnected) gatilho.focus();
    devolverFoco = true;
  });

  // Esc: anima o fechamento em vez de fechar seco
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); fechar(); });

  // Clique fora do painel (no fundo escurecido) fecha
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) fechar();
    if (e.target.closest('[data-fechar]')) fechar();
    const cotar = e.target.closest('[data-cotar]');
    if (cotar) {
      const produto = porId(cotar.dataset.cotar);
      devolverFoco = false;
      fechar(() => {
        document.dispatchEvent(new CustomEvent('tecnet:preencher-form', {
          detail: { tipo: 'cotacao', fabricante: produto.fabricante, produto: produto.nome, focar: true },
        }));
        scrollToEl($('#contato'));
      });
    }
  });

  const abrir = (produto, origem) => {
    gatilho = origem || document.activeElement;
    const lista = (itens) => itens.map((i) => `<li>${esc(i)}</li>`).join('');
    dialog.innerHTML = `
      <div class="drawer__panel">
        <span class="drawer__handle" aria-hidden="true"></span>
        <header class="drawer__head">
          <span class="drawer__logo"><img src="${esc(asset(produto.logo))}" alt="" width="40" height="40" decoding="async"></span>
          <div>
            <span class="drawer__tag">${esc(nomeFabricante(produto.fabricante))}</span>
            <h2 class="drawer__title" id="drawerTitle">${esc(produto.nome)}</h2>
          </div>
          <button type="button" class="drawer__close" data-fechar aria-label="Fechar detalhes">${ICON_CLOSE}</button>
        </header>
        <div class="drawer__body">
          <section class="drawer__section">
            <h3>O que é</h3>
            <p>${esc(produto.oQueE)}</p>
          </section>
          <section class="drawer__section">
            <h3>O que está incluso</h3>
            <ul class="check-list">${lista(produto.incluso)}</ul>
          </section>
          <section class="drawer__section">
            <h3>Modalidades de licenciamento</h3>
            <ul class="chips">${lista(produto.modalidades)}</ul>
          </section>
          <p class="drawer__note">Valores e condições sob consulta. A equipe TECNET indica a modalidade mais adequada para o seu volume e tipo de uso.</p>
        </div>
        <footer class="drawer__foot">
          <button type="button" class="btn btn--primary btn--block" data-cotar="${esc(produto.id)}">
            Solicitar cotação deste produto
            <svg class="btn__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </button>
        </footer>
      </div>`;
    document.documentElement.classList.add('is-locked');
    dialog.showModal();
    $('.drawer__close', dialog).focus();
  };

  return { abrir };
}

/* ---------- Lista da home + notebook ---------- */
function initListaHome(painel) {
  const lista = $('#licList');
  if (!lista) return;

  const produtos = produtosDe(lista.dataset.fabricante);
  lista.innerHTML = produtos.map((p) => `
    <li>
      <button type="button" class="lic-item" data-produto="${esc(p.id)}" aria-haspopup="dialog">
        <img src="${esc(asset(p.logo))}" alt="" width="24" height="24" loading="lazy" decoding="async">
        <span class="lic-item__text">
          <span class="lic-item__name">${esc(p.nome)}</span>
          <span class="lic-item__tag">${esc(nomeFabricante(p.fabricante))}</span>
        </span>
        <span class="lic-item__more">Ver detalhes</span>${ICON_CHEVRON}
      </button>
    </li>`).join('');

  const itens = $$('.lic-item', lista);
  const card = $('#licCard');
  const logo = $('#licLogo');
  const tag = $('#licTag');
  const nome = $('#licName');
  const texto = $('#licText');
  let atual = -1;
  let timer = 0;

  // Mostra o produto na tela do notebook (deslizando na direção do movimento)
  const mostrar = (i) => {
    if (i === atual || !card) return;
    const anterior = atual;
    atual = i;
    const p = produtos[i];
    itens.forEach((el, k) => el.classList.toggle('is-active', k === i));
    const preencher = () => {
      logo.src = asset(p.logo);
      tag.textContent = nomeFabricante(p.fabricante);
      nome.textContent = p.nome;
      texto.textContent = p.resumo;
    };
    clearTimeout(timer);
    if (prefersReducedMotion() || anterior < 0 || !card.animate) { preencher(); return; }
    const dir = i > anterior ? 1 : -1;
    card.getAnimations().forEach((a) => a.cancel());
    card.animate(
      [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${-30 * dir}%)`, opacity: 0 }],
      { duration: 160, easing: 'ease-in', fill: 'forwards' },
    );
    timer = setTimeout(() => {
      preencher();
      card.getAnimations().forEach((a) => a.cancel());
      card.animate(
        [{ transform: `translateX(${30 * dir}%)`, opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
        { duration: 300, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      );
    }, 150);
  };

  itens.forEach((item, i) => {
    item.addEventListener('pointerenter', () => mostrar(i));
    item.addEventListener('focus', () => mostrar(i));
    item.addEventListener('click', () => { mostrar(i); painel?.abrir(produtos[i], item); });
  });
  mostrar(0);
}

/* ---------- Grade de produtos (páginas Adobe e Microsoft) ---------- */
function initGrades(painel) {
  $$('[data-produtos-grid]').forEach((grid) => {
    const produtos = produtosDe(grid.dataset.produtosGrid);
    grid.innerHTML = produtos.map((p) => `
      <li class="product reveal is-visible">
        <span class="product__logo"><img src="${esc(asset(p.logo))}" alt="" width="44" height="44" loading="lazy" decoding="async"></span>
        <h3 class="product__name">${esc(p.nome)}</h3>
        <p class="product__text">${esc(p.resumo)}</p>
        <button type="button" class="product__btn" data-produto="${esc(p.id)}" aria-haspopup="dialog">
          Ver detalhes <span class="visually-hidden">de ${esc(p.nome)}</span>${ICON_CHEVRON}
        </button>
      </li>`).join('');
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-produto]');
      if (btn) painel?.abrir(porId(btn.dataset.produto), btn);
    });
  });
}

export function initProdutos() {
  const painel = criarPainel();
  initListaHome(painel);
  initGrades(painel);
}
