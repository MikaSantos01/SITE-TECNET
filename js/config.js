/* =========================================================
   TECNET – Configuração do site (único lugar para trocar URLs e contatos)
   ========================================================= */

/**
 * URL do webhook do n8n que recebe o formulário de cotação (POST, JSON).
 *
 * - Deixe vazio enquanto o n8n não estiver pronto: o formulário oferece
 *   "Enviar pelo WhatsApp" com todos os dados já preenchidos (nenhum lead se perde).
 * - Use a URL de PRODUÇÃO do nó Webhook (…/webhook/…), não a de teste (…/webhook-test/…).
 * - No nó Webhook, libere o domínio do site em "Allowed Origins (CORS)".
 * - Nunca coloque chaves de API aqui: Omie, Jira e WhatsApp ficam só no n8n.
 *   Contrato completo em docs/N8N.md.
 *
 * Exemplo: "https://n8n.tecnetbr.com/webhook/site-cotacao"
 */
export const N8N_WEBHOOK_URL = '';

/** Tempo máximo de espera pelo n8n antes de oferecer o WhatsApp (ms). */
export const N8N_TIMEOUT_MS = 15000;

/** WhatsApp comercial: país + DDD + número, só dígitos. */
export const WHATSAPP_NUMERO = '551132302592';
export const WHATSAPP_MENSAGEM_PADRAO = 'Olá! Vim pelo site da TECNET e gostaria de falar com um especialista.';

/** Consulta pública de CNPJ (sem chave). Se falhar, o usuário digita normalmente. */
export const BRASILAPI_CNPJ_URL = 'https://brasilapi.com.br/api/cnpj/v1/';
export const BRASILAPI_TIMEOUT_MS = 6000;

/** Widget oficial de Libras do governo federal. */
export const VLIBRAS_SCRIPT_URL = 'https://vlibras.gov.br/app/vlibras-plugin.js';
export const VLIBRAS_APP_URL = 'https://vlibras.gov.br/app';
