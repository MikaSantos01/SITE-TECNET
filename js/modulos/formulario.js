/* Formulário de cotação: montagem, máscaras, validação, consulta de CNPJ,
   envio ao n8n e plano B pelo WhatsApp (o lead nunca se perde). */

import {
  N8N_WEBHOOK_URL, N8N_TIMEOUT_MS, BRASILAPI_CNPJ_URL, BRASILAPI_TIMEOUT_MS,
} from '../config.js';
import { FABRICANTES, opcoesFormulario, nomeFabricante } from '../produtos.js';
import { $, $$, asset, esc, fetchWithTimeout } from './util.js';
import { whatsappUrl } from './interface.js';
import { lerUtms } from './utm.js';
import {
  mascaraCnpj, limparCnpj, cnpjValido, cnpjNumerico, mascaraTelefone, telefoneValido,
  emailValido, digitos,
} from './validacao.js';

const TIPOS = {
  cotacao: 'Cotação comercial',
  suporte: 'Suporte técnico',
  pesquisa_precos: 'Pesquisa de preços (governo)',
};
const SEGMENTOS = { empresa: 'Empresa', governo: 'Governo', educacao: 'Educação' };
const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');

const ICON_SPINNER = '<span class="spinner" aria-hidden="true"></span>';
const ICON_WA = (base) => `<svg class="btn__icon" viewBox="0 0 24 24" aria-hidden="true"><use href="${base}img/icones.svg#whatsapp"/></svg>`;

/* ---------- Modelo do formulário ---------- */
const campo = ({ id, label, type = 'text', required = false, attrs = '', wide = false, hint = '' }) => `
  <div class="field${wide ? ' field--wide' : ''}" data-campo="${id}">
    <input id="q-${id}" name="${id}" type="${type}" placeholder=" " ${required ? 'required aria-required="true"' : ''} aria-describedby="q-${id}-erro${hint ? ` q-${id}-dica` : ''}" ${attrs}>
    <label for="q-${id}">${label}${required ? ' <span class="req" aria-hidden="true">*</span>' : ''}</label>
    ${hint ? `<p class="field__hint" id="q-${id}-dica" aria-live="polite">${hint}</p>` : ''}
    <p class="field__error" id="q-${id}-erro"></p>
  </div>`;

const select = ({ id, label, opcoes, required = false, vazio = 'Selecione', wide = false }) => `
  <div class="field field--select${wide ? ' field--wide' : ''}" data-campo="${id}">
    <select id="q-${id}" name="${id}" ${required ? 'required aria-required="true"' : ''} aria-describedby="q-${id}-erro">
      <option value="">${vazio}</option>
      ${Object.entries(opcoes).map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}
    </select>
    <label for="q-${id}">${label}${required ? ' <span class="req" aria-hidden="true">*</span>' : ''}</label>
    <p class="field__error" id="q-${id}-erro"></p>
  </div>`;

