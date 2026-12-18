/* =========================================================
   TECNET – Catálogo de produtos (único arquivo de dados)

   A equipe pode editar este arquivo sem mexer no layout:
   - A lista da home, as páginas Adobe/Microsoft, o painel de detalhes
     e a lista de produtos do formulário são montados a partir daqui.
   - Textos marcados com  // REVISAR  precisam da validação do comercial.
   - Não coloque preços: cada cotação é feita pela equipe.
   - "logo" é o caminho a partir da raiz do site (sem "/" no começo).
   ========================================================= */

/**
 * Fabricantes do formulário. "itensExtras" entram na lista de produtos do
 * formulário além dos produtos do catálogo abaixo (ex.: equipamentos).
 */
export const FABRICANTES = [
  { id: 'microsoft', nome: 'Microsoft' },
  { id: 'adobe', nome: 'Adobe' },
  { id: 'coreldraw', nome: 'CorelDRAW' },
  {
    id: 'lenovo',
    nome: 'Lenovo',
    // REVISAR: linhas Lenovo que a TECNET oferece
    itensExtras: ['Notebooks', 'Desktops', 'Workstations', 'Monitores', 'Servidores'],
  },
  {
    id: 'hp',
    nome: 'HP',
    // REVISAR: linhas HP que a TECNET oferece
    itensExtras: ['Notebooks', 'Desktops', 'Workstations', 'Monitores', 'Impressoras'],
  },
  { id: 'outro', nome: 'Outro' },
];

/** Modalidades comuns da Adobe. // REVISAR */
const MODALIDADES_ADOBE = [
  'Individual',
  'Equipes (Teams)',
  'Empresas (Enterprise)',
  'Instituições de ensino',
  'Governo',
];

