/* Utilitários compartilhados pelos módulos. */

export const $ = (sel, el = document) => el.querySelector(sel);
export const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Prefixo de caminho da página atual ("" na raiz, "../" nas subpáginas). */
export const BASE = document.documentElement.dataset.base || '';

/** Monta o caminho de um arquivo do site a partir da raiz. */
export const asset = (path) => `${BASE}${path}`;

/** Lê uma variável CSS do :root (ex.: cssVar('--brand-rgb')). */
export const cssVar = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Escapa texto para uso seguro em innerHTML. */
export const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

/** Rola até um elemento respeitando a preferência de movimento reduzido. */
export const scrollToEl = (el) => {
  el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
};

/** fetch com tempo-limite. */
export const fetchWithTimeout = async (url, options = {}, ms = 10000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};