function modelo() {
  const fabricantes = Object.fromEntries(FABRICANTES.map((f) => [f.id, f.nome]));
  const ufs = Object.fromEntries(UFS.map((u) => [u, u]));
  const politica = asset('politica-de-privacidade.html');
  return `
  <form class="quote" id="quoteForm" novalidate aria-labelledby="quoteTitle">
    <h3 class="quote__title" id="quoteTitle">Formulário de contato</h3>
    <p class="quote__legend">Campos com <span class="req" aria-hidden="true">*</span><span class="visually-hidden">asterisco</span> são obrigatórios.</p>

    <fieldset class="segmented" data-campo="tipo">
      <legend>Tipo de solicitação <span class="req" aria-hidden="true">*</span></legend>
      <div class="segmented__options">
        ${Object.entries(TIPOS).map(([v, t], i) => `
          <label class="segmented__opt">
            <input type="radio" name="tipo" value="${v}" ${i === 0 ? 'checked' : ''} required>
            <span>${t}</span>
          </label>`).join('')}
      </div>
    </fieldset>

    <div class="quote__grid">
      ${campo({ id: 'nome', label: 'Nome', required: true, attrs: 'autocomplete="name" maxlength="120"' })}
      ${campo({ id: 'cargo', label: 'Cargo', attrs: 'autocomplete="organization-title" maxlength="80"' })}
      ${campo({ id: 'email', label: 'E-mail corporativo', type: 'email', required: true, attrs: 'autocomplete="email" inputmode="email" maxlength="160"' })}
      ${campo({ id: 'telefone', label: 'Telefone / WhatsApp', type: 'tel', required: true, attrs: 'autocomplete="tel-national" inputmode="tel" maxlength="15"' })}
      ${campo({ id: 'cnpj', label: 'CNPJ', required: true, attrs: 'inputmode="text" autocapitalize="characters" spellcheck="false" maxlength="18"', hint: 'Com o CNPJ válido, preenchemos os dados da organização.' })}
      ${campo({ id: 'organizacao', label: 'Empresa ou órgão', required: true, attrs: 'autocomplete="organization" maxlength="160"' })}
      ${campo({ id: 'cidade', label: 'Cidade', attrs: 'autocomplete="address-level2" maxlength="80"' })}
      ${select({ id: 'uf', label: 'UF', opcoes: ufs })}
      ${select({ id: 'segmento', label: 'Segmento', opcoes: SEGMENTOS, wide: true })}

      <div class="quote__comercial field--wide" data-so-comercial>
        <div class="quote__grid">
          ${select({ id: 'fabricante', label: 'Fabricante', opcoes: fabricantes })}
          ${campo({ id: 'quantidade', label: 'Quantidade', type: 'number', attrs: 'min="1" max="100000" step="1" inputmode="numeric"', hint: 'Licenças ou equipamentos.' })}
          <fieldset class="field--wide produtos" id="q-produtos" hidden>
            <legend>Produto(s)</legend>
            <div class="produtos__opcoes"></div>
          </fieldset>
        </div>
      </div>

      <div class="field field--wide" data-campo="mensagem">
        <textarea id="q-mensagem" name="mensagem" rows="4" placeholder=" " maxlength="3000" aria-describedby="q-mensagem-erro"></textarea>
        <label for="q-mensagem" id="q-mensagem-label">Mensagem ou observações</label>
        <p class="field__error" id="q-mensagem-erro"></p>
      </div>
    </div>

    <!-- Honeypot: invisível para pessoas; robôs costumam preencher -->
    <div class="hp" aria-hidden="true">
      <label for="q-website">Não preencha este campo</label>
      <input id="q-website" name="website" type="text" tabindex="-1" autocomplete="off">
    </div>

    <div class="consent" data-campo="consentimento">
      <input id="q-consentimento" name="consentimento" type="checkbox" required aria-required="true" aria-describedby="q-consentimento-erro">
      <label for="q-consentimento">Concordo com o uso dos meus dados para receber o retorno desta solicitação, conforme a <a href="${politica}" target="_blank" rel="noopener">Política de privacidade</a>. <span class="req" aria-hidden="true">*</span></label>
      <p class="field__error" id="q-consentimento-erro"></p>
    </div>

    <button type="submit" class="btn btn--primary btn--lg btn--block quote__submit">
      <span class="quote__submit-label">Enviar solicitação</span>
    </button>

    <div class="quote__status" id="quoteStatus" role="status" aria-live="polite" tabindex="-1"></div>
  </form>`;
}

