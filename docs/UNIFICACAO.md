# Unificação do site TECNET

Branch: `unificacao` (sem merge na `main` e sem push até aprovação).

- **Site A** (base): `MikaSantos01/TECNET`. Mantidos modelo, estrutura, tema claro, logo e stack (HTML, CSS e JS puros, sem framework e sem build).
- **Site B** (referência): `JadsonDantas01/TECNET`, clonado em `../TECNET-referencia`. Usados só `index.html`, `css/styles.css`, `js/main.js` e `assets/`. As pastas `backup/`, `revisao/` e `tools/` foram ignoradas.

## O que veio de cada site

| Parte | Origem | Observação |
|---|---|---|
| Estrutura da home e tema claro | A | A hero ganhou um painel ilustrativo de licenças (ver "Decisões") |
| Logo (marca + "TEC**NET**") | A | Arquivo único `img/logo.svg` (ver "Trocar a logo") |
| Notebook de licenças em "Software e licenciamento" | A | Reto (sem inclinação); troca só no clique, como no Site A; os detalhes saem da tela como holograma. Lista vem de `js/produtos.js` |
| Suporte com SLA explicado, "Como funciona" | A | "Como funciona" ficou clara (era escura) |
| Fotos de governo, educação e empresas | A | Recortadas e convertidas para WebP |
| Escala de cor `--brand-50`…`--brand-900` | B | Todas as cores viraram variáveis em `:root` |
| Faixas escuras (números, CTA final, rodapé) com brilho `#3e4095` | B | Usam `--brand-900` e `--night-950` |
| Contadores animados | B | Respeitam `prefers-reduced-motion` |
| Mapa do Brasil em pontos (`#sobre` / `mapDots`) | B | Adaptado para fundo claro, com "Atendemos todo o Brasil" |
| Comparativo de planos Microsoft 365 | B | Em `microsoft/index.html`, em abas Business/Enterprise |
| Código de Conduta (PDF) | B | `arquivos/codigo-de-conduta-tecnet.pdf` |
| Ícone do Copilot | B | `img/portfolio/copilot.svg` |
| Painel de produto, formulário, CNPJ, n8n, cookies, VLibras, política | Novo | Feito para esta unificação |

## Decisões

