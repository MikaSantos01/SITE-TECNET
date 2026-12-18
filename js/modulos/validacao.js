/* Máscaras e validações do formulário (sem dependências; testáveis isoladamente). */

/** Só dígitos. */
export const digitos = (v) => String(v || '').replace(/\D/g, '');

/**
 * CNPJ "limpo": 12 caracteres alfanuméricos + 2 dígitos verificadores.
 * Aceita o formato numérico e o alfanumérico (IN RFB 2.229/2024, emitido desde jul/2026).
 */
export const limparCnpj = (v) => String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 14);

/** Máscara 00.000.000/0000-00 (letras permitidas nas 12 primeiras posições). */
export const mascaraCnpj = (v) => {
  const raiz = limparCnpj(v).slice(0, 12);
  const dv = digitos(String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(12)).slice(0, 2);
  const c = raiz + dv;
  let out = c.slice(0, 2);
  if (c.length > 2) out += `.${c.slice(2, 5)}`;
  if (c.length > 5) out += `.${c.slice(5, 8)}`;
  if (c.length > 8) out += `/${c.slice(8, 12)}`;
  if (c.length > 12) out += `-${c.slice(12, 14)}`;
  return out;
};

/** Valida os dígitos verificadores do CNPJ (numérico ou alfanumérico). */
export const cnpjValido = (v) => {
  const c = limparCnpj(v);
  if (!/^[0-9A-Z]{12}\d{2}$/.test(c)) return false;
  if (/^(\d)\1{13}$/.test(c)) return false; // 00000000000000, 11111111111111…
  const valor = (ch) => ch.charCodeAt(0) - 48; // '0'..'9' → 0..9, 'A' → 17…
  const dv = (base) => {
    let peso = 2;
    let soma = 0;
    for (let i = base.length - 1; i >= 0; i--) {
      soma += valor(base[i]) * peso;
      peso = peso === 9 ? 2 : peso + 1;
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  const d1 = dv(c.slice(0, 12));
  const d2 = dv(c.slice(0, 12) + d1);
  return c.endsWith(`${d1}${d2}`);
};

/** CNPJ só com números (consultável na BrasilAPI). */
export const cnpjNumerico = (v) => /^\d{14}$/.test(limparCnpj(v));

/** Máscara de telefone: (00) 0000-0000 ou (00) 00000-0000. */
export const mascaraTelefone = (v) => {
  const d = digitos(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

export const telefoneValido = (v) => {
  const d = digitos(v);
  return (d.length === 10 || d.length === 11) && Number(d.slice(0, 2)) >= 11;
};

export const emailValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());