export const PRODUTOS = [
  {
    id: 'adobe-creative-cloud',
    fabricante: 'adobe',
    nome: 'Adobe Creative Cloud',
    logo: 'img/portfolio/creative-cloud.svg',
    resumo: 'Photoshop, Illustrator, Premiere Pro e outros apps de criação em uma única assinatura.',
    // REVISAR
    oQueE: 'A coleção de aplicativos criativos da Adobe para design, foto, vídeo, PDF e conteúdo com IA generativa, em uma assinatura com armazenamento em nuvem e administração centralizada de usuários.',
    // REVISAR
    incluso: [
      'Photoshop, Illustrator e InDesign',
      'Premiere Pro e After Effects',
      'Lightroom',
      'Acrobat Pro',
      'Adobe Express e Firefly (IA generativa)',
      'Entre outros apps, conforme o plano',
      'Console de administração de usuários e licenças',
    ],
    modalidades: MODALIDADES_ADOBE,
  },
  {
    id: 'adobe-acrobat',
    fabricante: 'adobe',
    nome: 'Adobe Acrobat',
    logo: 'img/portfolio/acrobat.svg',
    resumo: 'Crie, edite, converta, assine e proteja documentos PDF.',
    // REVISAR
    oQueE: 'A solução da Adobe para trabalhar com PDF: criar, editar, converter, comparar, proteger e colher assinaturas eletrônicas, no computador, no navegador e no celular.',
    // REVISAR
    incluso: [
      'Acrobat Standard: criar, editar e assinar PDFs',
      'Acrobat Pro: recursos avançados, como comparar arquivos e redigir conteúdo',
      'Acrobat Sign: assinatura eletrônica com acompanhamento de cada etapa',
    ],
    modalidades: MODALIDADES_ADOBE,
  },
  {
    id: 'microsoft-365',
    fabricante: 'microsoft',
    nome: 'Microsoft 365',
    logo: 'img/portfolio/microsoft-365.svg',
    resumo: 'Word, Excel, PowerPoint, Outlook e Teams, com e-mail corporativo e arquivos na nuvem.',
    // REVISAR
    oQueE: 'A plataforma de produtividade da Microsoft: aplicativos do Office, e-mail corporativo, Teams, OneDrive e SharePoint, com segurança e gestão de identidades. O Copilot traz IA para o trabalho do dia a dia.',
    // REVISAR
    incluso: [
      'Microsoft 365 Business Basic, Standard e Premium (até 300 usuários)',
      'Microsoft 365 E3 e E5 para grandes organizações',
      'Microsoft 365 Copilot como complemento',
      'E-mail corporativo, Teams, OneDrive e SharePoint',
      'Gestão, renovação e otimização de licenças',
    ],
    // REVISAR
    modalidades: [
      'CSP mensal',
      'CSP anual',
      'Contrato Enterprise',
    ],
  },
  {
    id: 'windows-11-pro',
    fabricante: 'microsoft',
    nome: 'Windows 11 Pro',
    logo: 'img/portfolio/windows-11.svg',
    resumo: 'Sistema operacional para as estações de trabalho da sua empresa.',
    // REVISAR
    oQueE: 'A edição profissional do Windows 11, com recursos de segurança e gerenciamento para computadores corporativos.',
    // REVISAR
    incluso: [
      'Criptografia de disco com BitLocker',
      'Ingresso em domínio e no Microsoft Entra ID',
      'Gerenciamento com Intune e políticas de grupo',
      'Área de Trabalho Remota',
    ],
    // REVISAR
    modalidades: ['Licença com o equipamento (OEM)', 'Licenciamento por volume', 'CSP'],
  },
  {
    id: 'windows-server',
    fabricante: 'microsoft',
    nome: 'Windows Server',
    logo: 'img/portfolio/windows-server.svg',
    resumo: 'Licenças de servidor e de acesso (CAL) para a sua infraestrutura.',
    // REVISAR
    oQueE: 'O sistema operacional de servidores da Microsoft, para rodar a infraestrutura local, virtualização e serviços de rede da sua organização.',
    // REVISAR
    incluso: [
      'Edições Standard e Datacenter',
      'Licenciamento por núcleo',
      'CALs de usuário ou de dispositivo',
      'CALs de Área de Trabalho Remota (RDS)',
    ],
    // REVISAR
    modalidades: ['CSP', 'Licenciamento por volume', 'Licença com o equipamento (OEM)'],
  },
  {
    id: 'sql-server',
    fabricante: 'microsoft',
    nome: 'SQL Server',
    logo: 'img/portfolio/sql-server.svg',
    resumo: 'Banco de dados para os sistemas e aplicações da sua organização.',
    // REVISAR
    oQueE: 'O banco de dados relacional da Microsoft, para sistemas de gestão, aplicações e análise de dados.',
    // REVISAR
    incluso: [
      'Edições Standard e Enterprise',
      'Licenciamento por núcleo ou por servidor + CAL',
      'Orientação para escolher a edição certa',
    ],
    // REVISAR
    modalidades: ['CSP', 'Licenciamento por volume'],
  },
  {
    id: 'coreldraw',
    fabricante: 'coreldraw',
    nome: 'CorelDRAW Graphics Suite',
    logo: 'img/portfolio/coreldraw.svg',
    resumo: 'Ilustração vetorial, layout e edição de fotos para design profissional.',
    // REVISAR
    oQueE: 'A suíte de design gráfico da CorelDRAW para ilustração vetorial, layout de página, edição de imagens e preparação de arquivos para impressão.',
    // REVISAR
    incluso: [
      'CorelDRAW: ilustração vetorial e layout',
      'Corel PHOTO-PAINT: edição de imagens',
      'Corel Font Manager',
      'Acesso ao CorelDRAW pelo navegador',
    ],
    // REVISAR
    modalidades: [
      'Licença perpétua',
      'Assinatura',
      'Versão para empresas',
      'Versão para educação',
    ],
  },
];

/** Produtos de um fabricante (ou todos). */
export const produtosDe = (fabricante) =>
  fabricante ? PRODUTOS.filter((p) => p.fabricante === fabricante) : PRODUTOS;

/** Nome do fabricante pelo id. */
export const nomeFabricante = (id) => FABRICANTES.find((f) => f.id === id)?.nome || '';

/** Opções de produto do formulário para um fabricante. */
export const opcoesFormulario = (fabricante) => {
  const fab = FABRICANTES.find((f) => f.id === fabricante);
  if (!fab) return [];
  return [...produtosDe(fabricante).map((p) => p.nome), ...(fab.itensExtras || [])];
};