/* ---------- Comportamento ---------- */
export function initFormulario() {
  const host = $('[data-quote-form]');
  if (!host) return;
  host.innerHTML = modelo();

  const form = $('#quoteForm', host);
  const el = (id) => $(`#q-${id}`, form);
  const status = $('#quoteStatus', form);
  const btn = $('.quote__submit', form);
  const btnLabel = $('.quote__submit-label', btn);
  const blocoComercial = $('[data-so-comercial]', form);
  const produtosBox = $('#q-produtos', form);
  const produtosOpcoes = $('.produtos__opcoes', form);
  const msgLabel = $('#q-mensagem-label', form);
  const cnpjDica = $('#q-cnpj-dica', form);
  const autoPreenchido = new Set();
  let ultimaConsulta = '';
  let enviando = false;

  const tipoAtual = () => $('input[name="tipo"]:checked', form)?.value || 'cotacao';

  /* Erros por campo */
  const setErro = (id, msg) => {
    const wrap = $(`[data-campo="${id}"]`, form);
    const input = el(id);
    const erro = $(`#q-${id}-erro`, form);
    wrap?.classList.toggle('is-invalid', Boolean(msg));
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (erro) erro.textContent = msg || '';
  };

  /* Tipo de solicitação: suporte esconde fabricante/produto/quantidade */
  const aplicarTipo = () => {
    const suporte = tipoAtual() === 'suporte';
    blocoComercial.hidden = suporte;
    msgLabel.textContent = suporte ? 'Descreva o problema' : 'Mensagem ou observações';
    const msg = el('mensagem');
    msg.required = suporte;
    msg.toggleAttribute('aria-required', suporte);
    if (suporte) msgLabel.insertAdjacentHTML('beforeend', ' <span class="req" aria-hidden="true">*</span>');
    if (!suporte) setErro('mensagem', '');
  };
  $$('input[name="tipo"]', form).forEach((r) => r.addEventListener('change', aplicarTipo));

  /* Produtos conforme o fabricante */
  const renderProdutos = (marcar = []) => {
    const opcoes = opcoesFormulario(el('fabricante').value);
    produtosBox.hidden = !opcoes.length;
    produtosOpcoes.innerHTML = opcoes.map((nome, i) => `
      <label class="chip-check">
        <input type="checkbox" name="produtos" value="${esc(nome)}" id="q-prod-${i}" ${marcar.includes(nome) ? 'checked' : ''}>
        <span>${esc(nome)}</span>
      </label>`).join('');
  };
  el('fabricante').addEventListener('change', () => renderProdutos());

  /* Máscaras */
  el('telefone').addEventListener('input', (e) => { e.target.value = mascaraTelefone(e.target.value); });
  el('cnpj').addEventListener('input', (e) => {
    e.target.value = mascaraCnpj(e.target.value);
    if (limparCnpj(e.target.value).length === 14) verificarCnpj();
  });
  el('cnpj').addEventListener('blur', () => { if (el('cnpj').value) verificarCnpj(); });

  /* Rótulos flutuantes dos selects: marca quando há valor */
  $$('select', form).forEach((s) => {
    const sync = () => s.closest('.field')?.classList.toggle('has-value', Boolean(s.value));
    s.addEventListener('change', sync);
    sync();
  });

  /* Campos digitados pela pessoa deixam de ser "automáticos" */
  ['organizacao', 'cidade', 'uf'].forEach((id) => {
    el(id).addEventListener('input', () => autoPreenchido.delete(id));
    el(id).addEventListener('change', () => autoPreenchido.delete(id));
  });

  const preencherSeVazio = (id, valor) => {
    const input = el(id);
    if (!valor || (input.value && !autoPreenchido.has(id))) return;
    input.value = valor;
    autoPreenchido.add(id);
    input.dispatchEvent(new Event('change'));
    setErro(id, '');
  };

  /* CNPJ: valida e consulta a BrasilAPI */
  async function verificarCnpj() {
    const valor = el('cnpj').value;
    if (!cnpjValido(valor)) {
      setErro('cnpj', 'CNPJ inválido. Confira os números digitados.');
      cnpjDica.textContent = 'Com o CNPJ válido, preenchemos os dados da organização.';
      return;
    }
    setErro('cnpj', '');
    const limpo = limparCnpj(valor);
    if (limpo === ultimaConsulta) return;
    ultimaConsulta = limpo;
    if (!cnpjNumerico(limpo)) {
      cnpjDica.textContent = 'CNPJ válido. Preencha os dados da organização.';
      return;
    }
    cnpjDica.textContent = 'Consultando CNPJ…';
    try {
      const res = await fetchWithTimeout(`${BRASILAPI_CNPJ_URL}${limpo}`, { headers: { Accept: 'application/json' } }, BRASILAPI_TIMEOUT_MS);
      if (!res.ok) throw new Error(String(res.status));
      const dados = await res.json();
      if (limparCnpj(el('cnpj').value) !== limpo) return; // mudou durante a consulta
      preencherSeVazio('organizacao', dados.razao_social || dados.nome_fantasia);
      preencherSeVazio('cidade', titulo(dados.municipio));
      preencherSeVazio('uf', dados.uf);
      cnpjDica.textContent = 'Dados preenchidos a partir do CNPJ. Confira antes de enviar.';
    } catch {
      ultimaConsulta = '';
      cnpjDica.textContent = 'Não foi possível consultar o CNPJ agora. Preencha os dados normalmente.';
    }
  }

  /* Limpa o erro ao corrigir */
  form.addEventListener('input', (e) => {
    const wrap = e.target.closest('[data-campo]');
    if (wrap?.classList.contains('is-invalid') && e.target.name !== 'cnpj') setErro(wrap.dataset.campo, '');
  });

  /* Validação completa */
  const validar = () => {
    const erros = {};
    const v = (id) => el(id).value.trim();
    if (!v('nome')) erros.nome = 'Informe seu nome.';
    if (!v('email')) erros.email = 'Informe seu e-mail.';
    else if (!emailValido(v('email'))) erros.email = 'Informe um e-mail válido, como nome@empresa.com.br.';
    if (!v('telefone')) erros.telefone = 'Informe um telefone ou WhatsApp.';
    else if (!telefoneValido(v('telefone'))) erros.telefone = 'Informe o telefone com DDD, como (81) 99999-9999.';
    if (!v('cnpj')) erros.cnpj = 'Informe o CNPJ.';
    else if (!cnpjValido(v('cnpj'))) erros.cnpj = 'CNPJ inválido. Confira os números digitados.';
    if (!v('organizacao')) erros.organizacao = 'Informe o nome da empresa ou órgão.';
    if (tipoAtual() === 'suporte' && !v('mensagem')) erros.mensagem = 'Descreva o problema para agilizar o atendimento.';
    const qtd = v('quantidade');
    if (tipoAtual() !== 'suporte' && qtd && (!/^\d+$/.test(qtd) || Number(qtd) < 1)) erros.quantidade = 'Informe um número inteiro maior que zero.';
    if (!el('consentimento').checked) erros.consentimento = 'É preciso concordar para enviarmos o retorno.';

    ['nome', 'email', 'telefone', 'cnpj', 'organizacao', 'mensagem', 'quantidade', 'consentimento']
      .forEach((id) => setErro(id, erros[id]));
    return erros;
  };

  /* Payload no formato combinado com o n8n (docs/N8N.md) */
  const montarPayload = () => {
    const suporte = tipoAtual() === 'suporte';
    const v = (id) => el(id).value.trim();
    return {
      tipo: tipoAtual(),
      nome: v('nome'),
      cargo: v('cargo'),
      email: v('email').toLowerCase(),
      telefone: digitos(v('telefone')),
      cnpj: limparCnpj(v('cnpj')),
      organizacao: v('organizacao'),
      cidade: v('cidade'),
      uf: v('uf'),
      segmento: v('segmento'),
      fabricante: suporte ? '' : nomeFabricante(v('fabricante')),
      produtos: suporte ? [] : $$('input[name="produtos"]:checked', form).map((c) => c.value),
      quantidade: suporte ? 0 : Number(v('quantidade')) || 0,
      mensagem: v('mensagem'),
      consentimento_lgpd: el('consentimento').checked,
      origem: { pagina: location.origin + location.pathname, ...lerUtms() },
      enviado_em: new Date().toISOString(),
    };
  };

  /* Mensagem do WhatsApp com todos os dados */
  const textoWhatsapp = (p) => {
    const linhas = [
      `*Solicitação pelo site – ${TIPOS[p.tipo]}*`,
      `Nome: ${p.nome}`,
      p.cargo && `Cargo: ${p.cargo}`,
      `E-mail: ${p.email}`,
      `Telefone: ${mascaraTelefone(p.telefone)}`,
      `CNPJ: ${mascaraCnpj(p.cnpj)}`,
      `Organização: ${p.organizacao}`,
      (p.cidade || p.uf) && `Cidade/UF: ${[p.cidade, p.uf].filter(Boolean).join(' – ')}`,
      p.segmento && `Segmento: ${SEGMENTOS[p.segmento]}`,
      p.fabricante && `Fabricante: ${p.fabricante}`,
      p.produtos.length && `Produto(s): ${p.produtos.join(', ')}`,
      p.quantidade && `Quantidade: ${p.quantidade}`,
      p.mensagem && `${p.tipo === 'suporte' ? 'Problema' : 'Mensagem'}: ${p.mensagem}`,
    ];
    return linhas.filter(Boolean).join('\n');
  };

  /* Estados da interface */
  const setEnviando = (on) => {
    enviando = on;
    btn.disabled = on;
    btn.setAttribute('aria-busy', String(on));
    btnLabel.innerHTML = on ? `${ICON_SPINNER} Enviando…` : 'Enviar solicitação';
  };

  const mostrarStatus = (classe, html, focar = true) => {
    status.className = `quote__status quote__status--${classe}`;
    status.innerHTML = html;
    if (focar) status.focus({ preventScroll: false });
  };

  const blocoWhatsapp = (p, titulo, texto) => `
    <strong class="quote__status-title">${titulo}</strong>
    <p>${texto}</p>
    <a class="btn btn--whatsapp" href="${esc(whatsappUrl(textoWhatsapp(p)))}" target="_blank" rel="noopener">
      ${ICON_WA(document.documentElement.dataset.base || '')} Enviar pelo WhatsApp
    </a>`;

  /* Envio */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (enviando) return;

    // Honeypot preenchido: finge sucesso e não envia
    if (el('website').value) {
      mostrarStatus('ok', '<strong class="quote__status-title">Solicitação recebida.</strong>');
      form.reset();
      return;
    }

    const erros = validar();
    const primeiro = Object.keys(erros)[0];
    if (primeiro) {
      mostrarStatus('erro', `<p>Confira ${Object.keys(erros).length > 1 ? 'os campos destacados' : 'o campo destacado'} antes de enviar.</p>`, false);
      el(primeiro)?.focus();
      return;
    }

    const payload = montarPayload();

    if (!N8N_WEBHOOK_URL) {
      mostrarStatus('aviso', blocoWhatsapp(payload,
        'Falta só um passo',
        'Toque no botão abaixo para enviar sua solicitação pelo WhatsApp, com todos os dados já preenchidos.'));
      return;
    }

    setEnviando(true);
    status.className = 'quote__status';
    status.textContent = 'Enviando sua solicitação…';
    try {
      const res = await fetchWithTimeout(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      }, N8N_TIMEOUT_MS);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const dados = await res.json().catch(() => ({}));
      if (dados && dados.ok === false) throw new Error('n8n recusou');
      const protocolo = dados?.protocolo ? String(dados.protocolo) : '';
      mostrarStatus('ok', `
        <strong class="quote__status-title">Solicitação enviada!</strong>
        ${protocolo ? `<p>Seu protocolo é <strong class="quote__protocolo">${esc(protocolo)}</strong>. Guarde-o para acompanhar o atendimento.</p>` : ''}
        <p>Você vai receber uma confirmação por e-mail e nossa equipe retorna em horário comercial.</p>`);
      form.reset();
      autoPreenchido.clear();
      ultimaConsulta = '';
      renderProdutos();
      aplicarTipo();
      $$('select', form).forEach((s) => s.dispatchEvent(new Event('change')));
    } catch {
      mostrarStatus('erro', blocoWhatsapp(payload,
        'Não conseguimos enviar agora',
        'Seus dados continuam no formulário. Envie pelo WhatsApp com tudo preenchido, ou tente de novo em instantes.'));
    } finally {
      setEnviando(false);
    }
  });

  /* Pré-preenchimento vindo de links e do painel de produtos */
  document.addEventListener('tecnet:preencher-form', (e) => {
    const { tipo, segmento, fabricante, produto, focar } = e.detail || {};
    if (tipo && TIPOS[tipo]) {
      const radio = $(`input[name="tipo"][value="${tipo}"]`, form);
      if (radio) { radio.checked = true; aplicarTipo(); }
    }
    if (segmento && SEGMENTOS[segmento]) {
      el('segmento').value = segmento;
      el('segmento').dispatchEvent(new Event('change'));
    }
    if (fabricante) {
      el('fabricante').value = fabricante;
      el('fabricante').dispatchEvent(new Event('change'));
      renderProdutos(produto ? [produto] : []);
    }
    if (focar) el('nome').focus({ preventScroll: true });
  });

  /* Página de fabricante: já vem com o fabricante marcado */
  if (host.dataset.fabricante) {
    el('fabricante').value = host.dataset.fabricante;
    el('fabricante').dispatchEvent(new Event('change'));
  }

  aplicarTipo();
}

/** A Receita devolve o município em maiúsculas: "ABREU E LIMA" → "Abreu e Lima". */
function titulo(texto) {
  if (!texto) return '';
  const minusculas = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
  return String(texto).toLowerCase().split(' ')
    .map((p, i) => (i > 0 && minusculas.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join(' ');
}
