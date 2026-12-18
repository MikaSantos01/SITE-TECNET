/* Captura as UTMs da URL e guarda na sessão, para não perdê-las
   quando a pessoa navega entre páginas antes de enviar o formulário. */

const CHAVES = ['utm_source', 'utm_medium', 'utm_campaign'];
const STORAGE = 'tecnet-utm';

export function capturarUtms() {
  const params = new URLSearchParams(location.search);
  const novas = Object.fromEntries(CHAVES.map((k) => [k, params.get(k) || '']));
  if (CHAVES.some((k) => novas[k])) {
    try { sessionStorage.setItem(STORAGE, JSON.stringify(novas)); } catch { /* modo privado */ }
  }
}

export function lerUtms() {
  const vazio = Object.fromEntries(CHAVES.map((k) => [k, '']));
  try {
    return { ...vazio, ...JSON.parse(sessionStorage.getItem(STORAGE) || '{}') };
  } catch {
    return vazio;
  }
}