- **CSS reescrito.** O `style.css` do Site A tinha cerca de 1.700 linhas de camadas que se sobrescreviam. O novo arquivo tem 17 seções numeradas, tokens no topo e nenhuma cor fora de `:root` (verificado: nenhum `#hex` ou `rgb()` fora dos tokens, nem no JS).
- **ES modules.** `js/main.js` importa módulos de `js/modulos/`. Por isso o site **precisa de um servidor HTTP**: abrir o `index.html` direto (file://) não funciona.
- **Lenovo e HP voltaram.** O Site A tinha removido as duas marcas, mas o pedido inclui as duas na faixa de parceiros e nos selos. No formulário elas aparecem como linhas de equipamento (notebooks, desktops etc.).
- **Hero nova:** saíram a foto e a rede de partículas. No lugar, um painel ilustrativo de licenças com cartões flutuantes (2h, +30 mil, PE · SP), em HTML e CSS. Interação leve: as camadas seguem o mouse em poucos pixels, um brilho acompanha o cursor e a linha em destaque troca a cada 2,8 s. Nada disso roda com "reduzir movimento", em telas de toque ou com a hero fora da tela. Sem foto, o maior elemento da primeira tela passa a ser o título, o que ajuda o carregamento.
- **Modo escuro:** o site sempre abre no claro. O botão de sol e lua no cabeçalho troca para o escuro, e a escolha fica salva no navegador (`localStorage`, chave `tecnet-tema`). Um script curto no `<head>` aplica o tema salvo antes da página aparecer, para não piscar. O escuro só redefine papéis de cor (`--surface`, `--tint`, `--accent`, `--title` etc.) em `[data-theme="dark"]`, mais alguns ajustes por componente no mesmo arquivo. Fundos em duas profundidades, como no Site B: seções em `#0e1029`/`#121433`, faixas de números e rodapé em `--night-950`.
- **Retirados:** o carrossel "bento" de diferenciais do Site A e o "Como funciona" escuro, para deixar o escuro só nas faixas de respiro.
- **Telefone de PE** mudou de (81) 4108-0823 para (81) 3541-4912, conforme o pedido.
- **CNPJ alfanumérico.** A validação aceita o formato novo da Receita (IN RFB 2.229/2024, emitido desde julho de 2026), além do numérico. A BrasilAPI só é consultada para CNPJ numérico.
- **Autopreenchimento** de organização, cidade e UF só ocorre em campos vazios ou já preenchidos pela consulta, para não apagar o que a pessoa digitou.
- **Cabeçalho e rodapé repetidos** nas 4 páginas (não há build para incluir partes). Ao mudar um, mude os outros.
- **Marcas sem logo oficial** (CorelDRAW, Lenovo e HP) aparecem como texto, e o CorelDRAW usa um ícone genérico. Logos oficiais devem vir dos kits de parceiro.
- **Contraste** calculado no navegador a partir dos tokens (fórmula WCAG 2.x):

| Par | Contraste | Mínimo |
|---|---|---|
| `--brand-500` sobre branco | 8,85:1 | 4,5:1 |
| `--brand-500` sobre `--brand-50` | 8,09:1 | 4,5:1 |
| `--muted` sobre branco / lavanda | 6,97:1 / 6,37:1 | 4,5:1 |
| Branco sobre `--brand-900` | 16,59:1 | 4,5:1 |
| `--brand-300` sobre `--brand-900` | 5,68:1 | 4,5:1 |
| Branco sobre `--wa-700` (botões WhatsApp) | 5,41:1 | 4,5:1 |
| `--wa-500` (ícone flutuante) sobre branco | 3,49:1 | 3:1 (não texto) |
| `--line-strong` (borda dos campos) sobre branco | 3,30:1 | 3:1 (não texto) |
| `--danger` / `--success` sobre branco | 6,57:1 / 5,69:1 | 4,5:1 |

Modo escuro:

| Par | Contraste | Mínimo |
|---|---|---|
| `--title` / `--text` sobre o fundo | 16,79:1 / 12,37:1 | 4,5:1 |
| `--muted` sobre fundo / cartão | 8,10:1 / 7,21:1 | 4,5:1 |
| `--accent` (`--brand-300`) sobre fundo / cartão | 6,39:1 / 5,69:1 | 4,5:1 |
| `--line-strong` (borda dos campos) sobre cartão | 3,59:1 | 3:1 (não texto) |
| `--success` sobre `--success-bg` | 7,27:1 | 4,5:1 |
| `--danger` sobre cartão | 7,52:1 | 4,5:1 |

### Imagens

| Arquivo | Tamanho |
|---|---|
| `governo` / `educacao` / `empresas` `.webp` (720×384) | 36 / 47 / 27 KB |

Todas têm `width`/`height`, `decoding="async"` e, abaixo da dobra, `loading="lazy"`. `img/og-tecnet.png` (1200×630, 245 KB) é só para compartilhamento e não carrega na página. A fonte dela é `scripts/og-tecnet.html`.

### Trocar a logo

1. Substitua `img/logo.svg` (quadrada) e, se quiser, `img/favicon.svg`.
2. Se a nova logo já trouxer o nome escrito, em `css/style.css` mude `--brand-wordmark-display: inline` para `none`.
3. Regere a imagem de compartilhamento com o comando que está no topo de `scripts/og-tecnet.html`.

## Pendências

- [ ] **URL do n8n** em `js/config.js` (`N8N_WEBHOOK_URL`). Enquanto estiver vazia, o formulário envia pelo WhatsApp. Fluxo em `docs/N8N.md`.
- [ ] **Logo final** (ver "Trocar a logo").
- [ ] **Selos vigentes** em `js/selos.js`: designação de cada parceria e logos oficiais de CorelDRAW, Lenovo e HP.
- [ ] **Textos `// REVISAR`**: `js/produtos.js` (o que é, o que inclui, modalidades), `js/selos.js`, planos M365 e bloco CSP x EES em `microsoft/index.html`, prazos do SLA em `index.html`.
- [ ] **Endereço completo da unidade do Janga** (`index.html`, comentário REVISAR). Hoje mostra só "Paulista – PE".
- [ ] **Política de privacidade**: validação do jurídico/DPO (razão social, CNPJ, operadores, prazos, encarregado).
- [ ] **Domínio de produção**: as tags Open Graph apontam para `https://tecnetbr.com/`. Ajuste se o domínio for outro.
- [ ] **Lighthouse**: ver a seção "Testes".

## Roteiro (fora do escopo desta entrega)

- Kit de habilitação para licitações e atas de registro de preço
- PDF automático da pesquisa de preços
- Simuladores: Microsoft 365 / Adobe e migração por caixas/GB
- Verificador de domínio
- Autoavaliação de segurança
- SandrIA (assistente)
- Portal do cliente no Jira
- Base de conhecimento
- Cases de clientes
- Página de IA

## Testes

Servidor local: `powershell -ExecutionPolicy Bypass -File scripts/serve.ps1` → http://localhost:5500 (ou `-Port 5520`).

| Teste | Resultado |
|---|---|
| Home, Adobe, Microsoft e política em desktop | OK, sem erros no console |
| Celular 360 px: menu, painel em bottom sheet, números, mapa, formulário | OK, sem rolagem horizontal |
| Holograma da home: só o clique troca o produto (hover não muda nada), Esc e X fecham, foco volta ao item, "Solicitar cotação" pré-seleciona | OK (desktop e 360 px) |
| Painel de produto (páginas Adobe e Microsoft): Enter abre, foco preso, Esc e clique fora fecham, foco volta ao item | OK |
| "Solicitar cotação deste produto" fecha o painel, rola e pré-seleciona fabricante e produto | OK |
| Envio vazio: erro em cada campo e foco no primeiro | OK |
| CNPJ inválido (11.222.333/0001-00) | Erro exibido |
| CNPJ válido (00.000.000/0001-91) | Preencheu "BANCO DO BRASIL SA", Brasília, DF |
| CNPJ alfanumérico de exemplo da Receita (12.ABC.345/01DE-35) | Aceito; com dígito errado, recusado |
| Tipo "Suporte" esconde fabricante/produto/quantidade e pede o problema | OK |
| URL do n8n vazia | "Falta só um passo" com link do WhatsApp com todos os dados |
| Webhook de teste local (CORS) | Botão desativado com "Enviando…", sucesso com protocolo, payload igual ao contrato, UTMs capturadas |
| Webhook fora do ar | Mensagem de erro, dados mantidos e botão do WhatsApp |
| Página Microsoft: abas de planos e fabricante pré-selecionado | OK |
| Página Adobe: produtos do catálogo e fabricante pré-selecionado | OK |

### Lighthouse (mobile)

| Página | Performance | Acessibilidade | Boas práticas | SEO |
|---|---|---|---|---|
| Home | pendente | pendente | pendente | pendente |
| Adobe | pendente | pendente | pendente | pendente |
| Microsoft | pendente | pendente | pendente | pendente |

Não havia Node.js nesta máquina para rodar o Lighthouse pela linha de comando. Para rodar no Chrome: abra a página no servidor local → F12 → aba **Lighthouse** → modo **Navegação**, dispositivo **Celular** → **Analisar**. Faça isso numa janela anônima, porque extensões derrubam a nota.
