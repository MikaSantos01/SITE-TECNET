/* =========================================================
   TECNET – Selos de parceria (seção "Parcerias" da home)

   Regras:
   - Use apenas designações VIGENTES, conferidas no portal de cada fabricante.
   - Não incluir "Modern Work" por enquanto.
   - "logo": caminho a partir da raiz do site, ou null para mostrar o nome.
   - "link" (opcional): página interna do fabricante; o card inteiro vira link.
   - Para tirar um selo, apague o bloco. Para mudar a ordem, mova o bloco.
   ========================================================= */

export const SELOS = [
  {
    fabricante: 'Microsoft',
    logo: 'img/parceiros/microsoft.svg',
    link: 'microsoft/',
    designacao: 'Revenda autorizada', // REVISAR: designação vigente no Partner Center
    produtos: 'Microsoft 365 · Copilot · Windows · Windows Server · SQL Server',
  },
  {
    fabricante: 'Adobe',
    logo: 'img/parceiros/adobe.svg',
    link: 'adobe/',
    designacao: 'Revenda autorizada', // REVISAR: nível no Adobe Partner Connection
    produtos: 'Creative Cloud · Acrobat · Adobe Express',
  },
  {
    fabricante: 'CorelDRAW',
    logo: null, // REVISAR: logo oficial do kit de parceiro
    designacao: 'Revenda autorizada', // REVISAR
    produtos: 'CorelDRAW Graphics Suite',
  },
  {
    fabricante: 'Lenovo',
    logo: null, // REVISAR: logo oficial do kit de parceiro
    designacao: 'Revenda autorizada', // REVISAR
    produtos: 'Notebooks · Desktops · Workstations',
  },
  {
    fabricante: 'HP',
    logo: null, // REVISAR: logo oficial do kit de parceiro
    designacao: 'Revenda autorizada', // REVISAR
    produtos: 'Notebooks · Desktops · Impressoras',
  },
];
