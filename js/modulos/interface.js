/* Comportamentos gerais da página: menu, header, revelar ao rolar,
   abas, contadores, links de WhatsApp e links que pré-preenchem o formulário. */

import { WHATSAPP_NUMERO, WHATSAPP_MENSAGEM_PADRAO } from '../config.js';
import { $, $$, prefersReducedMotion } from './util.js';

export const whatsappUrl = (texto = WHATSAPP_MENSAGEM_PADRAO) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;

/** Links de WhatsApp com a mensagem padrão. */
function initWhatsappLinks() {
  $$('.js-whatsapp').forEach((a) => { a.href = whatsappUrl(); });
}

/** Menu hambúrguer (mobile). */
function initMenu() {
  const toggle = $('#menuToggle');
  const menu = $('#menu');
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };

  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}

/** Sombra no header ao rolar e link ativo no menu. */
function initHeaderState() {
  const header = $('#header');
  if (!header) return;
  const links = $$('.nav__link').filter((l) => l.getAttribute('href').startsWith('#'));
  const sections = links
    .map((l) => document.getElementById(l.getAttribute('href').slice(1)))
    .filter((el) => el && el.tagName === 'SECTION');

  let ticking = false;
  const update = () => {
    ticking = false;
    header.classList.toggle('is-scrolled', window.scrollY > 10);
    if (!sections.length) return;
    const line = window.scrollY + window.innerHeight / 3;
    let current = null;
    sections.forEach((s) => { if (s.offsetTop <= line) current = s; });
    links.forEach((l) => {
      const on = current && l.getAttribute('href') === `#${current.id}`;
      l.classList.toggle('is-active', Boolean(on));
      if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

/** Elementos .reveal aparecem ao entrar na tela. */
function initReveal() {
  const items = $$('.reveal');
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  items.forEach((el) => io.observe(el));
}

/** Contadores animados (data-count, opcional data-from). */
function initCounters() {
  const els = $$('[data-count]');
  if (!els.length) return;
  const run = (el) => {
    const to = Number(el.dataset.count);
    const from = Number(el.dataset.from || 0);
    if (prefersReducedMotion()) { el.textContent = String(to); return; }
    const dur = 1400;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      el.textContent = String(Math.round(from + (to - from) * (1 - (1 - t) ** 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    el.textContent = String(from);
    requestAnimationFrame(tick);
  };
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
    });
  }, { threshold: 0.6 });
  els.forEach((el) => io.observe(el));
}

/** Abas acessíveis (role="tablist"), com setas, Home/End e link direto (#suporte). */
function initTabs() {
  $$('[role="tablist"]').forEach((list) => {
    const tabs = $$('[role="tab"]', list);
    if (!tabs.length) return;

    const activate = (tab, focus = false) => {
      tabs.forEach((t) => {
        const on = t === tab;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (panel) { panel.hidden = !on; panel.classList.toggle('is-active', on); }
      });
      if (focus) tab.focus();
      list.dispatchEvent(new CustomEvent('tabchange', { detail: { tab } }));
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (e) => {
        const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        let next = null;
        if (e.key in keys) next = tabs[(i + keys[e.key] + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); activate(next, true); }
      });
    });

    // Links para o id de uma aba (ex.: menu "Suporte" → #suporte) abrem a aba
    const openFromHash = (hash) => {
      const tab = tabs.find((t) => `#${t.id}` === hash);
      if (tab) activate(tab);
    };
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="#"]');
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.pathname === location.pathname) openFromHash(url.hash);
    });
    window.addEventListener('hashchange', () => openFromHash(location.hash));
    openFromHash(location.hash);
  });
}

/**
 * Links com data-preencher='{"tipo":"…","segmento":"…","fabricante":"…"}'
 * pré-preenchem o formulário (o link continua rolando até #contato).
 */
function initPrefillLinks() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-preencher]');
    if (!el) return;
    try {
      const detail = JSON.parse(el.dataset.preencher);
      document.dispatchEvent(new CustomEvent('tecnet:preencher-form', { detail }));
    } catch { /* atributo malformado: apenas segue o link */ }
  });
}

function initYear() {
  $$('[data-ano]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });
}

export function initInterface() {
  initWhatsappLinks();
  initMenu();
  initHeaderState();
  initReveal();
  initCounters();
  initTabs();
  initPrefillLinks();
  initYear();
}
